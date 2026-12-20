import json
import logging
import re
from typing import Any, Dict
import httpx
from fastapi import HTTPException

from app.config import settings

logger = logging.getLogger(__name__)

async def _call_groq(prompt: str, system: str) -> str:
    models = [
        getattr(settings, "GROQ_MODEL", "") or "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "qwen/qwen3.8-27b",
    ]
    # Deduplicate while preserving order
    seen_models = list(dict.fromkeys(m.strip() for m in models if m and m.strip()))

    last_error = None
    async with httpx.AsyncClient(timeout=60) as client:
        for model in seen_models:
            res = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}"},
                json={
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": prompt},
                    ],
                    "temperature": 0.4,
                },
            )
            if res.status_code < 400:
                return res.json()["choices"][0]["message"]["content"]
            last_error = f"Groq HTTP {res.status_code} ({model}): {res.text[:300]}"
            if res.status_code not in (400, 404, 422):
                break
    raise RuntimeError(last_error or "Groq request failed")

async def _call_gemini(prompt: str, system: str) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.0-flash:generateContent?key={settings.GEMINI_API_KEY}"
    )
    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(
            url,
            json={
                "system_instruction": {"parts": [{"text": system}]},
                "contents": [{"parts": [{"text": prompt}]}],
            },
        )
        if res.status_code >= 400:
            raise RuntimeError(f"Gemini HTTP {res.status_code}: {res.text[:300]}")
        data = res.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]


async def _call_openai(prompt: str, system: str) -> str:
    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
            json={
                "model": "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.4,
            },
        )
        if res.status_code >= 400:
            raise RuntimeError(f"OpenAI HTTP {res.status_code}: {res.text[:300]}")
        return res.json()["choices"][0]["message"]["content"]


async def generate_text(prompt: str, system: str = "You are a helpful academic tutor.") -> str:
    providers = []
    if settings.GROQ_API_KEY:
        providers.append(("Groq", _call_groq))
    if settings.GEMINI_API_KEY:
        providers.append(("Gemini", _call_gemini))
    if settings.OPENAI_API_KEY:
        providers.append(("OpenAI", _call_openai))

    if not providers:
        raise HTTPException(
            status_code=500,
            detail="No AI API key configured on server (set GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY)",
        )

    errors = []
    for name, fn in providers:
        try:
            return await fn(prompt, system)
        except Exception as exc:
            logger.warning("%s call failed: %s", name, exc)
            errors.append(f"{name}: {exc}")

    raise HTTPException(status_code=502, detail=f"AI provider error - {' | '.join(errors)}")


async def generate_json(prompt: str, system: str = "Return strictly valid JSON.") -> Dict[str, Any]:
    raw = await generate_text(prompt, system)
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.MULTILINE).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                pass
        raise HTTPException(status_code=502, detail="AI returned invalid JSON format")