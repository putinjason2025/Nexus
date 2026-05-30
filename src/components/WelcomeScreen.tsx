import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, Video, ArrowRight, Sparkles, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface WelcomeScreenProps {
  onJoin: (data: { name: string; roomId: string; preMuted: boolean; preCamOff: boolean }) => void;
}

export default function WelcomeScreen({ onJoin }: WelcomeScreenProps) {
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [preMuted, setPreMuted] = useState(false);
  const [preCamOff, setPreCamOff] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize preview stream on load
  useEffect(() => {
    let stream: MediaStream | null = null;
    
    async function startPreview() {
      try {
        if (preCamOff) {
          if (stream) {
            stream.getVideoTracks().forEach(t => t.stop());
          }
          const audioOnlyStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          setupAudioAnalyser(audioOnlyStream);
          if (videoRef.current) videoRef.current.srcObject = null;
          return;
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setLocalStream(stream);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        setupAudioAnalyser(stream);
      } catch (err) {
        console.warn("Could not load full media devices preview. Trying audio only.", err);
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
          setupAudioAnalyser(audioOnly);
        } catch (e) {
          console.error("No audio/video devices found or permitted.", e);
        }
      }
    }

    startPreview();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [preCamOff]);

  const setupAudioAnalyser = (stream: MediaStream) => {
    if (stream.getAudioTracks().length === 0) return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 64;

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const checkVolume = () => {
        if (!analyserRef.current || preMuted) {
          setAudioLevel(0);
          animationFrameRef.current = requestAnimationFrame(checkVolume);
          return;
        }
        analyserRef.current.getByteFrequencyData(dataArray);
        let total = 0;
        for (let i = 0; i < bufferLength; i++) {
          total += dataArray[i];
        }
        const average = total / bufferLength;
        setAudioLevel(average); // 0 to 255
        animationFrameRef.current = requestAnimationFrame(checkVolume);
      };

      checkVolume();
    } catch (e) {
      console.warn("Audio Context init blocked or failed.", e);
    }
  };

  // Generate a random room ID
  const generateRoomId = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let generated = "";
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        generated += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      if (i < 2) generated += "-";
    }
    setRoomId(generated);
  };

  // Pre-fill query parameters if a roomId is shared inside the URL search params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room") || params.get("roomId");
    if (room) {
      setRoomId(room);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const finalRoom = roomId.trim() || "lobby";

    // Clean up current stream tracks so it's fresh when joining the room
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close();

    onJoin({
      name: name.trim(),
      roomId: finalRoom,
      preMuted,
      preCamOff,
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-950 text-neutral-100 justify-center items-center px-4 py-8 selection:bg-indigo-500 selection:text-white">
      {/* Background Decorative Polygons */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-900/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-violet-900/10 blur-3xl" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-5xl z-10 grid grid-cols-1 md:grid-cols-12 gap-8 bg-neutral-900/40 backdrop-blur-xl border border-neutral-800 p-6 md:p-10 rounded-3xl shadow-2xl"
      >
        {/* Left Side: Live Preview Setup */}
        <div className="md:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 px-2.5 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-semibold tracking-wider uppercase border border-indigo-500/15 flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3 h-3" /> Nexus Live Check
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
              Connect to Nexus
            </h1>
            <p className="text-neutral-400 mt-2 text-sm max-w-md leading-relaxed">
              Verify your workspace camera, microphone levels, and visual appearance before joining the group call.
            </p>
          </div>

          {/* Interactive Camera Screen */}
          <div className="relative mt-6 aspect-video bg-neutral-950 rounded-2xl border border-neutral-800 overflow-hidden group shadow-inner">
            {preCamOff ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-500 gap-3">
                <div className="p-4 rounded-full bg-neutral-900/60 border border-neutral-800 animate-pulse">
                  <CameraOff className="w-10 h-10 text-neutral-400" />
                </div>
                <p className="text-sm font-medium">Your camera is turned off</p>
              </div>
            ) : (
              <>
                <video
                  id="preview-camera"
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                  <span className="bg-neutral-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border border-neutral-800/60 shadow-md">
                    Looking Great
                  </span>
                </div>
              </>
            )}

            {/* Micro Audio VU Meter overlay */}
            <div className="absolute top-4 right-4 flex items-center gap-1 bg-neutral-950/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-neutral-800/60 shadow-md">
              <Mic className="w-3.5 h-3.5 text-neutral-400" />
              <div className="flex gap-0.5 items-end h-3 w-16 px-1">
                {Array.from({ length: 6 }).map((_, idx) => {
                  // Simulate audio blocks based on analyzer state
                  const isActive = !preMuted && audioLevel > (idx * 15);
                  return (
                    <div
                      key={idx}
                      className={`w-1.5 rounded-sm transition-all duration-75 ${
                        isActive 
                          ? idx > 4 
                            ? "bg-red-500" 
                            : idx > 3 
                              ? "bg-amber-400" 
                              : "bg-emerald-400"
                          : "bg-neutral-800"
                      }`}
                      style={{ height: `${(idx + 1) * 16}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pre-call Setting Control Buttons */}
          <div className="flex gap-4 mt-6 justify-center">
            <button
              id="lobby-toggle-mic"
              onClick={() => setPreMuted(!preMuted)}
              type="button"
              className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold text-xs transition-all duration-300 shadow-sm cursor-pointer ${
                preMuted
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : "bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-neutral-700 hover:bg-neutral-850"
              }`}
            >
              {preMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {preMuted ? "Mic Muted" : "Mic Audio Active"}
            </button>

            <button
              id="lobby-toggle-video"
              onClick={() => setPreCamOff(!preCamOff)}
              type="button"
              className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold text-xs transition-all duration-300 shadow-sm cursor-pointer ${
                preCamOff
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : "bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-neutral-700 hover:bg-neutral-850"
              }`}
            >
              {preCamOff ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
              {preCamOff ? "Camera Off" : "Video Active"}
            </button>
          </div>
        </div>

        {/* Right Side: Setup Form */}
        <div className="md:col-span-5 flex flex-col justify-center border-t md:border-t-0 md:border-l border-neutral-800/80 pt-8 md:pt-0 md:pl-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="user-name-input" className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                What's your name?
              </label>
              <input
                id="user-name-input"
                type="text"
                required
                maxLength={20}
                placeholder="Enter display name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3.5 outline-none font-medium focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 text-neutral-100 placeholder-neutral-600 transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="user-room-input" className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                  Meeting Identifier
                </label>
                <button
                  id="lobby-generate-room"
                  onClick={generateRoomId}
                  type="button"
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> New Code
                </button>
              </div>
              <input
                id="user-room-input"
                type="text"
                maxLength={30}
                placeholder="lobby (or custom code)"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3.5 outline-none font-mono focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 text-neutral-100 placeholder-neutral-600 transition-all duration-200"
              />
              <p className="text-neutral-500 text-[11px] leading-normal font-medium">
                Leave empty for default sandbox room or enter a custom name to chat separate in groups.
              </p>
            </div>

            <button
              id="lobby-join-button"
              type="submit"
              disabled={!name.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white font-semibold rounded-xl py-3.5 px-6 flex items-center justify-center gap-2.5 transition-all duration-200 shadow-lg shadow-indigo-600/10 text-sm cursor-pointer"
            >
              Let's Go <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick tips */}
          <div className="mt-8 border-t border-neutral-800/50 pt-5 space-y-2.5 text-xs text-neutral-400">
            <div className="flex items-start gap-2">
              <span className="p-1 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-400 font-bold font-mono">1</span>
              <p className="leading-relaxed">Share the room code or browser link with your friends to start connected immediately.</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="p-1 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-400 font-bold font-mono">2</span>
              <p className="leading-relaxed">Compatible with standard WebRTC networks on desktops and browsers.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
