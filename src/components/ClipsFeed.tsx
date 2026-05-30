import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Plus,
  Check,
  Upload,
  Disc,
  X,
  Send,
  Sparkles,
  Compass,
  Home,
  Search,
  MessageSquare,
  User,
  Bookmark,
  Radio,
  Music,
  Tv,
  Flame,
  Award,
  Users,
  Video,
  VideoOff,
  UserCheck,
  Star,
  Mic,
  MicOff,
  Hand,
  Settings,
  Lock,
  Shield,
  Trash2,
  Key,
  Flag
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { VideoClip, VideoComment } from "../types";
import UploadModal from "./UploadModal";

// Rich default video clips to represent diverse categories for For You, Following, Friends and Search filters
const DEFAULT_CLIPS: VideoClip[] = [
  {
    id: "clip-1",
    authorName: "AstroAlex",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-timelapse-of-stars-in-the-night-sky-40018-large.mp4",
    title: "Timelapsing the Cosmic Milky Way! 🌌",
    description: "Spent 4 hours in cold high altitude deserts waiting for the core to pass. Absolutely magical seeing the universe rotate before your eyes. #astrophotography #space #stars #nature",
    likes: 1240,
    comments: [
      { id: "c1", userName: "Sarah_Cloud", text: "OH MY GOSH! The fidelity of this is unreal!", timestamp: Date.now() - 1200000 },
      { id: "c2", userName: "Marcus_Dev", text: "Stunning work! What ISO were you using?", timestamp: Date.now() - 600000 }
    ],
    isLikedByUser: false,
    isFollowingAuthor: false,
    isFavoritedByUser: false,
    favoritesCount: 88,
    isFriend: false
  },
  {
    id: "clip-2",
    authorName: "DevJordan",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-programmer-typing-on-a-keyboard-40409-large.mp4",
    title: "Drafting microservices code with Gemini AI 💻🔥",
    description: "Refactoring standard high performance endpoints in Rust under 5 minutes. The level of productivity is outstanding! #programming #code #rustlang #developer #ai",
    likes: 954,
    comments: [
      { id: "c3", userName: "AstroAlex", text: "Liking the mechanical keyboard sounds here", timestamp: Date.now() - 80000 },
      { id: "c4", userName: "LaraCodes", text: "Vim shortcuts are pristine!", timestamp: Date.now() - 50000 }
    ],
    isLikedByUser: false,
    isFollowingAuthor: false,
    isFavoritedByUser: false,
    favoritesCount: 42,
    isFriend: true // marked as friend
  },
  {
    id: "clip-3",
    authorName: "KyotoNatureVibe",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4",
    title: "Calming waterfall loops in Kyoto, Japan 🌿🌲",
    description: "Deep breath in, deep breath out. Save this video to calm down and relax during code execution bugs. #nature #kyoto #japan #meditation #calm",
    likes: 1420,
    comments: [
      { id: "c5", userName: "MeditationGuru", text: "Perfect timing, my server crashed and this saved my brain.", timestamp: Date.now() - 3200000 }
    ],
    isLikedByUser: false,
    isFollowingAuthor: true, // Followed by default to showcase Follow feed immediately
    isFavoritedByUser: false,
    favoritesCount: 164,
    isFriend: true
  },
  {
    id: "clip-4",
    authorName: "OceanDrifter",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-on-rocks-from-above-40032-large.mp4",
    title: "Birdseye view of the wild dramatic Hawaiian surf 🌊🏄",
    description: "Captured with a drone at first light. The volume of the direct oceanic force is humbling. #surf #hawaii #ocean #beach #drone #travel",
    likes: 1088,
    comments: [
      { id: "c6", userName: "Alex_Flyer", text: "Wow, drone controls are insanely smooth!", timestamp: Date.now() - 20000 }
    ],
    isLikedByUser: false,
    isFollowingAuthor: false,
    isFavoritedByUser: false,
    favoritesCount: 95,
    isFriend: false
  },
  {
    id: "clip-5",
    authorName: "PianistMia",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-playing-the-grand-piano-from-above-41712-large.mp4",
    title: "Chopin Nocturne Op. 9 No. 2 covers under warm light 🎹💖",
    description: "Practicing this gorgeous piece before recital. Classical music is beautiful to study and write code to. #piano #chopin #classical #music #cozy",
    likes: 2110,
    comments: [
      { id: "c7", userName: "ComposerTom", text: "Your phrasing is remarkably beautiful!", timestamp: Date.now() - 500000 }
    ],
    isLikedByUser: false,
    isFollowingAuthor: true, // followed by default
    isFavoritedByUser: true, // pre-favorited to showcase Favorites grid on "Me" page immediately!
    favoritesCount: 312,
    isFriend: true
  }
];

// Seed initial mockup direct messages list
const DEFAULT_CONVERSATIONS = [
  {
    id: "friend-alex",
    userName: "AstroAlex",
    avatarColor: "from-blue-500 to-indigo-600",
    lastMessage: "I just uploaded a new nebula stellar lapse!",
    time: "2m ago",
    online: true,
    chatHistory: [
      { sender: "them", text: "Hey! Did you see the star loop video of the Milky Way?", time: "10:15 AM" },
      { sender: "me", text: "Yeah! The cosmic resolution is stunning. How long did it take?", time: "10:16 AM" },
      { sender: "them", text: "I just uploaded a new nebula stellar lapse! Check it out in the feed.", time: "10:16 AM" }
    ]
  },
  {
    id: "friend-jordan",
    userName: "DevJordan",
    avatarColor: "from-emerald-500 to-teal-600",
    lastMessage: "Are we joining the live boardroom later today?",
    time: "45m ago",
    online: true,
    chatHistory: [
      { sender: "them", text: "That new Gemini AI coding model is incredibly fast.", time: "9:30 AM" },
      { sender: "me", text: "I know, right? Rust compilations are extremely fast.", time: "9:32 AM" },
      { sender: "them", text: "Are we joining the live boardroom later today?", time: "9:35 AM" }
    ]
  },
  {
    id: "friend-mia",
    userName: "PianistMia",
    avatarColor: "from-pink-500 to-rose-600",
    lastMessage: "Thanks for favoriting my Chopin piano clip!",
    time: "2h ago",
    online: false,
    chatHistory: [
      { sender: "me", text: "Your piano cover is amazing! I bookmarked it on my Profile space.", time: "8:00 AM" },
      { sender: "them", text: "Thanks for favoriting my Chopin piano clip! Recital is next Tuesday.", time: "8:05 AM" }
    ]
  }
];

const EXTRA_VIDEO_TEMPLATES = [
  {
    authorName: "ChefDiego7",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-cooking-in-a-kitchen-40439-large.mp4",
    title: "Secret slow-cook lasagna recipe! 🍝👨‍🍳",
    description: "Layers of rich beef bolognese, creamy bechamel sauce and fresh mozzarella baked to absolute golden perfection! #cooking #recipe #foodie #chef #italian",
    likes: 1845,
    favoritesCount: 142
  },
  {
    authorName: "AeroDrone",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-drone-shot-of-city-streets-at-night-40348-large.mp4",
    title: "Cinematic night flyby over Tokyo neon streets! 🚀✨",
    description: "Sweeping views of glowing high-rise towers, endless traffic streams, and cyberpunk aesthetics. Drone tech is absolute magic! #drone #tokyo #cyberpunk #aerial #nightlife",
    likes: 2901,
    favoritesCount: 421
  },
  {
    authorName: "RetroVibeWave",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-retro-futuristic-grid-background-41617-large.mp4",
    title: "Synthwave aesthetic retro coding rhythm loop! 💜🔮",
    description: "Kick back, relax, and write clean code to this gorgeous visual sunset grid loop. Feel the nostalgic 80s synth warmth! #synthwave #coding #lofi #chill #programmer",
    likes: 1530,
    favoritesCount: 304
  },
  {
    authorName: "FitFlowSonia",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-exercising-in-a-colorful-gym-40502-large.mp4",
    title: "Quick 10-minute active morning core routine! 💪🏃‍♀️",
    description: "Boost your energy levels and kickstart metabolism with these clean isometric holds and core circuits. Let's crush today! #fitness #morningroutine #workout #health",
    likes: 928,
    favoritesCount: 88
  },
  {
    authorName: "PlantGeekYuri",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-potted-plants-on-a-wooden-shelf-40405-large.mp4",
    title: "Indoor plant tour: My house jungle oasis! 🌿🏡",
    description: "Decorating a tiny city studio with 50+ beautiful tropical plants. Completely changes the focus energy of my desk setup! #plants #decor #homeoffice #nature #urbanjungle",
    likes: 1120,
    favoritesCount: 94
  },
  {
    authorName: "WanderlustMia",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-running-with-her-dog-in-the-city-41221-large.mp4",
    title: "Evening jogs in the park with my golden retriever! 🐾🐕",
    description: "The absolute best workout therapist has four paws and endless tail wags. Love high-altitude sunset runs! #dogsofinstagram #running #sunset #nature #fitness",
    likes: 3105,
    favoritesCount: 520
  },
  {
    authorName: "VibeCoderNeon",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-neon-light-glowing-in-the-dark-41624-large.mp4",
    title: "Setting up custom hydraulic vertical monitors! 🖥️⚡",
    description: "Optimizing the terminal stack workspace configuration. Ambient neon lights are proven to increase focus flow. Rate this setup! #setup #gamingsetup #coder #neon #deskgoals",
    likes: 2450,
    favoritesCount: 388
  }
];

interface ClipsFeedProps {
  userName: string;
}

interface ReelsVideoPlayerProps {
  videoUrl: string;
  isActive: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
}

