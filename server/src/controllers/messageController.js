const Conversation = require("../models/conversationModel");
const Message = require("../models/messageModel");
const mongoose = require("mongoose");

// GET /api/conversations/:conversationId/messages
exports.getMessageHistory = async (req, res) => {
    try {
        const conversationId = req.params.conversationId;
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 30;
        const skip = (page - 1) * limit;

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        // Security check: Only participants can access
        if (!conversation.participants.includes(userId)) {
            return res.status(403).json({
                message: "Forbidden: You are not a participant in this conversation"
            });
        }

        const total = await Message.countDocuments({ conversation: conversationId });
        const messages = await Message.find({ conversation: conversationId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // Reverse to display chronologically (oldest to newest)
        messages.reverse();

        return res.status(200).json({
            messages,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// POST /api/conversations/:conversationId/messages (fallback/testing route)
exports.sendMessage = async (req, res) => {
    try {
        const conversationId = req.params.conversationId;
        const userId = req.user.userId;
        const { content } = req.body;

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "Message content cannot be empty"
            });
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        // Security check: Only participants can send messages
        if (!conversation.participants.includes(userId)) {
            return res.status(403).json({
                message: "Forbidden: You are not a participant in this conversation"
            });
        }

        const message = new Message({
            conversation: conversationId,
            sender: userId,
            content
        });

        await message.save();

        // If Socket.IO is attached, emit to real-time room
        const io = req.app.get("io");
        if (io) {
            io.to(conversationId).emit("receive_message", message);
        }

        return res.status(201).json({
            message
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PATCH /api/conversations/:conversationId/read
exports.markMessagesAsRead = async (req, res) => {
    try {
        const conversationId = req.params.conversationId;
        const userId = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        // Security check: Only participants can read
        if (!conversation.participants.includes(userId)) {
            return res.status(403).json({
                message: "Forbidden: You are not a participant in this conversation"
            });
        }

        // Mark all messages from the OTHER participant as read
        await Message.updateMany(
            {
                conversation: conversationId,
                sender: { $ne: userId },
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        return res.status(200).json({
            message: "Messages marked as read"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};
