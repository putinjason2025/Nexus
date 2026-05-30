import React, { useState } from "react";
import { useWebRTC } from "../hooks/useWebRTC";
import VideoGrid from "./VideoGrid";
import ControlBar from "./ControlBar";
import ChatPanel from "./ChatPanel";
import { Video, ShieldAlert, Wifi, Clock, Sparkles } from "lucide-react";

interface MeetingRoomProps {
  name: string;
  roomId: string;
  preMuted: boolean;
  preCamOff: boolean;
  onLeave: () => void;
}

export default function MeetingRoom({
  name,
  roomId,
  preMuted,
  preCamOff,
  onLeave,
}: MeetingRoomProps) {
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Invoke core WebSockets and peer connection manager hook
  const {
    peerId,
    messages,
    participants,
    isHost,
    localStream,
    isMuted,
    isCameraOff,
    isScreenSharing,
    remoteStreams,
    toggleMute,
    toggleCamera,
    toggleScreenShare,
    sendChatMessage,
    reactions,
    sendReaction,
  } = useWebRTC(name, roomId, preMuted, preCamOff, onLeave);

  return (
    <div className="flex flex-col h-screen w-screen bg-neutral-950 text-neutral-100 overflow-hidden font-sans">
      {/* 1. Header Row */}
      <header className="h-14 border-b border-neutral-900/90 px-4 flex items-center justify-between shrink-0 bg-neutral-950/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 shadow-md shadow-indigo-600/5 antialiased">
            <Video className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-neutral-50 to-neutral-350 bg-clip-text text-transparent">
              Nexus
            </h1>
          </div>
        </div>

        {/* Live micro-status center */}
        <div className="hidden md:flex items-center gap-4 text-[11px] font-semibold text-neutral-400">
          <div className="flex items-center gap-1.5 bg-neutral-900/60 p-1 px-2.5 border border-neutral-850 rounded-full">
            <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span className="text-emerald-400">Connection Secured</span>
          </div>

          <div className="flex items-center gap-1 text-neutral-500 font-medium">
            <Clock className="w-3.5 h-3.5" />
            <span>UTC Lobby Session</span>
          </div>
        </div>
      </header>

      {/* 2. Middle Region: Video grid + Drawer panel */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* Core Video Player Grid */}
        <VideoGrid
          localStream={localStream}
          myInfo={{
            name,
            peerId,
            isMuted,
            isCameraOff,
            isScreenSharing,
            isHost,
          }}
          remoteStreams={remoteStreams}
          participants={participants}
          reactions={reactions}
        />

        {/* Messaging & Peer Status Sliding Drawer */}
        {isChatOpen && (
          <ChatPanel
            participants={participants}
            messages={messages}
            myPeerId={peerId}
            myName={name}
            onSendMessage={sendChatMessage}
            myMuted={isMuted}
            myCameraOff={isCameraOff}
            myScreenSharing={isScreenSharing}
            myHost={isHost}
          />
        )}
      </div>

      {/* 3. Action Toolbar */}
      <ControlBar
        isMuted={isMuted}
        isCameraOff={isCameraOff}
        isScreenSharing={isScreenSharing}
        isChatOpen={isChatOpen}
        participantsCount={participants.length + 1}
        roomId={roomId}
        isHost={isHost}
        onToggleMic={toggleMute}
        onToggleCamera={toggleCamera}
        onToggleScreenShare={toggleScreenShare}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        onLeave={onLeave}
        onTriggerReaction={sendReaction}
      />
    </div>
  );
}
