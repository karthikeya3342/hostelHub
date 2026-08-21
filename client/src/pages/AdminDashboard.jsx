import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Shield, Users, Tag, AlertTriangle, AlertCircle, Check, Loader2, Sparkles, Ban, Trash2, Eye } from "lucide-react";

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Active Tab
    const [tab, setTab] = useState("reports");

    const fetchAdminData = async () => {
        try {
            const [statsRes, reportsRes] = await Promise.all([
                api.get("/admin/stats"),
                api.get("/admin/reports")
            ]);
            setStats(statsRes.data.stats);
            setReports(reportsRes.data.reports);
        } catch (err) {
            console.error("Admin data fetch error:", err);
            setErrorMsg("Failed to load administration workspace details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user || user.role !== "ADMIN") {
            navigate("/404");
            return;
        }
        fetchAdminData();
    }, [user]);

    const handleReportStatus = async (reportId, status) => {
        setActionLoading(true);
        setErrorMsg("");
        setSuccessMsg("");
        try {
            await api.patch(`/admin/reports/${reportId}`, { status });
            setSuccessMsg(`Report status updated to ${status}`);
            fetchAdminData();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Failed to update report status");
        } finally {
            setActionLoading(false);
        }
    };

    const handleTakeDownListing = async (listingId) => {
        if (!window.confirm("Are you sure you want to soft-delete/takedown this listing?")) return;
        setActionLoading(true);
        setErrorMsg("");
        setSuccessMsg("");
        try {
            await api.patch(`/admin/listings/${listingId}/status`, { status: "REMOVED" });
            setSuccessMsg("Listing taken down successfully.");
            fetchAdminData();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Failed to take down listing");
        } finally {
            setActionLoading(false);
        }
    };

    const handleHardDeleteListing = async (listingId) => {
        if (!window.confirm("Are you sure you want to PERMANENTLY delete this listing from database?")) return;
        setActionLoading(true);
        setErrorMsg("");
        setSuccessMsg("");
        try {
            await api.delete(`/admin/listings/${listingId}`);
            setSuccessMsg("Listing permanently deleted.");
            fetchAdminData();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Failed to delete listing");
        } finally {
            setActionLoading(false);
        }
    };

    const handleUserSuspension = async (userId, suspend) => {
        const actionText = suspend ? "SUSPEND" : "ACTIVE";
        if (!window.confirm(`Are you sure you want to change user status to ${actionText}?`)) return;

        setActionLoading(true);
        setErrorMsg("");
        setSuccessMsg("");
        try {
            await api.patch(`/admin/users/${userId}/status`, { status: actionText });
            setSuccessMsg(`User status updated to ${actionText}`);
            fetchAdminData();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Failed to update user status");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fbfbfa]">
                <Loader2 size={36} className="animate-spin text-[#aa3bff] mb-2" />
                <p className="text-sm text-gray-500">Initializing moderator access...</p>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#fbfbfa] px-4 md:px-8 py-8 flex flex-col items-center text-left">
            <div className="w-full max-w-6xl">
                
                {/* Header */}
                <div className="flex items-center space-x-3 mb-8">
                    <div className="p-3 bg-red-500/10 text-red-600 rounded-2xl">
                        <Shield size={24} />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight m-0">Admin Portal</h2>
                        <p className="text-gray-500 text-sm mt-1">Review metrics, resolve report claims, and suspend users</p>
                    </div>
                </div>

                {errorMsg && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-semibold flex items-center space-x-2">
                        <AlertCircle size={16} />
                        <span>{errorMsg}</span>
                    </div>
                )}

                {successMsg && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-600 rounded-xl text-sm font-semibold flex items-center space-x-2">
                        <Check size={16} />
                        <span>{successMsg}</span>
                    </div>
                )}

                {/* Metrics Stats Row */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                        <div className="bg-white border border-[#e5e4e7] p-5 rounded-2xl">
                            <Users size={16} className="text-gray-400 mb-2" />
                            <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Users</h5>
                            <p className="text-2xl font-black text-gray-900 mt-1">{stats.users.total}</p>
                        </div>
                        <div className="bg-white border border-[#e5e4e7] p-5 rounded-2xl">
                            <Check size={16} className="text-green-500 mb-2" />
                            <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Users</h5>
                            <p className="text-2xl font-black text-gray-900 mt-1">{stats.users.active}</p>
                        </div>
                        <div className="bg-white border border-[#e5e4e7] p-5 rounded-2xl">
                            <Ban size={16} className="text-red-500 mb-2" />
                            <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Suspended</h5>
                            <p className="text-2xl font-black text-gray-900 mt-1">{stats.users.suspended}</p>
                        </div>
                        <div className="bg-white border border-[#e5e4e7] p-5 rounded-2xl">
                            <Tag size={16} className="text-[#aa3bff] mb-2" />
                            <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Items</h5>
                            <p className="text-2xl font-black text-gray-900 mt-1">{stats.listings.active}</p>
                        </div>
                        <div className="bg-white border border-[#e5e4e7] p-5 rounded-2xl">
                            <AlertTriangle size={16} className="text-amber-500 mb-2" />
                            <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending Reports</h5>
                            <p className="text-2xl font-black text-gray-900 mt-1">{stats.reports.pending}</p>
                        </div>
                    </div>
                )}

                {/* Main Moderation Center */}
                <div className="bg-white border border-[#e5e4e7] rounded-3xl overflow-hidden p-6 md:p-8">
                    
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100 mb-6 space-x-6">
                        <button
                            onClick={() => setTab("reports")}
                            className={`pb-3 font-bold text-sm tracking-wide transition-all border-b-2 cursor-pointer ${
                                tab === "reports" ? "border-red-500 text-red-600" : "border-transparent text-gray-400 hover:text-gray-600"
                            }`}
                        >
                            Reports Review ({reports.length})
                        </button>
                    </div>

                    {tab === "reports" && (
                        reports.length === 0 ? (
                            <div className="text-center py-16">
                                <AlertTriangle size={48} className="mx-auto text-gray-200 mb-3" />
                                <h4 className="font-bold text-gray-800 text-lg">No reports submitted</h4>
                                <p className="text-gray-500 text-sm mt-1">Excellent! The marketplace is clean.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {reports.map(report => (
                                    <div
                                        key={report._id}
                                        className="p-6 border border-gray-100 rounded-2xl bg-[#fafafa]/30 flex flex-col gap-5 text-sm"
                                    >
                                        {/* Report info */}
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                                            <div>
                                                <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-md text-[10px] font-bold tracking-wider uppercase">
                                                    {report.reason}
                                                </span>
                                                <p className="text-gray-500 text-xs mt-1">
                                                    Reporter: <span className="font-semibold text-gray-800">{report.reporter?.name}</span> ({report.reporter?.email})
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <span className="text-xs text-gray-400 font-semibold">Status:</span>
                                                <span className={`px-2 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider ${
                                                    report.status === "PENDING" ? "bg-amber-100 text-amber-700" :
                                                    report.status === "UNDER_REVIEW" ? "bg-blue-100 text-blue-700" :
                                                    report.status === "RESOLVED" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                                                }`}>
                                                    {report.status}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Listing Context */}
                                        <div className="bg-white border border-gray-100 p-4 rounded-xl flex items-center justify-between">
                                            <div>
                                                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Reported Product</p>
                                                {report.listing ? (
                                                    <>
                                                        <h5 className="font-bold text-sm text-gray-900 mt-1">{report.listing.title}</h5>
                                                        <p className="text-xs text-gray-500 leading-tight">
                                                            Price: ₹{report.listing.price} • Seller: <span className="font-semibold">{report.listing.seller?.name}</span> ({report.listing.seller?.email}) • Status: {report.listing.status}
                                                        </p>
                                                    </>
                                                ) : (
                                                    <p className="text-xs text-red-500 mt-1 font-semibold">Listing has already been deleted/removed</p>
                                                )}
                                            </div>
                                            {report.listing && (
                                                <button
                                                    onClick={() => navigate(`/listing/${report.listing._id}`)}
                                                    className="p-2 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer"
                                                >
                                                    <Eye size={12} />
                                                    <span>View</span>
                                                </button>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Reporter Comment</p>
                                            <p className="text-gray-700 mt-1 text-sm bg-white p-3 border border-gray-100 rounded-xl">
                                                {report.description}
                                            </p>
                                        </div>

                                        {/* Moderation Controls */}
                                        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-100">
                                            {/* Report status buttons */}
                                            <div className="flex items-center space-x-2 border-r border-gray-100 pr-4">
                                                {report.status === "PENDING" && (
                                                    <button
                                                        onClick={() => handleReportStatus(report._id, "UNDER_REVIEW")}
                                                        disabled={actionLoading}
                                                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold rounded-lg text-xs cursor-pointer"
                                                    >
                                                        Review
                                                    </button>
                                                )}
                                                {report.status !== "RESOLVED" && (
                                                    <button
                                                        onClick={() => handleReportStatus(report._id, "RESOLVED")}
                                                        disabled={actionLoading}
                                                        className="px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-600 font-semibold rounded-lg text-xs cursor-pointer"
                                                    >
                                                        Resolve
                                                    </button>
                                                )}
                                                {report.status !== "DISMISSED" && (
                                                    <button
                                                        onClick={() => handleReportStatus(report._id, "DISMISSED")}
                                                        disabled={actionLoading}
                                                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold rounded-lg text-xs cursor-pointer"
                                                    >
                                                        Dismiss
                                                    </button>
                                                )}
                                            </div>

                                            {/* Moderation Action triggers */}
                                            {report.listing && (
                                                <>
                                                    <button
                                                        onClick={() => handleTakeDownListing(report.listing._id)}
                                                        disabled={actionLoading || report.listing.status === "REMOVED"}
                                                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 size={12} />
                                                        <span>Take Down Listing</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleHardDeleteListing(report.listing._id)}
                                                        disabled={actionLoading}
                                                        className="px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-500 font-semibold rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 size={12} />
                                                        <span>Hard Delete</span>
                                                    </button>
                                                    {report.listing.seller && (
                                                        <button
                                                            onClick={() => handleUserSuspension(
                                                                report.listing.seller._id,
                                                                report.listing.seller.status !== "SUSPENDED"
                                                            )}
                                                            disabled={actionLoading}
                                                            className={`px-3 py-1.5 font-semibold rounded-lg text-xs flex items-center space-x-1 transition-colors cursor-pointer ${
                                                                report.listing.seller.status === "SUSPENDED"
                                                                    ? "bg-green-50 hover:bg-green-100 text-green-600"
                                                                    : "bg-red-50 hover:bg-red-100 text-red-600"
                                                            }`}
                                                        >
                                                            <Ban size={12} />
                                                            <span>
                                                                {report.listing.seller.status === "SUSPENDED" ? "Unsuspend Seller" : "Suspend Seller"}
                                                            </span>
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
