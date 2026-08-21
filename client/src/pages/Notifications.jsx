import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { Bell, Check, ClipboardCheck, Info, Heart, ShoppingBag, Ban, Star, ShieldAlert, Loader2, MailOpen } from "lucide-react";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchNotifications = async () => {
        try {
            const res = await api.get("/notifications");
            setNotifications(res.data.notifications);
        } catch (err) {
            console.error("Error fetching notifications:", err);
            setError("Failed to fetch notifications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            // Update local state without full reload
            setNotifications(prev =>
                prev.map(notif => notif._id === id ? { ...notif, isRead: true } : notif)
            );
        } catch (err) {
            console.error("Error marking notification read:", err);
        }
    };

    const handleMarkAllRead = async () => {
        setActionLoading(true);
        try {
            await api.patch("/notifications/read-all");
            setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
        } catch (err) {
            console.error("Error marking all read:", err);
        } finally {
            setActionLoading(false);
        }
    };

    const getNotificationStyles = (type) => {
        switch (type) {
            case "NEW_RESERVATION":
                return {
                    icon: <ShoppingBag size={18} />,
                    bgColor: "bg-blue-50 text-blue-700 border-blue-100"
                };
            case "RESERVATION_ACCEPTED":
                return {
                    icon: <Check size={18} />,
                    bgColor: "bg-green-50 text-green-700 border-green-100"
                };
            case "RESERVATION_REJECTED":
            case "RESERVATION_CANCELLED":
            case "DEAL_CANCELLED":
                return {
                    icon: <Ban size={18} />,
                    bgColor: "bg-red-50 text-red-700 border-red-100"
                };
            case "DEAL_COMPLETED":
                return {
                    icon: <ClipboardCheck size={18} />,
                    bgColor: "bg-emerald-50 text-emerald-700 border-emerald-100"
                };
            case "NEW_REVIEW":
                return {
                    icon: <Star size={18} />,
                    bgColor: "bg-amber-50 text-amber-700 border-amber-100"
                };
            case "NEW_REPORT":
                return {
                    icon: <ShieldAlert size={18} />,
                    bgColor: "bg-purple-50 text-purple-700 border-purple-100"
                };
            default:
                return {
                    icon: <Info size={18} />,
                    bgColor: "bg-gray-50 text-gray-700 border-gray-100"
                };
        }
    };

    if (loading) {
        return (
            <div className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-[#fbfbfa]">
                <Loader2 size={36} className="animate-spin text-[#aa3bff] mb-2" />
                <p className="text-sm text-gray-500">Loading notifications...</p>
            </div>
        );
    }

    const unreadNotifications = notifications.filter(n => !n.isRead);

    return (
        <div className="w-full min-h-screen bg-[#fbfbfa] px-4 md:px-8 py-8 flex flex-col items-center text-left">
            <div className="w-full max-w-4xl bg-white border border-[#e5e4e7] rounded-3xl p-6 md:p-10 shadow-xs">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center space-x-3">
                        <div className="p-3 bg-[#aa3bff]/10 text-[#aa3bff] rounded-2xl">
                            <Bell size={24} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight m-0">Notifications</h2>
                            <p className="text-gray-500 text-sm mt-1">
                                You have {unreadNotifications.length} unread updates
                            </p>
                        </div>
                    </div>

                    {unreadNotifications.length > 0 && (
                        <button
                            onClick={handleMarkAllRead}
                            disabled={actionLoading}
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-xs flex items-center space-x-1.5 transition-colors cursor-pointer self-start sm:self-auto"
                        >
                            <MailOpen size={14} />
                            <span>Mark all as read</span>
                        </button>
                    )}
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-semibold">
                        {error}
                    </div>
                )}

                {notifications.length === 0 ? (
                    <div className="text-center py-16 border border-dashed border-gray-200 rounded-3xl bg-[#fcfbf9]">
                        <Bell size={48} className="mx-auto text-gray-300 mb-4" />
                        <h4 className="font-bold text-gray-800 text-lg">No updates yet</h4>
                        <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
                            We'll notify you here about buy requests, acceptance events, completed deals, and reports.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {notifications.map(notif => {
                            const styles = getNotificationStyles(notif.type);
                            return (
                                <div
                                    key={notif._id}
                                    onClick={() => !notif.isRead && handleMarkRead(notif._id)}
                                    className={`p-5 border rounded-2xl flex items-start gap-4 transition-all relative overflow-hidden ${
                                        notif.isRead 
                                            ? "bg-[#fafafa]/60 border-gray-100 opacity-70" 
                                            : "bg-white border-gray-200 shadow-xs cursor-pointer hover:border-gray-300"
                                    }`}
                                >
                                    {/* Icon Badge */}
                                    <div className={`p-2.5 rounded-xl border shrink-0 ${styles.bgColor}`}>
                                        {styles.icon}
                                    </div>

                                    {/* Content */}
                                    <div className="grow text-left">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-xs font-bold text-gray-400 tracking-wider uppercase">
                                                {notif.type.replace("_", " ")}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-semibold">
                                                {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className="text-gray-800 font-medium text-sm mt-1.5 leading-relaxed">
                                            {notif.message}
                                        </p>
                                        
                                        {/* Dynamic link to details */}
                                        {notif.listing && (
                                            <div className="mt-3">
                                                <Link
                                                    to={`/listing/${notif.listing}`}
                                                    className="inline-flex text-xs font-bold text-[#aa3bff] hover:underline"
                                                    onClick={(e) => e.stopPropagation()} // prevent double trigger
                                                >
                                                    View Details &rarr;
                                                </Link>
                                            </div>
                                        )}
                                    </div>

                                    {/* Unread marker bar */}
                                    {!notif.isRead && (
                                        <div className="absolute top-0 left-0 bottom-0 w-1 bg-[#aa3bff]" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
