
import torch
import torch.nn.functional as F
from transformers import CLIPModel, CLIPProcessor
from PIL import Image

# Model configuration
MODEL_NAME = "openai/clip-vit-base-patch32"
DEVICE = "cpu"
EMBEDDING_DIMENSION = 512

# Load pretrained CLIP model
print("Loading CLIP model on CPU...")

model = CLIPModel.from_pretrained(MODEL_NAME)
processor = CLIPProcessor.from_pretrained(MODEL_NAME)

model = model.to(DEVICE)
model.eval()

print("CLIP model loaded successfully")


# Generate image embedding
def generate_image_embedding(image: Image.Image):

    image = image.convert("RGB")

    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    inputs = {
        key: value.to(DEVICE)
        for key, value in inputs.items()
    }

    with torch.inference_mode():

        embedding = model.get_image_features(**inputs)

        embedding = F.normalize(
            embedding,
            p=2,
            dim=-1
        )

    return embedding.squeeze(0).cpu().tolist()


# Generate text embedding
def generate_text_embedding(text: str):

    inputs = processor(
        text=[text],
        return_tensors="pt",
        padding=True,
        truncation=True,
        max_length=77
    )

    inputs = {
        key: value.to(DEVICE)
        for key, value in inputs.items()
    }

    with torch.inference_mode():

        embedding = model.get_text_features(**inputs)

        embedding = F.normalize(
            embedding,
            p=2,
            dim=-1
        )

    return embedding.squeeze(0).cpu().tolist()
