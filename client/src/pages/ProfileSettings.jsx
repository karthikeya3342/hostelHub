import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { User, Shield, Key, Check, AlertCircle, Loader2 } from "lucide-react";

const ProfileSettings = () => {
    const { user, updateProfile } = useAuth();

    // Profile Details Form State
    const [profileForm, setProfileForm] = useState({
        department: user?.department || "",
        year: user?.year || 1,
        hostel: user?.hostel || "",
        phone: user?.phone || ""
    });
    const [profileMsg, setProfileMsg] = useState("");
    const [profileError, setProfileError] = useState("");
    const [profileLoading, setProfileLoading] = useState(false);

    // Password Update Form State
    const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "" });
    const [passMsg, setPassMsg] = useState("");
    const [passError, setPassError] = useState("");
    const [passLoading, setPassLoading] = useState(false);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setProfileMsg("");
        setProfileError("");
        setProfileLoading(true);
        try {
            await updateProfile({
                department: profileForm.department.trim(),
                year: Number(profileForm.year),
                hostel: profileForm.hostel.trim(),
                phone: profileForm.phone.trim()
            });
            setProfileMsg("Profile updated successfully!");
        } catch (err) {
            setProfileError(err.message || "Failed to update profile details");
        } finally {
            setProfileLoading(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        setPassMsg("");
        setPassError("");
        if (passForm.currentPassword === passForm.newPassword) {
            setPassError("New password cannot be the same as current password");
            return;
        }
        setPassLoading(true);
        try {
            const res = await api.patch("/auth/updatePassword", passForm);
            setPassMsg(res.data.message || "Password updated successfully!");
            setPassForm({ currentPassword: "", newPassword: "" });
        } catch (err) {
            setPassError(err.response?.data?.message || "Failed to update password");
        } finally {
            setPassLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen bg-[#fff8f5] px-4 md:px-6 py-8 flex flex-col items-center text-left" style={{ fontFamily: "Inter, sans-serif" }}>
            <div className="w-full max-w-4xl bg-white border-4 border-black p-6 md:p-10 shadow-[8px_8px_0px_0px_#000] flex flex-col md:flex-row gap-10">
                
                {/* Left Side: Sidebar / Overview */}
                <div className="w-full md:w-1/3 shrink-0 flex flex-col gap-6">
                    <div className="flex items-center gap-3 text-left">
                        <div className="p-3 bg-orange-500 border-3 border-black text-white shadow-[2px_2px_0px_0px_#000]">
                            <User size={24} className="stroke-[2.5]" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black uppercase text-black tracking-tight">Account Settings</h2>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-wider mt-0.5">Manage details & password</p>
                        </div>
                    </div>

                    <div className="bg-orange-50/40 border-3 border-black p-4 flex items-center gap-3 shadow-[3px_3px_0px_0px_#000]">
                        {user?.avatar ? (
                            <img src={user.avatar} alt="avatar" className="w-12 h-12 border-2 border-black object-cover shrink-0" />
                        ) : (
                            <div className="w-12 h-12 bg-orange-100 border-2 border-black flex items-center justify-center text-black shrink-0">
                                <User size={20} className="stroke-[2.5]" />
                            </div>
                        )}
                        <div className="min-w-0 text-left">
                            <h4 className="font-extrabold text-sm text-black uppercase truncate leading-tight">{user?.name}</h4>
                            <p className="text-[10px] text-gray-500 font-semibold truncate leading-none mt-1">{user?.email}</p>
                            <span className="neo-badge mt-2.5 text-[8px] px-1.5 py-0.5">{user?.role}</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Action Forms */}
                <div className="flex-1 space-y-10">
                    
                    {/* Section 1: Profile Details */}
                    <div>
                        <h3 className="text-lg font-black uppercase text-black border-b-3 border-black pb-3 mb-5 flex items-center gap-2">
                            <User size={18} className="text-orange-500 stroke-[2.5]" />
                            <span>Profile Details</span>
                        </h3>

                        {profileMsg && (
                            <div className="mb-4 p-3 border-2 border-black bg-green-100 text-green-800 font-bold text-xs uppercase">
                                {profileMsg}
                            </div>
                        )}
                        {profileError && (
                            <div className="mb-4 p-3 border-2 border-black bg-red-100 text-red-700 font-bold text-xs uppercase">
                                {profileError}
                            </div>
                        )}

                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Department</label>
                                    <input type="text" required value={profileForm.department}
                                        onChange={e => setProfileForm({ ...profileForm, department: e.target.value })}
                                        className="neo-input w-full px-4 py-2.5 text-sm font-semibold" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Year</label>
                                    <input type="number" required min="1" max="5" value={profileForm.year}
                                        onChange={e => setProfileForm({ ...profileForm, year: e.target.value })}
                                        className="neo-input w-full px-4 py-2.5 text-sm font-semibold" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Hostel</label>
                                    <input type="text" required value={profileForm.hostel}
                                        onChange={e => setProfileForm({ ...profileForm, hostel: e.target.value })}
                                        className="neo-input w-full px-4 py-2.5 text-sm font-semibold" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Phone Number</label>
                                    <input type="text" value={profileForm.phone}
                                        onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                                        className="neo-input w-full px-4 py-2.5 text-sm font-semibold"
                                        placeholder="Optional phone" />
                                </div>
                            </div>
                            <button type="submit" disabled={profileLoading}
                                className="neo-btn-primary px-6 py-3 text-xs font-black uppercase disabled:opacity-60">
                                {profileLoading ? "Saving..." : "Save Details"}
                            </button>
                        </form>
                    </div>

                    {/* Section 2: Change Password */}
                    <div>
                        <h3 className="text-lg font-black uppercase text-black border-b-3 border-black pb-3 mb-5 flex items-center gap-2">
                            <Key size={18} className="text-orange-500 stroke-[2.5]" />
                            <span>Change Password</span>
                        </h3>

                        {passMsg && (
                            <div className="mb-4 p-3 border-2 border-black bg-green-100 text-green-800 font-bold text-xs uppercase">
                                {passMsg}
                            </div>
                        )}
                        {passError && (
                            <div className="mb-4 p-3 border-2 border-black bg-red-100 text-red-700 font-bold text-xs uppercase">
                                {passError}
                            </div>
                        )}

                        <form onSubmit={handleUpdatePassword} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">Current Password</label>
                                <input type="password" required value={passForm.currentPassword}
                                    onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })}
                                    className="neo-input w-full px-4 py-2.5 text-sm font-semibold"
                                    placeholder="••••••" />
                                <span className="text-[9px] text-gray-400 font-bold uppercase mt-1.5 block">Must be at least 6 characters</span>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1.5 block">New Password</label>
                                <input type="password" required value={passForm.newPassword}
                                    onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })}
                                    className="neo-input w-full px-4 py-2.5 text-sm font-semibold"
                                    placeholder="••••••" />
                                <span className="text-[9px] text-gray-400 font-bold uppercase mt-1.5 block">Must be at least 6 characters</span>
                            </div>
                            <button type="submit" disabled={passLoading}
                                className="neo-btn-primary px-6 py-3 text-xs font-black uppercase disabled:opacity-60">
                                {passLoading ? "Updating..." : "Update Password"}
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ProfileSettings;
