
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Bags",
                "Electronics",
                "Books",
                "Documents",
                "Accessories",
                "Clothing",
                "Keys",
                "Other"
            ]
        },

        type: {
            type: String,
            enum: ["lost", "found"],
            required: true
        },

        location: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        date: {
            type: Date,
            required: true
        },

        imageUrl: {
            type: String,
            default: ""
        },

        imagePublicId: {
            type: String,
            default: "",
            select: false
        },

        imageEmbedding: {
            type: [Number],
            default: undefined,
            select: false,
            validate: {
                validator: (value) =>
                    value.length === 512 &&
                    value.every(Number.isFinite),
                message: "Invalid image embedding"
            }
        },

        textEmbedding: {
            type: [Number],
            default: undefined,
            select: false,
            validate: {
                validator: (value) =>
                    value.length === 512 &&
                    value.every(Number.isFinite),
                message: "Invalid text embedding"
            }
        },

        embeddingModel: {
            type: String,
            default: "openai/clip-vit-base-patch32"
        },

        status: {
            type: String,
            enum: [
                "available",
                "claimed",
                "recovered"
            ],
            default: "available"
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

itemSchema.index({ type: 1, status: 1 });
itemSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("Item", itemSchema);
