/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import WelcomeScreen from "./components/WelcomeScreen";
import MeetingRoom from "./components/MeetingRoom";
import ClipsFeed from "./components/ClipsFeed";
import { Video, Film, Sparkles, Flame } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"meetings" | "clips">("clips");
  const [session, setSession] = useState<{
    status: "lobby" | "room";
    name: string;
    roomId: string;
    preMuted: boolean;
    preCamOff: boolean;
  }>({
    status: "lobby",
    name: localStorage.getItem("nexus_username") || "",
    roomId: "",
    preMuted: false,
    preCamOff: false,
  });

  const handleJoin = (data: {
    name: string;
    roomId: string;
    preMuted: boolean;
    preCamOff: boolean;
  }) => {
    localStorage.setItem("nexus_username", data.name);
    setSession({
      status: "room",
      name: data.name,
      roomId: data.roomId,
      preMuted: data.preMuted,
      preCamOff: data.preCamOff,
    });
  };

  const handleLeave = () => {
    setSession((prev) => ({
      ...prev,
      status: "lobby",
    }));

    // Erase potential URL parameters to prevent auto-joining old channels on fresh refresh
    if (window.history.pushState) {
      const newurl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.pushState({ path: newurl }, "", newurl);
    }
  };

  return (
    <main className="w-full h-full min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Global Header - only shown in Lobby mode to guarantee full grid space to active videocalls */}
      {session.status === "lobby" && (
        <header className="w-full border-b border-neutral-900 bg-neutral-950/60 backdrop-blur-xl px-5 py-4 flex items-center justify-between shrink-0 z-40 select-none">
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-550 to-indigo-700 text-white flex items-center justify-center shadow-lg shadow-indigo-650/15 border border-indigo-500/20">
              <Sparkles className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wider uppercase bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                Nexus
              </h1>
              <span className="text-[9px] font-bold text-indigo-400/90 uppercase tracking-widest block -mt-0.5">
                Social Space
              </span>
            </div>
          </div>

          {/* Primary View Selector Navigation */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-900/80 rounded-2xl border border-neutral-800/60 shadow-inner">
            <button
              id="tab-btn-meetings"
              onClick={() => setActiveTab("meetings")}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "meetings"
                  ? "bg-indigo-600/90 text-white shadow-md border border-indigo-500/25"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Conferences</span>
            </button>
            <button
              id="tab-btn-clips"
              onClick={() => setActiveTab("clips")}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "clips"
                  ? "bg-indigo-600/90 text-white shadow-md border border-indigo-500/25"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Nexus Reels</span>
              <span className="p-0.5 px-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[9px] font-black uppercase rounded-md animate-bounce">
                HOT
              </span>
            </button>
          </div>

          {/* Quick Metrics Badge placeholder */}
          <div className="hidden md:flex items-center gap-3">
            <span className="flex items-center gap-1.5 p-1.5 px-3 bg-neutral-900 border border-neutral-800/80 rounded-xl text-[10px] font-bold text-neutral-450 tracking-wide">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              Active Communities
            </span>
          </div>
        </header>
      )}

      {/* Main View Body */}
      {session.status === "lobby" ? (
        activeTab === "meetings" ? (
          <WelcomeScreen onJoin={handleJoin} />
        ) : (
          <ClipsFeed userName={session.name} />
        )
      ) : (
        <MeetingRoom
          name={session.name}
          roomId={session.roomId}
          preMuted={session.preMuted}
          preCamOff={session.preCamOff}
          onLeave={handleLeave}
        />
      )}
    </main>
  );
}
