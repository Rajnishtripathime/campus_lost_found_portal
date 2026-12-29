
const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema(
    {
        match: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
            required: true,
            unique: true
        },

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

        claimant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        finder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        evidence: {
            type: String,
            required: true,
            trim: true,
            minlength: 20,
            maxlength: 2000
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
                "recovered"
            ],
            default: "pending"
        },

        reviewMessage: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        reviewedAt: {
            type: Date
        },

        recoveredAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

claimSchema.index({
    claimant: 1,
    createdAt: -1
});

claimSchema.index({
    finder: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "Claim",
    claimSchema
);
