import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import InteractiveCharacters from "../components/InteractiveCharacters";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            setFormError("Please enter both email and password");
            return;
        }

        setLoading(true);
        setFormError("");
        try {
            await login(email, password);
            navigate("/");
        } catch (err) {
            setFormError(err.message || "Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-screen h-screen flex flex-col md:flex-row bg-white overflow-hidden select-none">
            
            {/* Left Side: Interactive Cartoon Characters - full height on desktop */}
            <div className="w-full md:w-1/2 bg-[#e5e7eb] p-8 flex flex-col justify-between h-[45vh] md:h-full relative overflow-hidden">
                {/* Brand Header */}
                <div className="flex items-center space-x-2 font-bold text-xl text-[#aa3bff] text-left">
                    <span className="w-8 h-8 rounded-lg bg-[#aa3bff] text-white flex items-center justify-center">H</span>
                    <span>HostelHub</span>
                </div>

                {/* Cartoon SVG component in center */}
                <div className="grow flex items-center justify-center max-w-md mx-auto w-full">
                    <InteractiveCharacters isPasswordVisible={showPassword} />
                </div>

                {/* Security Badge Footer */}
                <div className="flex items-center space-x-2 text-gray-500">
                    <ShieldCheck size={14} className="text-[#aa3bff]" />
                    <span className="text-xs font-semibold uppercase tracking-wider">HostelHub Secure Login</span>
                </div>
            </div>

            {/* Right Side: Login Form - full height on desktop */}
            <div className="w-full md:w-1/2 flex flex-col justify-between p-8 md:p-16 h-[55vh] md:h-full overflow-y-auto bg-[#fbfbfa]">
                <div className="hidden md:block" />

                {/* Form Wrapper */}
                <div className="max-w-md w-full mx-auto py-4">
                    <div className="mb-8 text-left">
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Welcome back</h2>
                        <p className="text-gray-500 text-sm mt-1.5">Enter your details to access student deals</p>
                    </div>

                    {formError && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-semibold text-left">
                            {formError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="flex flex-col text-left">
                            <label className="text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors"
                                placeholder="anna@gmail.com"
                                required
                            />
                        </div>

                        <div className="flex flex-col text-left">
                            <label className="text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#aa3bff] transition-colors pr-10"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-[#1a1a1a] hover:bg-black text-white font-bold rounded-xl text-sm shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    <span>Verifying credentials...</span>
                                </>
                            ) : (
                                <span>Log In</span>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500">
                        <span>Don't have an account? </span>
                        <Link to="/register" className="font-bold text-[#aa3bff] hover:underline">Sign Up</Link>
                    </div>
                </div>

                {/* Footer terms and conditions */}
                <div className="max-w-md w-full mx-auto text-center border-t border-gray-100 pt-6 mt-6 shrink-0">
                    <p className="text-[10px] text-gray-400 leading-relaxed font-semibold">
                        By logging into HostelHub, you agree to our{" "}
                        <a href="#" onClick={(e) => { e.preventDefault(); alert("Terms & Conditions:\n\n1. You must be an active student on campus to trade.\n2. Any fraud, prohibited item sales, or misleading reports will lead to immediate account suspension."); }} className="underline hover:text-gray-600">Terms & Conditions</a> and our{" "}
                        <a href="#" onClick={(e) => { e.preventDefault(); alert("Student Marketplace Agreement:\n\nHostelHub is a local student trade board. Trades occur directly between buyer and seller in designated hostel lobbies. HostelHub is not responsible for transaction values or claims."); }} className="underline hover:text-gray-600">student Marketplace Agreement</a>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
