import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { Tag, Plus, Loader2, ClipboardList, MapPin, Star } from "lucide-react";

const MyListings = () => {
    const { user } = useAuth();
    const [listings, setListings] = useState([]);
    const [summary, setSummary] = useState({ averageRating: 0, totalReviews: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchMyData = async () => {
        setLoading(true);
        setError("");
        try {
            const listingsRes = await api.get("/listings/my");
            setListings(listingsRes.data.listings || []);

            if (user?._id) {
                const summaryRes = await api.get(`/reviews/seller/${user._id}/summary`);
                setSummary(summaryRes.data);
            }
        } catch (err) {
            console.error("Error fetching listings data:", err);
            setError("Failed to fetch listings details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyData();
    }, [user]);

    if (loading) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fff8f5]">
                <Loader2 size={36} className="animate-spin text-orange-500 mb-2 stroke-[3]" />
                <p className="text-xs font-black uppercase tracking-wider">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#fff8f5] px-4 md:px-6 py-8 flex flex-col items-center text-left" style={{ fontFamily: "Inter, sans-serif" }}>
            <div className="w-full max-w-5xl space-y-6">
                
                {/* Header Profile Dashboard Banner */}
                <div className="bg-white border-4 border-black p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[6px_6px_0px_0px_#000]">
                    <div className="flex items-center gap-4 text-left">
                        <div className="p-3 bg-orange-500 border-3 border-black text-white shadow-[2px_2px_0px_0px_#000]">
                            <Tag size={24} className="stroke-[2.5]" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black uppercase text-black tracking-tight m-0">My Listings</h2>
                            <p className="text-gray-500 text-xs font-bold uppercase mt-1">Manage details and review incoming buyer requests</p>
                        </div>
                    </div>

                    {/* Seller Rating Summary */}
                    {user && (
                        <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-between md:justify-end border-t-2 md:border-t-0 border-black pt-4 md:pt-0">
                            <div className="flex items-center gap-1.5 px-3.5 py-2 bg-yellow-400 border-2 border-black text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] select-none">
                                <Star size={13} className="fill-orange-500 text-orange-500 shrink-0" />
                                <span>{summary.averageRating > 0 ? `${summary.averageRating} / 5` : "No reviews"}</span>
                                {summary.totalReviews > 0 && (
                                    <span className="text-gray-600">({summary.totalReviews})</span>
                                )}
                            </div>
                            <Link
                                to="/?openSellModal=true"
                                className="neo-btn-primary px-5 py-2.5 text-xs font-black uppercase"
                            >
                                <Plus size={14} className="stroke-[3]" />
                                <span>List new Item</span>
                            </Link>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="p-4 border-3 border-black bg-red-100 text-red-700 font-bold text-xs uppercase">
                        {error}
                    </div>
                )}

                {listings.length === 0 ? (
                    <div className="text-center py-16 border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000]">
                        <Tag size={48} className="mx-auto text-black mb-4 stroke-[2.5]" />
                        <h4 className="font-black text-black text-lg uppercase tracking-wider">No items listed yet</h4>
                        <p className="text-gray-500 text-xs font-bold uppercase mt-2 max-w-sm mx-auto">
                            List items you no longer need to sell them directly to hostel peers.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {listings.map(item => (
                            <div
                                key={item._id}
                                className="border-4 border-black flex flex-col md:flex-row bg-white shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] transition-all"
                            >
                                {/* Image Preview */}
                                <div className="w-full md:w-48 aspect-square md:aspect-auto bg-yellow-50 relative shrink-0 border-b-3 md:border-b-0 md:border-r-3 border-black overflow-hidden">
                                    {item.images && item.images.length > 0 ? (
                                        <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-black">
                                            <Tag size={32} strokeWidth={2} />
                                        </div>
                                    )}
                                </div>

                                {/* Body details */}
                                <div className="p-6 flex flex-col justify-between grow text-left">
                                    <div>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                            <Link to={`/listing/${item._id}`} className="font-black text-lg uppercase text-black hover:text-orange-500 transition-colors leading-tight">
                                                {item.title}
                                            </Link>
                                            <span className={`px-2.5 py-1 border-2 border-black text-xs font-black uppercase tracking-wider self-start sm:self-auto shadow-[2px_2px_0px_0px_#000] ${
                                                item.status === "ACTIVE" ? "bg-green-400 text-black" :
                                                item.status === "RESERVED" ? "bg-yellow-400 text-black" :
                                                item.status === "SOLD" ? "bg-red-500 text-white" : "bg-red-50 text-red-500"
                                            }`}>
                                                {item.status}
                                            </span>
                                        </div>

                                        <p className="text-base font-black text-black mb-1">₹{item.price.toLocaleString()}</p>
                                        <p className="text-xs uppercase font-bold text-gray-400 leading-tight mb-4">Location: {item.location} • Condition: {item.condition ? item.condition.replace("_", " ") : "GOOD"}</p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center space-x-3 pt-4 border-t-2 border-black">
                                        <Link
                                            to={`/listing/${item._id}`}
                                            className="neo-btn-secondary px-4 py-2 text-xs font-black uppercase"
                                        >
                                            Manage Requests & Listing
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyListings;
