const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const notificationSchema = new Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        enum: [
            "NEW_RESERVATION",
            "RESERVATION_ACCEPTED",
            "RESERVATION_REJECTED",
            "RESERVATION_CANCELLED",
            "DEAL_COMPLETED",
            "DEAL_CANCELLED",
            "NEW_REVIEW",
            "NEW_REPORT"
        ],
        required: true
    },
    message: {
        type: String,
        required: true
    },
    reservation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reservation"
    },
    listing: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Listing"
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
