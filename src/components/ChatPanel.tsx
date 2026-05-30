import React, { useState, useEffect, useRef } from "react";
import { Send, Users, MessageSquare, Shield, MicOff, CameraOff, Monitor, Settings } from "lucide-react";
import { ChatMessage, PeerParticipant } from "../types";

interface ChatPanelProps {
  participants: PeerParticipant[];
  messages: ChatMessage[];
  myPeerId: string;
  myName: string;
  onSendMessage: (text: string) => void;
  myMuted: boolean;
  myCameraOff: boolean;
  myScreenSharing: boolean;
  myHost: boolean;
}

export default function ChatPanel({
  participants,
  messages,
  myPeerId,
  myName,
  onSendMessage,
  myMuted,
  myCameraOff,
  myScreenSharing,
  myHost,
}: ChatPanelProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "users">("chat");
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest chat messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeTab]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  const getUserInitials = (userName: string) => {
    if (!userName) return "?";
    return userName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div className="w-full lg:w-96 bg-neutral-900 border-l border-neutral-800/80 flex flex-col h-full z-20 relative">
      {/* Drawer Mode Tabs */}
      <div className="flex border-b border-neutral-800/60 font-semibold text-xs shrink-0 bg-neutral-950/40 p-1.5 gap-1">
        <button
          id="chat-tab-messages"
          onClick={() => setActiveTab("chat")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === "chat"
              ? "bg-neutral-850 text-white border border-neutral-800 shadow-sm"
              : "text-neutral-400 hover:text-neutral-250"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Room Chat</span>
          {messages.length > 0 && (
            <span className="p-0.5 px-2 bg-indigo-500 text-white rounded-full text-[10px] font-bold shadow-sm">
              {messages.length}
            </span>
          )}
        </button>

        <button
          id="chat-tab-participants"
          onClick={() => setActiveTab("users")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === "users"
              ? "bg-neutral-850 text-white border border-neutral-800 shadow-sm"
              : "text-neutral-400 hover:text-neutral-250"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Participants</span>
          <span className="p-0.5 px-2 bg-neutral-850 border border-neutral-700 text-neutral-300 rounded-full text-[10px] font-bold shadow-sm">
            {participants.length + 1}
          </span>
        </button>
      </div>

      {/* Dynamic Content Columns */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col min-h-0">
        {activeTab === "chat" ? (
          <div className="flex flex-col h-full min-h-0">
            {/* Scrollable Message Box */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 min-h-0">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center h-full py-12 text-neutral-500 gap-3">
                  <div className="p-3 bg-neutral-950 rounded-full border border-neutral-800">
                    <MessageSquare className="w-6 h-6 text-neutral-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-neutral-400">Welcome to Chat!</h4>
                    <p className="text-xs text-neutral-500 mt-1 max-w-xs">
                      Type a friendly hello message to start talking with everyone in the video lobby.
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === myPeerId;
                  
                  if (msg.text.startsWith("🎁 SENT_GIFT:")) {
                    const parts = msg.text.replace("🎁 SENT_GIFT:", "").trim().split(" | ");
                    const [_giftId, giftEmoji, giftName] = parts.length === 3 ? parts : ["unknown", "🎁", "Gift"];
                    return (
                      <div key={msg.id} className="w-full my-1.5">
                        <div className="bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-amber-500/5 border border-amber-500/25 p-2.5 rounded-xl flex items-center justify-between text-xs shadow-md animate-pulse">
                          <div className="flex items-center gap-2">
                            <span className="text-xl leading-none animate-bounce">{giftEmoji}</span>
                            <div>
                              <span className="font-black text-amber-400 text-[8px] uppercase tracking-widest block leading-none mb-0.5">STREAM GIFT</span>
                              <span className="text-[10px] text-neutral-200">
                                <span className="font-extrabold text-white">@{msg.senderName}</span> sent <span className="text-amber-300 font-black capitalize">{giftName}</span>!
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-bold text-neutral-400">
                          {isMe ? "You" : msg.senderName}
                        </span>
                        <span className="text-[9px] text-neutral-600">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[85%] break-words ${
                          isMe
                            ? "bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/5 font-medium"
                            : "bg-neutral-800 text-neutral-100 rounded-tl-none border border-neutral-750 font-normal"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat bottom Input Form */}
            <form onSubmit={handleSend} className="flex gap-2 shrink-0 pt-2 border-t border-neutral-800/60">
              <input
                id="chat-message-input"
                type="text"
                maxLength={400}
                placeholder="Type a message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-neutral-950 border border-neutral-850 rounded-xl px-4 py-2.5 outline-none font-medium text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 text-neutral-100 placeholder-neutral-600 transition-all duration-200"
              />
              <button
                id="chat-send-btn"
                type="submit"
                disabled={!inputText.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white p-2.5 px-4 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest mb-3">
              Room participants
            </h3>

            {/* Current Peer (Self) list Item */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/40 border border-neutral-850 hover:border-neutral-800 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-xs font-black border border-indigo-500/20 shadow-sm">
                  {getUserInitials(myName)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-neutral-100">{myName}</span>
                    <span className="bg-neutral-850 text-neutral-400 px-1.5 py-0.5 rounded text-[9px] font-semibold border border-neutral-800">
                      You
                    </span>
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-0.5 flex items-center gap-1">
                    {myHost && <Shield className="w-3 h-3 text-indigo-400 fill-indigo-400/20" />}
                    <span>{myHost ? "Room Owner" : "Member"}</span>
                  </div>
                </div>
              </div>

              {/* Self Audio/Video indicators */}
              <div className="flex gap-1.5 items-center">
                {myMuted && (
                  <span className="p-1 px-1.5 bg-red-950/40 border border-red-900/30 text-red-400 rounded-md text-[10px]" title="Microphone muted">
                    <MicOff className="w-3.5 h-3.5" />
                  </span>
                )}
                {myCameraOff && (
                  <span className="p-1 px-1.5 bg-red-950/40 border border-red-900/30 text-red-400 rounded-md text-[10px]" title="Camera stopped">
                    <CameraOff className="w-3.5 h-3.5" />
                  </span>
                )}
                {myScreenSharing && (
                  <span className="p-1 px-1.5 bg-indigo-950/40 border border-indigo-900/30 text-indigo-400 rounded-md text-[10px]" title="Screen sharing on">
                    <Monitor className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </div>

            {/* Connected Other Peers list Items */}
            {participants.map((peer) => (
              <div
                key={peer.peerId}
                className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/20 border border-neutral-900 hover:border-neutral-800 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-neutral-800 text-neutral-350 flex items-center justify-center text-xs font-bold border border-neutral-750 shadow-sm">
                    {getUserInitials(peer.name)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-neutral-100">{peer.name}</span>
                    <div className="text-[10px] text-neutral-500 mt-0.5 flex items-center gap-1">
                      {peer.isHost && (
                        <Shield className="w-3 h-3 text-indigo-400 fill-indigo-400/20" />
                      )}
                      <span>{peer.isHost ? "Room Owner" : "Connected"}</span>
                    </div>
                  </div>
                </div>

                {/* Peer Audio/Video indicators */}
                <div className="flex gap-1.5 items-center">
                  {peer.isMuted && (
                    <span className="p-1 px-1.5 bg-red-950/40 border border-red-900/30 text-red-500 rounded-md text-[10px]" title="Microphone muted">
                      <MicOff className="w-3.5 h-3.5" />
                    </span>
                  )}
                  {peer.isCameraOff && (
                    <span className="p-1 px-1.5 bg-red-950/40 border border-red-900/30 text-red-400 rounded-md text-[10px]" title="Camera stopped">
                      <CameraOff className="w-3.5 h-3.5" />
                    </span>
                  )}
                  {peer.isScreenSharing && (
                    <span className="p-1 px-1.5 bg-indigo-950/40 border border-indigo-905/30 text-indigo-400 rounded-md text-[10px]" title="Screen sharing on">
                      <Monitor className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
