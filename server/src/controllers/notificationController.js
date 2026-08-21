const Notification = require("../models/notificationModel");
const mongoose = require("mongoose");

// GET /api/notifications
exports.getMyNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const notifications = await Notification.find({ recipient: userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            notifications
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PATCH /api/notifications/:id/read
exports.markAsRead = async (req, res) => {
    try {
        const notificationId = req.params.id;
        const userId = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const notification = await Notification.findById(notificationId);
        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        if (notification.recipient.toString() !== userId) {
            return res.status(403).json({
                message: "You cannot mark someone else's notification as read"
            });
        }

        notification.isRead = true;
        await notification.save();

        return res.status(200).json({
            message: "Notification marked as read",
            notification
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PATCH /api/notifications/read-all
exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.userId;

        await Notification.updateMany(
            { recipient: userId, isRead: false },
            { $set: { isRead: true } }
        );

        return res.status(200).json({
            message: "All notifications marked as read"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};
