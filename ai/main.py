
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel, Field
from PIL import Image, UnidentifiedImageError
from io import BytesIO
import logging

from model import (
    generate_image_embedding,
    generate_text_embedding,
    MODEL_NAME,
    EMBEDDING_DIMENSION
)

# Initialize FastAPI
app = FastAPI(
    title="College Lost and Found AI Service",
    description="Multimodal embedding service using CLIP",
    version="1.0.0"
)

logger = logging.getLogger(__name__)

MAX_IMAGE_SIZE = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}


# Text request schema
class TextRequest(BaseModel):

    text: str = Field(
        min_length=1,
        max_length=1000
    )


# Root endpoint
@app.get("/")
def home():

    return {
        "message": "Lost and Found AI Service is running"
    }


# Health check endpoint
@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "model": MODEL_NAME,
        "device": "cpu",
        "embedding_dimension": EMBEDDING_DIMENSION
    }


# Image embedding endpoint
@app.post("/embed/image")
def embed_image(file: UploadFile = File(...)):

    try:

        if file.content_type not in ALLOWED_IMAGE_TYPES:

            raise HTTPException(
                status_code=415,
                detail="Only JPEG, PNG and WEBP images are supported"
            )

        contents = file.file.read(MAX_IMAGE_SIZE + 1)

        if len(contents) > MAX_IMAGE_SIZE:

            raise HTTPException(
                status_code=413,
                detail="Image size must not exceed 5 MB"
            )

        with Image.open(BytesIO(contents)) as image:

            if image.format not in {"JPEG", "PNG", "WEBP"}:

                raise HTTPException(
                    status_code=415,
                    detail="Unsupported image format"
                )

            if image.width * image.height > MAX_IMAGE_PIXELS:

                raise HTTPException(
                    status_code=413,
                    detail="Image resolution is too large"
                )

            embedding = generate_image_embedding(image)

        return {
            "success": True,
            "type": "image",
            "model": MODEL_NAME,
            "dimension": len(embedding),
            "embedding": embedding
        }

    except HTTPException:
        raise

    except Image.DecompressionBombError:

        raise HTTPException(
            status_code=413,
            detail="Image resolution is too large"
        )

    except (UnidentifiedImageError, OSError):

        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image"
        )

    except Exception:

        logger.exception("Image embedding failed")

        raise HTTPException(
            status_code=500,
            detail="Image embedding generation failed"
        )

    finally:
        file.file.close()


# Text embedding endpoint
@app.post("/embed/text")
def embed_text(request: TextRequest):

    text = request.text.strip()

    if not text:

        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty"
        )

    try:

        embedding = generate_text_embedding(text)

        return {
            "success": True,
            "type": "text",
            "model": MODEL_NAME,
            "dimension": len(embedding),
            "embedding": embedding
        }

    except Exception:

        logger.exception("Text embedding failed")

        raise HTTPException(
            status_code=500,
            detail="Text embedding generation failed"
        )
