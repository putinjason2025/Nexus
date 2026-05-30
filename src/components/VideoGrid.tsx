import React, { useRef, useEffect } from "react";
import { MicOff, CameraOff, VideoOff, Shield, Pin, User, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PeerParticipant } from "../types";

interface VideoPlayerProps {
  stream: MediaStream | null;
  isLocal: boolean;
  isMuted: boolean;
}

function VideoPlayer({ stream, isLocal, isMuted }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={isLocal || isMuted} // always mute local to avoid local audio loopback
      className={`w-full h-full object-cover rounded-2xl ${isLocal ? "scale-x-[-1]" : ""}`}
    />
  );
}

interface VideoGridProps {
  localStream: MediaStream | null;
  myInfo: { name: string; peerId: string; isMuted: boolean; isCameraOff: boolean; isScreenSharing: boolean; isHost: boolean };
  remoteStreams: Map<string, MediaStream>;
  participants: PeerParticipant[];
  reactions: { id: string; peerId: string; emoji: string; createdAt: number }[];
}

export default function VideoGrid({
  localStream,
  myInfo,
  remoteStreams,
  participants,
  reactions,
}: VideoGridProps) {
  const totalSlots = 1 + participants.length;

  // Filter reactions targeting a specific peer
  const getPeerReactions = (targetPeerId: string) => {
    return reactions.filter((r) => r.peerId === targetPeerId);
  };

  // Compute grid column layouts dynamically
  const getGridClasses = () => {
    if (totalSlots === 1) return "grid-cols-1 max-w-3xl";
    if (totalSlots === 2) return "grid-cols-1 md:grid-cols-2 max-w-5xl";
    if (totalSlots === 3 || totalSlots === 4) return "grid-cols-1 sm:grid-cols-2 max-w-5xl";
    return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl";
  };

  const getInitials = (userName: string) => {
    if (!userName) return "?";
    return userName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div className="flex-1 bg-neutral-950 p-6 flex items-center justify-center overflow-y-auto min-h-0 relative">
      <div className={`grid gap-5 w-full h-full ${getGridClasses()} items-center justify-center`}>
        {/* Slot 1: Local User Video */}
        <div className="relative aspect-video bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden group shadow-lg flex items-center justify-center w-full min-h-[140px] md:min-h-[220px]">
          {myInfo.isCameraOff || !localStream ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 text-neutral-400 gap-3">
              <div className="w-16 h-16 rounded-full bg-neutral-950 text-indigo-400 flex items-center justify-center font-extrabold text-lg border border-neutral-800 shadow-inner group-hover:scale-105 transition-all duration-300">
                {getInitials(myInfo.name)}
              </div>
              <span className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase flex items-center gap-1.5 bg-neutral-950/40 px-2.5 py-1 rounded-md border border-neutral-850">
                <VideoOff className="w-3.5 h-3.5" /> Video Off
              </span>
            </div>
          ) : (
            <VideoPlayer stream={localStream} isLocal={true} isMuted={true} />
          )}

          {/* Micro information badge */}
          <div className="absolute bottom-3 left-3 bg-neutral-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-neutral-800/60 shadow-md text-xs font-semibold flex items-center gap-2 pointer-events-none">
            <span className="truncate max-w-[120px]">{myInfo.name} (You)</span>
            {myInfo.isHost && (
              <Shield className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/10 shrink-0" title="Host of meeting" />
            )}
            {myInfo.isScreenSharing && (
              <Monitor className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-pulse" title="Screen sharing enabled" />
            )}
          </div>

          {/* Micro Mic status overlay */}
          {myInfo.isMuted && (
            <div className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-md text-white p-1.5 rounded-lg border border-red-600/30 shadow-md pointer-events-none">
              <MicOff className="w-3.5 h-3.5" />
            </div>
          )}

          {/* Floating Emoji Reactions Overlay */}
          <div className="absolute inset-x-0 bottom-0 top-1/4 pointer-events-none z-40 overflow-hidden">
            <AnimatePresence>
              {getPeerReactions(myInfo.peerId).map((react) => (
                <motion.div
                  key={react.id}
                  initial={{ opacity: 0, y: 40, scale: 0.5, x: "-50%" }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    y: -140,
                    scale: [0.5, 1.4, 1.2, 0.7],
                    x: [
                      "-50%",
                      `calc(-50% + ${Math.sin(react.createdAt) * 35}px)`,
                      `calc(-50% + ${Math.cos(react.createdAt) * 25}px)`
                    ]
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.8, ease: "easeOut" }}
                  className="absolute bottom-6 left-1/2 text-4xl select-none"
                >
                  {react.emoji}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Slots 2+: Remote Peers */}
        {participants.map((peer) => {
          const stream = remoteStreams.get(peer.peerId) || null;
          return (
            <div
              key={peer.peerId}
              className="relative aspect-video bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden group shadow-lg flex items-center justify-center w-full min-h-[140px] md:min-h-[220px]"
            >
              {peer.isCameraOff || !stream ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 text-neutral-400 gap-3">
                  <div className="w-16 h-16 rounded-full bg-neutral-950 text-neutral-300 flex items-center justify-center font-extrabold text-lg border border-neutral-800 shadow-inner group-hover:scale-105 transition-all duration-300">
                    {getInitials(peer.name)}
                  </div>
                  <span className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase flex items-center gap-1.5 bg-neutral-950/40 px-2.5 py-1 rounded-md border border-neutral-850">
                    <VideoOff className="w-3.5 h-3.5" /> Video Off
                  </span>
                </div>
              ) : (
                <VideoPlayer stream={stream} isLocal={false} isMuted={peer.isMuted} />
              )}

              {/* Micro info badge */}
              <div className="absolute bottom-3 left-3 bg-neutral-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-neutral-800/60 shadow-md text-xs font-semibold flex items-center gap-2 pointer-events-none">
                <span className="truncate max-w-[120px]">{peer.name}</span>
                {peer.isHost && (
                  <Shield className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/10 shrink-0" title="Host of meeting" />
                )}
                {peer.isScreenSharing && (
                  <Monitor className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-pulse" title="Screen sharing enabled" />
                )}
              </div>

              {/* Micro status overlays */}
              {peer.isMuted && (
                <div className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-md text-white p-1.5 rounded-lg border border-red-600/30 shadow-md pointer-events-none">
                  <MicOff className="w-3.5 h-3.5" />
                </div>
              )}

              {/* Floating Emoji Reactions Overlay */}
              <div className="absolute inset-x-0 bottom-0 top-1/4 pointer-events-none z-40 overflow-hidden">
                <AnimatePresence>
                  {getPeerReactions(peer.peerId).map((react) => (
                    <motion.div
                      key={react.id}
                      initial={{ opacity: 0, y: 40, scale: 0.5, x: "-50%" }}
                      animate={{
                        opacity: [0, 1, 1, 0],
                        y: -140,
                        scale: [0.5, 1.4, 1.2, 0.7],
                        x: [
                          "-50%",
                          `calc(-50% + ${Math.sin(react.createdAt) * 35}px)`,
                          `calc(-50% + ${Math.cos(react.createdAt) * 25}px)`
                        ]
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2.8, ease: "easeOut" }}
                      className="absolute bottom-6 left-1/2 text-4xl select-none"
                    >
                      {react.emoji}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
