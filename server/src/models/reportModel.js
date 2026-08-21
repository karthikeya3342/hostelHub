const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reportSchema = new Schema({
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    listing: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Listing",
        required: true
    },
    reason: {
        type: String,
        enum: [
            "FRAUD",
            "INAPPROPRIATE_CONTENT",
            "MISLEADING_INFORMATION",
            "DUPLICATE_LISTING",
            "PROHIBITED_ITEM",
            "OTHER"
        ],
        required: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"],
        default: "PENDING"
    }
}, {
    timestamps: true
});

// Ensure a user cannot repeatedly report the same listing
reportSchema.index({ reporter: 1, listing: 1 }, { unique: true });

const Report = mongoose.model("Report", reportSchema);

module.exports = Report;
