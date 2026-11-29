from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile, ZipFile

import fitz
from docx import Document
from fastapi import HTTPException


PDF_MIMES = {"application/pdf", "application/x-pdf"}
DOCX_MIMES = {"application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"}


def validate_file(filename: str, mime_type: str, content: bytes, max_bytes: int):
    suffix = Path(filename).suffix.lower()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"Resume must be {max_bytes // (1024 * 1024)} MB or smaller.")
    if suffix == ".pdf":
        if mime_type not in PDF_MIMES or not content.startswith(b"%PDF"):
            raise HTTPException(status_code=400, detail="The uploaded file is not a valid PDF.")
    elif suffix == ".docx":
        if mime_type not in DOCX_MIMES or not content.startswith(b"PK"):
            raise HTTPException(status_code=400, detail="The uploaded file is not a valid DOCX document.")
        try:
            with ZipFile(BytesIO(content)) as archive:
                if "word/document.xml" not in archive.namelist():
                    raise HTTPException(status_code=400, detail="The uploaded file is not a valid DOCX document.")
        except BadZipFile as exc:
            raise HTTPException(status_code=400, detail="The uploaded DOCX file is corrupted.") from exc
    else:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")
    return suffix


def extract_text(content: bytes, suffix: str) -> str:
    try:
        if suffix == ".pdf":
            with fitz.open(stream=content, filetype="pdf") as document:
                text = "\n".join(page.get_text() for page in document)
        else:
            document = Document(BytesIO(content))
            text = "\n".join(paragraph.text for paragraph in document.paragraphs)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="The resume could not be read. It may be corrupted or encrypted.") from exc
    text = text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="No readable text was found in the resume.")
    return text
