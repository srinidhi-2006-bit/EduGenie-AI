import json
import re
from typing import Any, Dict
import httpx

from app.config import settings


async def _call_groq(prompt: str, system: str) -> str:
    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}"},
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.4,
            },
        )
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"]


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
        res.raise_for_status()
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
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"]


async def generate_text(prompt: str, system: str = "You are a helpful academic tutor.") -> str:
    if settings.GROQ_API_KEY:
        return await _call_groq(prompt, system)
    if settings.GEMINI_API_KEY:
        return await _call_gemini(prompt, system)
    if settings.OPENAI_API_KEY:
        return await _call_openai(prompt, system)
    raise RuntimeError("No AI API key configured (set GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY)")


async def generate_json(prompt: str, system: str = "Return strictly valid JSON.") -> Dict[str, Any]:
    raw = await generate_text(prompt, system)
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.MULTILINE)
    return json.loads(cleaned)