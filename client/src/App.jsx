import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import Navbar from "./components/Navbar";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ListingDetails from "./pages/ListingDetails";
import MyReservations from "./pages/MyReservations";
import MyListings from "./pages/MyListings";
import Notifications from "./pages/Notifications";
import Chat from "./pages/Chat";
import AdminDashboard from "./pages/AdminDashboard";
import ProfileSettings from "./pages/ProfileSettings";
import UserProfile from "./pages/UserProfile";
import NotFound from "./pages/NotFound";

// Auth Gate Wrapper
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="w-full min-h-screen flex flex-col items-center justify-center bg-[#fbfbfa] select-none">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#aa3bff]" />
                <p className="text-xs text-gray-400 mt-3 font-semibold tracking-wide uppercase">Verifying Session...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="w-full min-h-screen bg-[#fbfbfa] flex flex-col">
            <Navbar />
            <main className="w-full grow flex flex-col">
                {children}
            </main>
        </div>
    );
};

// Anonymous Route (Redirects to dashboard if logged in)
const AnonymousRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="w-full min-h-screen flex flex-col items-center justify-center bg-[#fbfbfa] select-none">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#aa3bff]" />
                <p className="text-xs text-gray-400 mt-3 font-semibold tracking-wide uppercase">Loading...</p>
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    return children;
};

function App() {
    return (
        <AuthProvider>
            <SocketProvider>
                <Router>
                    <Routes>
                        {/* Auth Routes */}
                        <Route
                            path="/login"
                            element={
                                <AnonymousRoute>
                                    <Login />
                                </AnonymousRoute>
                            }
                        />
                        <Route
                            path="/register"
                            element={
                                <AnonymousRoute>
                                    <Register />
                                </AnonymousRoute>
                            }
                        />

                        {/* Protected App Routes */}
                        <Route
                            path="/"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/listing/:id"
                            element={
                                <ProtectedRoute>
                                    <ListingDetails />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/reservations"
                            element={
                                <ProtectedRoute>
                                    <MyReservations />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/my-listings"
                            element={
                                <ProtectedRoute>
                                    <MyListings />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/chat"
                            element={
                                <ProtectedRoute>
                                    <Chat />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/notifications"
                            element={
                                <ProtectedRoute>
                                    <Notifications />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/settings"
                            element={
                                <ProtectedRoute>
                                    <ProfileSettings />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile/:id"
                            element={
                                <ProtectedRoute>
                                    <UserProfile />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            }
                        />

                        {/* 404 & Redirect Fallbacks */}
                        <Route path="/404" element={<NotFound />} />
                        <Route path="*" element={<Navigate to="/404" replace />} />
                    </Routes>
                </Router>
            </SocketProvider>
        </AuthProvider>
    );
}

export default App;
