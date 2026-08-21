const Conversation = require("../models/conversationModel");
const Listing = require("../models/listingModel");
const Message = require("../models/messageModel");
const mongoose = require("mongoose");

// POST /api/conversations/listing/:listingId
exports.startConversation = async (req, res) => {
    try {
        const buyerId = req.user.userId;
        const listingId = req.params.listingId;

        if (!mongoose.Types.ObjectId.isValid(listingId)) {
            return res.status(400).json({
                message: "Invalid listing ID"
            });
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        // Prevent seller from chatting with themselves
        if (listing.seller.toString() === buyerId) {
            return res.status(400).json({
                message: "You cannot start a chat with yourself"
            });
        }

        // Find existing conversation between the buyer and the seller for this listing
        let conversation = await Conversation.findOne({
            listing: listingId,
            participants: { $all: [buyerId, listing.seller.toString()] }
        });

        if (!conversation) {
            conversation = new Conversation({
                participants: [buyerId, listing.seller.toString()],
                listing: listingId
            });
            await conversation.save();
        }

        return res.status(200).json({
            conversation
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/conversations
exports.getMyConversations = async (req, res) => {
    try {
        const userId = req.user.userId;

        const rawConversations = await Conversation.find({
            participants: userId
        })
        .populate("listing", "title images")
        .populate("participants", "name");

        const conversations = [];
        for (const conv of rawConversations) {
            const lastMessage = await Message.findOne({ conversation: conv._id })
                .sort({ createdAt: -1 })
                .select("content createdAt");

            conversations.push({
                _id: conv._id,
                listing: conv.listing,
                participants: conv.participants,
                lastMessage: lastMessage || null,
                updatedAt: lastMessage ? lastMessage.createdAt : conv.updatedAt
            });
        }

        // Sort newest activity first (based on last message date or conversation creation date)
        conversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        return res.status(200).json({
            conversations
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};
