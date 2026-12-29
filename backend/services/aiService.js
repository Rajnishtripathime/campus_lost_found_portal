
const axios = require("axios");

const AI_SERVICE_URL =
    process.env.AI_SERVICE_URL ||
    "http://127.0.0.1:8000";

const MODEL_NAME = "openai/clip-vit-base-patch32";


// Validate embedding returned by AI service
const validateEmbedding = (data, expectedType) => {

    if (
        !data ||
        data.success !== true ||
        data.type !== expectedType ||
        data.model !== MODEL_NAME ||
        data.dimension !== 512 ||
        !Array.isArray(data.embedding) ||
        data.embedding.length !== 512 ||
        !data.embedding.every(Number.isFinite)
    ) {
        throw new Error(
            "Invalid embedding received from AI service"
        );
    }

    return data.embedding;
};


// Generate image embedding
const getImageEmbedding = async (file) => {

    try {
        const formData = new FormData();

        const imageBlob = new Blob(
            [file.buffer],
            { type: file.mimetype }
        );

        formData.append(
            "file",
            imageBlob,
            file.originalname
        );

        const response = await axios.post(
            `${AI_SERVICE_URL}/embed/image`,
            formData,
            {
                timeout: 120000
            }
        );

        return validateEmbedding(
            response.data,
            "image"
        );

    } catch (error) {

        console.error(
            "Image embedding error:",
            error.message
        );

        const invalidImage = [400, 413, 415, 422]
            .includes(error.response?.status);

        const aiError = new Error(
            invalidImage
                ? "Invalid or unsupported image"
                : "Unable to generate image embedding"
        );

        aiError.status = invalidImage ? 400 : 503;

        throw aiError;
    }
};


// Generate text embedding
const getTextEmbedding = async (text) => {

    try {
        const response = await axios.post(
            `${AI_SERVICE_URL}/embed/text`,
            { text },
            {
                timeout: 120000
            }
        );

        return validateEmbedding(
            response.data,
            "text"
        );

    } catch (error) {

        console.error(
            "Text embedding error:",
            error.message
        );

        const aiError = new Error(
            "Unable to generate text embedding"
        );

        aiError.status = 503;

        throw aiError;
    }
};


module.exports = {
    getImageEmbedding,
    getTextEmbedding
};
