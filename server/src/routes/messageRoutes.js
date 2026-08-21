const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messageController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/:conversationId/messages", authMiddleware, messageController.getMessageHistory);
router.post("/:conversationId/messages", authMiddleware, messageController.sendMessage);
router.patch("/:conversationId/read", authMiddleware, messageController.markMessagesAsRead);

module.exports = router;
