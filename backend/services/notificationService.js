
const Notification = require("../models/Notification");

const createNotification = async ({
    recipient,
    type,
    message,
    match,
    claim,
    session
}) => {

    const referenceId = match || claim;

    const dedupeKey =
        `${recipient}:${type}:${referenceId}`;

    const notification =
        await Notification.findOneAndUpdate(
            { dedupeKey },

            {
                $setOnInsert: {
                    recipient,
                    type,
                    message,
                    match,
                    claim,
                    dedupeKey,
                    isRead: false
                }
            },

            {
                upsert: true,
                new: true,
                runValidators: true,
                session
            }
        );

    return notification;
};

module.exports = {
    createNotification
};
