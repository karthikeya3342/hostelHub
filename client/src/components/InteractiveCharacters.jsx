import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

const InteractiveCharacters = ({ isPasswordVisible }) => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const svgRef = useRef(null);

    // Track mouse coordinates on window
    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
        };
    }, []);

    // Calculate pupil position tracking the cursor
    const getPupilOffset = (eyeX, eyeY, maxOffset = 5) => {
        if (isPasswordVisible) {
            // If password is shown, they "look away" (or closed eyes are rendered)
            return { dx: 0, dy: 0 };
        }
        if (!svgRef.current) return { dx: 0, dy: 0 };

        const rect = svgRef.current.getBoundingClientRect();
        
        // Convert SVG viewBox coordinates (400x400) to actual screen coordinates
        const scaleX = rect.width / 400;
        const scaleY = rect.height / 400;
        const absoluteEyeX = rect.left + eyeX * scaleX;
        const absoluteEyeY = rect.top + eyeY * scaleY;

        const dx = mousePos.x - absoluteEyeX;
        const dy = mousePos.y - absoluteEyeY;
        const distance = Math.hypot(dx, dy);

        if (distance === 0) return { dx: 0, dy: 0 };

        // Scale displacement with a cap
        const cappedDistance = Math.min(distance / 25, maxOffset);
        return {
            dx: (dx / distance) * cappedDistance,
            dy: (dy / distance) * cappedDistance
        };
    };

    // Pupil coordinates - accurately aligned with drawings
    const p1 = getPupilOffset(110, 100, 4);  // Purple Left Eye
    const p2 = getPupilOffset(130, 100, 4);  // Purple Right Eye
    const p3 = getPupilOffset(220, 160, 4);  // Black Left Eye
    const p4 = getPupilOffset(240, 160, 4);  // Black Right Eye
    const p5 = getPupilOffset(144, 280, 2);  // Orange Left Dot
    const p6 = getPupilOffset(169, 280, 2);  // Orange Right Dot
    const p7 = getPupilOffset(263, 235, 2.5); // Yellow Left Eye (Aligned to 263)
    const p8 = getPupilOffset(275, 235, 2.5); // Yellow Right Eye (Aligned to 275)

    return (
        <div className="relative w-full h-full min-h-[300px] md:min-h-[400px] flex items-center justify-center bg-[#e5e7eb] rounded-2xl overflow-hidden p-8 select-none">
            <svg
                ref={svgRef}
                viewBox="0 0 400 400"
                className="w-full max-w-[340px] h-auto drop-shadow-sm"
            >
                {/* 1. Purple Tall Block (Back-Left) with drop spring animation */}
                <motion.g
                    initial={{ y: -450, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0.45, duration: 1.3, delay: 0.1 }}
                >
                    <g transform="rotate(-6 125 200)">
                        <rect
                            x="80"
                            y="60"
                            width="90"
                            height="260"
                            rx="16"
                            fill="#704df4"
                        />
                        
                        {isPasswordVisible ? (
                            // Closed eyelids when looking away
                            <g stroke="black" strokeWidth="2.5" fill="none" strokeLinecap="round">
                                <path d="M 103 103 Q 110 110 117 103" />
                                <path d="M 123 103 Q 130 110 137 103" />
                            </g>
                        ) : (
                            // Active eyes
                            <g>
                                <circle cx="110" cy="100" r="9" fill="white" />
                                <circle cx={110 + p1.dx} cy={100 + p1.dy} r="4" fill="black" />
                                <circle cx="130" cy="100" r="9" fill="white" />
                                <circle cx={130 + p2.dx} cy={100 + p2.dy} r="4" fill="black" />
                            </g>
                        )}
                        {/* Nose/Vertical Line */}
                        <line x1="120" y1="106" x2="120" y2="120" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
                    </g>
                </motion.g>

                {/* 2. Black Block (Back-Right) with drop spring animation */}
                <motion.g
                    initial={{ y: -450, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0.45, duration: 1.3, delay: 0.2 }}
                >
                    <rect
                        x="195"
                        y="130"
                        width="80"
                        height="210"
                        rx="12"
                        fill="#1a1a1a"
                    />
                    {isPasswordVisible ? (
                        <g stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round">
                            <path d="M 213 163 Q 220 170 227 163" />
                            <path d="M 233 163 Q 240 170 247 163" />
                        </g>
                    ) : (
                        <g>
                            <circle cx="220" cy="160" r="9" fill="white" />
                            <circle cx={220 + p3.dx} cy={160 + p3.dy} r="4" fill="black" />
                            <circle cx="240" cy="160" r="9" fill="white" />
                            <circle cx={240 + p4.dx} cy={160 + p4.dy} r="4" fill="black" />
                        </g>
                    )}
                </motion.g>

                {/* 3. Orange Dome (Front-Left) with drop spring animation */}
                <motion.g
                    initial={{ y: -450, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0.45, duration: 1.3, delay: 0.3 }}
                >
                    <path
                        d="M 30 340 A 100 95 0 0 1 230 340 Z"
                        fill="#ff7c43"
                    />
                    {isPasswordVisible ? (
                        <g stroke="black" strokeWidth="2.5" fill="none" strokeLinecap="round">
                            <path d="M 139 281 Q 144 286 149 281" />
                            <path d="M 164 281 Q 169 286 174 281" />
                        </g>
                    ) : (
                        <g>
                            <circle cx={144 + p5.dx} cy={280 + p5.dy} r="4" fill="black" />
                            <circle cx={169 + p6.dx} cy={280 + p6.dy} r="4" fill="black" />
                        </g>
                    )}
                    {/* Orange Nose/Mouth dot */}
                    <circle cx="156" cy="290" r="2" fill="black" />
                </motion.g>

                {/* 4. Yellow Dome (Front-Right) with drop spring animation */}
                <motion.g
                    initial={{ y: -450, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0.45, duration: 1.3, delay: 0.4 }}
                >
                    <path
                        d="M 210 340 C 210 240, 240 220, 270 220 C 295 220, 310 250, 310 340 Z"
                        fill="#fecb3e"
                    />
                    {isPasswordVisible ? (
                        <g stroke="black" strokeWidth="2.5" fill="none" strokeLinecap="round">
                            <path d="M 259 237 Q 263 242 267 237" />
                            <path d="M 271 237 Q 275 242 279 237" />
                        </g>
                    ) : (
                        <g>
                            <circle cx={263 + p7.dx} cy={235 + p7.dy} r="3" fill="black" />
                            <circle cx={275 + p8.dx} cy={235 + p8.dy} r="3" fill="black" />
                        </g>
                    )}
                    {/* Beak/Horizontal Line */}
                    <line x1="279" y1="242" x2="300" y2="242" stroke="black" strokeWidth="3" strokeLinecap="round" />
                </motion.g>
            </svg>
        </div>
    );
};

export default InteractiveCharacters;
