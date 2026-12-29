
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: [
                "match_found",
                "claim_received",
                "claim_approved",
                "claim_rejected",
                "item_recovered"
            ],
            required: true
        },

        message: {
            type: String,
            required: true
        },

        match: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match"
        },

        claim: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Claim"
        },

        isRead: {
            type: Boolean,
            default: false
        },

        dedupeKey: {
            type: String,
            required: true,
            unique: true
        }
    },
    {
        timestamps: true
    }
);

notificationSchema.index({
    recipient: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "Notification",
    notificationSchema
);
