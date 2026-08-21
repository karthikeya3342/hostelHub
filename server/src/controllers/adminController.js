const User = require("../models/userModel");
const Listing = require("../models/listingModel");
const Reservation = require("../models/reservationModel");
const Report = require("../models/reportModel");
const mongoose = require("mongoose");

// GET /api/admin/stats
exports.getAdminStats = async (req, res) => {
    try {
        const users = await User.countDocuments();
        const activeUsers = await User.countDocuments({ status: "ACTIVE" });
        const suspendedUsers = await User.countDocuments({ status: "SUSPENDED" });

        const activeListings = await Listing.countDocuments({ status: "ACTIVE" });
        const reservedListings = await Listing.countDocuments({ status: "RESERVED" });
        const soldListings = await Listing.countDocuments({ status: "SOLD" });

        const pendingReservations = await Reservation.countDocuments({ status: "PENDING" });
        const completedDeals = await Reservation.countDocuments({ status: "COMPLETED" });

        const pendingReports = await Report.countDocuments({ status: "PENDING" });

        return res.status(200).json({
            users,
            activeUsers,
            suspendedUsers,
            activeListings,
            reservedListings,
            soldListings,
            pendingReservations,
            completedDeals,
            pendingReports
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/admin/reports
exports.getAdminReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate("reporter", "name email")
            .populate({
                path: "listing",
                select: "title seller",
                populate: {
                    path: "seller",
                    select: "name email"
                }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            reports
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PATCH /api/admin/reports/:id
exports.updateReportStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const reportId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(reportId)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const validStatuses = ["PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const report = await Report.findById(reportId);
        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        report.status = status;
        await report.save();

        return res.status(200).json({
            message: "Report status updated successfully",
            report
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/admin/listings
exports.getAdminListings = async (req, res) => {
    try {
        const listings = await Listing.find()
            .populate("seller", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            listings
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PATCH /api/admin/listings/:id/status
exports.updateListingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const listingId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(listingId)) {
            return res.status(400).json({
                message: "Invalid listing ID"
            });
        }

        const validStatuses = ["ACTIVE", "RESERVED", "SOLD", "EXPIRED", "REMOVED"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        listing.status = status;
        await listing.save();

        return res.status(200).json({
            message: "Listing status updated successfully",
            listing
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// DELETE /api/admin/listings/:id
exports.deleteListing = async (req, res) => {
    try {
        const listingId = req.params.id;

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

        await Listing.findByIdAndDelete(listingId);

        return res.status(204).send();
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/admin/users
exports.getAdminUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        return res.status(200).json({
            users
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PATCH /api/admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const userId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const validStatuses = ["ACTIVE", "SUSPENDED"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.status = status;
        await user.save();

        return res.status(200).json({
            message: "User status updated successfully",
            user
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};
