import React, { useRef, useEffect } from "react";
import { MicOff, CameraOff, VideoOff, Shield, Pin, User, Monitor, Music, Volume2, Sparkles, Radio } from "lucide-react";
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
      muted={isLocal || isMuted} // Mute local stream to prevent echo
      className={`w-full h-full object-cover rounded-2xl ${isLocal ? "scale-x-[-1]" : ""}`}
    />
  );
}

interface VideoGridProps {
  localStream: MediaStream | null;
  myInfo: {
    name: string;
    peerId: string;
    isMuted: boolean;
    isCameraOff: boolean;
    isScreenSharing: boolean;
    isHost: boolean;
    activeMusic?: string | null;
  };
  remoteStreams: Map<string, MediaStream>;
  participants: PeerParticipant[];
  reactions: { id: string; peerId: string; emoji: string; createdAt: number }[];
  roomLayout?: "standard" | "tiktok-video" | "tiktok-audio";
}

export default function VideoGrid({
  localStream,
  myInfo,
  remoteStreams,
  participants,
  reactions,
  roomLayout = "standard",
}: VideoGridProps) {
  const totalSlots = 1 + participants.length;

  // Filter reactions targeting a specific peer
  const getPeerReactions = (targetPeerId: string) => {
    return reactions.filter((r) => r.peerId === targetPeerId);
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

  // Standard responsive conference column class calculator
  const getStandardGridClasses = () => {
    if (totalSlots === 1) return "grid-cols-1 max-w-3xl";
    if (totalSlots === 2) return "grid-cols-1 md:grid-cols-2 max-w-5xl";
    if (totalSlots === 3 || totalSlots === 4) return "grid-cols-1 sm:grid-cols-2 max-w-5xl";
    return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl";
  };

  // TikTok Live responsive split split layout class calculator
  const getTikTokGridClasses = () => {
    if (totalSlots === 1) return "grid-cols-1 max-w-lg aspect-[9/16] h-[70vh]";
    if (totalSlots === 2) return "grid-cols-1 md:grid-cols-2 max-w-4xl aspect-video md:aspect-[16/10]";
    return "grid-cols-2 sm:grid-cols-3 max-w-5xl";
  };

  const renderTraditionalSlot = (
    isLocal: boolean,
    peerId: string,
    name: string,
    isMuted: boolean,
    isCameraOff: boolean,
    isScreenSharing: boolean,
    isHost: boolean,
    stream: MediaStream | null,
    hasMusic?: boolean
  ) => {
    return (
      <div
        key={peerId}
        className={`relative aspect-video bg-neutral-900 border rounded-2xl overflow-hidden group shadow-lg flex items-center justify-center w-full min-h-[140px] md:min-h-[220px] transition-all duration-300 ${
          hasMusic
            ? "border-rose-500/80 shadow-[0_0_20px_rgba(244,63,94,0.25)]"
            : "border-neutral-800 hover:border-neutral-700"
        }`}
      >
        {isCameraOff || !stream ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 text-neutral-400 gap-3">
            <div className="w-16 h-16 rounded-full bg-neutral-950 text-indigo-400 flex items-center justify-center font-extrabold text-lg border border-neutral-800 shadow-inner group-hover:scale-105 transition-all duration-300">
              {getInitials(name)}
            </div>
            <span className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase flex items-center gap-1.5 bg-neutral-950/40 px-2.5 py-1 rounded-md border border-neutral-850">
              <VideoOff className="w-3.5 h-3.5" /> Video Off
            </span>
          </div>
        ) : (
          <VideoPlayer stream={stream} isLocal={isLocal} isMuted={isMuted} />
        )}

        {/* Music Status overlay for standard */}
        {isLocal && hasMusic && (
          <div className="absolute top-3 left-3 bg-rose-600/90 backdrop-blur-md text-white py-1 px-2.5 rounded-lg border border-rose-500/35 shadow-md flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider select-none animate-bounce" style={{ animationDuration: "2.5s" }}>
            <Music className="w-3 h-3 animate-spin text-rose-300" style={{ animationDuration: "4s" }} />
            <span className="truncate max-w-[120px]">FX: {myInfo.activeMusic}</span>
          </div>
        )}

        {/* Micro Info Badge overlay */}
        <div className="absolute bottom-3 left-3 bg-neutral-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-neutral-800/60 shadow-md text-xs font-semibold flex items-center gap-2 pointer-events-none">
          <span className="truncate max-w-[120px]">{name} {isLocal ? "(You)" : ""}</span>
          {isHost && (
            <Shield className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/10 shrink-0" title="Host of meeting" />
          )}
          {isScreenSharing && (
            <Monitor className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-pulse" title="Screen sharing enabled" />
          )}
        </div>

        {/* Mic Status overlay */}
        {isMuted && (
          <div className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-md text-white p-1.5 rounded-lg border border-red-600/30 shadow-md pointer-events-none">
            <MicOff className="w-3.5 h-3.5" />
          </div>
        )}

        {/* Floating Emoji Reactions Overlay */}
        <div className="absolute inset-x-0 bottom-0 top-1/4 pointer-events-none z-40 overflow-hidden">
          <AnimatePresence>
            {getPeerReactions(peerId).map((react) => (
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
  };

  // TikTok Video Live layout rendering
  const renderTikTokVideoSlot = (
    isLocal: boolean,
    peerId: string,
    name: string,
    isMuted: boolean,
    isCameraOff: boolean,
    isScreenSharing: boolean,
    isHost: boolean,
    stream: MediaStream | null,
    hasMusic?: boolean
  ) => {
    return (
      <div
        key={peerId}
        className={`relative aspect-[9/16] bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden group shadow-2xl flex flex-col items-center justify-center w-full transition-all duration-350 ${
          isHost 
            ? "ring-2 ring-rose-500/80 shadow-[0_0_25px_rgba(244,63,94,0.15)] border-rose-500/50" 
            : "border-neutral-800 hover:border-neutral-700/80"
        }`}
      >
        {/* Blinking Live Label for host */}
        {isHost && (
          <div className="absolute top-4 left-4 bg-rose-600 border border-rose-500/30 text-white text-[9px] font-black tracking-widest px-2 py-0.5 rounded-full flex items-center gap-1 z-10 shadow-lg animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            <span>HOST BROADCASTER</span>
          </div>
        )}

        {isCameraOff || !stream ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-neutral-950 via-neutral-900 to-neutral-950 text-neutral-400 gap-4">
            {/* Pulsing Avatar Frame */}
            <div className={`relative w-20 h-20 rounded-full flex items-center justify-center border-2 ${
              isHost ? "border-rose-500/60 shadow-[0_0_15px_rgba(244,63,94,0.35)]" : "border-indigo-500/40"
            }`}>
              {/* Ripple Ring */}
              <span className={`absolute inset-0 rounded-full border-2 animate-ping opacity-20 ${
                isHost ? "border-rose-500 animate-pulse" : "border-indigo-500"
              }`} />
              <div className="w-16 h-16 rounded-full bg-neutral-950 text-neutral-100 flex items-center justify-center font-black text-xl border border-neutral-800 shadow-inner">
                {getInitials(name)}
              </div>
            </div>
            <span className="text-[10px] font-extrabold tracking-widest text-neutral-500 uppercase flex items-center gap-1 bg-neutral-950/80 px-3 py-1 rounded-full border border-neutral-850 shadow-md">
              <MicOff className="w-3 h-3 text-red-500" /> voice only
            </span>
          </div>
        ) : (
          <VideoPlayer stream={stream} isLocal={isLocal} isMuted={isMuted} />
        )}

        {/* Music Synth Glow tag for local stream */}
        {isLocal && hasMusic && (
          <div className="absolute top-4 right-4 bg-indigo-600/90 backdrop-blur-md text-white py-1.5 px-3 rounded-full border border-indigo-400/35 shadow-md flex items-center gap-1.5 text-[9px] font-extrabold tracking-wider select-none animate-bounce" style={{ animationDuration: "3s" }}>
            <Radio className="w-3 h-3 animate-pulse text-indigo-200" />
            <span>MUSIC: ON</span>
          </div>
        )}

        {/* Speaking visual wave representation */}
        {!isMuted && (
          <div className="absolute bottom-16 right-4 flex items-end gap-0.5 h-4 px-1.5 py-1 bg-black/60 rounded-md backdrop-blur-sm shadow border border-neutral-800/30">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-0.5 rounded-full ${isHost ? 'bg-rose-500' : 'bg-indigo-400'} animate-bounce`}
                style={{
                  height: "100%",
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: "0.6s",
                  maxHeight: `${Math.floor(Math.random() * 8) + 8}px`
                }}
              />
            ))}
          </div>
        )}

        {/* TikTok Overlay bottom information */}
        <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-neutral-800/50 shadow-md flex items-center justify-between select-none">
          <div className="min-w-0 flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-neutral-900 border border-neutral-800 text-white flex items-center justify-center font-black text-[10px] uppercase shrink-0">
              {getInitials(name)}
            </div>
            <div className="truncate">
              <span className="text-[11px] font-extrabold text-neutral-100 block tracking-wide truncate">@{name}</span>
              <span className="text-[9px] font-bold text-neutral-450 block -mt-0.5">
                {isHost ? "Stream Owner" : "Co-Host Guest"}
              </span>
            </div>
          </div>

          <div className="flex gap-1">
            {isMuted && (
              <span className="p-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-[9px] font-black flex items-center justify-center shrink-0">
                <MicOff className="w-3 h-3" />
              </span>
            )}
            {isScreenSharing && (
              <span className="p-1.5 bg-emerald-500/25 text-emerald-300 border border-emerald-500/20 rounded-lg text-[9px] font-black flex items-center justify-center shrink-0">
                <Monitor className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>

        {/* Interactive Likes Reactions Stream Inside Each Grid block */}
        <div className="absolute inset-x-0 bottom-0 top-1/4 pointer-events-none z-40 overflow-hidden">
          <AnimatePresence>
            {getPeerReactions(peerId).map((react) => (
              <motion.div
                key={react.id}
                initial={{ opacity: 0, y: 35, scale: 0.4, x: "-50%" }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: -190,
                  scale: [0.4, 1.5, 1.2, 0.6],
                  x: [
                    "-50%",
                    `calc(-50% + ${Math.sin(react.createdAt) * 45}px)`,
                    `calc(-50% + ${Math.cos(react.createdAt) * 35}px)`
                  ]
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.5, ease: "easeOut" }}
                className="absolute bottom-20 left-1/2 text-5xl select-none"
              >
                {react.emoji}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  // TikTok Audio Club (Voice Studio) layout rendering
  const renderTikTokAudioSlot = (
    isLocal: boolean,
    peerId: string,
    name: string,
    isMuted: boolean,
    isHost: boolean,
    hasMusic?: boolean
  ) => {
    return (
      <div
        key={peerId}
        className={`relative p-5 aspect-square bg-gradient-to-tr from-neutral-900 to-neutral-950 border rounded-full flex flex-col items-center justify-center w-full max-w-[210px] mx-auto transition-all duration-300 shadow-2xl ${
          isHost
            ? "border-amber-500/45 shadow-[0_0_20px_rgba(245,158,11,0.12)] ring-1 ring-amber-500/10"
            : "border-neutral-850 hover:border-neutral-750"
        }`}
      >
        {/* Speaking pulsing glowing audio equalizer ring */}
        {!isMuted && (
          <div className="absolute inset-4 rounded-full border border-teal-500/30 animate-pulse">
            <span className="absolute inset-0 rounded-full border-2 border-teal-400/20 animate-ping" style={{ animationDuration: "2.2s" }} />
          </div>
        )}

        {/* Central Audio Profile Circle widget */}
        <div className={`relative w-20 h-20 rounded-full flex items-center justify-center border-3 ${
          isHost 
            ? "border-amber-500/70 shadow-[0_0_15px_rgba(245,158,11,0.25)]" 
            : isMuted 
            ? "border-neutral-800" 
            : "border-teal-500/60"
        }`}>
          {isHost && (
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-500 text-neutral-950 text-[8px] font-black uppercase tracking-widest p-0.5 px-2 rounded-full border border-amber-400 flex items-center gap-0.5 shrink-0 shadow-md">
              <Shield className="w-2 h-2 fill-neutral-950" />
              <span>Host</span>
            </div>
          )}

          <div className="w-16 h-16 rounded-full bg-neutral-950 text-white flex items-center justify-center font-black text-xl border border-neutral-800 shadow-inner relative group-hover:scale-105 transition-all">
            {getInitials(name)}

            {/* Speaking audio bar nodes overlay */}
            {!isMuted && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-end gap-[1.5px] h-3.5 bg-neutral-900/90 border border-teal-500/30 px-1 rounded-full shadow backdrop-blur-xs">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-0.5 rounded-full bg-teal-400 animate-bounce"
                    style={{
                      height: "100%",
                      animationDelay: `${i * 0.12}s`,
                      animationDuration: "0.55s",
                      maxHeight: `${Math.floor(Math.random() * 6) + 7}px`
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Description Label tags */}
        <div className="mt-4 text-center select-none w-full min-w-0">
          <span className="font-extrabold text-neutral-250 text-xs truncate max-w-[140px] block leading-none">
            @{name} {isLocal ? "(You)" : ""}
          </span>
          <span className="text-[9px] font-bold text-neutral-550 block mt-1 uppercase tracking-widest">
            {isMuted ? "MUTED" : "SPEAKING"}
          </span>
        </div>

        {/* Audio Mic State indicator icons */}
        {isMuted && (
          <div className="absolute top-2 right-2 bg-red-950/80 p-1 rounded-full border border-red-900/30 text-red-500 shadow-inner">
            <MicOff className="w-3 h-3" />
          </div>
        )}

        {/* Overlay Music state tag icons */}
        {isLocal && hasMusic && (
          <div className="absolute top-2 left-2 bg-rose-500/15 text-rose-400 border border-rose-500/25 p-1 rounded-full animate-spin" style={{ animationDuration: "5s" }} title="Broadcasting Music overlay loop">
            <Radio className="w-3 h-3" />
          </div>
        )}

        {/* Floating Emoji Reactions Overlay */}
        <div className="absolute inset-0 pointer-events-none z-45 overflow-hidden rounded-full">
          <AnimatePresence>
            {getPeerReactions(peerId).map((react) => (
              <motion.div
                key={react.id}
                initial={{ opacity: 0, y: 25, scale: 0.4, x: "-50%" }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: -100,
                  scale: [0.4, 1.4, 1.2, 0.6],
                  x: [
                    "-50%",
                    `calc(-50% + ${Math.sin(react.createdAt) * 30}px)`
                  ]
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.2, ease: "easeOut" }}
                className="absolute bottom-10 left-1/2 text-3xl select-none"
              >
                {react.emoji}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  // Switch and dispatch Layout screens
  return (
    <div className={`flex-1 p-4 md:p-6 flex items-center justify-center overflow-y-auto min-h-0 relative ${
      roomLayout === "standard" 
        ? "bg-neutral-950" 
        : roomLayout === "tiktok-video" 
        ? "bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 text-white" 
        : "bg-radial-gradient from-indigo-950/30 via-neutral-950 to-neutral-950 text-white"
    }`}>
      {roomLayout === "standard" ? (
        // Standard high-fidelity grid columns
        <div className={`grid gap-5 w-full h-full ${getStandardGridClasses()} items-center justify-center`}>
          {renderTraditionalSlot(
            true,
            myInfo.peerId,
            myInfo.name,
            myInfo.isMuted,
            myInfo.isCameraOff,
            myInfo.isScreenSharing,
            myInfo.isHost,
            localStream,
            !!myInfo.activeMusic
          )}
          {participants.map((p) =>
            renderTraditionalSlot(
              false,
              p.peerId,
              p.name,
              p.isMuted,
              p.isCameraOff,
              p.isScreenSharing,
              p.isHost,
              remoteStreams.get(p.peerId) || null
            )
          )}
        </div>
      ) : roomLayout === "tiktok-video" ? (
        // Beautiful TikTok Video Split Stream/Broadcasting layout
        <div className="w-full h-full flex flex-col items-center justify-center gap-4">
          <div className="w-full flex items-center justify-center">
            <span className="p-1 px-[11px] bg-rose-600/10 text-rose-400 border border-rose-500/25 text-[9px] font-black tracking-widest uppercase rounded-full shadow-md animate-pulse flex items-center gap-1">
              <Radio className="w-3 h-3 animate-spin text-rose-500" style={{ animationDuration: "3s" }} /> Direct Multi-Guest Live Feed Stream
            </span>
          </div>

          <div className={`grid gap-5 w-full ${getTikTokGridClasses()} items-center justify-center overflow-y-auto`}>
            {renderTikTokVideoSlot(
              true,
              myInfo.peerId,
              myInfo.name,
              myInfo.isMuted,
              myInfo.isCameraOff,
              myInfo.isScreenSharing,
              myInfo.isHost,
              localStream,
              !!myInfo.activeMusic
            )}
            {participants.map((p) =>
              renderTikTokVideoSlot(
                false,
                p.peerId,
                p.name,
                p.isMuted,
                p.isCameraOff,
                p.isScreenSharing,
                p.isHost,
                remoteStreams.get(p.peerId) || null
              )
            )}
          </div>
        </div>
      ) : (
        // TikTok Audio Club (Voice Studio Room)
        <div className="w-full h-full flex flex-col items-center justify-center gap-6 max-w-4xl mx-auto">
          {/* Aesthetic Mic Club Header title */}
          <div className="text-center select-none space-y-1">
            <h3 className="text-sm font-black tracking-wider uppercase bg-gradient-to-r from-amber-400 via-amber-200 to-teal-400 bg-clip-text text-transparent flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" /> TikTok Audio Voice Club <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
            </h3>
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
              Pure Acoustic Voice Broadcast • {totalSlots} Co-hosting On Air
            </span>
          </div>

          {/* Glowing circular stages grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 w-full items-center justify-center bg-neutral-900/30 p-8 border border-neutral-850 rounded-3xl backdrop-blur-xl">
            {renderTikTokAudioSlot(
              true,
              myInfo.peerId,
              myInfo.name,
              myInfo.isMuted,
              myInfo.isHost,
              !!myInfo.activeMusic
            )}
            {participants.map((p) =>
              renderTikTokAudioSlot(
                false,
                p.peerId,
                p.name,
                p.isMuted,
                p.isHost
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