const ReelsVideoPlayer: React.FC<ReelsVideoPlayerProps> = ({
  videoUrl,
  isActive,
  isPlaying,
  isMuted,
  onClick,
  onDoubleClick
}) => {
  const localRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  useEffect(() => {
    const video = localRef.current;
    if (!video) return;

    if (isActive && isPlaying) {
      video.play().catch((err) => {
        console.warn("Autoplay was prevented:", err);
      });
    } else {
      video.pause();
    }
  }, [isActive, isPlaying, videoUrl]);

  // Reset progress when URL or active state changes
  useEffect(() => {
    setProgress(0);
  }, [videoUrl, isActive]);

  const handleTimeUpdate = () => {
    if (isSeeking) return;
    const video = localRef.current;
    if (!video || !video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    setProgress(pct);
  };

  const seekToPosition = (clientX: number) => {
    const bar = progressBarRef.current;
    const video = localRef.current;
    if (!bar || !video || !video.duration) return;
    const rect = bar.getBoundingClientRect();
    const pos = (clientX - rect.left) / rect.width;
    const boundedPos = Math.max(0, Math.min(1, pos));
    video.currentTime = boundedPos * video.duration;
    setProgress(boundedPos * 100);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsSeeking(true);
    seekToPosition(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsSeeking(true);
    if (e.touches[0]) {
      seekToPosition(e.touches[0].clientX);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isSeeking) return;
      seekToPosition(e.clientX);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isSeeking) return;
      if (e.touches[0]) {
        seekToPosition(e.touches[0].clientX);
      }
    };

    const handleMouseUp = () => {
      setIsSeeking(false);
    };

    if (isSeeking) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      window.addEventListener("touchmove", handleTouchMove, { passive: true });
      window.addEventListener("touchend", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleMouseUp);
    };
  }, [isSeeking]);

  return (
    <div className="relative w-full h-full select-none group/player">
      <video
        ref={localRef}
        src={videoUrl || undefined}
        loop
        muted={isMuted}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onDoubleClick();
        }}
        onTimeUpdate={handleTimeUpdate}
        playsInline
        className="w-full h-full object-cover cursor-pointer select-none"
      />
      {/* Animated thin progress bar at the bottom of the active video card with seek features */}
      <div 
        ref={progressBarRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="absolute bottom-0 left-0 right-0 h-3 hover:h-4 bg-black/20 z-30 pointer-events-auto cursor-ew-resize flex items-end pb-0.5 select-none transition-all group-hover/player:bg-black/30"
        title="Drag or click to seek playback"
      >
        <div className="w-full h-1 hover:h-1.5 bg-white/20 transition-all overflow-visible relative">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-r-sm shadow-[0_0_8px_rgba(168,85,247,0.8)] relative"
            style={{ width: `${progress}%` }}
          >
            {/* Playhead thumb ball */}
            <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full scale-0 group-hover/player:scale-100 active:scale-125 transition-transform shadow-md border border-neutral-900 cursor-grab active:cursor-grabbing" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ClipsFeed({ userName }: ClipsFeedProps) {
  // --- Persistent and Local States ---
  const [clips, setClips] = useState<VideoClip[]>(() => {
    const saved = localStorage.getItem("nexus_clips_v1");
    return saved ? JSON.parse(saved) : DEFAULT_CLIPS;
  });

  const [createdCount, setCreatedCount] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const addTemporarySuccessToast = (msg: string) => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(msg);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const appendMoreDynamicClips = () => {
    const newItems = EXTRA_VIDEO_TEMPLATES.map((tpl, i) => {
      const idx = createdCount * 15 + i;
      return {
        id: `clip-dyn-${idx}`,
        authorName: tpl.authorName,
        videoUrl: tpl.videoUrl,
        title: tpl.title,
        description: tpl.description,
        likes: tpl.likes + Math.floor(Math.random() * 250),
        comments: [
          { id: `dyn-c1-${idx}`, userName: "PixelCraft", text: "Wow, excellent loop rhythm!", timestamp: Date.now() - 10000 },
          { id: `dyn-c2-${idx}`, userName: "ApexScroller", text: "Need the original track sound loop! 🔊🎹", timestamp: Date.now() - 5000 }
        ],
        isLikedByUser: false,
        isFollowingAuthor: false,
        isFavoritedByUser: false,
        favoritesCount: tpl.favoritesCount + Math.floor(Math.random() * 70),
        isFriend: false
      };
    });
    setCreatedCount((p) => p + 1);
    setClips((prev) => {
      const updated = [...prev, ...newItems];
      localStorage.setItem("nexus_clips_v1", JSON.stringify(updated));
      return updated;
    });
    addTemporarySuccessToast("Generating new community clips... 🎥✨");
  };

  const handleFriendToggle = (clipId: string) => {
    const item = clips.find((c) => c.id === clipId);
    if (!item) return;
    const author = item.authorName;

    setClips((prev) => {
      const updated = prev.map((c) => {
        if (c.authorName === author) {
          const nextIsFriend = !c.isFriend;
          return {
            ...c,
            isFriend: nextIsFriend,
            isFollowingAuthor: nextIsFriend ? true : c.isFollowingAuthor,
          };
        }
        return c;
      });
      localStorage.setItem("nexus_clips_v1", JSON.stringify(updated));
      return updated;
    });

    if (!item.isFriend) {
      addTemporarySuccessToast(`You and @${author} are now Friends! 🤝❤️`);
    } else {
      addTemporarySuccessToast(`Removed @${author} from Friends.`);
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError(null);
    if (!signUpEmail.trim() || !signUpPassword.trim()) {
      setSignUpError("Please enter a valid email and password.");
      return;
    }
    if (!signUpEmail.includes("@")) {
      setSignUpError("Please enter a valid email address with an @ symbol.");
      return;
    }
    if (signUpPassword.length < 6) {
      setSignUpError("Security constraint: Password must be 6+ characters long.");
      return;
    }
    if (signUpPassword !== signUpConfirm) {
      setSignUpError("Validation failure: Passwords do not match.");
      return;
    }
    if (!signUpAgreement) {
      setSignUpError("Authorization required: Please agree to the Privacy Terms.");
      return;
    }

    // Save registration status & email
    localStorage.setItem("nexus_registered", "true");
    localStorage.setItem("nexus_registered_email", signUpEmail);
    setIsRegistered(true);
    setRegisteredEmail(signUpEmail);
    
    // Clear registration inputs
    setSignUpEmail("");
    setSignUpPassword("");
    setSignUpConfirm("");
    setSignUpAgreement(false);

    addTemporarySuccessToast("Account verified and registered! 🛡️✨");
  };

  const handleAccountDeletion = (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmationText !== "DELETE_NEXUS") {
      setDeleteError("Confirmation key mismatch. Please type exactly 'DELETE_NEXUS'.");
      return;
    }

    setIsDeletingProgress(true);
    setDeleteError(null);

    // Simulate account deconstruction
    setTimeout(() => {
      // Clear data
      localStorage.clear();

      // Reset local states
      setIsRegistered(false);
      setRegisteredEmail("");
      setNickname("NexusUser");
      setIsPrivateAccount(false);
      setAllowPersonalization(true);
      setConsentPrivacyTerms(false);
      setIsSettingsOpen(false);
      setIsDeletingProgress(false);
      setClips(DEFAULT_CLIPS);
      setActiveBottomTab("home");
      setDeleteConfirmationText("");
      
      addTemporarySuccessToast("All account files and credentials have been permanently purged. 🗑️❤️");
    }, 1500);
  };

  // Music catalog from musicians like TikTok
  const TIKTOK_MUSIC_CATALOG = [
    { id: "track-billie", title: "Ocean Eyes (Ambient)", artist: "Billie Eilish", genre: "Synth Pop" },
    { id: "track-weeknd", title: "Blinding Lights (80s Speed)", artist: "The Weeknd", genre: "Synthwave" },
    { id: "track-daft", title: "Get Lucky (Funk Loop)", artist: "Daft Punk", genre: "Nu-Disco" },
    { id: "track-kendrick", title: "Humble (Club Punch)", artist: "Kendrick Lamar", genre: "Hip Hop" },
    { id: "track-zimmer", title: "Interstellar Theme", artist: "Hans Zimmer", genre: "Cinematic" },
    { id: "track-swift", title: "Blank Space (Sunset Remix)", artist: "Taylor Swift", genre: "Indie Pop" },
    { id: "track-dualipa", title: "Levitating (Vocal Bounce)", artist: "Dua Lipa", genre: "Electro Pop" }
  ];

  // Synthesize custom sound using Web Audio API for immersive experience
  const playSynthesizerSfx = (trackId: string) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      if (trackId === "track-billie") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 1.2);
      } else if (trackId === "track-weeknd") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(293.66, ctx.currentTime); // D4
        osc.frequency.setValueAtTime(329.63, ctx.currentTime + 0.25); // E4
        osc.frequency.setValueAtTime(440, ctx.currentTime + 0.5); // A4
      } else if (trackId === "track-daft") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(130.81, ctx.currentTime); // C3
        osc.frequency.setValueAtTime(196.00, ctx.currentTime + 0.2); // G3
        osc.frequency.setValueAtTime(164.81, ctx.currentTime + 0.4); // E3
      } else if (trackId === "track-kendrick") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(80, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 1.0);
      } else if (trackId === "track-zimmer") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(146.83, ctx.currentTime); // D3
        osc.frequency.setValueAtTime(220, ctx.currentTime + 0.3); // A3
        osc.frequency.setValueAtTime(293.66, ctx.currentTime + 0.6); // D4
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.5); // C6
      }
      
      gainNode.gain.setValueAtTime(0.18, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
      
      osc.start();
      osc.stop(ctx.currentTime + 1.6);
    } catch (err) {
      console.warn("Audio Context blocked or not supported yet:", err);
    }
  };

  const handleApplySound = (clipId: string, track: typeof TIKTOK_MUSIC_CATALOG[0]) => {
    setAppliedSounds(prev => ({
      ...prev,
      [clipId]: {
        title: track.title,
        artist: track.artist,
        previewId: track.id
      }
    }));
    playSynthesizerSfx(track.id);
    addTemporarySuccessToast(`Applied soundtrack "${track.title} by ${track.artist}" to this video! 🎵🎛️`);
  };

  const handleReportClick = (clipId: string) => {
    setReportClipId(clipId);
    setSelectedReportReason("");
    setReportDetails("");
    setReportSuccess(false);
    setReportOpen(true);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportReason) {
      addTemporarySuccessToast("Validation warning: Please select a reason for reporting. ⚠️");
      return;
    }

    setReportSuccess(true);
    addTemporarySuccessToast("Content report successfully filed. Our moderation team will investigate. 🛡️");

    setTimeout(() => {
      setReportOpen(false);
      setReportSuccess(false);
      setReportClipId(null);
    }, 1800);
  };

  // Bottom Tab active category: "home" | "explore" | "messages" | "me"
  const [activeBottomTab, setActiveBottomTab] = useState<"home" | "explore" | "messages" | "me">("home");

  // Top list feed filters (Only visible under "home" bottom tab): "foryou" | "following" | "friends" | "live"
  const [feedType, setFeedType] = useState<"foryou" | "following" | "friends" | "live">("foryou");

  // Common TikTok feeds layout parameters
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  
  // Dialog state triggers
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [likedAnim, setLikedAnim] = useState<string | null>(null);

  // Profile customization state
  const [nickname, setNickname] = useState(() => localStorage.getItem("nexus_username") || userName || "ActiveUser");
  const [isEditingName, setIsEditingName] = useState(false);

  // Account settings, security, sign up & privacy states
  const [isRegistered, setIsRegistered] = useState(() => localStorage.getItem("nexus_registered") === "true");
  const [registeredEmail, setRegisteredEmail] = useState(() => localStorage.getItem("nexus_registered_email") || "");
  const [isPrivateAccount, setIsPrivateAccount] = useState(() => localStorage.getItem("nexus_privacy_private") === "true");
  const [allowPersonalization, setAllowPersonalization] = useState(() => localStorage.getItem("nexus_privacy_personal") !== "false");
  const [consentPrivacyTerms, setConsentPrivacyTerms] = useState(() => localStorage.getItem("nexus_privacy_consent") === "true");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Floating heart-pops state for Like button (tactile clicks)
  const [likePops, setLikePops] = useState<{ id: string; clipId: string; offsetX: number; offsetY: number }[]>([]);

  // Sign up forms states
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirm, setSignUpConfirm] = useState("");
  const [signUpAgreement, setSignUpAgreement] = useState(false);
  const [signUpError, setSignUpError] = useState<string | null>(null);

  // Account deletion forms states
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDeletingProgress, setIsDeletingProgress] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Content report modal and forms states
  const [reportOpen, setReportOpen] = useState(false);
  const [reportClipId, setReportClipId] = useState<string | null>(null);
  const [selectedReportReason, setSelectedReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSuccess, setReportSuccess] = useState(false);

  // TikTok-style "+" Sound & Connections tab hub structure
  const [isSoundHubOpen, setIsSoundHubOpen] = useState(false);
  const [soundHubTab, setSoundHubTab] = useState<"creators" | "music">("creators");
  const [appliedSounds, setAppliedSounds] = useState<Record<string, { title: string; artist: string; previewId: string }>>({});
  const [currentlyPreviewingSound, setCurrentlyPreviewingSound] = useState<string | null>(null);

  // Chat message helper states
  const [conversations, setConversations] = useState(DEFAULT_CONVERSATIONS);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chatMessageText, setChatMessageText] = useState("");

  // Simulated Live stream states
  const [activeLiveChannel, setActiveLiveChannel] = useState<{ id: string; streamer: string; title: string; viewers: number; category: string; description: string; streamUrl?: string } | null>(null);
  const [liveChatComments, setLiveChatComments] = useState<{ id: string; sender: string; message: string }[]>([]);
  const [liveChatDraft, setLiveChatDraft] = useState("");
  const [liveHearts, setLiveHearts] = useState<{ id: string; x: number; y?: number; scale: number; speed: number }[]>([]);

  // TikTok Live Group Conference & Guest Join states
  const [liveGuestState, setLiveGuestState] = useState<"none" | "requesting" | "connected">("none");
  const [liveLikesCount, setLiveLikesCount] = useState(1320);
  const [liveGuests, setLiveGuests] = useState<{ id: string; name: string; avatarColor: string; isMuted: boolean; isCamOff: boolean; isSpeaking: boolean; videoUrl: string }[]>([]);
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [userMediaStream, setUserMediaStream] = useState<MediaStream | null>(null);

  // Video and touch refs
  const myVideoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef(0);
  const lastWheelTime = useRef(0);

  // Manage private media camera capture for live co-hosting group chats
  useEffect(() => {
    if (liveGuestState === "connected" && isCameraEnabled) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          setUserMediaStream(stream);
        })
        .catch((err) => {
          console.warn("Camera media access blocked or unavailable in container backdrop:", err);
        });
    } else {
      if (userMediaStream) {
        userMediaStream.getTracks().forEach(track => track.stop());
        setUserMediaStream(null);
      }
    }
    return () => {
      if (userMediaStream) {
        userMediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [liveGuestState, isCameraEnabled]);

  // Hook camera preview node stream safely
  useEffect(() => {
    if (myVideoRef.current && userMediaStream) {
      myVideoRef.current.srcObject = userMediaStream;
      myVideoRef.current.play().catch(err => console.log("Webcam video autoplay blocked or pending", err));
    }
  }, [userMediaStream]);

  // Handle peer active simulation for co-hosts inside group chat
  useEffect(() => {
    if (liveGuestState === "connected") {
      setLiveGuests([
        {
          id: "guest-alex",
          name: "AstroAlex",
          avatarColor: "from-blue-500 to-indigo-600",
          isMuted: false,
          isCamOff: false,
          isSpeaking: true,
          videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-timelapse-of-stars-in-the-night-sky-40018-large.mp4"
        },
        {
          id: "guest-mia",
          name: "PianistMia",
          avatarColor: "from-pink-500 to-rose-600",
          isMuted: true,
          isCamOff: false,
          isSpeaking: false,
          videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-playing-the-grand-piano-from-above-41712-large.mp4"
        }
      ]);
    } else {
      setLiveGuests([]);
    }
  }, [liveGuestState]);

  // Simulate speech levels changes dynamically on video conference grid
  useEffect(() => {
    let interval: any;
    if (liveGuestState === "connected") {
      interval = setInterval(() => {
        setLiveGuests((prev) =>
          prev.map((g) => ({
            ...g,
            isSpeaking: g.id === "guest-alex" ? Math.random() > 0.4 : false
          }))
        );
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [liveGuestState]);

  // Reset live co-host state if active live stream room is exits completely
  useEffect(() => {
    if (!activeLiveChannel) {
      setLiveGuestState("none");
      if (userMediaStream) {
        userMediaStream.getTracks().forEach(track => track.stop());
        setUserMediaStream(null);
      }
    } else {
      // Set overall live likes to a high seed random number
      setLiveLikesCount(Math.floor(Math.random() * 500) + 1200);
    }
  }, [activeLiveChannel]);

  // Sync state back to storage
  useEffect(() => {
    localStorage.setItem("nexus_clips_v1", JSON.stringify(clips));
  }, [clips]);

  // Keep nick values synchronized
  useEffect(() => {
    localStorage.setItem("nexus_username", nickname);
  }, [nickname]);

  // --- Filtering clips based on TikTok feeds tabs & Search inputs ---
  const getFilteredClips = () => {
    let filtered = [...clips];

    // Apply active Top-Menu page filter
    if (activeBottomTab === "home") {
      if (feedType === "following") {
        filtered = filtered.filter((c) => c.isFollowingAuthor);
      } else if (feedType === "friends") {
        filtered = filtered.filter((c) => c.isFriend);
      }
    }

    // Apply active Search bar tag filter queries
    if (appliedSearch.trim()) {
      const query = appliedSearch.toLowerCase().trim();
      filtered = filtered.filter((c) => 
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.authorName.toLowerCase().includes(query)
      );
    }

    return filtered;
  };

  const filteredClips = getFilteredClips();

  // Handle index boundaries nicely upon changing filters or tabs
  useEffect(() => {
    setActiveIndex(0);
  }, [feedType, activeBottomTab, appliedSearch]);

  const activeClip = filteredClips[activeIndex] || null;

  // --- Action Triggers ---
  
  // Wheel scroll sweeps
  const handleWheel = (e: React.WheelEvent) => {
    if (commentOpen || searchOpen || activeBottomTab !== "home") return;
    
    const now = Date.now();
    if (now - lastWheelTime.current < 750) return;
    
    if (Math.abs(e.deltaY) > 15) {
      if (e.deltaY > 0) {
        if (activeIndex < filteredClips.length - 1) {
          handleSweep("down");
          lastWheelTime.current = now;
        }
      } else {
        if (activeIndex > 0) {
          handleSweep("up");
          lastWheelTime.current = now;
        }
      }
    }
  };

  // Keyboard navigation vertical sweep keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (commentOpen || searchOpen || activeBottomTab !== "home" || selectedChatId) return;
      if (e.key === "ArrowDown") {
        handleSweep("down");
      } else if (e.key === "ArrowUp") {
        handleSweep("up");
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying(!isPlaying);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, filteredClips.length, isPlaying, commentOpen, searchOpen, activeBottomTab, selectedChatId]);

  // Touch screen dragging sweeps support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (activeBottomTab !== "home" || commentOpen || searchOpen) return;
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(deltaY) > 50) {
      if (deltaY > 0) {
        handleSweep("down");
      } else {
        handleSweep("up");
      }
    }
  };

  const handleSweep = (direction: "up" | "down") => {
    if (filteredClips.length === 0) return;
    if (direction === "down") {
      if (activeIndex >= filteredClips.length - 2) {
        appendMoreDynamicClips();
      }
      if (activeIndex < filteredClips.length - 1) {
        setActiveIndex((prev) => prev + 1);
        setIsPlaying(true);
      }
    } else {
      if (activeIndex > 0) {
        setActiveIndex((prev) => prev - 1);
        setIsPlaying(true);
      }
    }
  };

  // Double Click / Button click to Like clip
  const handleLikeToggle = (clipId: string) => {
    // Generate tactile micro heart-pops on the specific like button
    const extraPops = Array.from({ length: 4 }).map((_, i) => ({
      id: `${clipId}-${Date.now()}-${i}-${Math.random()}`,
      clipId,
      offsetX: (Math.random() - 0.5) * 45, // horizontal dispersion
      offsetY: -10 - Math.random() * 20,
    }));
    setLikePops((prev) => [...prev, ...extraPops].slice(-30)); // limit total pops in state

    setTimeout(() => {
      setLikePops((prev) => prev.filter((p) => !extraPops.find((ep) => ep.id === p.id)));
    }, 1200);

    setClips((prev) =>
      prev.map((c) => {
        if (c.id === clipId) {
          const isLiked = !c.isLikedByUser;
          if (isLiked) {
            setLikedAnim(clipId);
            setTimeout(() => setLikedAnim(null), 850);
          }
          return {
            ...c,
            isLikedByUser: isLiked,
            likes: isLiked ? c.likes + 1 : c.likes - 1,
          };
        }
        return c;
      })
    );
  };

  // Bookmark / Favorite Clip Toggle (Increments Bookmark counter beautifully)
  const handleFavoriteToggle = (clipId: string) => {
    setClips((prev) =>
      prev.map((c) => {
        if (c.id === clipId) {
          const isFav = !c.isFavoritedByUser;
          const currentCount = c.favoritesCount || 0;
          return {
            ...c,
            isFavoritedByUser: isFav,
            favoritesCount: isFav ? currentCount + 1 : Math.max(0, currentCount - 1),
          };
        }
        return c;
      })
    );
  };

  // Follow video poster with a sweet micro interaction
  const handleFollowToggle = (clipId: string) => {
    const item = clips.find((c) => c.id === clipId);
    if (!item) return;
    const author = item.authorName;

    setClips((prev) =>
      prev.map((c) => {
        if (c.authorName === author) {
          return {
            ...c,
            isFollowingAuthor: !item.isFollowingAuthor,
          };
        }
        return c;
      })
    );
  };

  // Create & post comments
  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !activeClip) return;

    const newComment: VideoComment = {
      id: `comm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userName: nickname || "You",
      text: commentInput.trim(),
      timestamp: Date.now(),
    };

    setClips((prev) =>
      prev.map((c) => {
        if (c.id === activeClip.id) {
          return {
            ...c,
            comments: [...c.comments, newComment],
          };
        }
        return c;
      })
    );
    setCommentInput("");
  };

  // Web Share API with Clipboard Copy Fallback
  const handleShareClip = async (clip: VideoClip) => {
    if (!clip) return;
    const clipUrl = `${window.location.origin}${window.location.pathname}?clip=${clip.id}`;
    const shareData = {
      title: `${clip.title || "Check out this Reel!"} | Nexus`,
      text: clip.description ? `${clip.description}\n\n` : "Check out this awesome video clip on Nexus Reels!\n\n",
      url: clipUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        addTemporarySuccessToast("Shared successfully! 🚀");
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          // If some other error occurs, fall back to copy to clipboard
          copyShareFallback(clipUrl);
        } else if (error instanceof Error && error.name === "AbortError") {
          addTemporarySuccessToast("Share cancelled");
        }
      }
    } else {
      // Fallback if Web Share API is not supported
      copyShareFallback(clipUrl);
    }
  };

  const copyShareFallback = (clipUrl: string) => {
    navigator.clipboard.writeText(clipUrl).then(() => {
      addTemporarySuccessToast("Link copied to clipboard! 📋✨");
    }).catch(() => {
      addTemporarySuccessToast("Failed to copy link. Please manually copy URL.");
    });
  };

  // Upload custom dynamic videos files
  const handleNewUpload = (clipData: Omit<VideoClip, "id" | "likes" | "comments">) => {
    const baseId = `uniq-clip-${Date.now()}`;
    const newClipItem: VideoClip = {
      id: baseId,
      authorName: nickname || "Me",
      videoUrl: clipData.videoUrl,
      title: clipData.title,
      description: clipData.description,
      likes: 1,
      comments: [],
      isLikedByUser: true,
      isFollowingAuthor: true,
      isUserUploaded: true,
      isFavoritedByUser: false,
      favoritesCount: 0,
      isFriend: false
    };

    setClips((prev) => [newClipItem, ...prev]);
    setActiveIndex(0);
    setActiveBottomTab("home");
    setFeedType("foryou");
  };

  // Direct Messaging chat companion triggers
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessageText.trim() || !selectedChatId) return;

    const userText = chatMessageText.trim();
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === selectedChatId) {
          const updatedHistory = [
            ...conv.chatHistory,
            { sender: "me" as const, text: userText, time: "Just now" }
          ];

          // Trigger simulated smart typing reply from companion
          setTimeout(() => {
            const replies = [
              "Hahaha so true! That is incredible! 😂",
              "Wow! I absolutely agree. Have you tried checking out the Live Streams tab?",
              "Awesome! Let me check standard code reels on Nexus Reels.",
              "Nice, that sounds exciting. Drop me a link to your favorite clip!",
              "Are we going live on the boardroom? Let's connect real WebRTC streams!"
            ];
            const companionReply = replies[Math.floor(Math.random() * replies.length)];

            setConversations((latestConv) =>
              latestConv.map((c) => {
                if (c.id === selectedChatId) {
                  return {
                    ...c,
                    lastMessage: companionReply,
                    time: "Now",
                    chatHistory: [
                      ...c.chatHistory,
                      { sender: "me" as const, text: userText, time: "Just now" },
                      { sender: "them" as const, text: companionReply, time: "Now" }
                    ].filter((v, i, a) => a.findIndex(t => t.text === v.text && t.sender === v.sender) === i) // deduplicate
                  };
                }
                return c;
              })
            );
          }, 1200);

          return {
            ...conv,
            lastMessage: userText,
            time: "Just now",
            chatHistory: updatedHistory,
          };
        }
        return conv;
      })
    );
    setChatMessageText("");
  };

  // --- Simulated Live Channels data ---
  const LIVE_CHANNELS = [
    {
      id: "live-1",
      streamer: "TechLead_Live",
      title: "Refactoring standard UI dashboard using Antigravity AI! 🚀",
      viewers: 4210,
      category: "Software Development",
      description: "Hacking code systems and reviewing user submissions live! Chat below if you have bugs.",
      streamUrl: "https://assets.mixkit.co/videos/preview/mixkit-timelapse-of-stars-in-the-night-sky-40018-large.mp4"
    },
    {
      id: "live-2",
      streamer: "PianoVibes_Cozy",
      title: "Late night piano study loops to write code with 🎹✨",
      viewers: 9540,
      category: "Music & Cozy Ambience",
      description: "Taking cozy chill covers requests. Enjoy high fidelity sound patterns.",
      streamUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-playing-the-grand-piano-from-above-41712-large.mp4"
    },
    {
      id: "live-3",
      streamer: "TravelExplorer",
      title: "Watching Kyoto wilderness rainfall live from Tokyo 🌧️🌿",
      viewers: 1320,
      category: "ASMR & Nature Therapy",
      description: "Relaxing rainforest and waterfalls around the temple stream.",
      streamUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4"
    }
  ];

  // Handle tapping screen to spawn coordinate-mapped hearts (TikTok style double-tap to like)
  const handleLiveScreenClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('.guest-control-panel') || target.closest('form') || target.closest('button') || target.closest('input')) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    triggerSimulationHeart(xPercent, yPercent);
  };

  // Live heart floater generator with screen coordinate support
  const triggerSimulationHeart = (customX?: number, customY?: number) => {
    const newHeart = {
      id: `heart-${Date.now()}-${Math.random()}`,
      x: customX !== undefined ? customX : Math.floor(Math.random() * 80) + 10,
      y: customY !== undefined ? customY : 85,
      scale: Math.random() * 0.4 + 0.8,
      speed: Math.random() * 1.2 + 1.8
    };
    setLiveHearts((prev) => [...prev, newHeart]);
    setLiveLikesCount((prev) => prev + 1);
    
    // Auto-clean up
    setTimeout(() => {
      setLiveHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 2500);
  };

  // Handle co-host join request toggle (simulate host reviews and user joins)
  const handleGuestRequestToggle = () => {
    if (!activeLiveChannel) return;

    if (liveGuestState === "connected") {
      const leave = confirm(`Do you want to disconnect from co-hosting with @${activeLiveChannel.streamer}?`);
      if (leave) {
        setLiveGuestState("none");
        if (userMediaStream) {
          userMediaStream.getTracks().forEach(track => track.stop());
          setUserMediaStream(null);
        }
        setLiveChatComments((prev) => [
          ...prev,
          { id: `sys-${Date.now()}`, sender: "System", message: `@${nickname} left the Co-Host seat.` }
        ]);
      }
    } else if (liveGuestState === "requesting") {
      setLiveGuestState("none");
      setLiveChatComments((prev) => [
        ...prev,
        { id: `sys-${Date.now()}`, sender: "System", message: `@${nickname} canceled their join request.` }
      ]);
    } else {
      setLiveGuestState("requesting");
      setLiveChatComments((prev) => [
        ...prev,
        { id: `sys-${Date.now()}`, sender: "System", message: `@${nickname} requested to join the live as a co-host guest.` }
      ]);
      
      // Simulated delay for host reviewing and approving
      setTimeout(() => {
        setLiveGuestState((curr) => {
          if (curr === "requesting") {
            setLiveChatComments((prev) => [
              ...prev,
              { id: `sys-${Date.now() + 1}`, sender: "System", message: `Host @${activeLiveChannel?.streamer} approved @${nickname}'s guest request! Connecting multi-guest group video grid...` }
            ]);
            return "connected";
          }
          return curr;
        });
      }, 2500);
    }
  };

  // Handle typing a chat message inside the interactive LIVE stream
  const handleSendLiveComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveChatDraft.trim()) return;

    const userMsg = liveChatDraft.trim();
    setLiveChatComments((prev) => [
      ...prev,
      { id: `${Date.now()}`, sender: nickname || "Guest", message: userMsg }
    ]);
    setLiveChatDraft("");
    triggerSimulationHeart();

    // Trigger random viewer replies to make it feel super busy!
    setTimeout(() => {
      const viewerNicks = ["Sora_101", "GamerX", "CodeMonkey", "Sara_Cloud", "RustCrab"];
      const randomNick = viewerNicks[Math.floor(Math.random() * viewerNicks.length)];
      const replies = [
        "OH WOW! Incredible!",
        "OMG the stream quality is pristine!",
        "Greetings from Munich!",
        "Yes, I agree!",
        "Can we share? 🔎",
        "Let's gooo!",
        "Such a high caliber co-hosting here!",
        "Tap the screen guys, double tap to like!"
      ];
      setLiveChatComments((prev) => [
        ...prev,
        { id: `${Date.now()}-bot`, sender: randomNick, message: replies[Math.floor(Math.random() * replies.length)] }
      ]);
    }, 800);
  };

  const handleJoinLiveConference = () => {
    // Navigate straight to meetings tab which starts conferences WebRTC room lobby!
    // Since we preserve WelcomeScreen, this provides exact, functioning real WebRTC video call room joining
    alert("Transitioning directly to Boardroom WebRTC Room Lobby! Click Join Room to start group video chats!");
    // Trigger tab on parent screen
    const meetingsBtn = document.getElementById("tab-btn-meetings");
    if (meetingsBtn) {
      meetingsBtn.click();
    }
  };

  return (
    <div 
      onWheel={handleWheel}
      className="flex-1 bg-neutral-950 flex flex-col justify-between relative min-h-0 overflow-hidden w-full select-none"
    >
      {/* =========================================================================
          TOP UPFRONT HEADER (Visible under "Home" tab - TikTok's Header Navigation Setup)
          ========================================================================= */}
      {activeBottomTab === "home" && !activeLiveChannel && (
        <div className="absolute top-0 left-0 right-0 z-40 bg-gradient-to-b from-black/80 to-transparent p-4 flex items-center justify-between">
          <div className="w-10">
            {/* Left slot: Live indicator indicator */}
            <div 
              onClick={() => {
                setFeedType("live");
                setIsPlaying(false);
              }}
              className="p-2 rounded-full bg-neutral-900/60 hover:bg-neutral-800 border border-neutral-800/40 text-rose-500 cursor-pointer transition-transform active:scale-95 flex items-center justify-center shadow-lg"
              title="See Live streams"
            >
              <Radio className="w-4.5 h-4.5 animate-pulse" />
            </div>
          </div>

          {/* Center selectors: For You, Following, Friends, Live */}
          <div className="flex gap-4 p-1 bg-black/40 backdrop-blur-md rounded-full border border-neutral-800/50 px-5 shadow-xl max-w-full">
            <button
              onClick={() => { setFeedType("foryou"); setAppliedSearch(""); setIsPlaying(true); }}
              className={`text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                feedType === "foryou" && !appliedSearch
                  ? "text-white scale-105 border-b-2 border-indigo-500 pb-0.5"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              For You
            </button>
            <button
              onClick={() => { setFeedType("following"); setAppliedSearch(""); setIsPlaying(true); }}
              className={`text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                feedType === "following" && !appliedSearch
                  ? "text-white scale-105 border-b-2 border-indigo-500 pb-0.5"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Following
            </button>
            <button
              onClick={() => { setFeedType("friends"); setAppliedSearch(""); setIsPlaying(true); }}
              className={`text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                feedType === "friends" && !appliedSearch
                  ? "text-white scale-105 border-b-2 border-indigo-500 pb-0.5"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Friends
            </button>
            <button
              onClick={() => { setFeedType("live"); setAppliedSearch(""); setIsPlaying(false); }}
              className={`text-xs font-black uppercase tracking-wider transition-all duration-150 cursor-pointer flex items-center gap-1 ${
                feedType === "live" && !appliedSearch
                  ? "text-rose-400 scale-105 border-b-2 border-rose-500 pb-0.5"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
              <span>LIVE</span>
            </button>
          </div>

          {/* Right slot: upfront Search icon 🔎 */}
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 rounded-full bg-neutral-900/60 hover:bg-neutral-800 border border-neutral-800/40 text-neutral-300 hover:text-white cursor-pointer transition-transform active:scale-95 shadow-lg flex items-center justify-center"
            title="Search clips, tags or creators"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
        </div>
      )}


      {/* =========================================================================
          MAIN PANELS VIEWPORTS
          ========================================================================= */}
      <div className="flex-1 w-full flex items-center justify-center min-h-0 overflow-hidden relative">

        {/* --------------------------------------------------------
            PANEL A: HOME CHANNELS/FEEDS (Vertical Video Reels)
            -------------------------------------------------------- */}
        {activeBottomTab === "home" && feedType !== "live" && (
          <div className="w-full h-full flex flex-col items-center justify-center">
            {filteredClips.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-8 text-neutral-500 max-w-sm gap-4 my-auto">
                <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-full text-neutral-400 shadow-xl">
                  <VideoOff className="w-9 h-9" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-300">No matching videos</h3>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                    {appliedSearch 
                      ? `No uploaded clips found matching "${appliedSearch}". Try browsing alternative hashtags.`
                      : "No active video posts are available in this list tab. Follow creator profiles to view clips."}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFeedType("foryou");
                    setAppliedSearch("");
                  }}
                  className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer transition-colors"
                >
                  Clear search and reload feeds
                </button>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 max-w-7xl px-4 py-2 w-full animate-fadeIn">
                
                {/* DESKTOP LEFT PANEL: Help guide & active clip info (Visible on MD screens and above) */}
                <div className="hidden md:flex flex-col gap-5 w-64 bg-neutral-900/65 backdrop-blur-md border border-neutral-800/60 p-5 rounded-3xl shadow-xl select-none text-left self-stretch justify-between py-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 pb-2.5 border-b border-neutral-800/70">
                      <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-neutral-100">
                        Nexus Companion
                      </h4>
                    </div>

                    <div className="space-y-3">
                      <p className="text-[11px] text-neutral-400 leading-relaxed">
                        Experience fluid vertical sweep gestures. Use trackpad/mouse scroll, drag with cursor, or click key actions.
                      </p>

                      <div className="p-3 bg-black/45 rounded-2xl border border-neutral-800/50 space-y-2">
                        <h5 className="text-[10px] font-bold text-neutral-300 uppercase tracking-wider">
                          Controls Guide
                        </h5>
                        <ul className="text-[10px] text-neutral-400 space-y-1.5 leading-snug">
                          <li className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 shrink-0" />
                            <span><strong>Mouse Wheel:</strong> Scroll over app to sweep</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 shrink-0" />
                            <span><strong>Arrow Keys:</strong> Press <kbd className="bg-neutral-800 text-white px-1 text-[9px] rounded">⬆</kbd> / <kbd className="bg-neutral-800 text-white px-1 text-[9px] rounded">⬇</kbd></span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 shrink-0" />
                            <span><strong>Spacebar:</strong> Play / Pause video</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 shrink-0" />
                            <span><strong>Double Click:</strong> Liked 💖</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Active clip detail card */}
                  {activeClip && (
                    <div className="p-3.5 bg-indigo-950/20 rounded-2xl border border-indigo-500/10 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-550 to-pink-600 flex items-center justify-center text-[8px] font-black uppercase text-white shrink-0">
                          {activeClip.authorName.slice(0, 2)}
                        </div>
                        <span className="text-[10px] font-black text-indigo-300 truncate">@{activeClip.authorName}</span>
                      </div>
                      <p className="text-[10px] text-neutral-300 line-clamp-3 leading-relaxed font-sans">
                        {activeClip.description}
                      </p>
                    </div>
                  )}
                </div>

                {/* THE CORE TikTok REEL CARD */}
                <div 
                  className="relative w-full max-w-[420px] aspect-[9/16] h-[78vh] md:h-[80vh] bg-black rounded-3xl overflow-hidden border border-neutral-800/80 shadow-2xl flex items-center justify-center select-none"
                >
                  <motion.div
                    drag="y"
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={0.4}
                    onDragEnd={(event, info) => {
                      const threshold = 65; // drag trigger threshold in pixels
                      if (info.offset.y < -threshold) {
                        if (activeIndex < filteredClips.length - 1) {
                          handleSweep("down");
                        }
                      } else if (info.offset.y > threshold) {
                        if (activeIndex > 0) {
                          handleSweep("up");
                        }
                      }
                    }}
                    animate={{ y: `-${activeIndex * 100}%` }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                    className="absolute inset-0 w-full h-full flex flex-col cursor-grab active:cursor-grabbing z-10"
                  >
                    {filteredClips.map((clip, index) => {
                      const isActive = index === activeIndex;
                      const isVisible = Math.abs(index - activeIndex) <= 1;
                      return (
                        <div
                          key={clip.id}
                          className="w-full h-full shrink-0 relative flex items-center justify-center overflow-hidden"
                        >
                          {/* Main Clip Video stream player */}
                          <ReelsVideoPlayer
                            videoUrl={isVisible ? clip.videoUrl : ""}
                            isActive={isActive && activeBottomTab === "home" && !activeLiveChannel}
                            isPlaying={isPlaying}
                            isMuted={isMuted}
                            onClick={() => setIsPlaying(!isPlaying)}
                            onDoubleClick={() => handleLikeToggle(clip.id)}
                          />

                          {/* Interactive Audio sound guides and equalizers */}
                          {isMuted && isActive && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsMuted(false);
                              }}
                              className="absolute top-4 left-4 z-30 p-2 bg-neutral-950/95 border border-neutral-800 text-white rounded-xl shadow-lg flex items-center gap-1.5 hover:scale-105 active:scale-95 duration-150 backdrop-blur-md animate-bounce pointer-events-auto cursor-pointer"
                              title="Click to Hear Sound"
                            >
                              <VolumeX className="w-3.5 h-3.5 text-rose-500" />
                              <span className="text-[9px] font-black uppercase tracking-wider">Unmute Video Sounds</span>
                            </button>
                          )}

                          {!isMuted && isActive && isPlaying && (
                            <div className="absolute top-4 left-4 z-30 p-2 bg-neutral-950/90 border border-neutral-850 text-indigo-400 rounded-xl shadow-lg flex items-center gap-1.5 select-none backdrop-blur-md">
                              <div className="flex gap-0.5 items-end justify-center h-3 w-4">
                                <span className="w-0.5 h-3 bg-indigo-500 origin-bottom animate-soundwave1 rounded-full shrink-0" />
                                <span className="w-0.5 h-1.5 bg-indigo-500 origin-bottom animate-soundwave2 rounded-full shrink-0" />
                                <span className="w-0.5 h-2 bg-indigo-500 origin-bottom animate-soundwave3 rounded-full shrink-0" />
                              </div>
                              <span className="text-[9px] font-black uppercase tracking-wider text-neutral-300">Live Sound On</span>
                            </div>
                          )}

                          {/* TikTok Style "+" Hub Button in top-right corner of active video player */}
                          {isActive && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsSoundHubOpen(true);
                              }}
                              className="absolute top-4 right-4 z-40 p-2 bg-neutral-950/95 hover:bg-neutral-900 border border-rose-500/35 text-rose-500 hover:text-white rounded-xl shadow-lg flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-95 group hover:border-pink-500/40 backdrop-blur-md pointer-events-auto"
                              title="TikTok Music and Creators center"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[4] transition-transform duration-300 group-hover:rotate-90 text-rose-400 group-hover:text-pink-400" />
                              <span className="text-[9px] font-black tracking-wider ml-1 text-rose-400 group-hover:text-pink-400 uppercase">Hub +</span>
                            </button>
                          )}

                          {/* Dynamic Active Toast inside the Reel container */}
                          <AnimatePresence>
                            {toastMessage && isActive && (
                              <motion.div
                                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 15, scale: 1 }}
                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                transition={{ type: "spring", stiffness: 350, damping: 24 }}
                                className="absolute top-12 left-4 right-4 z-45 p-2.5 px-4 bg-neutral-900/95 border border-indigo-500/25 text-neutral-105 rounded-2xl shadow-2xl flex items-center justify-center text-center gap-1.5 backdrop-blur-md pointer-events-none"
                              >
                                <span className="text-[10px] font-bold tracking-wide leading-relaxed">{toastMessage}</span>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Autoplay blocked overlay warning badge */}
                          {!isPlaying && isActive && (
                            <div 
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsPlaying(true);
                              }}
                              className="absolute inset-0 bg-black/30 flex items-center justify-center text-white cursor-pointer z-20"
                            >
                              <div className="p-4.5 rounded-full bg-black/70 shadow-2xl border border-neutral-800/20 backdrop-blur-md animate-pulse">
                                <Play className="w-8 h-8 fill-white text-white ml-0.5" />
                              </div>
                            </div>
                          )}

                          {/* Double click heart animation pop shootouts */}
                          <AnimatePresence>
                            {likedAnim === clip.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.3 }}
                                animate={{ opacity: 1, scale: [0.3, 1.5, 1.1, 1], y: [0, -45] }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.8 }}
                                className="absolute inset-0 flex items-center justify-center text-rose-500 pointer-events-none z-30 drop-shadow-xl"
                              >
                                <Heart className="w-24 h-24 fill-rose-500 text-rose-500 stroke-2" />
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* LEFT COLUMN BOTTOM OVERLAY - Author info, vinyl disk, music */}
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent p-5 pt-16 flex flex-col gap-1.5 pointer-events-none select-none z-20">
                            {/* Brand handle */}
                            <div className="flex items-center gap-2 pointer-events-auto">
                              <span className="p-1 px-2.5 bg-neutral-900/95 border border-neutral-800 rounded-full font-extrabold text-[11px] text-neutral-105 tracking-wide shadow-md flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                @{clip.authorName}
                              </span>
                              
                              {clip.isUserUploaded ? (
                                <span className="p-0.5 px-2 bg-indigo-500/10 border border-indigo-500/20 rounded-md text-[9px] font-black uppercase text-indigo-400">
                                  My Clip
                                </span>
                              ) : (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleFriendToggle(clip.id);
                                  }}
                                  className={`p-1 px-2.5 text-[9.5px] font-black uppercase rounded-md tracking-wider flex items-center gap-1 transition-all duration-150 cursor-pointer shadow-md border ${
                                    clip.isFriend
                                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                      : "bg-rose-600 text-white border-rose-700 hover:bg-rose-500 hover:shadow-rose-550/25"
                                  }`}
                                  title={clip.isFriend ? "You are Friends" : "Add Friend"}
                                >
                                  {clip.isFriend ? (
                                    <>
                                      <Check className="w-3 h-3 stroke-[4]" />
                                      <span>Friends</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3 h-3 stroke-[4]" />
                                      <span>Add Friend</span>
                                    </>
                                  )}
                                </motion.button>
                              )}
                            </div>

                            {/* Title and tags */}
                            <h4 className="text-xs font-black text-white leading-normal pr-12 line-clamp-1">
                              {clip.title}
                            </h4>
                            <p className="text-[10px] text-neutral-400/90 leading-relaxed pr-10 line-clamp-2">
                              {clip.description}
                            </p>

                            {/* Music loop bar */}
                            <div className="flex items-center gap-2 mt-1 shrink-0">
                              <Music className="w-3.5 h-3.5 text-pink-400 animate-spin" style={{ animationDuration: "3s" }} />
                              <marquee scrollamount="2" className="text-[9px] font-bold font-mono tracking-wide text-rose-350 w-44 uppercase">
                                {appliedSounds[clip.id] 
                                  ? `🎧 ${appliedSounds[clip.id].title} • by ${appliedSounds[clip.id].artist}`
                                  : `🎶 Original Audio track generated on Nexus Reels — @${clip.authorName} loop`}
                              </marquee>
                            </div>
                          </div>

                          {/* RIGHT COLUMN OVERLAY - Floating action controls panel (Avatar follow, Like, Comment, Fav, Share, Volume) */}
                          <div className="absolute right-3 bottom-14 flex flex-col items-center gap-4.5 z-30 pointer-events-auto">
                            
                            {/* Avatar card with follower badge */}
                            <div className="relative mb-2 flex flex-col items-center">
                              <div className="w-[45px] h-[45px] rounded-full bg-gradient-to-tr from-indigo-500 to-pink-600 p-0.5 shadow-md flex items-center justify-center text-white font-extrabold text-xs tracking-wider select-none uppercase">
                                <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-[11px] text-neutral-200">
                                  {clip.authorName.slice(0, 2)}
                                </div>
                              </div>
                              {/* Small follow plus badge below round avatar */}
                              <AnimatePresence>
                                {!clip.isFollowingAuthor && !clip.isUserUploaded && (
                                  <motion.button
                                    initial={{ scale: 0.8 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0, rotate: 180 }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleFollowToggle(clip.id);
                                    }}
                                    className="absolute -bottom-1.5 p-1 bg-rose-505 text-white rounded-full bg-rose-500 hover:bg-rose-400 duration-150 transition-colors shadow-md border border-neutral-950 flex items-center justify-center cursor-pointer active:scale-90"
                                    title="Follow Creator"
                                  >
                                    <Plus className="w-3 h-3 fill-white stroke-[3.5]" />
                                  </motion.button>
                                )}
                              </AnimatePresence>
                              {clip.isFollowingAuthor && !clip.isUserUploaded && (
                                <div className="absolute -bottom-1.5 p-0.5 bg-emerald-500 text-white rounded-full border border-neutral-950 flex items-center justify-center shadow-md scale-90">
                                  <Check className="w-2.5 h-2.5 stroke-[4.5]" />
                                </div>
                              )}
                            </div>

                            {/* Likes (Heart) */}
                            <div className="relative flex flex-col items-center gap-1">
                              {/* Floating burst hearts */}
                              <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-45">
                                <AnimatePresence>
                                  {likePops
                                    .filter((p) => p.clipId === clip.id)
                                    .map((pop) => (
                                      <motion.div
                                        key={pop.id}
                                        initial={{ opacity: 1, scale: 0.1, x: 0, y: 0 }}
                                        animate={{ 
                                          opacity: [1, 1, 0], 
                                          scale: [0.1, 1.4, 0.4], 
                                          x: pop.offsetX, 
                                          y: -75 + pop.offsetY,
                                          rotate: pop.offsetX * 1.8
                                        }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 1.1, ease: "easeOut" }}
                                        className="absolute text-rose-500 font-bold text-sm pointer-events-none drop-shadow-[0_2px_8px_rgba(244,63,94,0.7)]"
                                      >
                                        ❤️
                                      </motion.div>
                                    ))}
                                </AnimatePresence>
                              </div>

                              <motion.button
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.75 }}
                                animate={{ scale: clip.isLikedByUser ? [1, 1.35, 0.9, 1.15, 1] : 1 }}
                                transition={{ duration: 0.45 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLikeToggle(clip.id);
                                }}
                                className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer shadow-lg relative ${
                                  clip.isLikedByUser
                                    ? "bg-rose-600 text-white border-rose-700 shadow-rose-600/15"
                                    : "bg-black/65 backdrop-blur-md border-neutral-800 text-neutral-220 hover:text-white"
                                }`}
                                title={clip.isLikedByUser ? "Unlike Clip" : "Like Clip"}
                              >
                                <Heart className={`w-[18px] h-[18px] ${clip.isLikedByUser ? "fill-white" : ""}`} />
                              </motion.button>
                              <span className="text-[10px] font-black text-neutral-300 tracking-wider font-mono">
                                {clip.likes}
                              </span>
                            </div>

                            {/* Comment balloon */}
                            <div className="flex flex-col items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCommentOpen(true);
                                }}
                                className="p-3 rounded-2xl bg-black/65 backdrop-blur-md border border-neutral-800 text-neutral-220 hover:text-white hover:scale-110 active:scale-90 transition-all shadow-lg cursor-pointer"
                                title="View Comments"
                              >
                                <MessageCircle className="w-[18px] h-[18px]" />
                              </button>
                              <span className="text-[10px] font-black text-neutral-300 tracking-wider font-mono">
                                {clip.comments.length}
                              </span>
                            </div>

                            {/* Favorite / Bookmark (Star) */}
                            <div className="flex flex-col items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFavoriteToggle(clip.id);
                                }}
                                className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer active:scale-75 hover:scale-110 shadow-lg ${
                                  clip.isFavoritedByUser
                                    ? "bg-amber-500 text-neutral-950 border-amber-600 shadow-amber-550/10"
                                    : "bg-black/65 backdrop-blur-md border-neutral-800 text-neutral-220 hover:text-white"
                                }`}
                                title={clip.isFavoritedByUser ? "Favorited" : "Add to Favorites"}
                              >
                                <Star className={`w-[18px] h-[18px] ${clip.isFavoritedByUser ? "fill-current" : ""}`} />
                              </button>
                              <span className="text-[10px] font-black text-neutral-300 tracking-wider font-mono">
                                {clip.favoritesCount || 0}
                              </span>
                            </div>

                            {/* Share option */}
                            <div className="flex flex-col items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleShareClip(clip);
                                }}
                                className="p-3 rounded-2xl bg-black/65 backdrop-blur-md border border-neutral-800 text-neutral-220 hover:text-white hover:scale-110 active:scale-90 transition-all shadow-lg cursor-pointer"
                                title="Share link"
                              >
                                <Share2 className="w-[18px] h-[18px]" />
                              </button>
                              <span className="text-[10px] font-bold text-neutral-450 tracking-wider">
                                Share
                              </span>
                            </div>

                            {/* Report option */}
                            <div className="flex flex-col items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReportClick(clip.id);
                                }}
                                className="p-3 rounded-2xl bg-black/65 backdrop-blur-md border border-neutral-800 text-rose-400 hover:text-rose-350 hover:scale-110 active:scale-90 transition-all shadow-lg cursor-pointer"
                                title="Report content"
                              >
                                <Flag className="w-[18px] h-[18px]" />
                              </button>
                              <span className="text-[10px] font-bold text-neutral-450 tracking-wider">
                                Report
                              </span>
                            </div>

                            {/* Mute toggle icon */}
                            <button
                              onClick={(e) => {
                                  e.stopPropagation();
                                  setIsMuted(!isMuted);
                                }}
                              className={`p-3 rounded-2xl border hover:scale-110 active:scale-90 transition-all shadow-lg cursor-pointer ${
                                isMuted
                                  ? "bg-amber-600/90 border-amber-700 text-white"
                                  : "bg-black/65 backdrop-blur-md border-neutral-800 text-neutral-220"
                              }`}
                              title={isMuted ? "Unmute Audio" : "Mute Audio"}
                            >
                              {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5" />}
                            </button>

                            {/* Spinning vinyl disk bottom badge right side info */}
                            <div className="relative mt-2 flex items-center justify-center">
                              <motion.div 
                                style={{ originX: 0.5, originY: 0.5 }}
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 4.5, ease: "linear" }}
                                className="p-1 px-[5px] bg-neutral-900 border-2 border-neutral-800 rounded-full flex items-center justify-center shrink-0 w-8 h-8 shadow-xl"
                              >
                                <Disc className="w-5 h-5 text-neutral-400 shrink-0" />
                              </motion.div>
                            </div>

                          </div>

                        </div>
                      );
                    })}
                  </motion.div>
                </div>

                {/* DESKTOP RIGHT PANEL: Tactile Navigation Circles & Progress Bubble (Visible on MD screens and above) */}
                <div className="hidden md:flex flex-col items-center justify-center gap-6 w-24">
                  {/* Sweep Previous Button */}
                  <button
                    onClick={() => handleSweep("up")}
                    disabled={activeIndex === 0}
                    className="p-4 bg-neutral-900/90 hover:bg-neutral-800 border bg-indigo-950/10 select-none border-neutral-800/80 text-neutral-300 hover:text-white disabled:opacity-25 hover:scale-110 active:scale-95 transition-all cursor-pointer rounded-full shadow-xl flex items-center justify-center backdrop-blur-md"
                    title="Previous video (ArrowUp)"
                  >
                    <ChevronUp className="w-6 h-6 stroke-[2.5]" />
                  </button>

                  {/* Progress Counter Bubble */}
                  <div className="px-3.5 py-4 bg-neutral-900/60 border border-neutral-800/85 rounded-2xl flex flex-col items-center shadow-2xl select-none min-w-[76px] backdrop-blur-md">
                    <span className="text-sm font-black text-white tracking-wider font-mono">
                      {activeIndex + 1}
                    </span>
                    <div className="w-6 h-[1px] bg-neutral-800 my-1.5" />
                    <span className="text-[9px] font-extrabold text-neutral-500 tracking-wider font-mono uppercase">
                      of {filteredClips.length}
                    </span>
                  </div>

                  {/* Sweep Next Button */}
                  <button
                    onClick={() => handleSweep("down")}
                    disabled={activeIndex === filteredClips.length - 1}
                    className="p-4 bg-neutral-900/90 hover:bg-neutral-800 border bg-indigo-950/10 select-none border-neutral-800/80 text-neutral-300 hover:text-white disabled:opacity-25 hover:scale-110 active:scale-95 transition-all cursor-pointer rounded-full shadow-xl flex items-center justify-center backdrop-blur-md"
                    title="Next video (ArrowDown)"
                  >
                    <ChevronDown className="w-6 h-6 stroke-[2.5]" />
                  </button>

                  {/* Aesthetic branding status badge */}
                  <div className="mt-4">
                    <span className="p-1 px-3 rounded-full bg-rose-500/10 border border-rose-500/20 text-[9px] font-black uppercase text-rose-450 tracking-wider select-none">
                      LIVE STREAM
                    </span>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* --------------------------------------------------------
            PANEL B: LIVE STREAMING SUB-PAGE (Immersive channel cards & Interactive chat)
            -------------------------------------------------------- */}
        {activeBottomTab === "home" && feedType === "live" && (
          <div className="w-full h-full max-w-lg p-5 flex flex-col justify-start overflow-y-auto pt-20">
            
            {/* Live stream details modal */}
            {!activeLiveChannel ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
                  <div className="flex items-center gap-2">
                    <Radio className="w-5 h-5 text-rose-500 animate-pulse" />
                    <h3 className="font-extrabold text-sm text-neutral-100">Live Streamers Hub</h3>
                  </div>
                  <span className="p-0.5 px-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                    {LIVE_CHANNELS.length} Channels
                  </span>
                </div>

                <p className="text-xs text-neutral-400 leading-relaxed">
                  Unlock interactive, high-fidelity real-time streams! Tap on any active broadcast below to view custom hearts and live chatting.
                </p>

                {/* Live listing channels */}
                <div className="grid grid-cols-1 gap-4">
                  {LIVE_CHANNELS.map((ch) => (
                    <div 
                      key={ch.id}
                      onClick={() => {
                        setActiveLiveChannel(ch);
                        setLiveChatComments([
                          { id: "1", sender: "System", message: `Welcome to ${ch.streamer}'s LIVE broadcast channel!` },
                          { id: "2", sender: "User_231", message: "Wow, study chords are pristine clean 🙌" },
                          { id: "3", sender: "X_Hacker", message: "Love the custom setup of keyboard here" }
                        ]);
                      }}
                      className="bg-neutral-900 border border-neutral-800/70 p-4.5 rounded-2xl hover:border-indigo-500/50 hover:bg-neutral-850 cursor-pointer transition-all duration-200 flex flex-col justify-between h-[160px] relative group overflow-hidden shadow-md"
                    >
                      <div className="absolute top-3.5 right-3.5 bg-rose-600 text-white text-[9px] font-black uppercase tracking-widest p-1 px-2.5 rounded-full flex items-center gap-1 z-10 shadow-md">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        <span>LIVE</span>
                      </div>

                      <div>
                        <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest block mb-0.5">#{ch.category}</span>
                        <h4 className="text-xs font-black text-neutral-100 group-hover:text-white leading-normal pr-14">{ch.title}</h4>
                        <p className="text-[11px] text-neutral-500 truncate mt-1">Creator: @{ch.streamer}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-neutral-800/60 pt-2.5">
                        <span className="text-[10px] font-bold font-mono text-neutral-400 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> {ch.viewers.toLocaleString()} viewings
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/5 p-1 px-2.5 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors duration-200">
                          Enter Room
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Start a WebRTC conference trigger styled as TikTok LIVE */}
                <div className="bg-gradient-to-tr from-indigo-900/40 via-purple-900/20 to-neutral-900 border border-indigo-500/20 p-5 rounded-2xl flex flex-col justify-between gap-4 mt-6">
                  <div>
                    <h4 className="text-xs font-black text-indigo-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      WANT TO STREAM LIVE YOURSELF?
                    </h4>
                    <p className="text-[11px] text-neutral-400 leading-normal mt-1.5">
                      Connect high-fidelity video streams and join peer micro-rooms! Click below to start custom WebRTC conferencing rooms with workspace controls.
                    </p>
                  </div>
                  <button
                    onClick={handleJoinLiveConference}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black py-2.5 flex items-center justify-center gap-2 border border-indigo-500 shadow-md transition-transform active:scale-95 cursor-pointer"
                  >
                    <Video className="w-4 h-4 shrink-0" />
                    <span>Launch Group Meeting (Go Live!)</span>
                  </button>
                </div>

              </div>
            ) : (
              /* ACTIVE LIVE BROADCAST CHANNEL (Full video simulation with sidebar, floating hearts, real scrolling chats) */
              <div className="w-full aspect-[9/16] h-[78vh] md:h-[80vh] bg-black rounded-3xl overflow-hidden border border-neutral-850 relative flex flex-col justify-between max-w-[420px] mx-auto shadow-2xl">
                {/* BACKDROP VIDEO GRID AREA (Single live vs Multi-guest layout based on connection) */}
                <div 
                  onClick={handleLiveScreenClick}
                  className="absolute inset-0 w-full h-full flex flex-col justify-start select-none cursor-pointer"
                >
                  {liveGuestState !== "connected" ? (
                    /* Regular Fullscreen Live streaming player */
                    <div className="absolute inset-0 w-full h-full overflow-hidden">
                      <video
                        src={activeLiveChannel.streamUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/25 to-black/90 pointer-events-none" />
                      {/* Liking instructions tooltip */}
                      <div className="absolute top-18 left-4 right-4 text-center select-none pointer-events-none z-10">
                        <span className="bg-black/60 text-[9px] font-bold text-neutral-300 px-3 py-1.5 rounded-full border border-neutral-800/35 backdrop-blur-sm animate-pulse inline-block uppercase tracking-wider">
                          👋 Tap screen to Like the live!
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* TikTok Multi-Guest Co-hosting Conference Grid Layout */
                    <div className="absolute inset-0 w-full h-full flex flex-col bg-neutral-950 pb-4 pt-16">
                      
                      {/* Host video takes top 43% section */}
                      <div className="h-[43%] w-full relative border-b border-neutral-900 bg-neutral-900 overflow-hidden">
                        <video
                          src={activeLiveChannel.streamUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
                        <div className="absolute bottom-2 left-3 bg-indigo-650/90 border border-indigo-500/20 rounded-lg px-2 py-0.5 text-[9px] font-black text-white flex items-center gap-1.5 shadow-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <span>Host: @{activeLiveChannel.streamer}</span>
                        </div>
                        {/* Audio speaking bouncing indicators */}
                        <div className="absolute bottom-2.5 right-3 flex items-end gap-0.5 h-3">
                          {[1, 2, 3, 4].map((i) => (
                            <div
                              key={i}
                              className="w-0.5 bg-indigo-400 rounded-full animate-bounce"
                              style={{
                                height: "100%",
                                animationDelay: `${i * 0.15}s`,
                                animationDuration: "0.8s"
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Guests co-host grid row container (Bottom 57% divided in 3 boxes) */}
                      <div className="flex-1 w-full grid grid-cols-3 gap-1.5 p-1.5 bg-neutral-950">
                        
                        {/* BOX 1: YOU (The user connecting with webcam stream or fallback animator) */}
                        <div className="relative bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between shadow-inner">
                          {isCameraEnabled ? (
                            <div className="w-full h-full relative">
                              <video
                                ref={myVideoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-full object-cover transform -scale-x-100 animate-fade-in"
                              />
                              {!userMediaStream && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 text-center p-2">
                                  <div className="w-7 h-7 rounded-full bg-indigo-550/15 border border-indigo-550 text-indigo-400 flex items-center justify-center font-bold text-[10px] animate-pulse">
                                    {nickname.substring(0, 2)}
                                  </div>
                                  <span className="text-[7.5px] font-black text-neutral-450 uppercase mt-1 tracking-wider">Accessing...</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-indigo-950/40 to-neutral-905 flex flex-col items-center justify-center p-2 text-center">
                              <div className="w-8 h-8 rounded-full bg-neutral-950 border border-neutral-800 flex items-center justify-center text-indigo-400 font-extrabold text-[10px] ring-2 ring-indigo-500/20 animate-pulse relative">
                                {nickname.substring(0, 2)}
                                <span className="absolute bottom-0 right-0 p-0.5 bg-neutral-900 rounded-full border border-neutral-950">
                                  <VideoOff className="w-2.5 h-2.5 text-neutral-500" />
                                </span>
                              </div>
                              <span className="text-[7.5px] font-black text-neutral-500 uppercase mt-1">Cam Off</span>
                            </div>
                          )}

                          {/* Sound wave overlay indicating mic */}
                          {isMicEnabled && (
                            <div className="absolute top-1.5 right-1.5 flex items-end gap-0.5 h-2">
                              {[1, 2, 3].map((i) => (
                                <div
                                  key={i}
                                  className="w-0.5 bg-indigo-400 rounded-full animate-pulse mr-[1px]"
                                  style={{
                                    height: `${Math.floor(Math.random() * 60) + 40}%`,
                                    animationDuration: "0.5s"
                                  }}
                                />
                              ))}
                            </div>
                          )}

                          <div className="absolute bottom-1 left-1.5 right-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[8px] font-black text-neutral-200 truncate">
                            @You (Guest)
                          </div>
                        </div>

                        {/* BOX 2: Guest AstroAlex */}
                        <div className="relative bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between shadow-inner">
                          <video
                            src="https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-programmer-typing-on-a-keyboard-40409-large.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover opacity-80"
                          />
                          
                          {/* speaking indicator */}
                          {liveGuests.find(g => g.id === "guest-alex")?.isSpeaking && (
                            <div className="absolute top-1.5 right-1.5 flex items-end gap-0.5 h-2">
                              {[1, 2, 3].map((i) => (
                                <div
                                  key={i}
                                  className="w-0.5 bg-indigo-400 rounded-full animate-bounce mr-[1px]"
                                  style={{
                                    height: "100%",
                                    animationDelay: `${i * 0.1}s`,
                                    animationDuration: "0.5s"
                                  }}
                                />
                              ))}
                            </div>
                          )}

                          <div className="absolute bottom-1 left-1.5 right-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[8px] font-black text-neutral-200 truncate">
                            @AstroAlex
                          </div>
                        </div>

                        {/* BOX 3: Guest PianistMia */}
                        <div className="relative bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between shadow-inner">
                          <video
                            src="https://assets.mixkit.co/videos/preview/mixkit-woman-playing-the-grand-piano-from-above-41712-large.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover opacity-80"
                          />
                          <div className="absolute top-1.5 right-1.5">
                            <MicOff className="w-3 h-3 text-red-400" />
                          </div>

                          <div className="absolute bottom-1 left-1.5 right-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[8px] font-black text-neutral-200 truncate">
                            @PianistMia
                          </div>
                        </div>

                      </div>

                      {/* Connected co-host action panels inside layout */}
                      <div className="px-3 py-1.5 bg-neutral-900 border-t border-neutral-850 flex items-center justify-around gap-2 guest-control-panel shrink-0 z-40">
                        {/* Mic togglers */}
                        <button
                          onClick={(e) => { e.stopPropagation(); setIsMicEnabled(!isMicEnabled); }}
                          className={`flex-1 max-w-[105px] p-2 rounded-xl flex items-center justify-center gap-1 text-[8.5px] font-black uppercase transition-all duration-150 cursor-pointer ${
                            isMicEnabled
                              ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/20"
                              : "bg-red-950/30 text-red-500 border border-red-900/20"
                          }`}
                          title={isMicEnabled ? "Mute Microphone" : "Unmute Microphone"}
                        >
                          {isMicEnabled ? <Mic className="w-3.5 h-3.5 shrink-0" /> : <MicOff className="w-3.5 h-3.5 shrink-0" />}
                          <span>Mic: {isMicEnabled ? "ON" : "OFF"}</span>
                        </button>

                        {/* Camera toggles */}
                        <button
                          onClick={(e) => { e.stopPropagation(); setIsCameraEnabled(!isCameraEnabled); }}
                          className={`flex-1 max-w-[105px] p-2 rounded-xl flex items-center justify-center gap-1 text-[8.5px] font-black uppercase transition-all duration-150 cursor-pointer ${
                            isCameraEnabled
                              ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/20"
                              : "bg-red-950/30 text-red-500 border border-red-905/20"
                          }`}
                          title={isCameraEnabled ? "Camera Off" : "Camera On"}
                        >
                          <Video className="w-3.5 h-3.5 shrink-0" />
                          <span>Cam: {isCameraEnabled ? "ON" : "OFF"}</span>
                        </button>

                        {/* Leave buttons */}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleGuestRequestToggle(); }}
                          className="flex-1 max-w-[105px] p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white border border-rose-700 text-[8.5px] font-black uppercase tracking-wider transition-colors cursor-pointer text-center"
                          title="Disconnect from group Co-Host seat"
                        >
                          Disconnect
                        </button>
                      </div>

                    </div>
                  )}
                </div>

                {/* Floating hearts coordinate-based system overlay */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden z-25">
                  <AnimatePresence>
                    {liveHearts.map((heart) => (
                      <motion.div
                        key={heart.id}
                        initial={{ opacity: 0, scale: 0.3 }}
                        animate={{
                          opacity: [0, 1, 1, 0],
                          y: [0, -180],
                          scale: [0.3, heart.scale, heart.scale * 1.1, heart.scale * 0.7],
                          x: [0, Math.sin(parseFloat(heart.id.split("-")[1] || "1")) * 30]
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: heart.speed, ease: "easeOut" }}
                        className="absolute text-3xl select-none"
                        style={{
                          left: `${heart.x}%`,
                          top: `${heart.y}%`,
                          transform: "translate(-50%, -50%)"
                        }}
                      >
                        {["💖", "❤️", "🔥", "👍", "👑", "✨", "🤩", "🙌"][Math.floor(Math.sin(parseFloat(heart.id.split("-")[1] || "1")) * 80) % 8] || "❤️"}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Channel Active Top Header */}
                <div className="p-4 flex items-center justify-between z-30 relative bg-gradient-to-b from-black/70 to-transparent">
                  <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md rounded-full p-1 pr-3.5 border border-neutral-850">
                    <div className="w-7 h-7 rounded-full bg-indigo-650 flex items-center justify-center font-bold text-[10px] text-neutral-105 select-none uppercase shadow-md shrink-0">
                      {activeLiveChannel.streamer.slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-neutral-200">@{activeLiveChannel.streamer}</h4>
                      <span className="text-[8px] font-mono font-medium text-neutral-400 flex items-center gap-1.5">
                        <span>{activeLiveChannel.viewers + liveChatComments.length} viewers</span>
                        <span className="text-neutral-600">•</span>
                        <span className="text-rose-450 font-extrabold">❤️ {liveLikesCount.toLocaleString()} likes</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider p-1 px-2.5 rounded-full shadow-md animate-pulse shrink-0">
                      LIVE
                    </span>
                    <button
                      onClick={() => setActiveLiveChannel(null)}
                      className="p-1 px-1.5 bg-neutral-900/90 hover:bg-neutral-850 rounded-lg text-neutral-355 hover:text-white cursor-pointer transition-colors border border-neutral-800/50 shadow-md"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Pending Guest Request Overlay */}
                <AnimatePresence>
                  {liveGuestState === "requesting" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-x-4 top-28 bg-neutral-900/95 border border-amber-500/30 backdrop-blur-md rounded-2xl p-4.5 z-40 shadow-2xl space-y-3.5 flex flex-col select-none"
                    >
                      <div className="flex gap-3 items-center">
                        <div className="relative flex items-center justify-center shrink-0">
                          <span className="w-8 h-8 rounded-full border-2 border-dashed border-amber-500 animate-spin absolute" />
                          <Video className="w-4.5 h-4.5 text-amber-500 shrink-0 select-none animate-pulse" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-[11px] text-amber-400 uppercase tracking-widest">Co-host Connection Request</h4>
                          <p className="text-[10px] text-neutral-350 leading-relaxed max-w-[240px] mt-0.5">
                            Submitting feed stream request... Waiting for streamer <span className="text-white font-bold">@{activeLiveChannel.streamer}</span> to accept you into the Multi-Guest conference.
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2.5">
                        <button
                          onClick={() => {
                            setLiveGuestState("none");
                            setLiveChatComments((prev) => [
                              ...prev,
                              { id: `sys-${Date.now()}`, sender: "System", message: `@${nickname} canceled co-host request.` }
                            ]);
                          }}
                          className="p-1.5 px-3 bg-neutral-800 hover:bg-neutral-750 text-neutral-450 hover:text-white rounded-lg text-[9px] font-black uppercase transition-colors shrink-0 cursor-pointer border border-neutral-700/40"
                        >
                          Cancel Request
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom Overlay Chat elements + hearts display */}
                <div className="z-30 flex flex-col min-h-0 relative bg-gradient-to-t from-black via-black/35 to-transparent pt-12">
                  
                  {/* Feed stream title block */}
                  {liveGuestState !== "connected" && (
                    <div className="p-4 bg-black/45 backdrop-blur-sm border-t border-b border-neutral-900/40">
                      <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400 block mb-0.5">#{activeLiveChannel.category}</span>
                      <h5 className="text-[11px] font-black text-white leading-normal pr-5">{activeLiveChannel.title}</h5>
                    </div>
                  )}

                  {/* Scrolling Comments stack inside Live room */}
                  <div className="flex-1 min-h-[140px] max-h-[180px] overflow-y-auto p-4 space-y-2 flex flex-col-reverse relative bg-gradient-to-t from-neutral-950/90 to-transparent">
                    {[...liveChatComments].reverse().map((chat) => (
                      <div 
                        key={chat.id} 
                        className={`text-[11px] leading-relaxed px-2.5 py-1.5 rounded-xl border break-words max-w-[280px] ${
                          chat.sender === "System"
                            ? "bg-indigo-950/40 text-neutral-200 border-indigo-900/30"
                            : "bg-black/50 hover:bg-neutral-900/50 text-neutral-250 border-neutral-900/25"
                        }`}
                      >
                        <span className={`font-extrabold mr-1.5 ${chat.sender === "System" ? "text-amber-400" : "text-indigo-400"}`}>
                          @{chat.sender}:
                        </span>
                        <span className="text-neutral-200 font-medium">{chat.message}</span>
                      </div>
                    ))}
                  </div>

                  {/* Chat input controls + co-host group request buttons */}
                  <form onSubmit={handleSendLiveComment} className="p-3 bg-neutral-950 border-t border-neutral-900/80 flex gap-2 items-center">
                    <input
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Comment publicly live..."
                      value={liveChatDraft}
                      onChange={(e) => setLiveChatDraft(e.target.value)}
                      className="flex-1 bg-neutral-900 border border-neutral-850 rounded-xl px-3 py-2 text-xs outline-none focus:border-indigo-500 font-medium text-neutral-100 placeholder-neutral-550"
                    />
                    
                    {/* Co-Host Join Request button icon */}
                    <button
                      type="button"
                      onClick={handleGuestRequestToggle}
                      className={`p-2 rounded-xl border flex items-center justify-center shrink-0 shadow-md transition-all active:scale-95 cursor-pointer ${
                        liveGuestState === "requesting"
                          ? "bg-amber-600 border-amber-700 text-white animate-pulse"
                          : liveGuestState === "connected"
                          ? "bg-emerald-600 border-emerald-700 text-white"
                          : "bg-indigo-600/15 hover:bg-indigo-600 border-indigo-500/20 text-indigo-400 hover:text-white"
                      }`}
                      title={
                        liveGuestState === "connected"
                          ? "Disconnect Custom Group Video Call"
                          : liveGuestState === "requesting"
                          ? "Waiting Guest Co-host seat..."
                          : "Request to Join Live (Co-Host Video)"
                      }
                    >
                      <Video className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerSimulationHeart()}
                      className="p-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl border border-rose-500/20 flex items-center justify-center shrink-0 shadow-md transition-all active:scale-80 cursor-pointer"
                      title="Send Heart Reaction"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>

                    <button
                      type="submit"
                      disabled={!liveChatDraft.trim()}
                      className="p-2 bg-indigo-650 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>

                </div>
              </div>
            )}

          </div>
        )}

        {/* --------------------------------------------------------
            PANEL C: EXPLORE SUB-PAGE (Trending hashtags grids, categories & Search)
            -------------------------------------------------------- */}
        {activeBottomTab === "explore" && (
          <div className="w-full h-full max-w-lg p-5 flex flex-col justify-start overflow-y-auto pt-5">
            <div className="space-y-6">
              {/* Interactive search bar upfront */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Scan trending creators, topics or #hashtags..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setAppliedSearch(searchInput);
                      setActiveBottomTab("home");
                    }
                  }}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl py-3 pl-11 pr-12 text-xs font-bold outline-none text-neutral-100 focus:border-indigo-500 transition-colors"
                />
                <Search className="w-4.5 h-4.5 text-neutral-500 absolute left-4 top-3.5" />
                {searchInput.trim() && (
                  <button
                    onClick={() => { setSearchInput(""); setAppliedSearch(""); }}
                    className="absolute right-4 top-3.5 text-neutral-500 hover:text-white"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                )}
              </div>

              {/* Banner Spotlight */}
              <div 
                onClick={() => {
                  setSearchInput("#astrophotography");
                  setAppliedSearch("#astrophotography");
                  setActiveBottomTab("home");
                }}
                className="bg-gradient-to-tr from-indigo-950 via-neutral-900 to-purple-950 border border-indigo-500/20 rounded-3xl p-5 relative overflow-hidden group cursor-pointer shadow-lg hover:border-indigo-500/50 transition-all"
              >
                <div className="absolute -right-4 -bottom-4 opacity-10 blur-sm group-hover:scale-110 transition-transform">
                  <Sparkles className="w-36 h-36 text-indigo-400" />
                </div>
                <div className="relative z-10 space-y-1.5">
                  <span className="p-0.5 px-2 bg-gradient-to-r from-pink-500 to-indigo-550 rounded-lg text-[9px] font-black uppercase text-white tracking-widest inline-block shadow-sm">
                    Trending Event
                  </span>
                  <h4 className="text-xs font-black text-white">#astrophotography Spotlight</h4>
                  <p className="text-[10px] text-neutral-400 max-w-xs mt-1">
                    Witness stellar core cycles, deep cosmos loops and star alignments shared by Nexus observers.
                  </p>
                </div>
              </div>

              {/* Categories/Trending hashtags sections */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
                  <h5 className="text-[11px] font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-indigo-400" /> Suggested hashtags
                  </h5>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { tag: "#astrophotography", label: "Astrophotography Loop", count: "123k clips", color: "from-blue-900/30 text-blue-300" },
                    { tag: "#programming", label: "Developer Hacking", count: "98k clips", color: "from-amber-900/30 text-amber-300" },
                    { tag: "#nature", label: "Cozy Wilderness", count: "84k clips", color: "from-emerald-900/30 text-emerald-300" },
                    { tag: "#meditation", label: "Calm Meditation", count: "54k clips", color: "from-indigo-900/30 text-indigo-300" },
                    { tag: "#rustlang", label: "Rust & Systems", count: "42k clips", color: "from-purple-900/30 text-purple-300" },
                    { tag: "#music", label: "Pianorecitals", count: "36k clips", color: "from-pink-900/30 text-pink-300" }
                  ].map((cat) => (
                    <div
                      key={cat.tag}
                      onClick={() => {
                        setSearchInput(cat.tag);
                        setAppliedSearch(cat.tag);
                        setActiveBottomTab("home");
                      }}
                      className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-3 flex flex-col justify-between h-[85px] cursor-pointer group hover:bg-neutral-850 transition-all shadow-sm"
                    >
                      <span className="text-[11px] font-bold text-neutral-200 group-hover:text-white truncate">
                        {cat.tag}
                      </span>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-neutral-500">{cat.count}</span>
                        <span className="text-[8px] font-black uppercase text-indigo-400">View</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Video Grid thumbnails preview */}
              <div className="space-y-3 pt-2">
                <h5 className="text-[11px] font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-neutral-900 pb-2">
                  <Flame className="w-4 h-4 text-rose-500 animate-pulse" /> Popular clips uploads
                </h5>

                <div className="grid grid-cols-3 gap-2.5">
                  {clips.map((clip) => (
                    <div
                      key={`explore-grid-${clip.id}`}
                      onClick={() => {
                        // Locate index of clip
                        const index = clips.indexOf(clip);
                        if (index !== -1) {
                          setAppliedSearch("");
                          setActiveIndex(index);
                          setFeedType("foryou");
                          setActiveBottomTab("home");
                        }
                      }}
                      className="aspect-[3/4] bg-neutral-900 rounded-xl border border-neutral-800/80 overflow-hidden relative group cursor-pointer hover:border-neutral-700 transition"
                      title={clip.title}
                    >
                      <video src={clip.videoUrl} muted className="w-full h-full object-cover opacity-80" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent p-2 flex flex-col justify-end">
                        <span className="text-[9px] font-black text-neutral-105 block truncate group-hover:text-white">@{clip.authorName}</span>
                        <span className="text-[8px] font-mono font-medium text-neutral-400 flex items-center gap-0.5 mt-0.5">
                          <Heart className="w-2.5 h-2.5 fill-rose-600 text-rose-600 border-none inline" /> {clip.likes}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* --------------------------------------------------------
            PANEL D: MESSAGES / INBOX SUB-PAGE (Chats & real automatic responders)
            -------------------------------------------------------- */}
        {activeBottomTab === "messages" && (
          <div className="w-full h-full max-w-lg p-5 flex flex-col pt-5">
            {!selectedChatId ? (
              /* Chats listing menu */
              <div className="space-y-4 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-extrabold text-sm text-neutral-100">Private Messages</h3>
                  </div>
                  <span className="p-0.5 px-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                    {conversations.filter(c => c.online).length} Online
                  </span>
                </div>

                {/* Main instant boardroom meetings call-out */}
                <div className="bg-neutral-900 border border-neutral-800 p-4.5 rounded-2xl flex items-center justify-between gap-5 shadow-sm">
                  <div className="space-y-1">
                    <h4 className="text-xs font-black text-neutral-200">Boardroom Conferences</h4>
                    <p className="text-[10px] text-neutral-500 leading-normal pr-5">
                      Need face-to-face team talks? Connect using our real-time high-fidelity WebRTC boardroom conferences hub.
                    </p>
                  </div>
                  <button
                    onClick={handleJoinLiveConference}
                    className="p-3 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl border border-indigo-700 flex items-center justify-center shadow-md active:scale-95 transition-all text-xs font-bold gap-1 cursor-pointer shrink-0"
                  >
                    <Video className="w-4.5 h-4.5 shrink-0" />
                    <span>Conferencing</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <h5 className="text-[10px] font-black text-neutral-550 uppercase tracking-widest block py-2">Suggested Conversationalists</h5>

                  {conversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => setSelectedChatId(conv.id)}
                      className="bg-neutral-900/40 border border-neutral-900 hover:border-neutral-800 hover:bg-neutral-900 p-3.5 rounded-2xl cursor-pointer flex items-center justify-between transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Avatar */}
                        <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${conv.avatarColor} text-white flex items-center justify-center font-bold text-xs shadow-md uppercase relative shrink-0`}>
                          {conv.userName.slice(0, 2)}
                          {conv.online && (
                            <span className="w-2.5 h-2.5 bg-emerald-500 border border-neutral-950 rounded-full absolute -top-0.5 -right-0.5 animate-pulse" />
                          )}
                        </div>
                        {/* Summary details */}
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-neutral-250 truncate">@{conv.userName}</h4>
                          <p className="text-[11px] text-neutral-500 truncate leading-relaxed max-w-[200px] mt-0.5">{conv.lastMessage}</p>
                        </div>
                      </div>

                      <span className="text-[9px] text-neutral-600 font-mono shrink-0">{conv.time}</span>
                    </div>
                  ))}
                </div>

              </div>
            ) : (
              /* DETAILED OPEN DM SPACE */
              (() => {
                const chat = conversations.find((c) => c.id === selectedChatId);
                if (!chat) return null;
                return (
                  <div className="flex-1 flex flex-col justify-between border border-neutral-800/80 rounded-3xl bg-neutral-900/20 overflow-hidden relative shadow-lg">
                    {/* Chat Header details */}
                    <div className="p-4 bg-neutral-950/40 border-b border-neutral-800/60 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${chat.avatarColor} text-white flex items-center justify-center font-bold text-[11px] uppercase`}>
                          {chat.userName.substring(0, 2)}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-neutral-200">@{chat.userName}</h4>
                          <span className="text-[9px] text-neutral-500 flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${chat.online ? "bg-emerald-500 animate-pulse" : "bg-neutral-600"}`} />
                            {chat.online ? "Online Chat Active" : "Away"}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedChatId(null)}
                        className="p-1 px-[7px] bg-neutral-900 hover:bg-neutral-800 rounded-lg text-neutral-450 hover:text-white font-bold text-[11px] cursor-pointer"
                      >
                        Back
                      </button>
                    </div>

                    {/* Chat history logs */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-3.5 flex flex-col min-h-0 bg-neutral-950/10">
                      {chat.chatHistory.map((hist, ind) => {
                        const isMe = hist.sender === "me";
                        return (
                          <div 
                            key={`hist-${selectedChatId}-${ind}`}
                            className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                          >
                            <div className={`p-3 max-w-[260px] rounded-2xl text-[11px] leading-relaxed break-words shadow-sm ${
                              isMe 
                                ? "bg-indigo-650 text-white rounded-tr-none border border-indigo-700" 
                                : "bg-neutral-900 text-neutral-200 rounded-tl-none border border-neutral-850"
                            }`}>
                              {hist.text}
                            </div>
                            <span className="text-[8px] text-neutral-700 font-mono mt-1 px-1">{hist.time || "Now"}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Form sender text inputs */}
                    <form onSubmit={handleSendChatMessage} className="p-3 bg-neutral-950 border-t border-neutral-850 flex gap-2">
                      <input
                        type="text"
                        required
                        maxLength={180}
                        placeholder={`Chat responder with @${chat.userName}...`}
                        value={chatMessageText}
                        onChange={(e) => setChatMessageText(e.target.value)}
                        className="flex-1 bg-neutral-900 border border-neutral-850 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500 font-medium text-neutral-100 placeholder-neutral-500"
                      />
                      <button
                        type="submit"
                        disabled={!chatMessageText.trim()}
                        className="p-2.5 bg-indigo-6nm bg-indigo-600 hover:bg-indigo-550 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-md"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                );
              })()
            )}
          </div>
        )}

        {/* --------------------------------------------------------
            PANEL E: 'ME' USER PROFILE (Stats counter, dynamic grids for favorites and uploads)
            -------------------------------------------------------- */}
        {activeBottomTab === "me" && (
          <div className="w-full h-full max-w-lg p-5 flex flex-col justify-start overflow-y-auto pt-4">
            <div className="space-y-6 flex flex-col items-center">
              
              {/* Profile card block */}
              <div className="flex flex-col items-center text-center space-y-3.5 w-full">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-550 via-purple-600 to-pink-500 p-0.5 flex items-center justify-center shadow-lg relative">
                    <div className="w-full h-full rounded-full bg-neutral-900 border-2 border-neutral-950 flex items-center justify-center text-white font-extrabold text-lg uppercase select-none">
                      {nickname.substring(0, 2)}
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-0 p-1 bg-indigo-600 border border-neutral-950 text-white rounded-full flex items-center justify-center text-[10px] shadow-sm">
                    <Award className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="space-y-1.5 w-full max-w-xs">
                  {isEditingName ? (
                    <div className="flex gap-1 items-center justify-center">
                      <input
                        type="text"
                        maxLength={18}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value.replace(/\s+/g, ""))}
                        className="bg-neutral-900 border border-indigo-550 rounded-xl px-2.5 py-1 text-xs outline-none text-center font-bold text-neutral-100 max-w-[150px]"
                        placeholder="Newusername"
                      />
                      <button
                        onClick={() => setIsEditingName(false)}
                        className="p-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-bold text-[10px] cursor-pointer shadow-sm"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5">
                      <h4 className="text-sm font-black text-neutral-100">@{nickname}</h4>
                      <button
                        onClick={() => setIsEditingName(true)}
                        className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-300 ml-1 decoration-dashed underline underline-offset-2 cursor-pointer"
                        title="Edit Username"
                      >
                        Edit
                      </button>
                    </div>
                  )}

                   <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Nexus Reels Contributor</span>

                  <div className="flex justify-center pt-2">
                    <button
                      onClick={() => setIsSettingsOpen(true)}
                      className="p-2 px-3.5 bg-neutral-900 hover:bg-neutral-850 hover:text-white text-indigo-400 text-[10px] font-black uppercase tracking-wider rounded-xl border border-neutral-800 flex items-center gap-2 cursor-pointer shadow-sm active:scale-95 duration-150 transition-all hover:border-indigo-500/30"
                      aria-label="Account Settings and Privacy"
                    >
                      <Settings className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Settings & Privacy Zone</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* TikTok Profile stats values */}
              <div className="bg-neutral-905 border border-neutral-900/60 p-3 px-6 rounded-2xl flex justify-between items-center w-full max-w-xs gap-4 shadow-sm select-none">
                <div className="text-center flex-1">
                  <span className="text-xs font-black text-neutral-150 block">{clips.filter(c => c.isFollowingAuthor).length}</span>
                  <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mt-0.5">Following</span>
                </div>
                <div className="w-px h-6 bg-neutral-850 shrink-0" />
                <div className="text-center flex-1">
                  <span className="text-xs font-black text-neutral-150 block">{clips.filter(c => c.isFriend).length}</span>
                  <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mt-0.5">Friends</span>
                </div>
                <div className="w-px h-6 bg-neutral-850 shrink-0" />
                <div className="text-center flex-1">
                  <span className="text-xs font-black text-rose-400 block">
                    {clips.filter(c => c.isLikedByUser).length * 8 + 32}
                  </span>
                  <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mt-0.5">Likes Received</span>
                </div>
              </div>

              {/* TABS GRID VIEW: My Uploaded Videos vs Favorites Bookmarked Videos */}
              <div className="w-full space-y-4">
                
                {/* Visual tabs selection */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-900/80 rounded-2xl border border-neutral-800/80 shadow-inner">
                  <button
                    id="profile-grid-btn-uploads"
                    className="p-2 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all text-neutral-200 bg-neutral-850 shadow-sm border border-neutral-800/20"
                    onClick={() => {
                      // Visual layout toggler helper
                      const upSect = document.getElementById("uploads-grid-sect");
                      const favSect = document.getElementById("favs-grid-sect");
                      const upBtn = document.getElementById("profile-grid-btn-uploads");
                      const favBtn = document.getElementById("profile-grid-btn-favs");
                      if (upSect && favSect && upBtn && favBtn) {
                        upSect.classList.remove("hidden");
                        favSect.classList.add("hidden");
                        upBtn.className = "p-2 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all text-neutral-205 bg-neutral-850 shadow-sm border border-neutral-800/20";
                        favBtn.className = "p-2 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all text-neutral-450 hover:text-neutral-200 cursor-pointer";
                      }
                    }}
                  >
                    <Tv className="w-3.5 h-3.5 text-indigo-400" />
                    <span>My Videos ({clips.filter((c) => c.isUserUploaded).length})</span>
                  </button>
                  <button
                    id="profile-grid-btn-favs"
                    className="p-2 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all text-neutral-450 hover:text-neutral-200 cursor-pointer"
                    onClick={() => {
                      const upSect = document.getElementById("uploads-grid-sect");
                      const favSect = document.getElementById("favs-grid-sect");
                      const upBtn = document.getElementById("profile-grid-btn-uploads");
                      const favBtn = document.getElementById("profile-grid-btn-favs");
                      if (upSect && favSect && upBtn && favBtn) {
                        upSect.classList.add("hidden");
                        favSect.classList.remove("hidden");
                        favBtn.className = "p-2 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all text-neutral-205 bg-neutral-850 shadow-sm border border-neutral-800/20";
                        upBtn.className = "p-2 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all text-neutral-450 hover:text-neutral-200 cursor-pointer";
                      }
                    }}
                  >
                    <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                    <span>Favorites ({clips.filter((c) => c.isFavoritedByUser).length})</span>
                  </button>
                </div>

                {/* MY VIDEOS GRID */}
                <div id="uploads-grid-sect" className="space-y-2">
                  {clips.filter((c) => c.isUserUploaded).length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center p-8 py-12 text-neutral-500 border border-dashed border-neutral-850 rounded-2xl gap-3">
                      <Upload className="w-8 h-8 text-neutral-600 shrink-0" />
                      <div>
                        <h5 className="text-xs font-bold text-neutral-400">Share your videos</h5>
                        <p className="text-[10px] text-neutral-550 leading-relaxed max-w-xs mt-0.5">
                          Tap the central Plus (+) button in the footer bar to upload high-fidelity clips and show them here!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {clips.filter((c) => c.isUserUploaded).map((clip) => (
                        <div
                          key={`my-uploads-${clip.id}`}
                          onClick={() => {
                            const index = clips.indexOf(clip);
                            if (index !== -1) {
                              setAppliedSearch("");
                              setActiveIndex(index);
                              setFeedType("foryou");
                              setActiveBottomTab("home");
                            }
                          }}
                          className="aspect-[3/4] bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden relative group cursor-pointer hover:border-neutral-700 transition"
                        >
                          <video src={clip.videoUrl} muted className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/8 w-full to-transparent p-2 flex items-end">
                            <span className="text-[9px] font-bold text-neutral-300 flex items-center gap-0.5">
                              ❤️ {clip.likes}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* FAVORITES GRID */}
                <div id="favs-grid-sect" className="space-y-2 hidden">
                  {clips.filter((c) => c.isFavoritedByUser).length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center p-8 py-12 text-neutral-500 border border-dashed border-neutral-850 rounded-2xl gap-3">
                      <Star className="w-8 h-8 text-neutral-600 shrink-0" />
                      <div>
                        <h5 className="text-xs font-bold text-neutral-400">No Favorites added</h5>
                        <p className="text-[10px] text-neutral-550 leading-relaxed max-w-xs mt-0.5">
                          Save clips by clicking the Star / favorite overlay icon when watching videos. They will immediately save to directories here.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {clips.filter((c) => c.isFavoritedByUser).map((clip) => (
                        <div
                          key={`my-favs-${clip.id}`}
                          onClick={() => {
                            const index = clips.indexOf(clip);
                            if (index !== -1) {
                              setAppliedSearch("");
                              setActiveIndex(index);
                              setFeedType("foryou");
                              setActiveBottomTab("home");
                            }
                          }}
                          className="aspect-[3/4] bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden relative group cursor-pointer hover:border-neutral-700 transition"
                        >
                          <video src={clip.videoUrl} muted className="w-full h-full object-cover" />
                          <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-black/95 to-transparent p-2 flex flex-col justify-end">
                            <span className="text-[9px] font-black text-rose-350 block truncate">@{clip.authorName}</span>
                            <span className="text-[8px] font-mono font-medium text-neutral-400 block mt-0.5">⭐ {clip.favoritesCount} favors</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}

      </div>


      {/* =========================================================================
          BOTTOM TIKTOK NAVIGATION FOOTER BAR
          ========================================================================= */}
      <footer className="w-full border-t border-neutral-900 bg-black py-2.5 px-4 flex items-center justify-around shrink-0 z-40 select-none">
        
        {/* Home */}
        <button
          onClick={() => {
            setActiveBottomTab("home");
            setFeedType("foryou");
            setAppliedSearch("");
            setIsPlaying(true);
            setActiveLiveChannel(null);
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeBottomTab === "home" ? "text-white" : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          <Home className="w-5.5 h-5.5" />
          <span className="text-[9px] font-black tracking-wider uppercase">Home</span>
        </button>

        {/* Explore */}
        <button
          onClick={() => {
            setActiveBottomTab("explore");
            setAppliedSearch("");
            setIsPlaying(false);
            setActiveLiveChannel(null);
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeBottomTab === "explore" ? "text-white" : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          <Compass className="w-5.5 h-5.5" />
          <span className="text-[9px] font-black tracking-wider uppercase">Explore</span>
        </button>

        {/* PLUS BUTTON (+) FOR UPLOADING VIDEOS (Exact TikTok custom borders style) */}
        <button
          onClick={() => setUploadOpen(true)}
          className="relative px-3.5 py-1.5 cursor-pointer bg-transparent hover:scale-105 active:scale-95 transition-all outline-none"
          title="Upload new clip"
        >
          {/* Cyan border shadow shape leftmost background */}
          <div className="absolute inset-y-0 -left-1 w-full bg-cyan-400 rounded-lg translate-x-[4px]" style={{ zIndex: 1 }} />
          {/* Rose/Pink border shadow shape rightmost background */}
          <div className="absolute inset-y-0 -right-1 w-full bg-rose-500 rounded-lg -translate-x-[4px]" style={{ zIndex: 1 }} />
          {/* White central button outline container */}
          <div className="relative bg-white text-neutral-950 font-black rounded-lg px-4.5 py-1 z-10 flex items-center justify-center shadow-lg border border-white">
            <Plus className="w-[18px] h-[18px] stroke-[4]" />
          </div>
        </button>

        {/* Messages */}
        <button
          onClick={() => {
            setActiveBottomTab("messages");
            setAppliedSearch("");
            setIsPlaying(false);
            setActiveLiveChannel(null);
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative ${
            activeBottomTab === "messages" ? "text-white" : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          <MessageSquare className="w-5.5 h-5.5" />
          <span className="text-[9px] font-black tracking-wider uppercase">Messages</span>
          {/* Small chat badge pop alert */}
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-550 animate-ping border border-black" />
        </button>

        {/* Me */}
        <button
          onClick={() => {
            setActiveBottomTab("me");
            setAppliedSearch("");
            setIsPlaying(false);
            setActiveLiveChannel(null);
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${
            activeBottomTab === "me" ? "text-white" : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          <User className="w-5.5 h-5.5" />
          <span className="text-[9px] font-black tracking-wider uppercase">Me</span>
        </button>

      </footer>


      {/* =========================================================================
          OVERLAYS & FLOATING MODALS
          ========================================================================= */}

      {/* TikTok Sound & Connections Hub Modal */}
      <AnimatePresence>
        {isSoundHubOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setIsSoundHubOpen(false)}
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="w-full max-w-lg bg-neutral-950 border border-neutral-850 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-neutral-900 mb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-tr from-rose-500 to-pink-500 rounded-2xl text-white shadow-lg animate-pulse">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-neutral-100 uppercase tracking-wider">TikTok Features Hub</h4>
                    <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Sound synth & follow networks</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSoundHubOpen(false)}
                  className="p-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tab Selector buttons */}
              <div className="flex gap-2 p-1 bg-neutral-900 rounded-2xl border border-neutral-850 mb-4 shrink-0">
                <button
                  onClick={() => setSoundHubTab("creators")}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    soundHubTab === "creators"
                      ? "bg-rose-600 text-white shadow-md shadow-rose-950/20"
                      : "text-neutral-400 hover:text-neutral-250 hover:bg-neutral-850"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Follow Creators</span>
                </button>
                <button
                  onClick={() => setSoundHubTab("music")}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    soundHubTab === "music"
                      ? "bg-rose-600 text-white shadow-md shadow-rose-950/20"
                      : "text-neutral-400 hover:text-neutral-250 hover:bg-neutral-850"
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>Musician Soundtracks</span>
                </button>
              </div>

              {/* Content Panel Scroll Area */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 min-h-0 min-w-0">
                {soundHubTab === "creators" ? (
                  <div className="space-y-2.5">
                    <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-[10px] text-indigo-300 leading-relaxed font-semibold">
                      🤝 <strong>Follow Network Engine:</strong> Connect with innovative creators. Following updates their video clip lists inside your dedicated <strong>"Following"</strong> and <strong>"Friends"</strong> tabs instantly.
                    </div>
                    
                    <div className="grid grid-cols-1 gap-2">
                      {(Array.from(new Set(clips.map(c => c.authorName))) as string[]).map((authorName) => {
                        const creatorClips = clips.filter(c => c.authorName === authorName);
                        const isFollowing = creatorClips[0]?.isFollowingAuthor || false;
                        const mainClip = creatorClips[0];
                        const followerEstimate = (creatorClips.length * 3 + authorName.length) * 1150 + 2450;
                        
                        return (
                          <div 
                            key={`hub-creator-${authorName}`}
                            className="p-3 bg-neutral-900/60 border border-neutral-850 hover:border-neutral-750 rounded-2xl flex items-center justify-between gap-3 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-550 to-pink-600 p-0.5 flex items-center justify-center text-white text-xs font-black select-none uppercase">
                                <div className="w-full h-full rounded-full bg-neutral-950 flex items-center justify-center">
                                  {authorName.slice(0, 2)}
                                </div>
                              </div>
                              <div className="text-left">
                                <h5 className="font-extrabold text-[11px] text-neutral-100 flex items-center gap-1.5">
                                  @{authorName}
                                  {creatorClips.length > 1 && (
                                    <span className="p-0.5 px-1.5 bg-rose-500/10 text-rose-450 border border-rose-500/20 text-[8px] font-black uppercase rounded">
                                      PRO
                                    </span>
                                  )}
                                </h5>
                                <p className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider">
                                  {followerEstimate.toLocaleString()} followers • {creatorClips.length} Reels
                                </p>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => {
                                if (mainClip) {
                                  handleFollowToggle(mainClip.id);
                                  addTemporarySuccessToast(
                                    isFollowing 
                                      ? `Unfollowed @${authorName}.` 
                                      : `Successfully followed @${authorName}! 🎉✨`
                                  );
                                }
                              }}
                              className={`p-1.5 px-4 rounded-xl text-[9px] uppercase font-bold tracking-widest cursor-pointer transition-colors border ${
                                isFollowing
                                  ? "bg-transparent border-neutral-700 text-neutral-450 hover:text-white hover:border-rose-500"
                                  : "bg-rose-600 border-rose-700 text-white hover:bg-rose-500 hover:scale-103"
                              }`}
                            >
                              {isFollowing ? "Following" : "+ Follow"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-[10px] text-rose-350 leading-relaxed font-semibold">
                      ⚡ <strong>Soundtrack Wave Synthesizer:</strong> Tap preview to hear high-fidelity synthesized musical sound waves, and apply sounds to currently playing video loops on TikTok Reels.
                    </div>

                    <div className="space-y-2">
                      {TIKTOK_MUSIC_CATALOG.map((track) => {
                        const isCurrentlyPlaying = currentlyPreviewingSound === track.id;
                        const isAppliedOnActive = activeClip && appliedSounds[activeClip.id]?.previewId === track.id;
                        
                        return (
                          <div
                            key={track.id}
                            className={`p-3 rounded-2xl border transition-all duration-150 flex items-center justify-between gap-3 ${
                              isAppliedOnActive 
                                ? "bg-rose-500/5 border-rose-500/40 shadow-md"
                                : "bg-neutral-900/60 border-neutral-850 hover:border-neutral-750"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isCurrentlyPlaying) {
                                    setCurrentlyPreviewingSound(null);
                                  } else {
                                    setCurrentlyPreviewingSound(track.id);
                                    playSynthesizerSfx(track.id);
                                  }
                                }}
                                className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer shadow-md ${
                                  isCurrentlyPlaying
                                    ? "bg-rose-500 text-white animate-pulse"
                                    : "bg-neutral-900 border border-neutral-800 text-rose-450 hover:text-rose-400"
                                }`}
                                title="Preview Track Sound"
                              >
                                {isCurrentlyPlaying ? (
                                  <span className="flex gap-0.5 items-end justify-center h-3 w-4">
                                    <span className="w-0.5 h-3 bg-white origin-bottom animate-soundwave1 rounded-full shrink-0" />
                                    <span className="w-0.5 h-1.5 bg-white origin-bottom animate-soundwave2 rounded-full shrink-0" />
                                    <span className="w-0.5 h-2.5 bg-white origin-bottom animate-soundwave3 rounded-full shrink-0" />
                                  </span>
                                ) : (
                                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                                )}
                              </button>
                              
                              <div className="text-left">
                                <h5 className={`font-black text-[11px] uppercase tracking-wide leading-none ${
                                  isAppliedOnActive ? "text-rose-400" : "text-neutral-100"
                                }`}>
                                  {track.title}
                                </h5>
                                <p className="text-[10px] text-neutral-500 font-bold mt-1 uppercase tracking-wider">
                                  {track.artist} • <span className="text-indigo-400">{track.genre}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {activeClip ? (
                                <button
                                  type="button"
                                  onClick={() => handleApplySound(activeClip.id, track)}
                                  className={`p-1.5 px-3 rounded-xl text-[9px] uppercase font-black tracking-widest cursor-pointer transition-colors border ${
                                    isAppliedOnActive
                                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 cursor-default"
                                      : "bg-indigo-650 hover:bg-indigo-550 border-indigo-700 text-white hover:scale-103"
                                  }`}
                                  disabled={isAppliedOnActive}
                                >
                                  {isAppliedOnActive ? "Applied" : "Use Sound"}
                                </button>
                              ) : (
                                <span className="text-[8px] text-neutral-550 font-bold uppercase">No active reel</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-neutral-900 flex justify-end gap-2 shrink-0 mt-4">
                <button
                  type="button"
                  onClick={() => setIsSoundHubOpen(false)}
                  className="bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-300 hover:text-white p-2.5 px-5 rounded-2xl text-[9px] uppercase font-black tracking-widest transition-all cursor-pointer"
                >
                  Close Hub
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Content Report Modal */}
      <AnimatePresence>
        {reportOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setReportOpen(false)}
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="w-full max-w-md bg-neutral-950 border border-neutral-850 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-neutral-900 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-rose-500/10 rounded-xl border border-rose-500/35 text-rose-400">
                    <Flag className="w-4 h-4 fill-rose-500/10" />
                  </div>
                  <div>
                    <h4 className="font-black text-xs text-neutral-100 uppercase tracking-widest">Report Content</h4>
                    <p className="text-[10px] text-neutral-500">Select a reason to help us keep Nexus safe</p>
                  </div>
                </div>
                <button
                  onClick={() => setReportOpen(false)}
                  className="p-1 rounded-lg bg-neutral-900 hover:bg-neutral-805 text-neutral-450 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Content */}
              {reportSuccess ? (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-12 h-12 bg-rose-500/10 border-2 border-rose-500 rounded-full flex items-center justify-center text-rose-400 relative">
                    <Check className="w-6 h-6 stroke-[3.5]" />
                    <div className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-20" />
                  </div>
                  <div>
                    <h5 className="font-black text-rose-400 text-[11px] uppercase tracking-widest">Report Submitted Successfully</h5>
                    <p className="text-[10px] text-neutral-400 font-medium leading-relaxed max-w-xs mt-1.5 mx-auto">
                      Our integrity operations officers have received your alert. We will analyze the flagged stream within 24 hours. Privacy is respected.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-4">
                  {/* Choice Buttons Grid */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-wider text-neutral-450 block mb-1">Reason for report</label>
                    <div className="grid grid-cols-1 gap-1.5 h-48 overflow-y-auto pr-1 scrollbar-thin">
                      {[
                        { key: "inappropriate", label: "Inappropriate or sensitive content" },
                        { key: "spam", label: "Spam, fraud, or phishing" },
                        { key: "harassment", label: "Harassment, hate speech, or abuse" },
                        { key: "copyright", label: "Intellectual property infringement" },
                        { key: "violence", label: "Violence, self-harm, or dangerous actors" },
                        { key: "other", label: "Algorithm gaming or low quality" }
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setSelectedReportReason(item.label)}
                          className={`w-full text-left p-3 rounded-xl border text-[10px] font-bold uppercase tracking-wider flex items-center justify-between cursor-pointer transition-all duration-150 ${
                            selectedReportReason === item.label
                              ? "bg-rose-500/10 border-rose-550 text-rose-400 font-extrabold shadow-sm"
                              : "bg-neutral-900/60 border-neutral-850 hover:border-neutral-750 text-neutral-350 hover:text-neutral-100"
                          }`}
                        >
                          <span>{item.label}</span>
                          {selectedReportReason === item.label && (
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comments textarea */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] font-black uppercase tracking-wider text-neutral-450 block">Additional Context (Optional)</label>
                      <span className="text-[8px] text-neutral-600 font-bold uppercase">Max 200 chars</span>
                    </div>
                    <textarea
                      maxLength={200}
                      placeholder="Add helpful timelines or specific details to speed up our screening..."
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      className="w-full h-16 bg-neutral-950 border border-neutral-850 rounded-xl p-3 text-[10px] font-medium text-neutral-200 focus:border-rose-600 outline-none placeholder-neutral-650 resize-none transition-colors"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center gap-2 pt-2 border-t border-neutral-900/85">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="flex-1 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-350 hover:text-white py-2 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!selectedReportReason}
                      className="flex-1 bg-rose-600 hover:bg-rose-500 disabled:opacity-20 text-white py-2 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer shadow-md shadow-rose-950/25 flex items-center justify-center gap-1"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Submit Report</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Settings, Sign Up, Privacy Policy and Data Deletion Drawer overlay */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-end sm:items-center justify-end">
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setIsSettingsOpen(false)}
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="w-full sm:max-w-md bg-neutral-950 border-t sm:border-l border-neutral-800 h-[85vh] sm:h-full z-10 flex flex-col relative shadow-2xl rounded-t-3xl sm:rounded-none overflow-hidden"
            >
              {/* Drawer header */}
              <div className="p-4.5 border-b border-neutral-800/85 bg-neutral-900/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-500/10 rounded-xl border border-indigo-500/30 text-indigo-400">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[12px] text-neutral-100 uppercase tracking-wider">Settings & Privacy Zone</h4>
                    <p className="text-[10px] text-neutral-500 font-medium">Verify account, manage GDPR & termination</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1 px-[2px] rounded-lg bg-neutral-900 hover:bg-neutral-850 text-neutral-450 hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4.5 space-y-6">
                
                {/* SECTION A: SIGN UP / SECURE REGISTRATION */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-indigo-400">
                    <Key className="w-3.5 h-3.5" />
                    <h5 className="text-[10.5px] font-black uppercase tracking-widest text-neutral-300">Identity & Secure Sign-Up</h5>
                  </div>
                  
                  {isRegistered ? (
                    <div className="p-4 bg-indigo-950/20 rounded-2xl border border-indigo-500/20 space-y-3 shadow-inner">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">Verified Account Status</span>
                          <span className="text-[11px] font-medium text-neutral-300 block font-mono pr-2 truncate">
                            {registeredEmail.slice(0, 3)}••••@ {registeredEmail.split("@")[1]}
                          </span>
                        </div>
                      </div>
                      <div className="text-[9px] text-neutral-500 leading-relaxed">
                        Your device is registered under this email. All vertical drafts, reels streams, and co-host signatures are officially sealed in persistent cloud sandboxing.
                      </div>
                      <div className="pt-1">
                        <button
                          onClick={() => {
                            localStorage.removeItem("nexus_registered");
                            localStorage.removeItem("nexus_registered_email");
                            setIsRegistered(false);
                            setRegisteredEmail("");
                            addTemporarySuccessToast("Signed out of secure sandbox session. 🛡️");
                          }}
                          className="p-1.5 px-3 bg-neutral-900 hover:bg-red-950/20 text-neutral-450 hover:text-red-400 rounded-lg border border-neutral-800 text-[10px] font-bold transition-all cursor-pointer"
                        >
                          Sign Out Session
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSignUpSubmit} className="p-4 bg-neutral-900/40 rounded-2xl border border-neutral-850 space-y-3 shadow-inner">
                      <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest block mb-1">Fill credentials to authorize your device</span>
                      
                      {signUpError && (
                        <div className="p-2 px-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[9.5px] font-bold">
                          ⚠️ {signUpError}
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[8.5px] font-black uppercase text-neutral-400 tracking-wider block">Email Address</label>
                        <input 
                          type="email"
                          required
                          placeholder="yourname@domain.com"
                          value={signUpEmail}
                          onChange={(e) => setSignUpEmail(e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-3 py-2 text-[11px] font-medium text-neutral-200 outline-none focus:border-indigo-500 placeholder-neutral-650 transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] font-black uppercase text-neutral-400 tracking-wider block">Secure Password</label>
                        <input 
                          type="password"
                          required
                          placeholder="••••••••"
                          value={signUpPassword}
                          onChange={(e) => setSignUpPassword(e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-3 py-2 text-[11px] font-medium text-neutral-200 outline-none focus:border-indigo-500 placeholder-neutral-650 transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] font-black uppercase text-neutral-400 tracking-wider block">Confirm Password</label>
                        <input 
                          type="password"
                          required
                          placeholder="••••••••"
                          value={signUpConfirm}
                          onChange={(e) => setSignUpConfirm(e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-3 py-2 text-[11px] font-medium text-neutral-200 outline-none focus:border-indigo-500 placeholder-neutral-650 transition-colors"
                        />
                      </div>

                      <label className="flex items-start gap-2 pt-1.5 cursor-pointer selection:bg-transparent">
                        <input 
                          type="checkbox"
                          checked={signUpAgreement}
                          onChange={(e) => setSignUpAgreement(e.target.checked)}
                          className="mt-0.5 accent-indigo-500 rounded border-neutral-800"
                        />
                        <span className="text-[9px] text-neutral-450 leading-relaxed">
                          I consent to the compilation of local telemetry and agree to the GDPR privacy disclosure guidelines listed below.
                        </span>
                      </label>

                      <button
                        type="submit"
                        className="w-full mt-2 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl py-2 font-extrabold text-[10.5px] uppercase tracking-wider cursor-pointer shadow-md shadow-indigo-650/10 transition-all active:scale-98"
                      >
                        Create Secured Profile
                      </button>
                    </form>
                  )}
                </div>

                {/* SECTION B: PRIVACY SETTINGS & GDPR INFORMATION */}
                <div className="space-y-3.5">
                  <div className="flex items-center gap-1.5 text-indigo-400">
                    <Shield className="w-3.5 h-3.5" />
                    <h5 className="text-[10.5px] font-black uppercase tracking-widest text-neutral-300">Privacy Safeguards & GDPR</h5>
                  </div>
                  
                  <div className="p-4 bg-neutral-900/40 rounded-2xl border border-neutral-850 space-y-4 shadow-inner">
                    
                    {/* Privacy toggle controls */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-extrabold text-neutral-150 block">Private Profile Lock</span>
                          <span className="text-[8.5px] text-neutral-500 block mt-0.5 leading-relaxed">Hide your uploads from global searches and feed algorithms</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={isPrivateAccount}
                            onChange={(e) => {
                              const v = e.target.checked;
                              setIsPrivateAccount(v);
                              localStorage.setItem("nexus_privacy_private", String(v));
                              addTemporarySuccessToast(v ? "Private Account mode active." : "Public Account mode active.");
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-8 h-4.5 bg-neutral-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-500 peer-checked:after:bg-indigo-400 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-indigo-950/40 border border-neutral-800" />
                        </label>
                      </div>

                      <div className="w-full h-px bg-neutral-850/60" />

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-extrabold text-neutral-150 block">Personalized Algorithm Feed</span>
                          <span className="text-[8.5px] text-neutral-500 block mt-0.5 leading-relaxed">Suggest relevant creators based on your history</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={allowPersonalization}
                            onChange={(e) => {
                              const v = e.target.checked;
                              setAllowPersonalization(v);
                              localStorage.setItem("nexus_privacy_personal", String(v));
                              addTemporarySuccessToast(v ? "Personalized recommendations enabled." : "Generic system sorting active.");
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-8 h-4.5 bg-neutral-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-500 peer-checked:after:bg-indigo-400 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-indigo-950/40 border border-neutral-800" />
                        </label>
                      </div>
                    </div>

                    {/* GDPR text segment */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[8.5px] font-black uppercase text-neutral-400 tracking-wider block">Official GDPR Privacy Disclosure Policy</span>
                      <div className="h-20 bg-neutral-950 border border-neutral-850 rounded-xl p-2.5 overflow-y-auto text-[8px] text-neutral-500 font-mono font-medium leading-relaxed shadow-inner scrollbar-thin">
                        (a) RIGHT TO BE FORGOTTEN: You retain absolute ownership of all generated records. All uploaded frames, comments, co-host room session coordinates, and like marks are cached entirely in client-side localStorage. You can execute complete purge requests via our "Danger Zone" module.<br/><br/>
                        (b) DECENTRALIZED DATA SHIELD: Pixel telemetry remains protected on your sandboxed device workspace. No background tracking packages or unrequested marketing algorithms analyze your actions. Contact user support via direct workspace request.
                      </div>
                    </div>

                  </div>
                </div>

                {/* SECTION C: DANGER ZONE & ACCOUNT DELETION */}
                <div className="space-y-3.5">
                  <div className="flex items-center gap-1.5 text-rose-500">
                    <Trash2 className="w-3.5 h-3.5" />
                    <h5 className="text-[10.5px] font-black uppercase tracking-widest text-rose-500">Danger Zone</h5>
                  </div>
                  
                  <div className="p-4 bg-rose-950/5 border border-rose-500/15 rounded-2xl space-y-3.5 shadow-inner">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-rose-450 block">Permanently Purge & Delete Account</span>
                      <span className="text-[8.5px] text-neutral-550 block mt-0.5 leading-relaxed">
                        This command instantly deletes your verified username, deletes all uploaded reels, cleans up friend connections, resets drafts, and purges browser memory cache files.
                      </span>
                    </div>

                    <form onSubmit={handleAccountDeletion} className="space-y-3 pt-1">
                      {deleteError && (
                        <div className="p-2 px-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[9px] font-bold">
                          ⚠️ {deleteError}
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase text-rose-400 tracking-widest block">Type DELETE_NEXUS below to authenticate deletion:</label>
                        <input 
                          type="text"
                          required
                          placeholder="DELETE_NEXUS"
                          value={deleteConfirmationText}
                          onChange={(e) => setDeleteConfirmationText(e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-3 py-2 text-[10px] font-mono text-center text-rose-450 outline-none focus:border-rose-600 font-bold tracking-wider placeholder-rose-950 transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={deleteConfirmationText !== "DELETE_NEXUS" || isDeletingProgress}
                        className="w-full bg-rose-650 hover:bg-rose-600 disabled:opacity-20 text-white rounded-xl py-2 font-black text-[10px] uppercase tracking-wider cursor-pointer shadow-md shadow-rose-950/25 transition-all flex items-center justify-center gap-1.5 duration-150"
                      >
                        {isDeletingProgress ? (
                          <>
                            <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                            <span>Purging local system databases...</span>
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Deconstruct & Erase Account</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1. Comments slide-up / overlay Drawer */}
      <AnimatePresence>
        {commentOpen && activeClip && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-end">
            <div 
              className="absolute inset-0 cursor-pointer"
              onClick={() => setCommentOpen(false)}
            />
            
            <motion.div
              initial={{ y: "100%", x: 0 }}
              animate={{ y: 0, x: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="w-full sm:max-w-md bg-neutral-900 border-t sm:border-l border-neutral-800 h-[65vh] sm:h-full z-10 flex flex-col relative shadow-2xl rounded-t-3xl sm:rounded-none"
            >
              {/* Drawer header */}
              <div className="p-4.5 border-b border-neutral-800/80 bg-neutral-950/40 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-xs text-neutral-100">Clip Feed Comments</h4>
                  <p className="text-[10px] text-neutral-500 font-medium">
                    Discussing this post with {activeClip.comments.length} highlights
                  </p>
                </div>
                <button
                  onClick={() => setCommentOpen(false)}
                  className="p-1 px-[7px] rounded-lg bg-neutral-850 hover:bg-neutral-800 text-neutral-450 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comments scroll items container */}
              <div className="flex-1 overflow-y-auto p-4.5 space-y-4 min-h-0 bg-neutral-900/45">
                {activeClip.comments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center py-14 text-neutral-500 gap-2.5">
                    <MessageCircle className="w-10 h-10 text-neutral-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-450">No comments yet</p>
                      <p className="text-[10px] text-neutral-550 mt-1">Be the very first contributor to start a discussion here.</p>
                    </div>
                  </div>
                ) : (
                  activeClip.comments.map((comm) => (
                    <div key={comm.id} className="flex gap-3 items-start border-b border-neutral-900 pb-3 last:border-0 last:pb-0">
                      <div className="w-7 h-7 rounded-full bg-neutral-950 border border-neutral-800 text-[10px] font-bold text-indigo-400 flex items-center justify-center shrink-0 uppercase shadow-inner">
                        {comm.userName ? comm.userName.substring(0, 2) : "AN"}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-neutral-200">@{comm.userName}</span>
                          <span className="text-[9px] text-neutral-600">
                            {new Date(comm.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-350 pr-4 mt-0.5 leading-relaxed break-words">
                          {comm.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add comment input form */}
              <form onSubmit={handleSendComment} className="p-4 border-t border-neutral-800/80 bg-neutral-950/20 flex gap-2">
                <input
                  type="text"
                  required
                  maxLength={150}
                  placeholder="Post comments publicly on post..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="flex-1 bg-neutral-950 border border-neutral-850 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500 font-medium text-neutral-100 placeholder-neutral-600 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim()}
                  className="p-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-xl flex items-center justify-center shadow-md cursor-pointer transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Upfront Search popup overlay modal */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col p-6 space-y-4"
            >
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-xs text-neutral-100 uppercase tracking-widest flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-indigo-400" /> Upfront Search Clips
                </h4>
                <button
                  onClick={() => setSearchOpen(false)}
                  className="p-1 px-[7px] bg-neutral-950 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Type #hashtag or creator name..."
                  autoFocus
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setAppliedSearch(searchInput);
                      setSearchOpen(false);
                      setActiveBottomTab("home");
                    }
                  }}
                  className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 font-bold text-xs pl-10 text-neutral-200 placeholder-neutral-600"
                />
                <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
              </div>

              <div>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block mb-2">Recent Hot keywords</p>
                <div className="flex flex-wrap gap-2">
                  {["#astrophotography", "#programming", "#nature", "#meditation", "@DevJordan", "surf"].map((hot) => (
                    <button
                      key={hot}
                      onClick={() => {
                        setSearchInput(hot);
                        setAppliedSearch(hot);
                        setSearchOpen(false);
                        setActiveBottomTab("home");
                      }}
                      className="p-1.5 px-3 bg-neutral-950 hover:bg-neutral-800/80 text-neutral-250 hover:text-white rounded-xl border border-neutral-800 text-[10px] font-bold transition-all cursor-pointer"
                    >
                      {hot}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setAppliedSearch(searchInput);
                  setSearchOpen(false);
                  setActiveBottomTab("home");
                }}
                disabled={!searchInput.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-550 disabled:opacity-40 text-white rounded-xl py-2.5 font-bold text-xs shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                Scan content indexes
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Upload Clip Modal */}
      <AnimatePresence>
        {uploadOpen && (
          <UploadModal
            onClose={() => setUploadOpen(false)}
            onUpload={handleNewUpload}
            userName={nickname}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
