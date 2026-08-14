const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
    seller: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        enum: [
            "BOOKS",
            "ELECTRONICS",
            "ACADEMIC_EQUIPMENT",
            "FURNITURE",
            "CYCLES",
            "SPORTS",
            "HOSTEL_ITEMS",
            "CLOTHING",
            "ACCESSORIES",
            "MISCELLANEOUS"
        ],
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    condition: {
        type: String,
        enum: ["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"],
        required: true
    },

    images: {
        type: [String],
        default: []
    },

    location: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        enum: ["SALE"],
        default: "SALE"
    },

    status: {
        type: String,
        enum: ["ACTIVE", "RESERVED", "SOLD", "EXPIRED", "REMOVED"],
        default: "ACTIVE"
    }
}, {
    timestamps: true
});

const Listing = mongoose.model('Listing',listingSchema);

module.exports=Listing;