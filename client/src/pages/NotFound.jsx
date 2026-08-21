import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin } from "lucide-react";

const NotFound = () => {
    return (
        <div className="w-full min-h-[80vh] flex flex-col items-center justify-center px-4 py-16 text-center bg-[#fbfbfa]">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-md flex flex-col items-center"
            >
                {/* Visual MapPin bounce animation */}
                <div className="relative mb-8">
                    <motion.div
                        animate={{ y: [0, -15, 0] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="text-[#aa3bff]"
                    >
                        <MapPin size={80} fill="rgba(170, 59, 255, 0.1)" strokeWidth={1.5} />
                    </motion.div>
                    <div className="w-16 h-2 bg-gray-200 rounded-full mx-auto mt-2 blur-[1px] opacity-80" />
                </div>

                <h1 className="text-8xl font-black tracking-tight text-gray-900 mb-2">404</h1>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Lobby Not Found</h2>
                <p className="text-gray-600 mb-8 max-w-sm">
                    It looks like you've wandered into a non-existent wing of the hostel. The item or page you're searching for has moved or was never listed.
                </p>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Link
                        to="/"
                        className="flex items-center space-x-2 px-6 py-3 bg-[#aa3bff] hover:bg-[#8b2ee0] text-white font-medium rounded-xl shadow-md transition-colors"
                    >
                        <ArrowLeft size={18} />
                        <span>Back to Marketplace</span>
                    </Link>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default NotFound;
