
const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
    {
        lostItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },

        foundItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },

        scores: {

            imageToImage: {
                type: Number,
                default: null
            },

            textToImage: {
                type: Number,
                default: null
            },

            imageToText: {
                type: Number,
                default: null
            },

            category: Number,

            location: Number,

            date: Number
        },

        finalScore: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        },

        status: {
            type: String,
            enum: [
                "suggested",
                "accepted",
                "rejected"
            ],
            default: "suggested"
        }
    },

    {
        timestamps: true
    }
);

matchSchema.index(
    {
        lostItem: 1,
        foundItem: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "Match",
    matchSchema
);
