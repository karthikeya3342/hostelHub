import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        department: "",
        year: 1,
        hostel: "",
        phone: "",
        avatar: ""
    });
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === "year" ? Number(value) : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { name, email, password, department, year, hostel } = formData;
        if (!name || !email || !password || !department || !year || !hostel) {
            setFormError("All required fields must be filled out");
            return;
        }

        setLoading(true);
        setFormError("");
        try {
            // Clean optional inputs
            const payload = { ...formData };
            if (!payload.phone.trim()) delete payload.phone;
            if (!payload.avatar.trim()) delete payload.avatar;

            await register(payload);
            navigate("/");
        } catch (err) {
            setFormError(err.message || "Registration failed. Please check details.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-[90vh] flex items-center justify-center bg-[#fbfbfa] p-4 md:p-8">
            <div className="w-full max-w-2xl bg-white border border-[#e5e4e7] rounded-3xl shadow-sm overflow-hidden p-8 md:p-12">
                <div className="mb-8 text-center md:text-left">
                    <div className="w-10 h-10 rounded-xl bg-[#aa3bff] text-white flex items-center justify-center font-bold text-xl mb-4 mx-auto md:mx-0">H</div>
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Create an account</h2>
                    <p className="text-gray-500 text-sm mt-1">Join HostelHub to start trading within your community</p>
                </div>

                {formError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium">
                        {formError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Full Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="Anna Karenina"
                                required
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Email Address *</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="anna@gmail.com"
                                required
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Password *</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="Min 6 characters"
                                required
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Department *</label>
                            <input
                                type="text"
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="CSE, ECE, Mechanical..."
                                required
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Academic Year *</label>
                            <select
                                name="year"
                                value={formData.year}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                required
                            >
                                <option value={1}>1st Year</option>
                                <option value={2}>2nd Year</option>
                                <option value={3}>3rd Year</option>
                                <option value={4}>4th Year</option>
                            </select>
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Hostel Name *</label>
                            <input
                                type="text"
                                name="hostel"
                                value={formData.hostel}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="Tandon, Othmer, Clark..."
                                required
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Phone Number (Optional)</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="+91 9999999999"
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Avatar Image URL (Optional)</label>
                            <input
                                type="url"
                                name="avatar"
                                value={formData.avatar}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-[#fdfdfd] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="https://example.com/avatar.jpg"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 mt-6 bg-[#aa3bff] hover:bg-[#8b2ee0] text-white font-medium rounded-xl text-sm shadow-sm transition-all flex items-center justify-center space-x-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                <span>Creating account...</span>
                            </>
                        ) : (
                            <span>Sign Up</span>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center text-sm text-gray-500">
                    <span>Already have an account? </span>
                    <Link to="/login" className="font-semibold text-[#aa3bff] hover:underline">Log In</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
