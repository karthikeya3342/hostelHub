const Report = require("../models/reportModel");
const Listing = require("../models/listingModel");
const User = require("../models/userModel");
const createNotification = require("../utils/createNotification");
const mongoose = require("mongoose");

// POST /api/reports/listing/:listingId
exports.createReport = async (req, res) => {
    try {
        const reporterId = req.user.userId;
        const listingId = req.params.listingId;
        const { reason, description } = req.body;

        if (!mongoose.Types.ObjectId.isValid(listingId)) {
            return res.status(400).json({
                message: "Invalid listing ID"
            });
        }

        const validReasons = [
            "FRAUD",
            "INAPPROPRIATE_CONTENT",
            "MISLEADING_INFORMATION",
            "DUPLICATE_LISTING",
            "PROHIBITED_ITEM",
            "OTHER"
        ];
        if (!validReasons.includes(reason)) {
            return res.status(400).json({
                message: "Invalid report reason"
            });
        }

        if (!description || typeof description !== "string" || description.trim() === "") {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        // User isn't reporting their own listing
        if (listing.seller.toString() === reporterId) {
            return res.status(400).json({
                message: "You cannot report your own listing"
            });
        }

        // Has this user already reported this listing?
        const reportExists = await Report.findOne({
            reporter: reporterId,
            listing: listingId
        });
        if (reportExists) {
            return res.status(409).json({
                message: "You have already reported this listing"
            });
        }

        const report = new Report({
            reporter: reporterId,
            listing: listingId,
            reason,
            description
        });

        await report.save();

        // Notify admins
        try {
            const admins = await User.find({ role: "ADMIN" });
            for (const admin of admins) {
                await createNotification({
                    recipient: admin._id,
                    type: "NEW_REPORT",
                    message: `A new report has been filed for listing: "${listing.title}"`,
                    listing: listing._id
                });
            }
        } catch (notifErr) {
            console.error("Failed to notify admins of new report:", notifErr);
        }

        return res.status(201).json({
            message: "Report submitted successfully",
            report
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: "You have already reported this listing"
            });
        }
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/reports/my
exports.getMyReports = async (req, res) => {
    try {
        const userId = req.user.userId;
        const reports = await Report.find({ reporter: userId })
            .populate("listing", "title")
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
