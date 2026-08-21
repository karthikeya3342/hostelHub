import React, { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { Send, User, MessageSquare, Loader2, Sparkles, AlertCircle, ArrowLeft, Tag } from "lucide-react";

const Chat = () => {
    const socket = useSocket();
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const urlConvId = searchParams.get("convId");

    // Conversation List States
    const [conversations, setConversations] = useState([]);
    const [listLoading, setListLoading] = useState(true);

    // Active Chat States
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [inputText, setInputText] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    // Message History Pagination
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Ref to auto scroll
    const messagesEndRef = useRef(null);
    const messageContainerRef = useRef(null);

    // Fetch conversation list
    const fetchConversations = async () => {
        try {
            const res = await api.get("/conversations");
            setConversations(res.data.conversations);
            
            if (urlConvId) {
                const found = res.data.conversations.find(c => c._id === urlConvId);
                if (found) {
                    setActiveConv(found);
                } else {
                    try {
                        const details = await api.get(`/conversations`);
                        const matched = details.data.conversations.find(c => c._id === urlConvId);
                        if (matched) {
                            setActiveConv(matched);
                            setConversations(prev => [matched, ...prev]);
                        }
                    } catch (e) {
                        console.error(e);
                    }
                }
            }
        } catch (err) {
            console.error("Error fetching conversations:", err);
        } finally {
            setListLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, [urlConvId]);

    // Fetch message history when active conversation changes
    const fetchMessages = async (convId, pageNum = 1, appendBefore = false) => {
        if (pageNum === 1) setMessagesLoading(true);
        else setHistoryLoading(true);

        try {
            const res = await api.get(`/conversations/${convId}/messages`, {
                params: { page: pageNum, limit: 30 }
            });
            const fetched = res.data.messages;
            
            if (appendBefore) {
                setMessages(prev => [...fetched, ...prev]);
            } else {
                setMessages(fetched);
                await api.patch(`/conversations/${convId}/read`);
            }

            setHasMore(res.data.pagination.page < res.data.pagination.totalPages);
            setPage(pageNum);
        } catch (err) {
            console.error("Error fetching message history:", err);
            setErrorMsg("Failed to load message history");
        } finally {
            setMessagesLoading(false);
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        if (!activeConv) return;
        setPage(1);
        fetchMessages(activeConv._id, 1, false);

        if (socket) {
            socket.emit("join_conversation", { conversationId: activeConv._id });
        }
    }, [activeConv, socket]);

    // Setup Socket receive listener
    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (msg) => {
            if (activeConv && msg.conversation === activeConv._id) {
                setMessages(prev => [...prev, msg]);
                api.patch(`/conversations/${activeConv._id}/read`).catch(console.error);
            }

            setConversations(prev =>
                prev.map(c => c._id === msg.conversation 
                    ? { ...c, lastMessage: { content: msg.content, createdAt: msg.createdAt } } 
                    : c
                ).sort((a, b) => {
                    const timeA = a.lastMessage?.createdAt || a.updatedAt;
                    const timeB = b.lastMessage?.createdAt || b.updatedAt;
                    return new Date(timeB) - new Date(timeA);
                })
            );
        };

        socket.on("receive_message", handleReceiveMessage);
        
        socket.on("error_msg", (err) => {
            console.error("Socket error event:", err);
            setErrorMsg(err);
        });

        return () => {
            socket.off("receive_message", handleReceiveMessage);
            socket.off("error_msg");
        };
    }, [socket, activeConv]);

    // Auto scroll on new messages
    useEffect(() => {
        if (messagesEndRef.current && !historyLoading) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, historyLoading]);

    // Send Message Trigger
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim() || !activeConv) return;

        const content = inputText.trim();
        setInputText("");
        setErrorMsg("");

        if (socket && socket.connected) {
            socket.emit("send_message", {
                conversationId: activeConv._id,
                content
            });
        } else {
            try {
                const res = await api.post(`/conversations/${activeConv._id}/messages`, { content });
                setMessages(prev => [...prev, res.data.message]);
            } catch (err) {
                setErrorMsg(err.response?.data?.message || "Failed to deliver message");
            }
        }
    };

    // Load more history
    const handleScroll = (e) => {
        if (e.target.scrollTop === 0 && hasMore && !historyLoading && activeConv) {
            fetchMessages(activeConv._id, page + 1, true);
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return "";
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Identify counterpart (other user)
    const getCounterpart = (conv) => {
        if (!conv || !user || !Array.isArray(conv.participants)) return { name: "Other User" };
        const otherParticipant = conv.participants.find(p => {
            if (!p) return false;
            const pId = p._id || p;
            return pId.toString() !== user._id.toString();
        });
        if (!otherParticipant) return { name: "Other User" };
        if (typeof otherParticipant === "string") {
            return { name: "Student", _id: otherParticipant };
        }
        return otherParticipant;
    };

    const handleSelectConversation = (conv) => {
        setActiveConv(conv);
        setSearchParams({ convId: conv._id });
    };

    return (
        <div className="w-full h-[85vh] bg-white border-4 border-black flex shadow-[8px_8px_0px_0px_#000]" style={{ fontFamily: "Inter, sans-serif" }}>
            
            {/* 1. Conversations List (Sidebar) */}
            <div className={`w-full md:w-1/3 border-r-4 border-black flex flex-col bg-white shrink-0 ${
                activeConv ? "hidden md:flex" : "flex"
            }`}>
                <div className="p-6 border-b-4 border-black text-left bg-orange-50/20">
                    <h3 className="font-black text-2xl text-black uppercase tracking-tight flex items-center space-x-2">
                        <MessageSquare className="text-orange-500 stroke-[3]" />
                        <span>Chats</span>
                    </h3>
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-wider mt-1">Review deal discussions & trades</p>
                </div>

                <div className="overflow-y-auto grow p-3 space-y-2">
                    {listLoading ? (
                        <div className="py-12 flex flex-col items-center">
                            <Loader2 size={24} className="animate-spin text-orange-500 stroke-[2.5]" />
                            <span className="text-xs font-bold uppercase text-gray-400 mt-2">Loading active chats...</span>
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="py-12 text-center text-gray-400">
                            <MessageSquare className="mx-auto mb-2 opacity-50 stroke-[2]" size={32} />
                            <span className="text-xs uppercase font-bold">No active chats.</span>
                        </div>
                    ) : (
                        conversations.map(conv => {
                            const other = getCounterpart(conv);
                            const isActive = activeConv && activeConv._id === conv._id;
                            return (
                                <button
                                    key={conv._id}
                                    onClick={() => handleSelectConversation(conv)}
                                    className={`w-full p-4 border-3 border-black flex items-center space-x-3 transition-all text-left cursor-pointer ${
                                        isActive 
                                            ? "bg-yellow-400 text-black shadow-[3px_3px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]" 
                                            : "bg-white hover:bg-orange-50/30 text-black shadow-[1px_1px_0px_0px_#000] hover:shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px]"
                                    }`}
                                >
                                    {other.avatar ? (
                                        <img src={other.avatar} alt="Avatar" className="w-10 h-10 border-2 border-black object-cover shrink-0" />
                                    ) : (
                                        <div className="w-10 h-10 bg-orange-100 border-2 border-black flex items-center justify-center text-black shrink-0">
                                            <User size={18} className="stroke-[2.5]" />
                                        </div>
                                    )}
                                    
                                    <div className="grow min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <h5 className="font-extrabold text-sm truncate leading-tight uppercase text-black">{other.name}</h5>
                                            <span className="text-[9px] font-black uppercase text-gray-400 shrink-0">
                                                {conv.lastMessage ? formatTime(conv.lastMessage.createdAt) : ""}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-orange-500 font-extrabold uppercase truncate mt-0.5">{conv.listing?.title || "Listing item"}</p>
                                        <p className="text-xs text-gray-500 truncate font-semibold mt-1">
                                            {conv.lastMessage ? conv.lastMessage.content : "Start chatting..."}
                                        </p>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>
 
            {/* 2. Messages Panel */}
            <div className={`grow flex flex-col bg-[#fffbf9] relative ${
                !activeConv ? "hidden md:flex items-center justify-center p-8 text-center" : "flex"
            }`}>
                
                {activeConv ? (
                    <>
                        {/* Message Header */}
                        <div className="px-6 py-4 border-b-4 border-black bg-white flex items-center justify-between select-none">
                            <div className="flex items-center space-x-3 text-left">
                                <button
                                    onClick={() => setActiveConv(null)}
                                    className="md:hidden p-1 text-black border-2 border-black bg-white hover:bg-orange-50 cursor-pointer shadow-[2px_2px_0_0_#000]"
                                >
                                    <ArrowLeft size={18} className="stroke-[3]" />
                                </button>
                                
                                <div className="text-left">
                                    <h4 className="font-black text-base uppercase text-black leading-tight">
                                        {getCounterpart(activeConv)?.name || "Other User"}
                                    </h4>
                                    {activeConv?.listing ? (
                                        <Link
                                            to={`/listing/${activeConv.listing._id}`}
                                            className="text-xs font-black uppercase text-orange-600 hover:underline flex items-center space-x-1 mt-1"
                                        >
                                            <Tag size={10} className="stroke-[2.5]" />
                                            <span>{activeConv.listing.title} (₹{activeConv.listing.price})</span>
                                        </Link>
                                    ) : (
                                        <span className="text-[10px] font-black text-gray-400 block uppercase mt-1">Listing no longer available</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Error Alert */}
                        {errorMsg && (
                            <div className="p-3 border-b-3 border-black bg-red-100 text-red-700 font-bold text-xs uppercase flex items-center justify-center space-x-1.5">
                                <AlertCircle size={14} className="stroke-[2.5]" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {/* Message Body */}
                        <div
                            ref={messageContainerRef}
                            onScroll={handleScroll}
                            className="grow overflow-y-auto p-6 space-y-4 bg-orange-50/10"
                        >
                            {historyLoading && (
                                <div className="text-center py-2 flex items-center justify-center text-[10px] font-black uppercase text-gray-400 space-x-1.5">
                                    <Loader2 size={12} className="animate-spin" />
                                    <span>Loading history...</span>
                                </div>
                            )}

                            {messagesLoading ? (
                                <div className="h-full flex flex-col items-center justify-center">
                                    <Loader2 size={32} className="animate-spin text-orange-500 stroke-[2.5]" />
                                    <span className="text-xs font-bold uppercase text-gray-400 mt-2">Loading chat logs...</span>
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8">
                                    <MessageSquare size={36} className="opacity-45 mb-2 stroke-[2]" />
                                    <span className="text-xs font-bold uppercase">Send a message to start trading.</span>
                                </div>
                            ) : (
                                messages.map((msg, idx) => {
                                    const msgSenderId = msg.sender?._id || msg.sender;
                                    const isMine = user && msgSenderId && msgSenderId.toString() === user._id.toString();
                                    return (
                                        <div
                                            key={msg._id || idx}
                                            className={`flex ${isMine ? "justify-end" : "justify-start"} w-full`}
                                        >
                                            <div className={`max-w-[70%] px-4 py-2.5 border-3 border-black text-sm leading-relaxed text-left shadow-[2px_2px_0px_0px_#000] ${
                                                isMine 
                                                    ? "bg-orange-500 text-white" 
                                                    : "bg-white text-black"
                                            }`}>
                                                <p className="whitespace-pre-wrap font-semibold">{msg.content}</p>
                                                <span className={`block text-[8px] font-black uppercase text-right mt-2 ${
                                                    isMine ? "text-white/80" : "text-gray-400"
                                                }`}>
                                                    {formatTime(msg.createdAt)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Footer */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t-4 border-black bg-white flex items-center space-x-3">
                            <input
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                className="neo-input grow px-4 py-3 text-sm font-semibold"
                                placeholder="Type your trading proposal details..."
                                required
                            />
                            <button
                                type="submit"
                                className="p-3 bg-orange-500 text-white border-3 border-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] transition-all cursor-pointer"
                            >
                                <Send size={16} className="stroke-[2.5]" />
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center p-8">
                        <MessageSquare size={48} className="text-black mb-3 stroke-[2]" />
                        <h4 className="font-black text-black text-lg uppercase">Select active trade discussion</h4>
                        <p className="text-gray-500 text-xs font-bold uppercase max-w-xs mt-2 leading-relaxed">
                            Pick an item room on the left side menu to review transaction details.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;
