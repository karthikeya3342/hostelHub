const express = require("express");
const router = express.Router();
const reservationController = require("../controllers/reservationController");
const authMiddleware = require("../middleware/authMiddleware");


router.post("/:listingId",authMiddleware,reservationController.createReservation);
router.get("/my",authMiddleware,reservationController.myReservations);
router.get("/listing/:listingId",authMiddleware, reservationController.getListingReservationRequests);
router.patch("/:id/accept", authMiddleware, reservationController.acceptReservation);
router.patch("/:id/reject",authMiddleware,reservationController.rejectReservation);
router.patch("/:id/cancel",authMiddleware,reservationController.cancelReservation);
router.patch("/:id/complete",authMiddleware,reservationController.completeReservation);
router.patch("/:id/cancel-deal",authMiddleware,reservationController.cancelDeal);

module.exports = router;