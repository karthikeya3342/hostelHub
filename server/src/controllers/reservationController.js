const Reservation = require("../models/reservationModel");
const Listing = require("../models/listingModel");
const mongoose = require("mongoose");
const createNotification = require("../utils/createNotification");

exports.createReservation = async (req, res) => {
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
        if (listing.status !== "ACTIVE") {
            return res.status(409).json({
                message: "Listing is not available for reservation"
            });
        }
        if (buyerId === listing.seller.toString()) {
            return res.status(403).json({
                message: "You cannot reserve your own listing"
            });
        }
        const reservationExists = await Reservation.findOne({
            listing: listingId,
            buyer: buyerId,
            status: "PENDING"
        });
        if (reservationExists) {
            return res.status(409).json({
                message: "You already have a pending reservation for this listing"
            });
        }
        const reservation = new Reservation({
            listing: listingId,
            buyer: buyerId
        });
        await reservation.save();

        await createNotification({
            recipient: listing.seller,
            type: "NEW_RESERVATION",
            message: `Someone has requested your listing: ${listing.title}`,
            reservation: reservation._id,
            listing: listing._id
        });

        return res.status(201).json({
            message: "Reservation request sent successfully",
            reservation
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

exports.myReservations = async (req, res) => {
    try {
        const userId = req.user.userId;
        const allReservations = await Reservation
            .find({ buyer: userId })
            .populate("listing", "title price condition location images status");
        return res.status(200).json({
            reservations: allReservations
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

exports.getListingReservationRequests = async (req, res) => {
    try {
        const listingId = req.params.listingId;
        const userId = req.user.userId;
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
        if (userId !== listing.seller.toString()) {
            return res.status(403).json({
                message: "You are not the seller of this listing"
            });
        }
        const allReservations = await Reservation
            .find({ listing: listingId })
            .populate("buyer", "name email department year hostel avatar")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            reservations: allReservations
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

exports.acceptReservation = async (req, res) => {
    let session;
    try {
        const reservationId = req.params.id;
        const userId = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(reservationId)) {
            return res.status(400).json({
                message: "Invalid reservation ID"
            });
        }

        session = await mongoose.startSession();
        session.startTransaction();

        const reservation = await Reservation
            .findById(reservationId)
            .session(session)
            .populate("listing");

        if (!reservation) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({
                message: "Reservation not found"
            });
        }
        const listing = reservation.listing;
        if (userId !== listing.seller.toString()) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({
                message: "Only the seller can accept this reservation"
            });
        }
        if (reservation.status !== "PENDING") {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({
                message: "Only pending reservations can be accepted"
            });
        }
        if (listing.status !== "ACTIVE") {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({
                message: "Listing is no longer available"
            });
        }
        reservation.status = "ACCEPTED";
        await reservation.save({ session });
        listing.status = "RESERVED";
        await listing.save({ session });
        await Reservation.updateMany(
            {
                listing: listing._id,
                _id: { $ne: reservation._id },
                status: "PENDING"
            },
            {
                $set: { status: "REJECTED" }
            },
            { session }
        );

        await createNotification({
            recipient: reservation.buyer,
            type: "RESERVATION_ACCEPTED",
            message: `Your reservation request for ${listing.title} was accepted!`,
            reservation: reservation._id,
            listing: listing._id
        }, { session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({
            message: "Reservation accepted successfully",
            reservation
        });
    } catch (err) {
        console.error(err);
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        return res.status(500).json({
            message: "Server error"
        });
    }
};

exports.rejectReservation = async (req, res) => {
    try {
        const reservationId = req.params.id;
        const userId = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(reservationId)) {
            return res.status(400).json({
                message: "Invalid reservation ID"
            });
        }
        const reservation = await Reservation
            .findById(reservationId)
            .populate("listing");
        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }
        const listing = reservation.listing;
        if (userId !== listing.seller.toString()) {
            return res.status(403).json({
                message: "Only the seller can reject this reservation"
            });
        }
        if (reservation.status !== "PENDING") {
            return res.status(409).json({
                message: "Only pending reservations can be rejected"
            });
        }
        reservation.status = "REJECTED";
        await reservation.save();

        await createNotification({
            recipient: reservation.buyer,
            type: "RESERVATION_REJECTED",
            message: `Your reservation request for ${listing.title} was rejected.`,
            reservation: reservation._id,
            listing: listing._id
        });

        return res.status(200).json({
            message: "Reservation rejected successfully",
            reservation
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};


exports.cancelReservation = async (req, res) => {
    try {
        const reservationId = req.params.id;
        const userId = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(reservationId)) {
            return res.status(400).json({
                message: "Invalid reservation ID"
            });
        }
        const reservation = await Reservation.findById(reservationId).populate("listing");
        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }
        if (reservation.buyer.toString() !== userId) {
            return res.status(403).json({
                message: "You can only cancel your own reservation"
            });
        }
        if (reservation.status !== "PENDING") {
            return res.status(409).json({
                message: "Only pending reservations can be cancelled"
            });
        }
        reservation.status = "CANCELLED";
        await reservation.save();

        await createNotification({
            recipient: reservation.listing.seller,
            type: "RESERVATION_CANCELLED",
            message: `A reservation request for your listing ${reservation.listing.title} was cancelled.`,
            reservation: reservation._id,
            listing: reservation.listing._id
        });

        return res.status(200).json({
            message: "Reservation cancelled successfully",
            reservation
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

exports.completeReservation = async (req, res) => {
    let session;
    try {
        const reservationId = req.params.id;
        const userId = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(reservationId)) {
            return res.status(400).json({
                message: "Invalid reservation ID"
            });
        }

        session = await mongoose.startSession();
        session.startTransaction();

        const reservation = await Reservation
            .findById(reservationId)
            .session(session)
            .populate("listing");

        if (!reservation) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({
                message: "Reservation not found"
            });
        }
        const listing = reservation.listing;
        if (listing.seller.toString() !== userId) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({
                message: "Only the seller can complete this reservation"
            });
        }
        if (reservation.status !== "ACCEPTED") {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({
                message: "Only accepted reservations can be completed"
            });
        }
        if (listing.status !== "RESERVED") {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({
                message: "Listing is not currently reserved"
            });
        }
        reservation.status = "COMPLETED";
        listing.status = "SOLD";
        await reservation.save({ session });
        await listing.save({ session });

        await createNotification({
            recipient: reservation.buyer,
            type: "DEAL_COMPLETED",
            message: `The deal for ${listing.title} has been completed successfully!`,
            reservation: reservation._id,
            listing: listing._id
        }, { session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({
            message: "Deal completed successfully",
            reservation
        });
    } catch (err) {
        console.error(err);
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        return res.status(500).json({
            message: "Server error"
        });
    }
};
exports.cancelDeal = async (req, res) => {
    let session;
    try {
        const reservationId = req.params.id;
        const userId = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(reservationId)) {
            return res.status(400).json({
                message: "Invalid reservation ID"
            });
        }

        session = await mongoose.startSession();
        session.startTransaction();

        const reservation = await Reservation
            .findById(reservationId)
            .session(session)
            .populate("listing");

        if (!reservation) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({
                message: "Reservation not found"
            });
        }
        const listing = reservation.listing;
        if (listing.seller.toString() !== userId) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({
                message: "Only the seller can cancel this reservation"
            });
        }
        if (reservation.status !== "ACCEPTED") {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({
                message: "Only accepted reservations can be cancelled"
            });
        }
        if (listing.status !== "RESERVED") {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({
                message: "Listing is not currently reserved"
            });
        }
        reservation.status = "CANCELLED";
        listing.status = "ACTIVE";
        await reservation.save({ session });
        await listing.save({ session });

        await createNotification({
            recipient: reservation.buyer,
            type: "DEAL_CANCELLED",
            message: `The deal for ${listing.title} was cancelled.`,
            reservation: reservation._id,
            listing: listing._id
        }, { session });

        await session.commitTransaction();
        session.endSession();

        return res.status(200).json({
            message: "Deal cancelled successfully",
            reservation
        });
    } catch (err) {
        console.error(err);
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        return res.status(500).json({
            message: "Server error"
        });
    }
};