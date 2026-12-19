import httpx
import json
import os
from app.config import settings

GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")


class AIService:
    @staticmethod
    async def chat(system_prompt: str, user_message: str, max_tokens: int = 1000) -> str:
        if settings.GROQ_API_KEY:
            return await AIService._groq(system_prompt, user_message, max_tokens)
        elif settings.GEMINI_API_KEY:
            return await AIService._gemini(system_prompt, user_message, max_tokens)
        elif settings.OPENAI_API_KEY:
            return await AIService._openai(system_prompt, user_message, max_tokens)
        else:
            raise ValueError("No AI API key configured in .env")

    @staticmethod
    async def _groq(system: str, user: str, max_tokens: int) -> str:
        async with httpx.AsyncClient(timeout=60) as client:
            res = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": GROQ_MODEL,
                    "max_tokens": max_tokens,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                },
            )
            res.raise_for_status()
            data = res.json()
            if "error" in data:
                raise ValueError(f"Groq error: {data['error'].get('message', str(data['error']))}")
            return data["choices"][0]["message"]["content"]

    @staticmethod
    async def _openai(system: str, user: str, max_tokens: int) -> str:
        async with httpx.AsyncClient(timeout=60) as client:
            res = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                json={
                    "model": "gpt-4o-mini",
                    "max_tokens": max_tokens,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                },
            )
            res.raise_for_status()
            data = res.json()
            if "error" in data:
                raise ValueError(f"OpenAI error: {data['error'].get('message', str(data['error']))}")
            return data["choices"][0]["message"]["content"]

    @staticmethod
    async def chat_json(system_prompt: str, user_message: str, max_tokens: int = 1500) -> dict:
        raw = await AIService.chat(system_prompt, user_message, max_tokens)
        clean = raw.strip()
        if clean.startswith("```"):
            lines = clean.splitlines()
            clean = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:]).strip()
        return json.loads(clean)


ai_service = AIService()