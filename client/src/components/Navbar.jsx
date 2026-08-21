import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { LogOut, Home, MessageSquare, Bell, Shield, User, ClipboardList, Tag, Menu, X, Settings, CheckCheck, Loader2 } from "lucide-react";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [unreadCount, setUnreadCount] = useState(0);
    const [mobileOpen, setMobileOpen] = useState(false);

    // Dropdown notification state
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notifLoading, setNotifLoading] = useState(false);

    const fetchNotificationsCount = async () => {
        if (!user) return;
        try {
            const res = await api.get("/notifications");
            setUnreadCount(res.data.notifications.filter(n => !n.isRead).length);
        } catch (err) { /* silent */ }
    };

    const loadNotificationsList = async () => {
        setNotifLoading(true);
        try {
            const res = await api.get("/notifications");
            setNotifications(res.data.notifications || []);
        } catch (err) {
            console.error(err);
        } finally {
            setNotifLoading(false);
        }
    };

    useEffect(() => {
        fetchNotificationsCount();
        const interval = setInterval(fetchNotificationsCount, 15000);
        return () => clearInterval(interval);
    }, [user, location]);

    useEffect(() => {
        if (showNotifications) {
            loadNotificationsList();
        }
    }, [showNotifications]);

    useEffect(() => { 
        setMobileOpen(false); 
        setShowNotifications(false);
    }, [location]);

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const handleMarkAllRead = async () => {
        try {
            await api.patch("/notifications/read-all");
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    const handleNotificationClick = async (notif) => {
        try {
            if (!notif.isRead) {
                await api.patch(`/notifications/${notif._id}/read`);
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (e) {
            console.error(e);
        }

        setShowNotifications(false);

        // Routing based on type
        if (notif.type === "NEW_RESERVATION" && notif.listing) {
            navigate(`/listing/${notif.listing}`);
        } else if (notif.type === "NEW_REVIEW") {
            navigate(`/profile/${user._id}`);
        } else if (notif.listing) {
            navigate(`/listing/${notif.listing}`);
        } else {
            navigate(`/reservations`);
        }
    };

    if (!user) return null;

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { to: "/", icon: Home, label: "Marketplace" },
        { to: "/my-listings", icon: Tag, label: "My Listings" },
        { to: "/reservations", icon: ClipboardList, label: "Reservations" },
        { to: "/chat", icon: MessageSquare, label: "Chats" },
    ];

    return (
        <>
            <nav className="w-full sticky top-0 z-50 bg-white border-b-2 border-black select-none" style={{ fontFamily: "Inter, sans-serif" }}>
                <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2.5 shrink-0 hover:translate-x-[-1px] transition-transform">
                        <div className="w-8 h-8 flex items-center justify-center text-white font-black text-sm border-2 border-black shadow-[1.5px_1.5px_0px_0px_#000] rounded-lg" style={{ background: "#f97316" }}>H</div>
                        <span className="font-extrabold text-black text-lg tracking-tight uppercase">HostelHub</span>
                    </Link>

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex items-center gap-2 flex-1 ml-8">
                        {navLinks.map(({ to, icon: Icon, label }) => {
                            const active = isActive(to);
                            return (
                                <Link key={to} to={to}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-all border-2 border-transparent rounded-lg ${
                                        active 
                                            ? "bg-orange-500 text-white border-black shadow-[1.5px_1.5px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                            : "text-black hover:bg-black/5 hover:border-black/10"
                                    }`}>
                                    <Icon size={13} className="stroke-[2.5]" />
                                    <span>{label}</span>
                                </Link>
                            );
                        })}
                        {user.role === "ADMIN" && (
                            <Link to="/admin"
                                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-all border-2 border-transparent rounded-lg ${
                                    isActive("/admin")
                                        ? "bg-red-500 text-white border-black shadow-[1.5px_1.5px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                        : "text-red-600 hover:bg-red-50 hover:border-red-500/10"
                                }`}>
                                <Shield size={13} className="stroke-[2.5]" />
                                <span>Admin</span>
                            </Link>
                        )}
                    </div>

                    {/* Right Hand Actions */}
                    <div className="flex items-center gap-2 relative">
                        {/* Notification Bell Icon button */}
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className={`relative p-2 border-2 border-transparent rounded-lg transition-all cursor-pointer ${
                                showNotifications 
                                    ? "bg-yellow-400 text-black border-black shadow-[1.5px_1.5px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                    : "text-black hover:bg-black/5"
                            }`}
                        >
                            <Bell size={18} className="stroke-[2.5]" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border border-black rounded-full" />
                            )}
                        </button>

                        {/* Floating Notifications Dropdown Popup Overlay */}
                        {showNotifications && (
                            <>
                                {/* Transparent click catcher to close dropdown */}
                                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                                
                                <div className="absolute right-0 top-11 w-80 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_0px_#000] z-50 py-3 overflow-hidden text-left font-sans">
                                    <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-100">
                                        <span className="text-xs font-black uppercase text-black">Alerts</span>
                                        {unreadCount > 0 && (
                                            <button
                                                onClick={handleMarkAllRead}
                                                className="text-[10px] font-black text-orange-500 uppercase flex items-center gap-0.5 hover:underline cursor-pointer"
                                            >
                                                <CheckCheck size={11} className="stroke-[2.5]" />
                                                <span>Mark Read</span>
                                            </button>
                                        )}
                                    </div>

                                    <div className="max-h-72 overflow-y-auto min-h-[100px] divide-y divide-gray-100">
                                        {notifLoading ? (
                                            <div className="py-8 flex items-center justify-center">
                                                <Loader2 size={18} className="animate-spin text-orange-500 stroke-[2.5]" />
                                            </div>
                                        ) : notifications.length === 0 ? (
                                            <div className="py-8 text-center text-gray-400 text-xs font-semibold uppercase">
                                                No new notifications
                                            </div>
                                        ) : (
                                            notifications.map(notif => (
                                                <button
                                                    key={notif._id}
                                                    onClick={() => handleNotificationClick(notif)}
                                                    className={`w-full px-4 py-3 text-left transition-colors flex items-start gap-2.5 hover:bg-orange-50/20 cursor-pointer ${
                                                        !notif.isRead ? "bg-orange-50/5 font-semibold" : ""
                                                    }`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-1.5 ${
                                                        notif.isRead ? "opacity-0" : ""
                                                    }`} />
                                                    <div className="grow min-w-0">
                                                        <p className="text-xs text-black leading-tight break-words">{notif.message}</p>
                                                        <span className="text-[9px] text-gray-400 font-bold uppercase block mt-1">
                                                            {new Date(notif.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                                                        </span>
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Divider */}
                        <div className="hidden md:block h-6 w-[1.5px] bg-black mx-1" />

                        {/* User Profile Info & Setting */}
                        <div className="hidden md:flex items-center gap-2">
                            {user.avatar ? (
                                <img src={user.avatar} alt="avatar" className="w-8 h-8 border-2 border-black object-cover rounded-lg" />
                            ) : (
                                <div className="w-8 h-8 bg-orange-100 border-2 border-black flex items-center justify-center rounded-lg">
                                    <User size={14} className="text-black stroke-[2.5]" />
                                </div>
                            )}
                            <div className="flex flex-col leading-none text-left">
                                <span className="text-[11px] font-black text-black uppercase tracking-wider max-w-[90px] truncate">{user.name}</span>
                                <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-0.5">{user.hostel}</span>
                            </div>
                            <Link to="/settings" title="Settings"
                                className={`p-2 border-2 border-transparent rounded-lg transition-all ${
                                    isActive("/settings")
                                        ? "bg-yellow-400 text-black border-black shadow-[1.5px_1.5px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                        : "text-black hover:bg-black/5"
                                }`}>
                                <Settings size={15} className="stroke-[2.5]" />
                            </Link>
                            <button onClick={handleLogout} title="Logout"
                                className="p-2 text-black hover:text-red-500 hover:bg-red-50 border-2 border-transparent hover:border-black rounded-lg cursor-pointer transition-all">
                                <LogOut size={15} className="stroke-[2.5]" />
                            </button>
                        </div>

                        {/* Mobile Hamburg Trigger */}
                        <button className="md:hidden p-2 border-2 border-black bg-white shadow-[1.5px_1.5px_0px_0px_#000] rounded-lg text-black hover:bg-orange-50 cursor-pointer" onClick={() => setMobileOpen(!mobileOpen)}>
                            {mobileOpen ? <X size={18} className="stroke-[2.5]" /> : <Menu size={18} className="stroke-[2.5]" />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Dropdown Panel */}
            {mobileOpen && (
                <div className="md:hidden fixed top-16 inset-x-0 z-40 bg-white border-b-2 border-black shadow-[3px_3px_0px_0px_#000] py-3 px-4 rounded-b-xl"
                    style={{ fontFamily: "Inter, sans-serif" }}>
                    <div className="flex flex-col gap-2">
                        {navLinks.map(({ to, icon: Icon, label }) => {
                            const active = isActive(to);
                            return (
                                <Link key={to} to={to}
                                    className={`flex items-center gap-3 px-4 py-3 text-xs font-black uppercase border-2 border-black rounded-lg transition-all ${
                                        active 
                                            ? "bg-orange-500 text-white shadow-[2px_2px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                            : "bg-white text-black hover:bg-orange-50"
                                    }`}>
                                    <Icon size={16} className="stroke-[2.5]" />
                                    <span>{label}</span>
                                </Link>
                            );
                        })}
                        {user.role === "ADMIN" && (
                            <Link to="/admin" 
                                className={`flex items-center gap-3 px-4 py-3 text-xs font-black uppercase border-2 border-black rounded-lg transition-all ${
                                    isActive("/admin") 
                                        ? "bg-red-500 text-white shadow-[2px_2px_0px_0px_#000] translate-x-[-0.5px] translate-y-[-0.5px]" 
                                        : "bg-white text-red-600 hover:bg-red-50"
                                }`}>
                                <Shield size={16} className="stroke-[2.5]" />
                                <span>Admin Portal</span>
                            </Link>
                        )}
                        <div className="mt-2 pt-3 border-t-2 border-black flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                {user.avatar ? (
                                    <img src={user.avatar} alt="avatar" className="w-8 h-8 border-2 border-black object-cover rounded-lg" />
                                ) : (
                                    <div className="w-8 h-8 bg-orange-100 border-2 border-black flex items-center justify-center rounded-lg">
                                        <User size={14} className="text-black stroke-[2.5]" />
                                    </div>
                                )}
                                <div className="text-left">
                                    <p className="text-xs font-black text-black uppercase leading-tight">{user.name}</p>
                                    <p className="text-[10px] text-gray-500 uppercase leading-none mt-0.5">{user.hostel}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Link to="/settings" className="p-2 border-2 border-black bg-white hover:bg-orange-50 text-black shadow-[1.5px_1.5px_0px_0px_#000] rounded-lg cursor-pointer">
                                    <Settings size={14} className="stroke-[2.5]" />
                                </Link>
                                <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase border-2 border-black bg-red-100 hover:bg-red-200 text-red-700 shadow-[1.5px_1.5px_0px_0px_#000] rounded-lg cursor-pointer">
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
