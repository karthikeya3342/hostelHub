const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    passwordHash: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    year: {
        type: Number,
        required: true
    },

    hostel: {
        type: String,
        required: true
    },

    phone: {
        type: String
    },

    avatar: {
        type: String
    },

    role: {
        type: String,
        enum: ["STUDENT", "MODERATOR", "ADMIN"],
        default: "STUDENT"
    },

    status: {
        type: String,
        enum: ["ACTIVE", "SUSPENDED"],
        default: "ACTIVE"
    }
}, {
    timestamps: true
});

const User = mongoose.model('User',userSchema);


module.exports= User;