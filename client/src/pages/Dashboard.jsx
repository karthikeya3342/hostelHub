import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { Search, Plus, SlidersHorizontal, MapPin, Tag, ArrowUpDown, ChevronLeft, ChevronRight, Loader2, X, Upload, ImagePlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["BOOKS","ELECTRONICS","ACADEMIC_EQUIPMENT","FURNITURE","CYCLES","SPORTS","HOSTEL_ITEMS","CLOTHING","ACCESSORIES","MISCELLANEOUS"];
const CONDITIONS = ["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"];

const CATEGORY_LABELS = {
    BOOKS: "Books", ELECTRONICS: "Electronics", ACADEMIC_EQUIPMENT: "Acad. Equipment",
    FURNITURE: "Furniture", CYCLES: "Cycles", SPORTS: "Sports",
    HOSTEL_ITEMS: "Hostel Items", CLOTHING: "Clothing", ACCESSORIES: "Accessories", MISCELLANEOUS: "Misc"
};

const Dashboard = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [condition, setCondition] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [location, setLocation] = useState("");

    // Draft / Temp states for filters (preventing auto-apply)
    const [tempSearch, setTempSearch] = useState("");
    const [tempCategory, setTempCategory] = useState("");
    const [tempCondition, setTempCondition] = useState("");
    const [tempMinPrice, setTempMinPrice] = useState("");
    const [tempMaxPrice, setTempMaxPrice] = useState("");
    const [tempLocation, setTempLocation] = useState("");

    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalResults, setTotalResults] = useState(0);

    // Create Listing State
    const [formData, setFormData] = useState({ title: "", description: "", category: "BOOKS", price: "", condition: "GOOD", location: "" });
    const [imageFiles, setImageFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalError, setModalError] = useState("");

    const fetchListings = async () => {
        setLoading(true);
        try {
            const params = {
                page, limit: 8,
                search: search || undefined, category: category || undefined,
                condition: condition || undefined, minPrice: minPrice || undefined,
                maxPrice: maxPrice || undefined, location: location || undefined,
                sort: sort === "newest" ? "created_at_desc" : sort === "price_asc" ? "price_asc" : "price_desc"
            };
            const res = await api.get("/listings", { params });
            setListings(res.data.listings);
            setTotalPages(res.data.pagination.totalPages);
            setTotalResults(res.data.pagination.total);
        } catch (err) {
            console.error("Error fetching listings:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchListings(); }, [page, category, condition, sort, search, minPrice, maxPrice, location]);

    useEffect(() => {
        if (searchParams.get("openSellModal") === "true") {
            setShowModal(true);
            const params = new URLSearchParams(searchParams);
            params.delete("openSellModal");
            setSearchParams(params, { replace: true });
        }
    }, [searchParams]);

    const handleApplyFilters = () => {
        setSearch(tempSearch);
        setCategory(tempCategory);
        setCondition(tempCondition);
        setMinPrice(tempMinPrice);
        setMaxPrice(tempMaxPrice);
        setLocation(tempLocation);
        setPage(1);
    };

    const handleSearchSubmit = (e) => { 
        e.preventDefault(); 
        handleApplyFilters(); 
    };

    const handleClearFilters = () => {
        setTempSearch("");
        setTempCategory("");
        setTempCondition("");
        setTempMinPrice("");
        setTempMaxPrice("");
        setTempLocation("");

        setSearch("");
        setCategory("");
        setCondition("");
        setMinPrice("");
        setMaxPrice("");
        setLocation("");

        setSort("newest");
        setPage(1);
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files).slice(0, 5);
        setImageFiles(files);
        const previews = files.map(f => URL.createObjectURL(f));
        setImagePreviews(previews);
    };

    const removeImage = (idx) => {
        const newFiles = imageFiles.filter((_, i) => i !== idx);
        const newPreviews = imagePreviews.filter((_, i) => i !== idx);
        setImageFiles(newFiles);
        setImagePreviews(newPreviews);
    };

    const handleCreateListing = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.description || !formData.price || !formData.location) {
            setModalError("Please fill out all required fields");
            return;
        }
        setModalLoading(true);
        setModalError("");
        try {
            const data = new FormData();
            data.append("title", formData.title);
            data.append("description", formData.description);
            data.append("category", formData.category);
            data.append("price", Number(formData.price));
            data.append("condition", formData.condition);
            data.append("location", formData.location);
            imageFiles.forEach(file => data.append("images", file));

            await api.post("/listings", data, { headers: { "Content-Type": "multipart/form-data" } });

            setShowModal(false);
            setFormData({ title: "", description: "", category: "BOOKS", price: "", condition: "GOOD", location: "" });
            setImageFiles([]);
            setImagePreviews([]);
            setPage(1);
            fetchListings();
        } catch (err) {
            setModalError(err.response?.data?.message || "Failed to list item");
        } finally {
            setModalLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen pb-16" style={{ background: "#fff8f5", fontFamily: "Inter, sans-serif" }}>

            {/* Hero Banner (Brutalist Style) */}
            <div className="max-w-6xl mx-auto px-4 md:px-6 pt-8 pb-6">
                <div className="bg-orange-500 border-4 border-black p-8 md:p-12 relative overflow-hidden shadow-[8px_8px_0px_0px_#000] text-left">
                    <div className="max-w-xl relative z-10">
                        <span className="inline-block px-3 py-1 bg-yellow-400 border-2 border-black text-xs font-black uppercase tracking-wider mb-4 shadow-[2px_2px_0px_0px_#000]">
                            Campus & Hostels ONLY
                        </span>
                        <h1 className="text-4xl md:text-5xl font-black text-white leading-none uppercase tracking-tight" style={{ WebkitTextStroke: "1px black" }}>
                            Your Campus<br />Marketplace.
                        </h1>
                        <p className="text-white text-sm md:text-base font-bold mt-4 leading-relaxed max-w-sm">
                            Buy, sell and trade study gear, devices, and textbooks directly with hostel neighbors. No middlemen, no fuss.
                        </p>
                        <button
                            onClick={() => setShowModal(true)}
                            className="neo-btn-secondary px-8 py-3.5 text-sm font-black uppercase mt-6 flex items-center gap-2"
                        >
                            <Plus size={16} className="stroke-[3]" />
                            Sell an Item
                        </button>
                    </div>
                    {/* Retro Grid Accent */}
                    <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none w-64 h-64 border-t-4 border-l-4 border-black" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">

                {/* Search + Filter Bar (Brutalist Style) */}
                <div className="bg-white border-4 border-black p-5 mb-8 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center shadow-[6px_6px_0px_0px_#000]">
                    
                    {/* Search Field */}
                    <form onSubmit={handleSearchSubmit} className="flex items-center flex-1 bg-white border-3 border-black px-4 py-2.5 gap-2 focus-within:bg-orange-50/20 transition-all">
                        <Search size={16} className="text-black shrink-0 stroke-[2.5]" />
                        <input
                            type="text" value={tempSearch}
                            onChange={e => setTempSearch(e.target.value)}
                            className="flex-1 bg-transparent text-sm font-bold text-black placeholder-gray-400 focus:outline-none"
                            placeholder="SEARCH CURRENT LISTINGS..."
                        />
                    </form>

                    {/* Category Select */}
                    <select value={tempCategory} onChange={e => setTempCategory(e.target.value)}
                        className="px-3 py-3 bg-white border-3 border-black font-bold text-xs uppercase tracking-wider focus:outline-none cursor-pointer">
                        <option value="">ALL CATEGORIES</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c].toUpperCase()}</option>)}
                    </select>

                    {/* Condition Select */}
                    <select value={tempCondition} onChange={e => setTempCondition(e.target.value)}
                        className="px-3 py-3 bg-white border-3 border-black font-bold text-xs uppercase tracking-wider focus:outline-none cursor-pointer">
                        <option value="">ANY CONDITION</option>
                        {CONDITIONS.map(c => <option key={c} value={c}>{c.replace("_", " ").toUpperCase()}</option>)}
                    </select>

                    {/* Price Range */}
                    <div className="flex gap-2">
                        <input type="number" placeholder="MIN ₹" value={tempMinPrice} onChange={e => setTempMinPrice(e.target.value)}
                            className="w-24 px-3 py-3 bg-white border-3 border-black text-xs font-bold focus:outline-none" />
                        <input type="number" placeholder="MAX ₹" value={tempMaxPrice} onChange={e => setTempMaxPrice(e.target.value)}
                            className="w-24 px-3 py-3 bg-white border-3 border-black text-xs font-bold focus:outline-none" />
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 shrink-0">
                        <button onClick={handleApplyFilters} className="neo-btn-primary px-6 py-3 text-xs font-black uppercase">
                            Apply
                        </button>
                        <button onClick={handleClearFilters} className="neo-btn-secondary px-5 py-3 text-xs font-black uppercase">
                            Reset
                        </button>
                    </div>
                </div>

                {/* Sort + Count Bar */}
                <div className="flex items-center justify-between mb-6">
                    <p className="text-xs uppercase font-black tracking-wider text-black">
                        Showing <span className="text-orange-500 font-extrabold">{totalResults}</span> active listings
                    </p>
                    <div className="flex items-center gap-2">
                        <ArrowUpDown size={14} className="text-black" />
                        <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
                            className="px-3 py-1.5 bg-white border-2 border-black text-[11px] font-black uppercase focus:outline-none">
                            <option value="newest">NEWEST FIRST</option>
                            <option value="price_asc">PRICE: LOW TO HIGH</option>
                            <option value="price_desc">PRICE: HIGH TO LOW</option>
                        </select>
                    </div>
                </div>

                {/* Listings Display */}
                {loading ? (
                    <div className="w-full min-h-[40vh] flex flex-col items-center justify-center">
                        <Loader2 size={36} className="animate-spin text-orange-500 mb-3 stroke-[3]" />
                        <p className="text-xs font-black uppercase tracking-wider">Retrieving Items...</p>
                    </div>
                ) : listings.length === 0 ? (
                    <div className="w-full bg-white border-4 border-black p-16 text-center shadow-[6px_6px_0px_0px_#000]">
                        <Tag size={44} className="mx-auto text-black mb-4 stroke-[2.5]" />
                        <h4 className="font-black text-black text-lg uppercase tracking-wider">No active listings</h4>
                        <p className="text-gray-500 text-xs font-semibold max-w-sm mx-auto mt-2">
                            Adjust filters or lists above, or start listing your own hostel wares.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
                            {listings.map(item => (
                                <Link key={item._id} to={`/listing/${item._id}`}
                                    className="neo-card flex flex-col hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_#000] group">
                                    
                                    {/* Image block */}
                                    <div className="w-full aspect-square bg-yellow-100 border-b-3 border-black relative overflow-hidden">
                                        {item.images?.length > 0 ? (
                                            <img src={item.images[0]} alt={item.title}
                                                className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Tag size={36} className="text-black" strokeWidth={2} />
                                            </div>
                                        )}
                                        <span className="neo-badge absolute top-3 left-3">
                                            {item.condition}
                                        </span>
                                    </div>

                                    {/* Body details */}
                                    <div className="p-4 flex flex-col gap-1.5 grow text-left">
                                        <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">
                                            {CATEGORY_LABELS[item.category] || item.category}
                                        </p>
                                        <h4 className="font-extrabold text-black text-sm leading-tight line-clamp-2 uppercase group-hover:text-orange-500 transition-colors">
                                            {item.title}
                                        </h4>
                                        <div className="flex items-center justify-between mt-auto pt-3 border-t-2 border-black">
                                            <span className="font-black text-base text-black">₹{item.price.toLocaleString()}</span>
                                            <span className="flex items-center gap-1 text-[10px] uppercase font-black text-gray-500">
                                                <MapPin size={10} className="stroke-[2.5]" />
                                                <span>{item.location}</span>
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-3">
                                <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                                    className="neo-btn-secondary p-2.5 disabled:opacity-40">
                                    <ChevronLeft size={16} className="stroke-[3]" />
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                    <button key={p} onClick={() => setPage(p)}
                                        className={`w-10 h-10 border-3 border-black text-xs font-black uppercase transition-all cursor-pointer ${
                                            p === page 
                                                ? "bg-orange-500 text-white shadow-[2px_2px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]" 
                                                : "bg-white text-black hover:bg-orange-50"
                                        }`}>
                                        {p}
                                    </button>
                                ))}
                                <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                                    className="neo-btn-secondary p-2.5 disabled:opacity-40">
                                    <ChevronRight size={16} className="stroke-[3]" />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Brutalist Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="w-full max-w-lg bg-white border-4 border-black p-6 md:p-8 relative max-h-[92vh] overflow-y-auto shadow-[12px_12px_0px_0px_#000]">
                        
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-black">
                            <div className="text-left">
                                <h3 className="text-2xl font-black uppercase text-black tracking-tight">Sell an Item</h3>
                                <p className="text-gray-500 text-xs font-bold uppercase mt-1">Peer campus transaction</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 border-2 border-black bg-white hover:bg-red-50 text-black cursor-pointer shadow-[2px_2px_0px_0px_#000]">
                                <X size={16} className="stroke-[3]" />
                            </button>
                        </div>

                        {modalError && (
                            <div className="mb-5 p-4 border-3 border-black bg-red-100 text-red-700 font-bold rounded-none text-xs">
                                {modalError.toUpperCase()}
                            </div>
                        )}

                        <form onSubmit={handleCreateListing} className="space-y-4 text-left">
                            
                            {/* Title */}
                            <div>
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Title *</label>
                                <input type="text" required value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="neo-input w-full px-4 py-3 text-sm font-bold placeholder-gray-400 focus:bg-orange-50/10"
                                    placeholder="e.g. CASIO FX-991ES CALCULATOR" />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Description *</label>
                                <textarea required rows={3} value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className="neo-input w-full px-4 py-3 text-sm font-bold placeholder-gray-400 resize-none"
                                    placeholder="ITEM CONDITION, DURATION USED, ACCESSORIES INCLUDED..." />
                            </div>

                            {/* Category + Price */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Category *</label>
                                    <select required value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        className="neo-input w-full px-3 py-3 text-xs font-bold uppercase tracking-wider">
                                        {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c].toUpperCase()}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Price (₹) *</label>
                                    <input type="number" required min="0" value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        className="neo-input w-full px-4 py-3 text-sm font-bold"
                                        placeholder="500" />
                                </div>
                            </div>

                            {/* Condition + Location */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Condition *</label>
                                    <select required value={formData.condition}
                                        onChange={e => setFormData({ ...formData, condition: e.target.value })}
                                        className="neo-input w-full px-3 py-3 text-xs font-bold uppercase tracking-wider">
                                        {CONDITIONS.map(c => <option key={c} value={c}>{c.replace("_", " ").toUpperCase()}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Hostel / Location *</label>
                                    <input type="text" required value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                        className="neo-input w-full px-4 py-3 text-sm font-bold"
                                        placeholder="e.g. TANDON LOBBY" />
                                </div>
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Photos (up to 5)</label>
                                <label className="flex flex-col items-center justify-center w-full py-6 bg-white border-3 border-dashed border-black hover:bg-orange-50/20 cursor-pointer transition-colors">
                                    <ImagePlus size={28} className="text-black mb-2 stroke-[2]" />
                                    <span className="text-xs uppercase font-black text-black">Select Image Files</span>
                                    <span className="text-[9px] text-gray-500 uppercase font-bold mt-1">PNG, JPG up to 5MB each</span>
                                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                                </label>
                                {imagePreviews.length > 0 && (
                                    <div className="flex gap-2 mt-3 flex-wrap">
                                        {imagePreviews.map((src, i) => (
                                            <div key={i} className="relative w-16 h-16 border-2 border-black">
                                                <img src={src} alt="" className="w-full h-full object-cover" />
                                                <button type="button" onClick={() => removeImage(i)}
                                                    className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center cursor-pointer border border-black shadow-[1px_1px_0px_#000]">
                                                    <X size={10} className="stroke-[3]" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button type="submit" disabled={modalLoading}
                                className="neo-btn-primary w-full py-4 text-sm font-black uppercase mt-4">
                                {modalLoading ? <><Loader2 size={16} className="animate-spin" /><span>Publishing...</span></> : <><Upload size={16} className="stroke-[2.5]" /><span>List Item</span></>}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
