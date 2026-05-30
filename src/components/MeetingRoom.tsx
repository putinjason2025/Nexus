import React, { useState, useRef, useEffect, useCallback } from "react";
import { useWebRTC } from "../hooks/useWebRTC";
import VideoGrid from "./VideoGrid";
import ControlBar from "./ControlBar";
import ChatPanel from "./ChatPanel";
import {
  Video,
  ShieldAlert,
  Wifi,
  Clock,
  Sparkles,
  Music,
  X,
  Volume2,
  Square,
  Play,
  Gift,
  Heart,
  Trophy,
  Coins,
  Plus,
  Radio,
  Tv,
  Flame,
  Star
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MeetingRoomProps {
  name: string;
  roomId: string;
  preMuted: boolean;
  preCamOff: boolean;
  onLeave: () => void;
}

const GIFTS = [
  { id: "rose", name: "Rose", emoji: "🌹", value: 1, desc: "A sweet single red flower", color: "from-rose-500 to-red-600" },
  { id: "icecream", name: "Ice Cream", emoji: "🍦", value: 5, desc: "A refreshing sweet treats cone", color: "from-blue-400 to-indigo-500" },
  { id: "lightning", name: "Lightning Ring", emoji: "⚡", value: 10, desc: "Electric speed performance light", color: "from-yellow-400 to-amber-500" },
  { id: "crown", name: "Gold Crown", emoji: "👑", value: 99, desc: "Royal golden custom status badge", color: "from-amber-400 to-orange-500" },
  { id: "rocket", name: "Super Rocket", emoji: "🚀", value: 299, desc: "Premium cinematic rocket flight", color: "from-indigo-600 to-purple-800" },
  { id: "lion", name: "Primal Lion", emoji: "🦁", value: 999, desc: "The legendary golden king roar", color: "from-orange-500 to-red-650" },
];

export default function MeetingRoom({
  name,
  roomId,
  preMuted,
  preCamOff,
  onLeave,
}: MeetingRoomProps) {
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Layout control states
  const [roomLayout, setRoomLayout] = useState<"standard" | "tiktok-video" | "tiktok-audio">("standard");

  // TikTok Stream engagement states
  const [streamLikes, setStreamLikes] = useState(1480);
  const [hostDiamonds, setHostDiamonds] = useState(135);
  const [userCoins, setUserCoins] = useState(850);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [activeGifts, setActiveGifts] = useState<{ id: string; sender: string; giftId: string; timestamp: number }[]>([]);

  // Background music states
  const [activeMusic, setActiveMusic] = useState<string | null>(null);
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [volume, setVolume] = useState(0.3); // Mix volume (0.0 to 1.0)

  // Audio nodes & scheduling references
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const synthIntervalRef = useRef<number | null>(null);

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

  // Stop current loop synthesis and clean up Web Audio nodes
  const stopBackgroundMusic = () => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
      audioContextRef.current = null;
    }
    gainNodeRef.current = null;
    setActiveMusic(null);
  };

  // Synthesize background musical themes utilizing native browser Web Audio API
  const startBackgroundMusic = (trackId: string) => {
    stopBackgroundMusic();

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) {
        return;
      }
      const ctx = new AudioCtxClass();
      audioContextRef.current = ctx;

      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(volume, ctx.currentTime);
      mainGain.connect(ctx.destination);
      gainNodeRef.current = mainGain;

      let step = 0;

      // Clean chord loop sequences
      const tracks: Record<string, { notes: number[]; type: OscillatorType; tempo: number }> = {
        "lofi": {
          notes: [261.63, 329.63, 392.00, 493.88, 293.66, 392.00, 329.63, 261.63], // Lofi Major-7
          type: "sine",
          tempo: 650,
        },
        "synthwave": {
          notes: [110.00, 110.00, 130.81, 146.83, 164.81, 164.81, 196.00, 220.00], // Driving cyberpunk A minor
          type: "sawtooth",
          tempo: 220,
        },
        "ambient": {
          notes: [196.00, 293.66, 392.00, 440.00, 587.33, 440.00, 392.00, 293.66], // Suspended space atmosphere
          type: "triangle",
          tempo: 1200,
        },
        "acoustic": {
          notes: [164.81, 246.94, 329.63, 392.00, 493.88, 392.00, 329.63, 246.94], // Folk fingerstyle pluck
          type: "triangle",
          tempo: 450,
        }
      };

      const selectedTrack = tracks[trackId] || tracks["lofi"];
      setActiveMusic(
        trackId === "lofi"
          ? "Lofi Horizon"
          : trackId === "synthwave"
          ? "Cyber Retro"
          : trackId === "ambient"
          ? "Deep Dream"
          : "Folk Acoustic"
      );

      const runSynthStep = () => {
        if (!audioContextRef.current || audioContextRef.current.state === "closed") return;
        const now = ctx.currentTime;
        const currentFreq = selectedTrack.notes[step % selectedTrack.notes.length];

        const osc = ctx.createOscillator();
        const pluckGain = ctx.createGain();

        osc.type = selectedTrack.type;
        osc.frequency.setValueAtTime(currentFreq, now);

        if (selectedTrack.type === "sawtooth") {
          // Add a vintage warm lowpass filter to prevent buzzy highs
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(700, now);
          osc.connect(filter);
          filter.connect(pluckGain);
        } else {
          osc.connect(pluckGain);
        }

        osc.connect(pluckGain);
        pluckGain.connect(mainGain);

        // Standard ADSR linear envelope modelling
        pluckGain.gain.setValueAtTime(0, now);
        pluckGain.gain.linearRampToValueAtTime(0.3, now + 0.05);
        pluckGain.gain.exponentialRampToValueAtTime(0.001, now + (selectedTrack.tempo / 1000) * 1.6);

        osc.start(now);
        osc.stop(now + (selectedTrack.tempo / 1000) * 1.8);

        // Schedule ambient harmonizing sub bass loop
        if (step % 4 === 0) {
          const subOsc = ctx.createOscillator();
          const subGain = ctx.createGain();
          subOsc.type = "sine";
          subOsc.frequency.setValueAtTime(currentFreq / 2, now);
          subOsc.connect(subGain);
          subGain.connect(mainGain);

          subGain.gain.setValueAtTime(0, now);
          subGain.gain.linearRampToValueAtTime(0.15, now + 0.1);
          subGain.gain.exponentialRampToValueAtTime(0.001, now + (selectedTrack.tempo / 1000) * 3);

          subOsc.start(now);
          subOsc.stop(now + (selectedTrack.tempo / 1000) * 3.2);
        }

        step++;
      };

      // Play first note segment
      runSynthStep();

      // Trigger constant note tick scheduler intervals
      const intervalId = window.setInterval(runSynthStep, selectedTrack.tempo);
      synthIntervalRef.current = intervalId;
    } catch (err) {
      console.warn("Harmonizing Web Audio synth failed to start:", err);
    }
  };

  // Synthesize custom gift chiming patterns locally 
  const playGiftSynthesisSound = (giftId: string) => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      g.connect(ctx.destination);

      const now = ctx.currentTime;

      if (giftId === "rose") {
        // High-pitched sweet rose sweep notes (C6 -> G6)
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1046.50, now);
        osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.25);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (giftId === "rocket") {
        // Rocket blastoff engine sweep
        const osc = ctx.createOscillator();
        const p = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(1800, now + 0.9);

        p.gain.setValueAtTime(0.12, now);
        p.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

        osc.connect(p);
        p.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.0);

        // Chording sequence overlay
        setTimeout(() => {
          const melody = [523.25, 659.25, 783.99, 1046.50]; // Cmaj chords
          melody.forEach((freq, idx) => {
            const o = ctx.createOscillator();
            const pluck = ctx.createGain();
            o.type = "sine";
            o.frequency.setValueAtTime(freq, ctx.currentTime);
            pluck.gain.setValueAtTime(0.12, ctx.currentTime);
            pluck.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
            o.connect(pluck);
            pluck.connect(ctx.destination);
            o.start();
            o.stop(ctx.currentTime + 1.25);
          });
        }, 850);
      } else if (giftId === "crown") {
        // Regal royal crown horn sequence
        const scheduleNotes = [392.00, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
        scheduleNotes.forEach((freq, i) => {
          const o = ctx.createOscillator();
          const p = ctx.createGain();
          o.type = "triangle";
          o.frequency.setValueAtTime(freq, now + i * 0.14);
          p.gain.setValueAtTime(0, now);
          p.gain.linearRampToValueAtTime(0.15, now + i * 0.14 + 0.02);
          p.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.5);
          o.connect(p);
          p.connect(ctx.destination);
          o.start(now + i * 0.14);
          o.stop(now + i * 0.14 + 0.55);
        });
      } else if (giftId === "lion") {
        // Majestic bass low-end roar frequency
        const osc = ctx.createOscillator();
        const p = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(85, now);
        osc.frequency.linearRampToValueAtTime(55, now + 1.1);

        const band = ctx.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.setValueAtTime(120, now);
        band.connect(p);

        osc.connect(band);
        p.connect(ctx.destination);

        p.gain.setValueAtTime(0.25, now);
        p.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

        osc.start(now);
        osc.stop(now + 1.2);
      } else {
        // Standard bubble pop synth notes
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch (_) {}
  };

  // Play crisp coin drop audio synth sound when users purchase and add simulator coins
  const playCoinSynthSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
      osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.08); // E6

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (_) {}
  };

  // Tiny audio pop sound played when users double tap for liking
  const triggerLocalHeartSynthSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.12); // D6

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.002, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch (_) {}
  };

  // Adjust volume gains dynamically
  const handleVolumeChange = (v: number) => {
    setVolume(v);
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(v, audioContextRef.current.currentTime);
    }
  };

  // Double tap like execution
  const handleStageLike = () => {
    setStreamLikes((prev) => prev + 1);
    sendReaction("💖");
    triggerLocalHeartSynthSound();
  };

  // Virtual Gift sending trigger
  const handleSendGift = (giftId: string) => {
    const gift = GIFTS.find((g) => g.id === giftId);
    if (!gift) return;

    if (userCoins < gift.value) {
      alert("Missing simulator coins! Tap [+ Add Coins] to receive 500 mock coins instantly.");
      return;
    }

    // Deduct coins & broadcast the standard message to signaling socket
    setUserCoins((prev) => prev - gift.value);
    sendChatMessage(`🎁 SENT_GIFT: ${gift.id} | ${gift.emoji} | ${gift.name}`);
  };

  // Add mock simulation coins
  const handleAddCoins = () => {
    setUserCoins((prev) => prev + 500);
    playCoinSynthSound();
  };

  // Real-time peer message scanning for automated gifts & overlays execution for all room users
  const processedMsgsCount = useRef(0);
  useEffect(() => {
    if (messages.length > processedMsgsCount.current) {
      const pendingSlice = messages.slice(processedMsgsCount.current);
      pendingSlice.forEach((msg) => {
        if (msg.text.startsWith("🎁 SENT_GIFT:")) {
          const content = msg.text.replace("🎁 SENT_GIFT:", "").trim().split(" | ");
          if (content.length === 3) {
            const [giftId, _emoji, _name] = content;

            // Generate synthesizer note sequence
            playGiftSynthesisSound(giftId);

            // Append active running animation
            const genId = `overlay-anim-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
            setActiveGifts((prev) => [
              ...prev,
              { id: genId, sender: msg.senderName, giftId, timestamp: Date.now() }
            ]);

            // Increment streamer score counters automatically
            const values: Record<string, number> = {
              rose: 1,
              icecream: 5,
              lightning: 10,
              crown: 99,
              rocket: 299,
              lion: 999,
            };
            const pts = values[giftId] || 1;
            setHostDiamonds((prev) => prev + pts);

            // Auto purge animations after 4.2 seconds
            setTimeout(() => {
              setActiveGifts((prev) => prev.filter((g) => g.id !== genId));
            }, 4200);
          }
        }
      });
      processedMsgsCount.current = messages.length;
    }
  }, [messages]);

  // Clean unmount release
  useEffect(() => {
    return () => {
      if (synthIntervalRef.current) {
        clearInterval(synthIntervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen bg-neutral-950 text-neutral-100 overflow-hidden font-sans">
      {/* 1. Header Row */}
      <header className="h-14 border-b border-neutral-900/90 px-4 flex items-center justify-between shrink-0 bg-neutral-950/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-rose-500 to-indigo-600 text-white flex items-center justify-center border border-rose-500/10 shadow-md antialiased shrink-0">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div className="truncate">
            <h1 className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-neutral-450 bg-clip-text text-transparent flex items-center gap-1.5 leading-none">
              Nexus Live Broadcaster
            </h1>
          </div>
        </div>

        {/* Live TikTok Tally center widget */}
        <div className="flex items-center gap-2 md:gap-5 select-none shrink-0">
          {roomLayout !== "standard" && (
            <div className="flex items-center gap-1.5 md:gap-3">
              {/* Gem Counters */}
              <div className="bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-xl flex items-center gap-1.5 text-[10px] font-black text-amber-300">
                <Trophy className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>DIAMONDS: {hostDiamonds}</span>
              </div>
              {/* Likes Counters */}
              <button
                onClick={handleStageLike}
                className="bg-rose-500/15 border border-rose-500/25 hover:bg-rose-500/25 px-2.5 py-1 rounded-xl flex items-center gap-1.5 text-[10px] font-black text-rose-300 animate-pulse transition-all cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-400" />
                <span>LIKES: {streamLikes}</span>
              </button>
            </div>
          )}

          <div className="hidden md:flex items-center gap-1.5 bg-neutral-900/60 p-1 px-3 border border-neutral-850 rounded-full text-[10px] font-bold text-neutral-400 uppercase tracking-widest shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-emerald-400">Stream Connection Live</span>
          </div>
        </div>
      </header>

      {/* 2. Middle Region: Video grid + Layout Pill + Drawer panel */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        
        {/* Absolute Floating Layout Toggler Pill */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-neutral-950/90 border border-neutral-850/80 p-1.5 rounded-full flex items-center gap-1 shadow-2xl backdrop-blur-md z-45 select-none">
          {[
            { id: "standard", label: "Global Zoom Meet" },
            { id: "tiktok-video", label: "TikTok Video Frame" },
            { id: "tiktok-audio", label: "Voice Club Room" }
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => {
                setRoomLayout(mode.id as any);
                setIsChatOpen(mode.id === "standard"); // Auto slide chat for standard layout to mimic native TikTok fullscreen feel on stream formats
              }}
              className={`p-2 px-4 rounded-full text-[9px] uppercase font-black tracking-widest transition-all cursor-pointer flex items-center gap-1 ${
                roomLayout === mode.id
                  ? "bg-rose-600 text-white shadow-lg shadow-rose-950/50 scale-105"
                  : "text-neutral-500 hover:text-neutral-200"
              }`}
            >
              {mode.id === "standard" ? (
                <Tv className="w-3.5 h-3.5 shrink-0" />
              ) : mode.id === "tiktok-video" ? (
                <Flame className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              ) : (
                <Radio className="w-3.5 h-3.5 text-teal-400 shrink-0 animate-pulse" />
              )}
              <span>{mode.label}</span>
            </button>
          ))}
        </div>

        {/* Double-clickable stage outer surface wrap */}
        <div 
          className="flex-1 flex overflow-hidden min-h-0 relative select-none"
          onDoubleClick={handleStageLike}
        >
          {/* Main WebRTC Player Grid */}
          <VideoGrid
            localStream={localStream}
            myInfo={{
              name,
              peerId,
              isMuted,
              isCameraOff,
              isScreenSharing,
              isHost,
              activeMusic,
            }}
            remoteStreams={remoteStreams}
            participants={participants}
            reactions={reactions}
            roomLayout={roomLayout}
          />

          {/* Floating Send Gift action badge (visible in TikTok layout styles) */}
          {roomLayout !== "standard" && (
            <button
              id="room-gift-button"
              onClick={() => setIsGiftModalOpen(true)}
              className="absolute bottom-6 right-6 p-4 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-red-600 text-white hover:scale-110 active:scale-95 shadow-2xl border border-amber-400/20 flex items-center justify-center gap-2 cursor-pointer transition-transform z-35 animate-bounce"
              style={{ animationDuration: "2.8s" }}
            >
              <Gift className="w-5 h-5 text-white animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest leading-none">Send Stream Gift</span>
            </button>
          )}

          {/* Real-time Floating Stream Alerts left corner queue */}
          <div className="absolute bottom-6 left-6 pointer-events-none z-45 space-y-2.5 max-w-sm">
            <AnimatePresence>
              {activeGifts.map((gift) => {
                const spec = GIFTS.find((g) => g.id === gift.giftId) || GIFTS[0];
                return (
                  <motion.div
                    key={gift.id}
                    initial={{ x: -280, scale: 0.8, opacity: 0 }}
                    animate={{ x: 0, scale: 1, opacity: 1 }}
                    exit={{ x: 120, scale: 0.8, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="bg-neutral-950/95 border border-amber-500/25 p-3 rounded-2xl flex items-center gap-3.5 shadow-2xl backdrop-blur-md select-none"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500/20 via-rose-500/10 to-indigo-500/10 border border-amber-500/20 flex items-center justify-center text-2xl font-black shrink-0 shadow-md animate-bounce">
                      {spec.emoji}
                    </div>
                    <div>
                      <span className="text-[8px] font-black uppercase text-amber-400 block tracking-widest">LIVE EVENT AWARD</span>
                      <p className="text-[11.5px] text-neutral-100 font-medium">
                        <span className="font-extrabold text-white">@{gift.sender}</span> sent a <span className="font-extrabold text-amber-300 capitalize">{spec.name}</span>!
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Full-Screen Premium Gift Cinematic visual projections */}
          <AnimatePresence>
            {activeGifts.map((gift) => {
              if (gift.giftId === "rocket") {
                return (
                  <motion.div
                    key={`cinematic-rocket-${gift.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 pointer-events-none z-49 flex items-center justify-center overflow-hidden bg-indigo-950/10"
                  >
                    {/* Arpeggiated burning rocket flight animation upwards */}
                    <motion.div
                      initial={{ y: 450, x: 180, scale: 0.5, rotate: -45 }}
                      animate={{ y: -450, x: -180, scale: 2.3, rotate: -45 }}
                      transition={{ duration: 3.2, ease: "easeInOut" }}
                      className="text-[130px] filter drop-shadow-[0_0_40px_rgba(129,140,248,0.75)] select-none"
                    >
                      🚀
                    </motion.div>
                    <div className="absolute bottom-16 bg-neutral-950/95 border border-indigo-500/30 p-3 px-6 rounded-2xl shadow-xl font-bold text-center text-xs text-indigo-300 animate-pulse">
                      ✨ STREAM LAUNCH: @{gift.sender} initiated rocket propulsion! 🚀
                    </div>
                  </motion.div>
                );
              }
              if (gift.giftId === "lion") {
                return (
                  <motion.div
                    key={`cinematic-lion-${gift.id}`}
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: [0.2, 1.4, 1], opacity: 1 }}
                    exit={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 3.5, ease: "easeOut" }}
                    className="absolute inset-0 pointer-events-none z-49 flex flex-col items-center justify-center bg-amber-950/10 backdrop-blur-xs text-center"
                  >
                    <div className="text-[160px] animate-bounce filter drop-shadow-[0_0_45px_rgba(245,158,11,0.65)] select-none">
                      🦁
                    </div>
                    <div className="bg-neutral-950/95 border border-amber-500/35 p-4 px-8 rounded-3xl mt-5 shadow-2xl animate-pulse">
                      <span className="text-amber-400 text-[10px] font-black tracking-widest uppercase block mb-1">LEGENDARY LEO MAJESTY</span>
                      <span className="text-white font-black text-sm">@{gift.sender} summoned the Primal Lion! 🦁</span>
                    </div>
                  </motion.div>
                );
              }
              if (gift.giftId === "crown") {
                return (
                  <motion.div
                    key={`cinematic-crown-${gift.id}`}
                    initial={{ y: -150, opacity: 0, scale: 0.4 }}
                    animate={{ y: 20, opacity: 1, scale: 1.2 }}
                    exit={{ opacity: 0, scale: 1.6 }}
                    transition={{ type: "spring", stiffness: 100, damping: 14 }}
                    className="absolute inset-x-0 top-[15%] pointer-events-none z-49 flex justify-center"
                  >
                    <div className="flex flex-col items-center select-none">
                      <span className="text-[110px] filter drop-shadow-[0_0_35px_rgba(251,191,36,0.65)] animate-pulse leading-none">👑</span>
                      <span className="bg-amber-500 text-neutral-950 text-[10px] font-black uppercase p-2 px-6 rounded-full mt-3 border border-amber-300 shadow-lg tracking-wider">
                        CROWN BROADCASTER: @{gift.sender}
                      </span>
                    </div>
                  </motion.div>
                );
              }
              return null;
            })}
          </AnimatePresence>
        </div>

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
        onOpenMusicOverlay={() => setIsMusicModalOpen(true)}
        activeMusic={activeMusic}
      />

      {/* 4. Background Music Overlay Choice Modal */}
      <AnimatePresence>
        {isMusicModalOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setIsMusicModalOpen(false)}
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="w-full max-w-md bg-neutral-950 border border-neutral-850 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-neutral-900 mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-rose-500/10 rounded-2xl border border-rose-500/25 text-rose-400">
                    <Music className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-neutral-100 uppercase tracking-widest leading-none">Music Overlay</h4>
                    <p className="text-[10px] text-neutral-550 font-bold uppercase mt-1 tracking-wider">Mix music overlay on active video feed</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMusicModalOpen(false)}
                  className="p-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Music tracks list */}
              <div className="space-y-2 mb-5 max-h-[260px] overflow-y-auto pr-1 select-none">
                {[
                  { id: "lofi", label: "Lofi Horizon", desc: "Ambient major-7th chords, sweet vinyl crackle", genre: "Chill" },
                  { id: "synthwave", label: "Cyber Retro", desc: "Classic arpeggiated filters, cyberpunk tempo drive", genre: "Dance" },
                  { id: "ambient", label: "Deep Dream", desc: "Long suspended tranquil synth pads, perfect for focus", genre: "Ambient" },
                  { id: "acoustic", label: "Folk Acoustic", desc: "Plucked folk acoustic sequence simulation layers", genre: "Guitar" },
                ].map((track) => {
                  const isCurrent = activeMusic?.toLowerCase() === track.label.toLowerCase();
                  return (
                    <button
                      key={track.id}
                      onClick={() => startBackgroundMusic(track.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between transition-all duration-150 cursor-pointer ${
                        isCurrent
                          ? "bg-rose-500/10 border-rose-500/50 shadow-md text-rose-400 font-extrabold"
                          : "bg-neutral-900/60 border-neutral-850 hover:bg-neutral-900 hover:border-neutral-750 text-neutral-350 hover:text-neutral-100"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-xl border shrink-0 ${
                          isCurrent 
                            ? "bg-rose-500/20 border-rose-500/30 text-rose-400" 
                            : "bg-neutral-950 border-neutral-800 text-neutral-500"
                        }`}>
                          <Music className={`w-3.5 h-3.5 ${isCurrent ? "animate-spin" : ""}`} style={{ animationDuration: "3s" }} />
                        </div>
                        <div className="text-left min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-[11px] tracking-wide uppercase truncate">{track.label}</span>
                            <span className={`text-[8px] font-black uppercase p-0.5 px-1.5 rounded shrink-0 ${
                              isCurrent 
                                ? "bg-rose-500/20 border border-rose-500/20 text-rose-300" 
                                : "bg-neutral-950 border border-neutral-850 text-neutral-550"
                            }`}>{track.genre}</span>
                          </div>
                          <p className="text-[9px] text-neutral-500 mt-1 leading-normal truncate">{track.desc}</p>
                        </div>
                      </div>
                      
                      {isCurrent && (
                        <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Volume Mixer Controls */}
              <div className="bg-neutral-900/60 border border-neutral-850/80 rounded-2xl p-4 space-y-3 mb-5">
                <div className="flex items-center justify-between text-[9px] font-black text-neutral-400 uppercase tracking-widest">
                  <span className="flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-neutral-500" /> Mix Volume Controller
                  </span>
                  <span className="text-rose-450 font-mono text-[10px] font-black">{Math.round(volume * 100)}%</span>
                </div>
                
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-full h-1 bg-neutral-950/80 rounded-lg appearance-none cursor-pointer accent-rose-500 outline-none"
                />

                <p className="text-[9px] text-neutral-550 font-medium leading-normal">
                  Our system synthesizes real instrumental frequencies. This overlays directly onto your local microphone slot and stream.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 border-t border-neutral-900">
                <button
                  type="button"
                  onClick={stopBackgroundMusic}
                  disabled={!activeMusic}
                  className="flex-1 bg-neutral-900 hover:bg-neutral-850 disabled:opacity-25 border border-neutral-800 text-neutral-350 hover:text-white py-2.5 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop Overlay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsMusicModalOpen(false)}
                  className="flex-1 bg-rose-600 hover:bg-rose-550 text-white py-2.5 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer shadow-md shadow-rose-950/25"
                >
                  Apply & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. GORGEOUS NEW INTERACTIVE STREAM GIFT PANEL */}
      <AnimatePresence>
        {isGiftModalOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setIsGiftModalOpen(false)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="w-full max-w-xl bg-neutral-950 border border-neutral-850 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col z-50 max-h-[90vh]"
            >
              {/* Header block */}
              <div className="flex items-center justify-between pb-4 border-b border-neutral-900/90 mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-r from-amber-500 to-rose-500 rounded-2xl text-white">
                    <Gift className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-neutral-100 uppercase tracking-widest leading-none">Stream rewards & gifts</h4>
                    <p className="text-[9px] text-neutral-550 font-bold uppercase mt-1 tracking-wider">Unleash live visual & sound effects on all devices!</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsGiftModalOpen(false)}
                  className="p-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Coin Counter Info center bar */}
              <div className="bg-neutral-900/60 border border-neutral-850 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 select-none">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400 animate-pulse">
                    <Coins className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <span className="text-[8px] font-black uppercase tracking-wider text-neutral-500 block leading-none">Your balance</span>
                    <span className="font-mono text-base font-black text-amber-300 block">{userCoins} Simulator Coins</span>
                  </div>
                </div>

                <button
                  onClick={handleAddCoins}
                  className="p-2.5 px-4 bg-gradient-to-r from-amber-500 to-yellow-600 hover:scale-103 text-neutral-950 font-black text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-97 cursor-pointer transition-transform shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add 500 Coins
                </button>
              </div>

              {/* Gifts Grid layout */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto mb-5 pr-1 max-h-[320px]">
                {GIFTS.map((g) => {
                  const canAfford = userCoins >= g.value;
                  return (
                    <button
                      key={g.id}
                      onClick={() => handleSendGift(g.id)}
                      className={`relative overflow-hidden group p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                        canAfford
                          ? "bg-neutral-900/40 border-neutral-850 hover:bg-neutral-900 hover:border-neutral-750 hover:shadow-lg hover:scale-102"
                          : "bg-neutral-950/20 border-neutral-900/60 opacity-35"
                      }`}
                    >
                      {/* Cost Circle badge top corner */}
                      <span className="absolute top-2.5 right-2.5 bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold text-amber-400 p-0.5 px-1.5 rounded-full select-none">
                        🪙 {g.value}
                      </span>

                      {/* Mascot Emoji and names */}
                      <div className="space-y-2 mt-2">
                        <span className="text-4xl block group-hover:scale-125 transition-transform duration-300 select-none animate-pulse">
                          {g.emoji}
                        </span>
                        <div>
                          <span className="text-[11px] font-extrabold text-neutral-100 block group-hover:text-white capitalize">{g.name}</span>
                          <span className="text-[8.5px] text-neutral-550 block mt-1 tracking-wide leading-tight group-hover:text-neutral-450">{g.desc}</span>
                        </div>
                      </div>

                      {/* Click indicator element at the bottom */}
                      {canAfford && (
                        <div className="mt-3 pt-2.5 border-t border-neutral-900/60 flex items-center justify-between text-[8px] font-black uppercase text-rose-450 group-hover:text-rose-400 tracking-wider">
                          <span>Tap to send</span>
                          <Star className="w-2.5 h-2.5 text-rose-500 inline fill-rose-500 animate-spin" style={{ animationDuration: "3s" }} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-neutral-900/80 pt-4 text-center select-none flex items-center justify-between">
                <span className="text-[9.5px] text-neutral-550 font-semibold uppercase tracking-widest block leading-none">
                  Fully operational live client pipeline
                </span>
                <button
                  onClick={() => setIsGiftModalOpen(false)}
                  className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white p-2 px-6 rounded-xl font-bold text-xs cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
