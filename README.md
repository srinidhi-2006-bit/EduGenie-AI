# EduGenie AI

Full-stack AI-powered student learning assistant built with a React/Vite/Tailwind CSS frontend and a FastAPI/MongoDB backend with Groq LLM and Whisper audio transcription.

[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3-F55036?logo=groq&logoColor=white)](https://console.groq.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

## Features

| Module          | Description                                                                                         |
| --------------- | --------------------------------------------------------------------------------------------------- |
| Authentication  | JWT-based signup and login with protected routes                                                    |
| AI Chatbot      | Subject doubt solver with persistent chat history                                                   |
| PDF Summarizer  | Drag-and-drop PDF, TXT, and MD upload for summaries, key points, and practice questions             |
| Quiz Generator  | Multiple-choice sets with difficulty levels, countdown timer, and instant scoring                   |
| Interview Prep  | HR, Technical, Aptitude, and Mock prompts with structured answers and notes                         |
| Mind Map        | Canvas-rendered visual concept hierarchies with PNG export                                          |
| Study Planner   | 7-day schedules tailored to exam dates, daily hours, and completion tracking                        |
| Voice Assistant | Browser speech recognition with a `MediaRecorder` + Whisper transcription fallback and TTS playback |

## Tech Stack

| Layer      | Technology                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------- |
| Frontend   | React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router v6, Axios           |
| Backend    | FastAPI, Uvicorn, Python 3.9+, Motor (async MongoDB), PyJWT, bcrypt                         |
| Database   | MongoDB (Atlas or local)                                                                    |
| AI & Audio | Groq (LLaMA 3.3 70B primary, Whisper audio transcription), Gemini / OpenAI fallback support |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas                                          |

## Project Structure

```text
EduGenie-AI/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Chatbot.jsx
│   │   │   ├── PDFSummarizer.jsx
│   │   │   ├── QuizGenerator.jsx
│   │   │   ├── InterviewPrep.jsx
│   │   │   ├── MindMap.jsx
│   │   │   ├── StudyPlanner.jsx
│   │   │   └── VoiceAssistant.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vercel.json
│   ├── .env.example
│   └── .env.local
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── app/
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── auth.py
│   │   ├── models/
│   │   │   └── schemas.py
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── chat.py
│   │   │   ├── pdf.py
│   │   │   ├── quiz.py
│   │   │   ├── interview.py
│   │   │   ├── mindmap.py
│   │   │   ├── planner.py
│   │   │   └── voice.py
│   │   └── services/
│   │       ├── ai_service.py
│   │       └── pdf_service.py
│   ├── db/
│   │   └── init_db.py
│   └── uploads/
└── README.md
```
