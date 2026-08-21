import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { User, Tag, Star, MapPin, Mail, Phone, Loader2, ChevronLeft, ChevronRight, BookOpen, GraduationCap, Calendar, Compass, Shield } from "lucide-react";

const UserProfile = () => {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [listings, setListings] = useState([]);
    const [summary, setSummary] = useState({ averageRating: 0, totalReviews: 0 });
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [listingsLoading, setListingsLoading] = useState(false);
    const [error, setError] = useState("");

    // Listing Pagination States
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalActive, setTotalActive] = useState(0);

    const fetchUserProfile = async () => {
        setLoading(true);
        setError("");
        try {
            // Fetch User Details
            const userRes = await api.get(`/users/${id}`);
            setProfile(userRes.data.user);

            // Fetch Rating Summary
            const summaryRes = await api.get(`/reviews/seller/${id}/summary`);
            setSummary(summaryRes.data);

            // Fetch Reviews list
            const reviewsRes = await api.get(`/reviews/seller/${id}`);
            setReviews(reviewsRes.data.reviews || []);
        } catch (err) {
            console.error("Error loading user profile:", err);
            setError("Failed to load user profile");
        } finally {
            setLoading(false);
        }
    };

    const fetchUserListings = async () => {
        setListingsLoading(true);
        try {
            const listingsRes = await api.get(`/listings`, { 
                params: { seller: id, page, limit: 4 } 
            });
            setListings(listingsRes.data.listings || []);
            setTotalPages(listingsRes.data.pagination?.totalPages || 1);
            setTotalActive(listingsRes.data.pagination?.total || 0);
        } catch (err) {
            console.error("Error loading user listings:", err);
        } finally {
            setListingsLoading(false);
        }
    };

    useEffect(() => {
        fetchUserProfile();
    }, [id]);

    useEffect(() => {
        fetchUserListings();
    }, [id, page]);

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
                <p className="text-xs font-bold uppercase tracking-wider text-black">Loading Profile...</p>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fff8f5] gap-4 text-center">
                <h3 className="text-xl font-black uppercase text-black">User not found</h3>
                <p className="text-gray-500 text-xs font-bold uppercase">{error || "This profile is unavailable"}</p>
                <Link to="/" className="neo-btn-secondary px-6 py-2.5 text-xs font-black uppercase">
                    Back to Marketplace
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#fff8f5] px-4 md:px-6 py-8 flex flex-col items-center text-left" style={{ fontFamily: "Inter, sans-serif" }}>
            <div className="w-full max-w-5xl">
                
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    
                    {/* LEFT COLUMN: Structured Profile Card (1/3 Width) */}
                    <div className="w-full lg:w-1/3 space-y-6 shrink-0">
                        <div className="bg-white border-2 border-black p-6 rounded-2xl shadow-[3px_3px_0px_0px_#000] text-center lg:text-left">
                            
                            {/* Avatar & Name */}
                            <div className="flex flex-col items-center pb-6 border-b-2 border-gray-100">
                                {profile.avatar ? (
                                    <img src={profile.avatar} alt="avatar" className="w-24 h-24 border-2 border-black object-cover rounded-2xl shadow-[2px_2px_0px_0px_#000] mb-4" />
                                ) : (
                                    <div className="w-24 h-24 bg-orange-100 border-2 border-black flex items-center justify-center text-black rounded-2xl shadow-[2px_2px_0px_0px_#000] mb-4">
                                        <User size={48} className="stroke-[2]" />
                                    </div>
                                )}
                                <h2 className="text-xl font-black uppercase text-black tracking-tight leading-tight m-0">{profile.name}</h2>
                                <span className="neo-badge mt-2.5 text-[9px] px-2 py-0.5 select-none">{profile.role || "STUDENT"}</span>
                            </div>

                            {/* Academic Information */}
                            <div className="py-5 border-b-2 border-gray-100 space-y-3.5 text-left">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Academic Status</h4>
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-black">
                                    <Compass size={14} className="text-orange-500 stroke-[2.5]" />
                                    <span className="text-gray-500 uppercase text-[10px] font-black shrink-0 w-20">Dept:</span>
                                    <span className="truncate">{profile.department}</span>
                                </div>
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-black">
                                    <GraduationCap size={14} className="text-orange-500 stroke-[2.5]" />
                                    <span className="text-gray-500 uppercase text-[10px] font-black shrink-0 w-20">Year of Study:</span>
                                    <span>Year {profile.year}</span>
                                </div>
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-black">
                                    <MapPin size={14} className="text-orange-500 stroke-[2.5]" />
                                    <span className="text-gray-500 uppercase text-[10px] font-black shrink-0 w-20">Hostel:</span>
                                    <span className="truncate">{profile.hostel}</span>
                                </div>
                            </div>

                            {/* Contact Details */}
                            <div className="py-5 border-b-2 border-gray-100 space-y-3.5 text-left">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Contact Peer</h4>
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-black">
                                    <Mail size={14} className="text-orange-500 stroke-[2]" />
                                    <span className="text-gray-500 uppercase text-[10px] font-black shrink-0 w-12">Email:</span>
                                    <span className="truncate">{profile.email}</span>
                                </div>
                                {profile.phone && (
                                    <div className="flex items-center gap-2.5 text-xs font-semibold text-black">
                                        <Phone size={14} className="text-orange-500 stroke-[2]" />
                                        <span className="text-gray-500 uppercase text-[10px] font-black shrink-0 w-12">Phone:</span>
                                        <span>{profile.phone}</span>
                                    </div>
                                )}
                            </div>

                            {/* Trading Stats Summary */}
                            <div className="pt-5 space-y-4 text-left">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Trading Statistics</h4>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-500">Average Star Score:</span>
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-400 border-2 border-black text-[10px] font-black uppercase rounded-lg shadow-[1.5px_1.5px_0px_0px_#000]">
                                        <Star size={11} className="fill-orange-500 text-orange-500" />
                                        <span>{summary.averageRating > 0 ? summary.averageRating : "N/A"}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-500">Feedback Reviews:</span>
                                    <span className="text-xs font-black text-black uppercase">{summary.totalReviews} Completed deals</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-500">Listed Products:</span>
                                    <span className="text-xs font-black text-black uppercase">{totalActive} active items</span>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* RIGHT COLUMN: Active Listings & Reviews (2/3 Width) */}
                    <div className="w-full lg:flex-1 space-y-8">
                        
                        {/* 1. Active Listings */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-black uppercase text-black flex items-center gap-2">
                                <Tag size={18} className="text-orange-500 stroke-[2.5]" />
                                <span>Active Listings ({totalActive})</span>
                            </h3>

                            {listingsLoading ? (
                                <div className="w-full py-12 flex items-center justify-center">
                                    <Loader2 size={28} className="animate-spin text-orange-500" />
                                </div>
                            ) : listings.length === 0 ? (
                                <div className="bg-white border-2 border-black p-12 text-center rounded-2xl shadow-[3px_3px_0px_0px_#000]">
                                    <Tag size={36} className="mx-auto text-black mb-3 stroke-[2]" />
                                    <p className="text-xs uppercase font-bold text-gray-400">No active listings posted currently.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        {listings.map(item => (
                                            <Link key={item._id} to={`/listing/${item._id}`}
                                                className="neo-card flex flex-col hover:translate-y-[-3px] hover:shadow-[4.5px_4.5px_0px_0px_#000] group overflow-hidden">
                                                <div className="w-full aspect-square bg-yellow-50 overflow-hidden relative border-b-2 border-black">
                                                    {item.images?.length > 0 ? (
                                                        <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover animate-fade-in" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-black">
                                                            <Tag size={32} strokeWidth={2} />
                                                        </div>
                                                    )}
                                                    <span className="neo-badge absolute top-3 left-3">
                                                        {item.condition}
                                                    </span>
                                                </div>
                                                <div className="p-4 flex flex-col gap-1.5 grow text-left bg-white">
                                                    <h4 className="font-extrabold text-black text-sm leading-tight line-clamp-1 uppercase group-hover:text-orange-500 transition-colors">{item.title}</h4>
                                                    <div className="flex items-center justify-between mt-auto pt-2.5 border-t border-gray-100">
                                                        <span className="font-black text-sm text-black">₹{item.price.toLocaleString()}</span>
                                                        <span className="text-[10px] font-bold uppercase text-gray-500">{item.location}</span>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-center gap-2 pt-4">
                                            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                                                className="neo-btn-secondary p-2 disabled:opacity-40 rounded-lg">
                                                <ChevronLeft size={14} className="stroke-[3]" />
                                            </button>
                                            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(p => (
                                                <button key={p} onClick={() => setPage(p)}
                                                    className={`w-8 h-8 border-2 border-black text-xs font-black uppercase rounded-lg transition-all cursor-pointer ${
                                                        p === page 
                                                            ? "bg-orange-500 text-white shadow-[1.5px_1.5px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                                            : "bg-white text-black hover:bg-orange-50"
                                                    }`}>
                                                    {p}
                                                </button>
                                            ))}
                                            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                                                className="neo-btn-secondary p-2 disabled:opacity-40 rounded-lg">
                                                <ChevronRight size={14} className="stroke-[3]" />
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {/* 2. Customer Reviews */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-black uppercase text-black flex items-center gap-2">
                                <Star size={18} className="text-orange-500 stroke-[2.5]" />
                                <span>Customer Feedback ({reviews.length})</span>
                            </h3>

                            {reviews.length === 0 ? (
                                <div className="bg-white border-2 border-black p-10 text-center rounded-2xl shadow-[3px_3px_0px_0px_#000]">
                                    <Star size={32} className="mx-auto text-black mb-3 stroke-[2]" />
                                    <p className="text-xs uppercase font-bold text-gray-400">No review ratings received yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {reviews.map(review => (
                                        <div key={review._id} className="bg-white border-2 border-black p-4 space-y-3 shadow-[2.5px_2.5px_0px_0px_#000] rounded-xl text-left">
                                            <div className="flex justify-between items-start gap-2 border-b border-gray-100 pb-2">
                                                <div>
                                                    <h5 className="font-extrabold text-xs text-black uppercase leading-tight">{review.buyer?.name || "Student"}</h5>
                                                    <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">{formatTime(review.createdAt)}</p>
                                                </div>
                                                <div className="flex items-center gap-0.5 shrink-0">
                                                    {Array.from({ length: 5 }).map((_, sIdx) => (
                                                        <Star key={sIdx} size={9} className={sIdx < review.rating ? "fill-orange-500 text-orange-500" : "text-gray-200"} />
                                                    ))}
                                                </div>
                                            </div>
                                            {review.comment && (
                                                <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-100 italic">
                                                    "{review.comment}"
                                                </p>
                                            )}
                                            {review.listing?.title && (
                                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider">
                                                    Item: {review.listing.title}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default UserProfile;
