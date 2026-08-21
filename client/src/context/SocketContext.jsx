import React, { createContext, useState, useEffect, useContext } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../services/api";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
            }
            return;
        }

        console.log("Initializing Socket.IO client connection to:", SOCKET_URL);
        const newSocket = io(SOCKET_URL, {
            withCredentials: true
        });

        setSocket(newSocket);

        newSocket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });

        return () => {
            newSocket.disconnect();
        };
    }, [user]);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    return useContext(SocketContext);
};
