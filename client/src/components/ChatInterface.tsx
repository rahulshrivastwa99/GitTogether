import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  X,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Paperclip,
  Download,
  FileText,
  File,
  Archive,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
// import {Sparkles} from "lucide-react";
import API_BASE_URL from "@/lib/api";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../context/AuthContext";

interface Message {
  _id?: string;
  sender: string;
  receiver: string;
  content: string;
  timestamp: string;
}

interface ChatProps {
  partner: {
    id: string;
    _id?: string;
    name: string;
    avatarGradient?: string;
    role?: string;
  };
  currentUserImage: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ChatInterface({ partner, isOpen, onClose }: ChatProps) {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const partnerId = partner?.id || partner?._id;
  const partnerName = partner?.name || "Hacker";

  const myId = useMemo(() => {
    if (!token) return null;
    const payload = parseJwt(token);
    return payload?.id || null;
  }, [token]);

  // --- SOCKET LOGIC ---
  useEffect(() => {
    if (!token || !myId) return;

    if (!socketRef.current) {
      socketRef.current = io(`${API_BASE_URL}`, {
        transports: ["websocket"],
        reconnection: true,
      });
    }

    const socket = socketRef.current;
    socket.emit("join_room", myId);

    const handleReceiveMessage = (msg: Message) => {
      const isFromCurrentPartner = msg.sender === partnerId;
      if (isFromCurrentPartner) {
        setMessages((prev) => {
          const exists = prev.find(
            (m) =>
              m._id === msg._id ||
              (m.timestamp === msg.timestamp && m.content === msg.content)
          );
          if (exists) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [myId, partnerId, token]);

  // --- HISTORY LOGIC ---
  useEffect(() => {
    if (!isOpen || !partnerId || !token) return;

    const fetchMessages = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/messages/${partnerId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages(res.data);
      } catch (err) {
        setError("Messages load karne mein dikkat aayi.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [isOpen, partnerId, token]);

  // Auto-scroll logic
  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // --- ACTIONS ---
  const uploadToFileShare = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axios.post(
      `${API_BASE_URL}/api/upload-chat-file`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return res.data.url;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadToFileShare(file);
      const content = `[FILE]:${url}`;

      const msgData = {
        senderId: myId,
        receiverId: partnerId,
        content,
      };

      const tempMsg: Message = {
        sender: myId,
        receiver: partnerId,
        content,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, tempMsg]);
      socketRef.current?.emit("send_message", msgData);
    } catch {
      setError("File upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const renderMessageContent = (content: string, isMe: boolean) => {
    if (content.startsWith("[FILE]:")) {
      const url = content.slice(7);
      const isImage = /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(url);

      if (isImage) {
        return (
          <img
            src={url}
            alt="Shared file"
            className="rounded-lg max-w-[250px] max-h-[200px] object-cover cursor-pointer"
            onClick={() => window.open(url, "_blank")}
          />
        );
      }

      const getFileName = () => {
        try {
          return decodeURIComponent(url.split("/").pop() || "File");
        } catch {
          return "File";
        }
      };

      const getIcon = () => {
        if (url.endsWith(".pdf")) return <FileText className="w-5 h-5" />;
        if (url.match(/\.(zip|rar|7z|tar|gz)$/i)) return <Archive className="w-5 h-5" />;
        return <File className="w-5 h-5" />;
      };

      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center gap-3 p-3 rounded-xl transition-colors no-underline ${
            isMe ? "bg-white/10 hover:bg-white/20" : "bg-zinc-200/60 dark:bg-zinc-700/60 hover:bg-zinc-300/60 dark:hover:bg-zinc-600/60"
          }`}
        >
          <div className="shrink-0">{getIcon()}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{getFileName()}</p>
            <p className="text-xs opacity-70">Click to download</p>
          </div>
          <Download className="w-4 h-4 shrink-0" />
        </a>
      );
    }

    return content;
  };

  const sendTextMessage = (text: string) => {
    const clean = text.trim();
    if (!clean || !myId || !partnerId || !socketRef.current) return;

    const msgData = {
      senderId: myId,
      receiverId: partnerId,
      content: clean,
    };

    const tempMsg: Message = {
      sender: myId,
      receiver: partnerId,
      content: clean,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempMsg]);
    socketRef.current.emit("send_message", msgData);
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    sendTextMessage(newMessage);
    setNewMessage("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50, x: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 50, x: 20 }}
          className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 w-auto sm:w-[420px] h-[75vh] sm:h-[600px] max-h-[620px] bg-white dark:bg-zinc-950 border border-purple-200 dark:border-zinc-800 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_rgba(124,58,237,0.18)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden z-[9999]"
        >
          {/* HEADER (Unchanged) */}
          <div
            className="p-5 flex justify-between items-center relative overflow-hidden shrink-0"
            style={{
              background:
                partner.avatarGradient ||
                "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
            }}
          >
            <div className="absolute inset-0 bg-black/15 backdrop-blur-[2px] pointer-events-none" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="relative">
                <Avatar className="h-12 w-12 border-2 border-white/50 shadow-xl">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${partnerName}`}
                  />
                  <AvatarFallback className="bg-zinc-200">
                    {partnerName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-green-400 border-2 border-white dark:border-zinc-900 rounded-full shadow-lg" />
              </div>
              <div className="text-white">
                <h3 className="font-bold text-base tracking-tight leading-none mb-1 flex items-center gap-1.5 drop-shadow-sm">
                  {partnerName}
                  {/* ✨ SPARKLE SVG ICON - INLINE SVG */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 100 100"
                    fill="none"
                    className="drop-shadow-lg"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="35"
                      cy="40"
                      r="14"
                      fill="#F59E0B"
                      opacity="0.95"
                    />
                    <rect
                      x="26"
                      y="54"
                      width="18"
                      height="32"
                      rx="8"
                      fill="#F59E0B"
                      opacity="0.95"
                    />
                    <circle
                      cx="65"
                      cy="40"
                      r="14"
                      fill="#3B82F6"
                      opacity="0.95"
                    />
                    <rect
                      x="56"
                      y="54"
                      width="18"
                      height="32"
                      rx="8"
                      fill="#3B82F6"
                      opacity="0.95"
                    />
                    <path
                      d="M35 68 Q50 48 65 68"
                      stroke="#10B981"
                      strokeWidth="5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <circle cx="50" cy="55" r="4" fill="#10B981" />
                  </svg>
                </h3>
                <div className="flex items-center gap-1 opacity-90">
                  <ShieldCheck className="w-3 h-3 text-green-300" />
                  <span className="text-[9px] font-black uppercase tracking-widest">
                    Secure Chat
                  </span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full h-10 w-10 relative z-10 transition-transform active:scale-90"
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </Button>
          </div>
          {/* MESSAGE CONTAINER */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FAF8FF] dark:bg-zinc-950 scroll-smooth custom-scrollbar">
            {loading ? (
              <div className="flex flex-col justify-center items-center h-full gap-3">
                <Loader2 className="animate-spin text-purple-600 dark:text-purple-400 w-8 h-8" />
                <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">
                  Loading Chats...
                </p>
              </div>
            ) : error ? (
              <div className="flex flex-col justify-center items-center h-full text-center px-4 gap-2">
                <AlertCircle className="w-10 h-10 text-red-500/50" />
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{error}</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 px-8 flex flex-col justify-center h-full">
                {/* Empty State UI */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="bg-purple-100 dark:bg-zinc-900 w-16 h-16 rounded-[1.5rem] flex items-center justify-center mx-auto mb-4 rotate-12 shadow-inner"
                >
                  <MessageSquare className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </motion.div>
                <h4 className="text-lg font-black text-slate-800 dark:text-zinc-100 italic tracking-tight">
                  "Start Talking!"
                </h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">
                  Send a message to {partnerName} to start the conversation.
                </p>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {["Hi! 👋", "What stack are we building with?", "Let's squad up! 🚀"].map(
                    (starter) => (
                      <button
                        key={starter}
                        type="button"
                        onClick={() => sendTextMessage(starter)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-primary/20 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-primary/30 hover:bg-purple-200 dark:hover:bg-primary/30 transition-colors"
                      >
                        {starter}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="text-[9px] text-center text-slate-400 dark:text-zinc-600 font-black uppercase tracking-[0.3em] my-6 opacity-70">
                  Room Encryption Active
                </div>
                {messages.map((msg, i) => {
                  const isMe = msg.sender === myId;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10, x: isMe ? 10 : -10 }}
                      animate={{ opacity: 1, y: 0, x: 0 }}
                      className={`flex ${
                        isMe ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-3 rounded-[1.6rem] text-[13px] leading-relaxed shadow-sm transition-all border ${
                          isMe
                            ? "bg-purple-600 text-white border-purple-500 rounded-br-none"
                            : "bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 border-purple-200 dark:border-zinc-800 rounded-bl-none font-medium"
                        }`}
                      >
                        {renderMessageContent(msg.content, isMe)}
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={scrollRef} className="h-4" />
              </div>
            )}
          </div>
          {/* INPUT AREA */}
          <div className="p-5 border-t border-purple-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 backdrop-blur-md shrink-0">
            <div className="flex gap-2 items-center bg-purple-50/50 dark:bg-zinc-900 border border-purple-200 dark:border-zinc-800 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all shadow-sm">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Type your message..."
                className="flex-1 bg-transparent border-none focus-visible:ring-0 shadow-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 font-medium h-10"
              />
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-xl text-slate-400 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-white"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Paperclip className="w-4 h-4" />
                )}
              </Button>
              <Button
                size="icon"
                className={`h-10 w-10 rounded-xl transition-all shadow-md active:scale-95 ${
                  newMessage.trim()
                    ? "bg-purple-600 text-white hover:bg-purple-700"
                    : "bg-purple-100 dark:bg-zinc-800 text-purple-400 dark:text-zinc-500"
                }`}
                onClick={handleSend}
                disabled={!newMessage.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Token helper function
function parseJwt(token: string | null) {
  if (!token || token === "undefined") return null;
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(base64));
  } catch (e) {
    return null;
  }
}

export default ChatInterface;
