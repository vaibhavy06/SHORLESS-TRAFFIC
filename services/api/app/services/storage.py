import uuid
from pathlib import Path
from fastapi import HTTPException, UploadFile, status

from app.core.config import settings

ALLOWED_EXTENSIONS = {
    ".wav": "audio",
    ".mp3": "audio",
    ".m4a": "audio",
    ".ogg": "audio",
    ".webm": "audio",
    ".jpg": "image",
    ".jpeg": "image",
    ".png": "image",
    ".webp": "image",
    ".mp4": "video",
    ".mov": "video",
    ".json": "measurement",
}

ALLOWED_MIME_PREFIXES = ("audio/", "image/", "video/", "application/json")


def save_upload_file(upload: UploadFile) -> tuple[str, str, str, int]:
    """Validate and persist an upload under a random UUID storage key.
    Returns (storage_key, file_type, mime_type, size_bytes).
    """
    filename = Path(upload.filename or "evidence.bin").name
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS.keys())}",
        )

    mime = (upload.content_type or "application/octet-stream").lower()
    if not any(mime.startswith(prefix) for prefix in ALLOWED_MIME_PREFIXES):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported MIME type '{mime}'.",
        )

    data = upload.file.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(data) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds {settings.MAX_UPLOAD_MB} MB upload limit.",
        )

    storage_key = f"{uuid.uuid4()}{ext}"
    dest = settings.storage_path / storage_key
    dest.write_bytes(data)
    return storage_key, ALLOWED_EXTENSIONS[ext], mime, len(data)


def resolve_storage_path(storage_key: str) -> Path:
    # Prevent path traversal
    safe_name = Path(storage_key).name
    full_path = (settings.storage_path / safe_name).resolve()
    if settings.storage_path.resolve() not in full_path.parents:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid storage key")
    if not full_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence file not found")
    return full_path
