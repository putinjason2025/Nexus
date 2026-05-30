import React, { useState } from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  MessageSquare,
  LogOut,
  Copy,
  Check,
  Users,
  ShieldCheck,
  Smile,
  Music,
} from "lucide-react";

interface ControlBarProps {
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isChatOpen: boolean;
  participantsCount: number;
  roomId: string;
  isHost: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onToggleChat: () => void;
  onLeave: () => void;
  onTriggerReaction: (emoji: string) => void;
  onOpenMusicOverlay: () => void;
  activeMusic?: string | null;
}

export default function ControlBar({
  isMuted,
  isCameraOff,
  isScreenSharing,
  isChatOpen,
  participantsCount,
  roomId,
  isHost,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onToggleChat,
  onLeave,
  onTriggerReaction,
  onOpenMusicOverlay,
  activeMusic,
}: ControlBarProps) {
  const [copied, setCopied] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const emojis = ["💖", "👍", "👏", "🎉", "😂", "😮"];

  const copySessionLink = () => {
    // Construct real shareable link with room parameter added
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="w-full bg-neutral-900 border-t border-neutral-800/80 p-4 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4 z-25 relative shadow-2xl">
      {/* Target Room / Host indicators */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto text-center sm:text-left">
        <div className="bg-neutral-950 border border-neutral-800/80 px-4 py-2 rounded-xl flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-xs font-mono font-semibold tracking-wide text-neutral-300">
            ROOM: {roomId.toUpperCase()}
          </span>
        </div>

        {isHost && (
          <div className="bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 px-3 py-1 bg-opacity-10 rounded-lg flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Room Host
          </div>
        )}

        <div className="flex items-center gap-1 text-xs text-neutral-400 font-medium bg-neutral-950/40 px-2 py-1 rounded-md border border-neutral-850">
          <Users className="w-3.5 h-3.5 text-neutral-500" />
          <span>{participantsCount} in room</span>
        </div>
      </div>

      {/* Core Media Feeds & Interaction buttons */}
      <div className="flex items-center gap-3">
        {/* Audio Mute Trigger */}
        <button
          id="control-toggle-mic"
          onClick={onToggleMic}
          title={isMuted ? "Unmute Mic" : "Mute Mic"}
          className={`p-3.5 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
            isMuted
              ? "bg-red-500 text-white border-red-600 shadow-md shadow-red-500/10"
              : "bg-neutral-850 hover:bg-neutral-800 text-neutral-250 border-neutral-800"
          }`}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Video Camera Toggle Trigger */}
        <button
          id="control-toggle-video"
          onClick={onToggleCamera}
          title={isCameraOff ? "Turn Cam On" : "Turn Cam Off"}
          className={`p-3.5 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
            isCameraOff
              ? "bg-red-500 text-white border-red-600 shadow-md shadow-red-500/10"
              : "bg-neutral-850 hover:bg-neutral-800 text-neutral-250 border-neutral-800"
          }`}
        >
          {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </button>

        {/* Screen Share Trigger */}
        <button
          id="control-toggle-screenshare"
          onClick={onToggleScreenShare}
          title={isScreenSharing ? "Stop Sharing" : "Share Screen"}
          className={`p-3.5 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
            isScreenSharing
              ? "bg-indigo-600 text-white border-indigo-700 shadow-md shadow-indigo-600/10"
              : "bg-neutral-850 hover:bg-neutral-800 text-neutral-250 border-neutral-800"
          }`}
        >
          {isScreenSharing ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
        </button>

        {/* Hover/Click Emoji Reactions Picker */}
        <div 
          className="relative"
          onMouseLeave={() => setShowReactions(false)}
        >
          <button
            id="control-toggle-reactions"
            onClick={() => setShowReactions(!showReactions)}
            title="Send Emoji Reaction"
            className={`p-3.5 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
              showReactions
                ? "bg-indigo-600 text-white border-indigo-700 shadow-md shadow-indigo-600/10"
                : "bg-neutral-850 hover:bg-neutral-800 text-neutral-250 border-neutral-800"
            }`}
          >
            <Smile className="w-5 h-5" />
          </button>
          
          {showReactions && (
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-800/90 p-2 rounded-2xl flex items-center gap-1.5 shadow-2 shadow-black/80 z-50 animate-fade-in whitespace-nowrap">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => onTriggerReaction(emoji)}
                  className="text-2xl p-1.5 hover:bg-neutral-800 rounded-xl hover:scale-130 transition-transform active:scale-95 duration-100 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Music Overlay Button */}
        <button
          id="control-toggle-music"
          onClick={onOpenMusicOverlay}
          title="Select and Apply Background Music track"
          className={`p-3.5 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
            activeMusic
              ? "bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-500/10"
              : "bg-neutral-850 hover:bg-neutral-800 text-neutral-250 border-neutral-800 hover:text-white"
          }`}
        >
          <Music className={`w-5 h-5 ${activeMusic ? "animate-spin" : ""}`} style={{ animationDuration: activeMusic ? "4s" : "0s" }} />
        </button>

        {/* Copy Meeting Link */}
        <button
          id="control-copy-link"
          onClick={copySessionLink}
          title="Copy Invitation Link"
          className={`p-3.5 rounded-xl border flex items-center justify-center gap-1.5 font-semibold text-xs transition-all duration-200 cursor-pointer ${
            copied
              ? "bg-emerald-600 text-white border-emerald-700 shadow-md shadow-emerald-600/10"
              : "bg-neutral-850 hover:bg-neutral-800 text-neutral-250 border-neutral-800"
          }`}
        >
          {copied ? <Check className="w-5 h-5 text-white" /> : <Copy className="w-5 h-5" />}
          <span className="hidden md:inline">{copied ? "Copied" : "Copy Link"}</span>
        </button>
      </div>

      {/* Navigation drawer & Leave calls button */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
        {/* Toggle Chat Panel Drawer */}
        <button
          id="control-toggle-chat"
          onClick={onToggleChat}
          title="Toggle Chat & Drawer Panel"
          className={`p-3.5 rounded-xl border flex items-center gap-2 font-semibold text-xs transition-all duration-200 relative cursor-pointer ${
            isChatOpen
              ? "bg-indigo-600/15 border-indigo-500/30 text-indigo-400 hover:bg-indigo-600/20"
              : "bg-neutral-850 hover:bg-neutral-800 text-neutral-200 border-neutral-80s"
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="hidden md:inline">Chat Room</span>
        </button>

        {/* Terminate Session / Exit Meeting Call */}
        <button
          id="control-leave"
          onClick={onLeave}
          title="Leave Video Call Room"
          className="p-3.5 px-5 bg-red-650 hover:bg-red-500 rounded-xl border border-red-700 hover:border-red-600 text-white flex items-center gap-2 font-bold text-xs shadow-md transition-all duration-200 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Leave Room</span>
        </button>
      </div>
    </div>
  );
}
