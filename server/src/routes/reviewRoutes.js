const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/:listingId", authMiddleware, reviewController.createReview);
router.get("/seller/:sellerId", reviewController.getSellerReviews);
router.get("/seller/:sellerId/summary", reviewController.getSellerRatingSummary);
router.put("/:id", authMiddleware, reviewController.updateReview);
router.delete("/:id", authMiddleware, reviewController.deleteReview);

module.exports = router;
