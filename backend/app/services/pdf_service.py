import io
from PyPDF2 import PdfReader


def extract_text_from_upload(filename: str, content: bytes) -> str:
    lower = (filename or "").lower()
    if lower.endswith(".pdf"):
        reader = PdfReader(io.BytesIO(content))
        parts = [(page.extract_text() or "") for page in reader.pages]
        return "\n".join(parts).strip()
    return content.decode("utf-8", errors="ignore").strip()