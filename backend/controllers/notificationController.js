
const Notification = require("../models/Notification");


// Get logged-in user's notifications
const getNotifications = async (req, res, next) => {

    try {

        const notifications = await Notification.find({
            recipient: req.user._id
        })
        .sort({ createdAt: -1 })
        .limit(100);

        const unreadCount =
            await Notification.countDocuments({
                recipient: req.user._id,
                isRead: false
            });

        res.status(200).json({
            success: true,
            unreadCount,
            notifications
        });

    } catch (error) {
        next(error);
    }
};


// Mark one notification as read
const markAsRead = async (req, res, next) => {

    try {

        const notification =
            await Notification.findOneAndUpdate(
                {
                    _id: req.params.id,
                    recipient: req.user._id
                },
                {
                    isRead: true
                },
                {
                    new: true
                }
            );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            notification
        });

    } catch (error) {
        next(error);
    }
};


// Mark all notifications as read
const markAllAsRead = async (req, res, next) => {

    try {

        await Notification.updateMany(
            {
                recipient: req.user._id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead
};
