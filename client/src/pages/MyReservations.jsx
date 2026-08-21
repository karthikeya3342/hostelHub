import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { ClipboardList, Star, Trash2, ShieldAlert, Loader2, Sparkles, StarHalf, MessageSquarePlus, X } from "lucide-react";

const MyReservations = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [msg, setMsg] = useState("");

    // Review modal state
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewTargetListingId, setReviewTargetListingId] = useState("");
    const [reviewData, setReviewData] = useState({ rating: 5, comment: "" });
    const [reviewError, setReviewError] = useState("");

    const fetchReservations = async () => {
        try {
            const res = await api.get("/reservations/my");
            setReservations(res.data.reservations);
        } catch (err) {
            console.error("Error fetching my reservations:", err);
            setError("Failed to fetch reservations.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReservations();
    }, []);

    const handleCancelReservation = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this reservation request?")) return;

        setActionLoading(true);
        setError("");
        setMsg("");
        try {
            await api.patch(`/reservations/${id}/cancel`);
            setMsg("Reservation request cancelled.");
            fetchReservations();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to cancel reservation");
        } finally {
            setActionLoading(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setReviewError("");
        if (!reviewData.comment.trim()) {
            setReviewError("Please write a comment for the review");
            return;
        }

        try {
            await api.post(`/reviews/${reviewTargetListingId}`, {
                rating: Number(reviewData.rating),
                comment: reviewData.comment
            });
            setShowReviewModal(false);
            setReviewData({ rating: 5, comment: "" });
            setMsg("Review submitted successfully!");
            fetchReservations();
        } catch (err) {
            setReviewError(err.response?.data?.message || "Failed to submit review");
        }
    };

    if (loading) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fff8f5]">
                <Loader2 size={36} className="animate-spin text-orange-500 mb-2 stroke-[3]" />
                <p className="text-xs font-black uppercase tracking-wider">Loading reservations...</p>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#fff8f5] px-4 md:px-6 py-8 flex flex-col items-center text-left" style={{ fontFamily: "Inter, sans-serif" }}>
            <div className="w-full max-w-5xl neo-container p-6 md:p-10 bg-white">
                
                <div className="flex items-center space-x-3 mb-8 text-left">
                    <div className="p-3 bg-orange-500 border-3 border-black text-white shadow-[2px_2px_0px_0px_#000] rounded-xl">
                        <ClipboardList size={24} className="stroke-[2.5]" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black uppercase text-black tracking-tight m-0">My Purchases</h2>
                        <p className="text-gray-500 text-xs font-bold uppercase mt-1">Track items you have requested to buy and leave reviews</p>
                    </div>
                </div>

                {error && (
                    <div className="mb-6 p-4 border-3 border-black bg-red-100 text-red-700 font-bold text-xs uppercase">
                        {error}
                    </div>
                )}

                {msg && (
                    <div className="mb-6 p-4 border-3 border-black bg-green-100 text-green-800 font-bold text-xs uppercase">
                        {msg}
                    </div>
                )}

                {reservations.length === 0 ? (
                    <div className="text-center py-16 border-3 border-black bg-[#fffcf9] rounded-2xl shadow-[4px_4px_0px_0px_#000]">
                        <ClipboardList size={48} className="mx-auto text-black mb-4 stroke-[2.5]" />
                        <h4 className="font-black text-black text-lg uppercase">No purchases requested yet</h4>
                        <p className="text-gray-500 text-xs font-bold uppercase mt-2 max-w-sm mx-auto">
                            Head over to the Marketplace and request to buy item listings you need.
                        </p>
                        <Link
                            to="/"
                            className="mt-6 neo-btn-primary px-6 py-3 text-xs font-black uppercase"
                        >
                            Browse Marketplace
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {reservations.map(res => {
                            const isAvailable = !!res.listing;
                            return (
                                <div
                                    key={res._id}
                                    className="border-4 border-black flex flex-col md:flex-row bg-white rounded-2xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] transition-all overflow-hidden"
                                >
                                    {/* Listing Image Preview */}
                                    <div className="w-full md:w-48 aspect-square md:aspect-auto bg-gray-50 relative shrink-0 border-b-3 md:border-b-0 md:border-r-3 border-black overflow-hidden">
                                        {isAvailable && res.listing.images && res.listing.images.length > 0 ? (
                                            <img src={res.listing.images[0]} alt={res.listing.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-black">
                                                <ClipboardList size={32} strokeWidth={2} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Body details */}
                                    <div className="p-6 flex flex-col justify-between grow text-left">
                                        <div>
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                                {isAvailable ? (
                                                    <Link to={`/listing/${res.listing._id}`} className="font-black text-lg uppercase text-black hover:text-orange-500 transition-colors leading-tight">
                                                        {res.listing.title}
                                                    </Link>
                                                ) : (
                                                    <span className="font-black text-lg uppercase text-gray-400">
                                                        Item No Longer Available
                                                    </span>
                                                )}
                                                <span className={`px-2.5 py-1 border-2 border-black text-xs font-black uppercase tracking-wider self-start sm:self-auto shadow-[2px_2px_0px_0px_#000] rounded-lg ${
                                                    res.status === "PENDING" ? "bg-yellow-400 text-black" :
                                                    res.status === "ACCEPTED" ? "bg-orange-500 text-white" :
                                                    res.status === "COMPLETED" ? "bg-green-400 text-black" : "bg-red-500 text-white"
                                                }`}>
                                                    {res.status}
                                                </span>
                                            </div>

                                            <p className="text-base font-black text-black mb-1">₹{isAvailable ? res.listing.price.toLocaleString() : "0"}</p>
                                            <p className="text-xs font-bold uppercase text-gray-400 leading-tight mb-4">
                                                Location: {isAvailable ? res.listing.location : "N/A"} • Condition: {isAvailable && res.listing.condition ? res.listing.condition.replace("_", " ") : "N/A"}
                                            </p>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center space-x-3 pt-4 border-t-2 border-black">
                                            {res.status === "PENDING" && (
                                                <button
                                                    onClick={() => handleCancelReservation(res._id)}
                                                    disabled={actionLoading}
                                                    className="neo-btn-secondary px-4 py-2 text-xs font-black uppercase bg-red-100 hover:bg-red-200"
                                                >
                                                    <Trash2 size={12} className="stroke-[2.5]" />
                                                    <span>Cancel Request</span>
                                                </button>
                                            )}

                                            {res.status === "COMPLETED" && isAvailable && (
                                                <button
                                                    onClick={() => {
                                                        setReviewTargetListingId(res.listing._id);
                                                        setShowReviewModal(true);
                                                    }}
                                                    className="neo-btn-primary px-4 py-2 text-xs font-black uppercase"
                                                >
                                                    <MessageSquarePlus size={14} className="stroke-[2.5]" />
                                                    <span>Leave a Review</span>
                                                </button>
                                            )}
                                            
                                            {isAvailable && (
                                                <Link
                                                    to={`/listing/${res.listing._id}`}
                                                    className="neo-btn-secondary px-4 py-2 text-xs font-black uppercase"
                                                >
                                                    View Details
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Leave Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="w-full max-w-md bg-white border-4 border-black p-6 relative shadow-[8px_8px_0px_0px_#000] rounded-2xl">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b-2 border-black">
                            <h4 className="font-black text-xl text-black uppercase tracking-tight flex items-center space-x-2">
                                <Star className="text-orange-500 fill-orange-500 stroke-[2.5]" />
                                <span>Leave a Review</span>
                            </h4>
                            <button onClick={() => setShowReviewModal(false)} className="p-2 border-2 border-black bg-white hover:bg-red-50 text-black cursor-pointer shadow-[2px_2px_0px_0px_#000] rounded-xl">
                                <X size={16} className="stroke-[3]" />
                            </button>
                        </div>

                        {reviewError && (
                            <div className="mb-4 p-3 border-2 border-black bg-red-100 text-red-700 font-bold text-xs uppercase rounded-xl">
                                {reviewError}
                            </div>
                        )}

                        <form onSubmit={handleReviewSubmit} className="space-y-4 text-left">
                            <div className="flex flex-col">
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-2 block">Rating *</label>
                                <div className="flex items-center space-x-3">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            type="button"
                                            key={star}
                                            onClick={() => setReviewData({ ...reviewData, rating: star })}
                                            className="focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                                        >
                                            <Star
                                                size={32}
                                                className={star <= reviewData.rating ? "text-orange-500 fill-orange-500 stroke-[2]" : "text-gray-200"}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col">
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Comment *</label>
                                <textarea
                                    value={reviewData.comment}
                                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                                    rows={4}
                                    className="neo-input w-full px-4 py-2.5 text-sm font-semibold resize-none"
                                    placeholder="Tell us about the transaction quality, timing, item description match..."
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="neo-btn-primary w-full py-3.5 text-sm font-black uppercase mt-4"
                            >
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyReservations;
