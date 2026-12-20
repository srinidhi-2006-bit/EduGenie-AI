from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import close_db, connect_db
from app.routes import auth, chat, interview, mindmap, pdf, planner, quiz, voice


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(title="EduGenie AI API", version="1.0.0", lifespan=lifespan)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


app.include_router(auth.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(pdf.router, prefix="/api")
app.include_router(quiz.router, prefix="/api")
app.include_router(interview.router, prefix="/api")
app.include_router(mindmap.router, prefix="/api")
app.include_router(planner.router, prefix="/api")
app.include_router(voice.router, prefix="/api")