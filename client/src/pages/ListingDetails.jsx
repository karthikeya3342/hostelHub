import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { MapPin, Tag, User, MessageSquare, ShieldAlert, Check, AlertTriangle, Trash2, Calendar, ClipboardCheck, AlertCircle, Loader2, Star, X } from "lucide-react";

const ListingDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionMsg, setActionMsg] = useState("");
    const [actionError, setActionError] = useState("");

    // Report modal state
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportData, setReportData] = useState({ reason: "FRAUD", description: "" });
    const [reportError, setReportError] = useState("");

    // Seller's reservation requests
    const [requests, setRequests] = useState([]);

    // Seller reviews states
    const [sellerSummary, setSellerSummary] = useState({ averageRating: 0, totalReviews: 0 });
    const [sellerReviews, setSellerReviews] = useState([]);
    const [showReviewsModal, setShowReviewsModal] = useState(false);

    const fetchListingDetails = async () => {
        try {
            const res = await api.get(`/listings/${id}`);
            setListing(res.data.listing);
            const sellerId = res.data.listing?.seller?._id || res.data.listing?.seller;

            // Fetch reviews and summary for the seller
            if (sellerId) {
                try {
                    const summaryRes = await api.get(`/reviews/seller/${sellerId}/summary`);
                    setSellerSummary(summaryRes.data);

                    const reviewsRes = await api.get(`/reviews/seller/${sellerId}`);
                    setSellerReviews(reviewsRes.data.reviews || []);
                } catch (rErr) {
                    console.error("Error fetching seller reviews:", rErr);
                }
            }

            // If logged-in user is the seller, fetch reservation requests for this listing
            if (user && sellerId && sellerId.toString() === user._id.toString()) {
                const reqRes = await api.get(`/reservations/listing/${id}`);
                setRequests(reqRes.data.reservations);
            }
        } catch (err) {
            console.error("Error fetching listing details:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchListingDetails();
    }, [id, user]);

    const handleReserve = async () => {
        setActionError("");
        setActionMsg("");
        setActionLoading(true);
        try {
            const res = await api.post(`/reservations/${id}`);
            setActionMsg(res.data.message || "Reservation request sent!");
            fetchListingDetails();
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to make reservation request");
        } finally {
            setActionLoading(false);
        }
    };

    const handleChat = async () => {
        setActionError("");
        setActionLoading(true);
        try {
            const res = await api.post(`/conversations/listing/${id}`);
            if (res.data && res.data.conversation) {
                navigate(`/chat?convId=${res.data.conversation._id}`);
            }
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to open conversation");
        } finally {
            setActionLoading(false);
        }
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        setReportError("");
        if (!reportData.description.trim()) {
            setReportError("Please enter a description for the report");
            return;
        }

        try {
            await api.post(`/reports/listing/${id}`, reportData);
            setShowReportModal(false);
            setReportData({ reason: "FRAUD", description: "" });
            alert("Listing has been reported successfully.");
        } catch (err) {
            setReportError(err.response?.data?.message || "Failed to file report");
        }
    };

    const handleDeleteListing = async () => {
        if (!window.confirm("Are you sure you want to permanently delete this listing?")) return;
        
        setActionLoading(true);
        try {
            await api.delete(`/listings/${id}`);
            navigate("/");
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to delete listing");
            setActionLoading(false);
        }
    };

    const handleReservationAction = async (resId, action) => {
        setActionError("");
        setActionMsg("");
        setActionLoading(true);
        try {
            let endpoint = "";
            if (action === "accept") endpoint = `/reservations/${resId}/accept`;
            if (action === "reject") endpoint = `/reservations/${resId}/reject`;
            if (action === "complete") endpoint = `/reservations/${resId}/complete`;
            if (action === "cancel") endpoint = `/reservations/${resId}/cancel-deal`;

            const res = await api.patch(endpoint);
            setActionMsg(res.data.message || `Reservation ${action}ed successfully!`);
            fetchListingDetails();
        } catch (err) {
            setActionError(err.response?.data?.message || `Failed to ${action} reservation`);
        } finally {
            setActionLoading(false);
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return "";
        return d.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
    };

    if (loading) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fff8f5]">
                <Loader2 size={36} className="animate-spin text-orange-500 mb-2 stroke-[3]" />
                <p className="text-xs font-black uppercase tracking-wider">Loading Item Details...</p>
            </div>
        );
    }

    if (!listing) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fff8f5] gap-4 text-center">
                <AlertCircle size={44} className="text-black stroke-[2.5]" />
                <h3 className="text-xl font-black uppercase text-black">Listing not found</h3>
                <p className="text-gray-500 text-xs font-bold uppercase">This item may have been removed or is no longer available.</p>
                <button onClick={() => navigate("/")} className="neo-btn-secondary px-6 py-2.5 text-xs font-black uppercase">
                    Back to Marketplace
                </button>
            </div>
        );
    }

    const sellerId = listing?.seller?._id || listing?.seller;
    const isSeller = user && sellerId && sellerId.toString() === user._id.toString();

    return (
        <div className="w-full min-h-screen bg-[#fff8f5] px-4 md:px-6 py-8 flex flex-col items-center text-left" style={{ fontFamily: "Inter, sans-serif" }}>
            <div className="w-full max-w-5xl neo-container p-6 md:p-10 text-left bg-white">
                
                {actionError && (
                    <div className="mb-6 p-4 border-3 border-black bg-red-100 text-red-700 font-bold text-xs uppercase">
                        {actionError}
                    </div>
                )}

                {actionMsg && (
                    <div className="mb-6 p-4 border-3 border-black bg-green-100 text-green-800 font-bold text-xs uppercase">
                        {actionMsg}
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-10">
                    
                    {/* Left Panel: Images */}
                    <div className="w-full lg:w-1/2">
                        <div className="w-full aspect-square bg-[#fffcf9] border-3 border-black relative overflow-hidden mb-4 shadow-[4px_4px_0px_0px_#000]">
                            {listing.images && listing.images.length > 0 ? (
                                <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-black">
                                    <Tag size={64} strokeWidth={2} />
                                </div>
                            )}
                            <span className="neo-badge-orange absolute top-4 left-4">
                                {listing.condition ? listing.condition.replace("_", " ") : "GOOD"}
                            </span>
                            {listing.status !== "ACTIVE" && (
                                <span className={`absolute top-4 right-4 px-3 py-1 font-black text-xs border-2 border-black uppercase shadow-[2px_2px_0px_0px_#000] ${
                                    listing.status === "SOLD" ? "bg-red-500 text-white" : "bg-yellow-400 text-black"
                                }`}>
                                    {listing.status}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Right Panel: Specifications & pricing */}
                    <div className="w-full lg:w-1/2 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-1.5 text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2">
                                <Tag size={12} className="stroke-[2.5]" />
                                <span>{listing.category ? listing.category.replace("_", " ") : "Miscellaneous"}</span>
                            </div>
                            
                            <h2 className="text-3xl font-black uppercase text-black leading-none mb-3">
                                {listing.title}
                            </h2>

                            <div className="flex items-center gap-3 mb-6">
                                <span className="text-3xl font-black text-black">₹{listing.price.toLocaleString()}</span>
                                <span className="flex items-center gap-1 px-2.5 py-1 bg-yellow-100 border-2 border-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000]">
                                    <MapPin size={12} className="stroke-[2.5]" />
                                    <span>{listing.location}</span>
                                </span>
                            </div>

                            <div className="border-t-3 border-b-3 border-black py-5 mb-6">
                                <h4 className="font-black text-xs text-gray-500 uppercase tracking-wider mb-2">Item Description</h4>
                                <p className="text-black font-semibold text-sm whitespace-pre-wrap leading-relaxed">
                                    {listing.description}
                                </p>
                            </div>

                            {/* Seller Profile Card */}
                            <div className="neo-card p-4 flex items-center justify-between mb-8 bg-orange-50/40">
                                <Link to={`/profile/${sellerId}`} className="flex items-center gap-3 hover:opacity-85 transition-opacity cursor-pointer">
                                    {listing?.seller?.avatar ? (
                                        <img src={listing.seller.avatar} alt="Seller Avatar" className="w-10 h-10 border-2 border-black object-cover shrink-0" />
                                    ) : (
                                        <div className="w-10 h-10 bg-orange-100 border-2 border-black flex items-center justify-center text-black shrink-0">
                                            <User size={18} className="stroke-[2.5]" />
                                        </div>
                                    )}
                                    <div className="text-left">
                                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Seller Profile</p>
                                        <h5 className="font-extrabold text-sm text-black uppercase">{listing?.seller?.name || "Unknown Seller"}</h5>
                                        <p className="text-[10px] text-gray-500 font-medium uppercase mt-0.5">
                                            {listing?.seller?.department ? `${listing.seller.department} • ` : ""}
                                            {listing?.seller?.hostel || "Campus Location"}
                                        </p>
                                    </div>
                                </Link>
                                <button 
                                    onClick={() => setShowReviewsModal(true)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-400 border-2 border-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] cursor-pointer"
                                >
                                    <Star size={13} className="fill-orange-500 text-orange-500 shrink-0" />
                                    <span>{sellerSummary.averageRating > 0 ? sellerSummary.averageRating : "No reviews"}</span>
                                    {sellerSummary.totalReviews > 0 && (
                                        <span className="text-gray-600">({sellerSummary.totalReviews})</span>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            {isSeller ? (
                                <button
                                    onClick={handleDeleteListing}
                                    disabled={actionLoading}
                                    className="neo-btn-danger w-full py-4 text-sm font-black uppercase flex items-center justify-center gap-2"
                                >
                                    <Trash2 size={16} className="stroke-[2.5]" />
                                    <span>Delete Listing</span>
                                </button>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={handleReserve}
                                            disabled={actionLoading || listing.status !== "ACTIVE"}
                                            className="neo-btn-primary py-4 text-sm font-black uppercase flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            <ClipboardCheck size={16} className="stroke-[2.5]" />
                                            <span>Request Buy</span>
                                        </button>

                                        <button
                                            onClick={handleChat}
                                            disabled={actionLoading}
                                            className="neo-btn-secondary py-4 text-sm font-black uppercase flex items-center justify-center gap-2"
                                        >
                                            <MessageSquare size={16} className="stroke-[2.5]" />
                                            <span>Chat with Seller</span>
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => setShowReportModal(true)}
                                        className="w-full py-2.5 text-[10px] font-black text-gray-500 hover:text-red-500 uppercase tracking-widest flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                    >
                                        <ShieldAlert size={14} className="stroke-[2.5]" />
                                        <span>Report listing</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Seller's Incoming Reservations */}
                {isSeller && (
                    <div className="mt-12 pt-8 border-t-3 border-black">
                        <h3 className="font-black text-xl text-black uppercase tracking-tight mb-6">Reservation Requests</h3>
                        
                        {requests.length === 0 ? (
                            <div className="p-8 border-3 border-dashed border-black bg-gray-50/50 text-center">
                                <Calendar className="mx-auto text-black mb-3 stroke-[2.5]" size={32} />
                                <p className="text-xs uppercase font-black text-gray-500">No active reservation requests received.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {requests.map(req => (
                                    <div key={req._id} className="p-5 border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
                                        <div className="flex items-center space-x-3">
                                            {req.buyer?.avatar ? (
                                                <img src={req.buyer.avatar} alt="Buyer" className="w-10 h-10 border-2 border-black object-cover shrink-0" />
                                            ) : (
                                                <div className="w-10 h-10 bg-orange-100 border-2 border-black flex items-center justify-center text-black shrink-0">
                                                    <User size={18} className="stroke-[2.5]" />
                                                </div>
                                            )}
                                            <div className="text-left font-semibold">
                                                <h5 className="font-extrabold text-sm text-black uppercase">{req.buyer?.name || "Student"}</h5>
                                                <p className="text-[10px] text-gray-500 leading-tight uppercase mt-0.5">
                                                    {req.buyer?.department || ""}{req.buyer?.year ? ` • Year ${req.buyer.year}` : ""}{req.buyer?.hostel ? ` • ${req.buyer.hostel}` : ""}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className={`px-2.5 py-1 border-2 border-black text-xs font-black uppercase tracking-wider ${
                                                req.status === "PENDING" ? "bg-yellow-400 text-black shadow-[2px_2px_0px_0px_#000]" :
                                                req.status === "ACCEPTED" ? "bg-orange-500 text-white shadow-[2px_2px_0px_0px_#000]" :
                                                req.status === "COMPLETED" ? "bg-green-400 text-black shadow-[2px_2px_0px_0px_#000]" : "bg-gray-100 text-gray-700"
                                            }`}>
                                                {req.status}
                                            </span>

                                            <div className="flex items-center gap-2">
                                                {req.status === "PENDING" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleReservationAction(req._id, "accept")}
                                                            className="neo-btn-primary px-3 py-1.5 text-xs font-black uppercase"
                                                        >
                                                            Accept
                                                        </button>
                                                        <button
                                                            onClick={() => handleReservationAction(req._id, "reject")}
                                                            className="neo-btn-secondary px-3 py-1.5 text-xs font-black uppercase bg-red-100 hover:bg-red-200"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                                {req.status === "ACCEPTED" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleReservationAction(req._id, "complete")}
                                                            className="neo-btn-primary px-3 py-1.5 text-xs font-black uppercase"
                                                        >
                                                            Complete Deal
                                                        </button>
                                                        <button
                                                            onClick={() => handleReservationAction(req._id, "cancel")}
                                                            className="neo-btn-secondary px-3 py-1.5 text-xs font-black uppercase"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Report Listing Modal */}
            {showReportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="w-full max-w-md bg-white border-4 border-black p-6 relative shadow-[8px_8px_0px_0px_#000]">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b-2 border-black">
                            <h4 className="font-black text-xl text-black uppercase tracking-tight flex items-center space-x-2">
                                <ShieldAlert className="text-red-500 stroke-[2.5]" />
                                <span>Report Listing</span>
                            </h4>
                            <button onClick={() => setShowReportModal(false)} className="p-2 border-2 border-black bg-white hover:bg-red-50 text-black cursor-pointer shadow-[2px_2px_0px_0px_#000]">
                                <X size={16} className="stroke-[3]" />
                            </button>
                        </div>

                        {reportError && (
                            <div className="mb-4 p-3 border-2 border-black bg-red-100 text-red-700 font-bold text-xs">
                                {reportError}
                            </div>
                        )}

                        <form onSubmit={handleReportSubmit} className="space-y-4 text-left">
                            <div className="flex flex-col">
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Reason *</label>
                                <select
                                    value={reportData.reason}
                                    onChange={(e) => setReportData({ ...reportData, reason: e.target.value })}
                                    className="neo-input w-full px-3 py-2.5 text-xs font-bold uppercase tracking-wider"
                                >
                                    <option value="FRAUD">FRAUD</option>
                                    <option value="INAPPROPRIATE_CONTENT">INAPPROPRIATE CONTENT</option>
                                    <option value="MISLEADING_INFORMATION">MISLEADING INFO</option>
                                    <option value="DUPLICATE_LISTING">DUPLICATE LISTING</option>
                                    <option value="PROHIBITED_ITEM">PROHIBITED ITEM</option>
                                    <option value="OTHER">OTHER</option>
                                </select>
                            </div>

                            <div className="flex flex-col">
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Description *</label>
                                <textarea
                                    value={reportData.description}
                                    onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                                    rows={4}
                                    className="neo-input w-full px-4 py-2 text-sm font-bold resize-none"
                                    placeholder="Explain why you are reporting this listing..."
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="neo-btn-danger w-full py-3.5 text-sm font-black uppercase mt-4"
                            >
                                Submit Report
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Seller Reviews Modal */}
            {showReviewsModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="w-full max-w-lg bg-white border-4 border-black p-6 md:p-8 relative max-h-[85vh] overflow-y-auto shadow-[8px_8px_0px_0px_#000]">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b-2 border-black text-left">
                            <div>
                                <h3 className="font-black text-2xl uppercase text-black tracking-tight">Seller Reviews</h3>
                                <p className="text-gray-400 text-xs font-bold uppercase mt-1">Feedback from past completed deals</p>
                            </div>
                            <button
                                onClick={() => setShowReviewsModal(false)}
                                className="p-2 border-2 border-black bg-white hover:bg-red-50 text-black cursor-pointer shadow-[2px_2px_0px_0px_#000]"
                            >
                                <X size={16} className="stroke-[3]" />
                            </button>
                        </div>

                        {sellerReviews.length === 0 ? (
                            <div className="text-center py-12 border-3 border-dashed border-black bg-gray-50/50">
                                <Star size={36} className="mx-auto text-black mb-3 stroke-[2.5]" />
                                <p className="text-xs uppercase font-black text-gray-500">No reviews received yet</p>
                                <p className="text-[10px] text-gray-400 uppercase font-bold mt-1">Completed purchases can be reviewed under "Reservations"</p>
                            </div>
                        ) : (
                            <div className="space-y-4 text-left">
                                {sellerReviews.map(review => (
                                    <div key={review._id} className="p-4 border-3 border-black bg-white shadow-[3px_3px_0px_0px_#000] space-y-2">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <div>
                                                <h5 className="font-extrabold text-sm text-black uppercase leading-none">
                                                    {review.buyer?.name || "Student"}
                                                </h5>
                                                <p className="text-[9px] text-gray-400 font-bold uppercase mt-1 leading-none">
                                                    {review.buyer?.department || "Campus peer"} • {formatTime(review.createdAt)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-0.5">
                                                {Array.from({ length: 5 }).map((_, starIdx) => (
                                                    <Star
                                                        key={starIdx}
                                                        size={11}
                                                        className={starIdx < review.rating ? "fill-orange-500 text-orange-500" : "text-gray-200"}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        {review.comment && (
                                            <p className="text-xs text-black font-semibold bg-orange-50/30 p-3 border-2 border-black italic">
                                                "{review.comment}"
                                            </p>
                                        )}
                                        {review.listing?.title && (
                                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-wider mt-1">
                                                Item: {review.listing.title}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListingDetails;
