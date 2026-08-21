const Review = require("../models/reviewModel");
const Listing = require("../models/listingModel");
const Reservation = require("../models/reservationModel");
const mongoose = require("mongoose");
const createNotification = require("../utils/createNotification");

// POST /api/reviews/:listingId
exports.createReview = async (req, res) => {
    try {
        const buyerId = req.user.userId;
        const listingId = req.params.listingId;
        const { rating, comment } = req.body;

        if (!mongoose.Types.ObjectId.isValid(listingId)) {
            return res.status(400).json({
                message: "Invalid listing ID"
            });
        }

        // Validate rating: Only 1, 2, 3, 4, 5 allowed (strings/floats/out-of-range should fail)
        if (![1, 2, 3, 4, 5].includes(Number(rating)) || !Number.isInteger(Number(rating))) {
            return res.status(400).json({
                message: "Invalid rating"
            });
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        // Check that buyer !== seller
        if (buyerId === listing.seller.toString()) {
            return res.status(403).json({
                message: "You cannot review your own listing"
            });
        }

        // Check if buyer has a COMPLETED reservation for this listing
        const reservation = await Reservation.findOne({
            listing: listingId,
            buyer: buyerId,
            status: "COMPLETED"
        });

        if (!reservation) {
            return res.status(403).json({
                message: "No completed reservation found for this listing"
            });
        }

        // Check if the buyer has already reviewed this listing
        const reviewExists = await Review.findOne({
            buyer: buyerId,
            listing: listingId
        });
        if (reviewExists) {
            return res.status(409).json({
                message: "You have already reviewed this listing"
            });
        }

        const review = new Review({
            buyer: buyerId,
            seller: listing.seller,
            listing: listingId,
            rating,
            comment
        });

        await review.save();

        await createNotification({
            recipient: listing.seller,
            type: "NEW_REVIEW",
            message: `You have received a new review for ${listing.title}.`,
            reservation: reservation._id,
            listing: listing._id
        });

        return res.status(201).json({
            message: "Review created successfully",
            review
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this listing"
            });
        }
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/reviews/seller/:sellerId
exports.getSellerReviews = async (req, res) => {
    try {
        const sellerId = req.params.sellerId;
        if (!mongoose.Types.ObjectId.isValid(sellerId)) {
            return res.status(400).json({
                message: "Invalid seller ID"
            });
        }

        const reviews = await Review.find({ seller: sellerId })
            .populate("buyer", "name department")
            .populate("listing", "title");

        return res.status(200).json({
            reviews
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// GET /api/reviews/seller/:sellerId/summary
exports.getSellerRatingSummary = async (req, res) => {
    try {
        const sellerId = req.params.sellerId;
        if (!mongoose.Types.ObjectId.isValid(sellerId)) {
            return res.status(400).json({
                message: "Invalid seller ID"
            });
        }

        const summary = await Review.aggregate([
            {
                $match: {
                    seller: new mongoose.Types.ObjectId(sellerId)
                }
            },
            {
                $group: {
                    _id: "$seller",
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);

        if (summary.length === 0) {
            return res.status(200).json({
                averageRating: 0,
                totalReviews: 0
            });
        }

        const averageRating = Math.round(summary[0].averageRating * 10) / 10;

        return res.status(200).json({
            averageRating,
            totalReviews: summary[0].totalReviews
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// PUT /api/reviews/:id
exports.updateReview = async (req, res) => {
    try {
        const reviewId = req.params.id;
        const userId = req.user.userId;
        const { rating, comment } = req.body;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        if (rating !== undefined) {
            if (![1, 2, 3, 4, 5].includes(Number(rating)) || !Number.isInteger(Number(rating))) {
                return res.status(400).json({
                    message: "Invalid rating"
                });
            }
        }

        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        if (review.buyer.toString() !== userId) {
            return res.status(403).json({
                message: "You can only edit your own reviews"
            });
        }

        if (rating !== undefined) review.rating = rating;
        if (comment !== undefined) review.comment = comment;

        await review.save();

        return res.status(200).json({
            message: "Review updated successfully",
            review
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

// DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
    try {
        const reviewId = req.params.id;
        const userId = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        if (review.buyer.toString() !== userId) {
            return res.status(403).json({
                message: "You can only delete your own reviews"
            });
        }

        await Review.findByIdAndDelete(reviewId);

        return res.status(200).json({
            message: "Review deleted successfully"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};
