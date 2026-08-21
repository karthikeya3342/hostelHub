const express = require("express");
const router = express.Router();
const conversationController = require("../controllers/conversationController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/listing/:listingId", authMiddleware, conversationController.startConversation);
router.get("/", authMiddleware, conversationController.getMyConversations);

module.exports = router;
