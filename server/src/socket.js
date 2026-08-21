const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Conversation = require("./models/conversationModel");
const Message = require("./models/messageModel");

// Simple cookie parser helper
function parseCookies(cookieHeader) {
    const list = {};
    if (!cookieHeader) return list;
    cookieHeader.split(';').forEach(cookie => {
        let parts = cookie.split('=');
        list[parts.shift().trim()] = decodeURIComponent(parts.join('='));
    });
    return list;
}

module.exports = (io) => {
    // Middleware for authorization during handshake
    io.use(async (socket, next) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie;
            const cookies = parseCookies(cookieHeader);
            const token = cookies.token;
            if (!token) {
                return next(new Error("Authentication required"));
            }

            const secret = process.env.JWT_SECRET;
            if (!secret) {
                console.error("Missing JWT_SECRET in socket authorization");
                return next(new Error("Server configuration error"));
            }

            const payload = jwt.verify(token, secret);
            socket.user = {
                userId: payload.userId,
                role: payload.role
            };
            next();
        } catch (err) {
            console.error("Socket authorization error:", err);
            return next(new Error("Authentication failed"));
        }
    });

    io.on("connection", (socket) => {
        console.log(`User connected to Socket.IO: ${socket.user.userId}`);

        // Event: Join Room
        socket.on("join_conversation", async (data) => {
            try {
                const { conversationId } = data;
                if (!mongoose.Types.ObjectId.isValid(conversationId)) {
                    return socket.emit("error_msg", "Invalid conversation ID");
                }

                const conversation = await Conversation.findById(conversationId);
                if (!conversation) {
                    return socket.emit("error_msg", "Conversation not found");
                }

                // Security check: Only participants can join the room
                if (!conversation.participants.includes(socket.user.userId)) {
                    return socket.emit("error_msg", "Forbidden: You are not a participant in this conversation");
                }

                socket.join(conversationId);
                console.log(`User ${socket.user.userId} joined room: ${conversationId}`);
            } catch (err) {
                console.error("Error joining conversation room:", err);
                socket.emit("error_msg", "Failed to join conversation room");
            }
        });

        // Event: Send Message (real-time chat with DB saving)
        socket.on("send_message", async (data) => {
            try {
                const { conversationId, content } = data;

                if (!content || content.trim() === "") {
                    return socket.emit("error_msg", "Message content cannot be empty");
                }

                if (!mongoose.Types.ObjectId.isValid(conversationId)) {
                    return socket.emit("error_msg", "Invalid conversation ID");
                }

                const conversation = await Conversation.findById(conversationId);
                if (!conversation) {
                    return socket.emit("error_msg", "Conversation not found");
                }

                // Security check: Only participants can send messages
                if (!conversation.participants.includes(socket.user.userId)) {
                    return socket.emit("error_msg", "Forbidden: You are not a participant in this conversation");
                }

                // Save message to Database
                const message = new Message({
                    conversation: conversationId,
                    sender: socket.user.userId,
                    content
                });
                await message.save();

                // Broadcast to all clients inside the conversation room
                io.to(conversationId).emit("receive_message", message);
            } catch (err) {
                console.error("Error processing sent socket message:", err);
                socket.emit("error_msg", "Failed to send message");
            }
        });

        socket.on("disconnect", () => {
            console.log(`User disconnected from Socket.IO: ${socket.user.userId}`);
        });
    });
};
