import { useState, useEffect, useRef, useCallback } from "react";
import { ChatMessage, PeerParticipant, SignalData, SocketMessage } from "../types";

export function useWebRTC(
  name: string,
  roomId: string,
  preMuted: boolean,
  preCamOff: boolean,
  onDisconnect: () => void
) {
  // Client identifiers
  const [peerId] = useState(() => `peer-${Math.random().toString(36).substr(2, 9)}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [participants, setParticipants] = useState<PeerParticipant[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [reactions, setReactions] = useState<{ id: string; peerId: string; emoji: string; createdAt: number }[]>([]);

  // Local media states
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(preMuted);
  const [isCameraOff, setIsCameraOff] = useState(preCamOff);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Remote streams maps
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());

  // WebSockets and peer connection refs
  const socketRef = useRef<WebSocket | null>(null);
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidates = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const screenStreamRef = useRef<MediaStream | null>(null);

  // Quick helper to send standard socket messages
  const sendSocketMessage = useCallback((type: string, payload: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  // Clean WebRTC connections for a single peer
  const closePeerConnection = useCallback((targetPeerId: string) => {
    const pc = peerConnections.current.get(targetPeerId);
    if (pc) {
      pc.close();
      peerConnections.current.delete(targetPeerId);
    }
    pendingCandidates.current.delete(targetPeerId);
    setRemoteStreams((prev) => {
      const newMap = new Map(prev);
      newMap.delete(targetPeerId);
      return newMap;
    });
  }, []);

  // Initialize fresh WebRTC signaling connections as initiator or responder
  const createPeerConnection = useCallback(
    async (targetPeerId: string, isInitiator: boolean) => {
      // Avoid duplicate initializations
      if (peerConnections.current.has(targetPeerId)) {
        return peerConnections.current.get(targetPeerId)!;
      }

      console.log(`Creating PeerConnection for ${targetPeerId}, initiator: ${isInitiator}`);

      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      });

      peerConnections.current.set(targetPeerId, pc);

      // Add local streams
      const activeStream = screenStreamRef.current || localStreamRef.current;
      if (activeStream) {
        activeStream.getTracks().forEach((track) => {
          pc.addTrack(track, activeStream);
        });
      }

      // Handle generated ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSocketMessage("signal", {
            toPeerId: targetPeerId,
            signal: { type: "candidate", candidate: event.candidate },
          });
        }
      };

      // Handle receiving remote tracks
      pc.ontrack = (event) => {
        console.log(`Received track from peer: ${targetPeerId}`, event.streams);
        const remoteStream = event.streams[0];
        setRemoteStreams((prev) => {
          const newMap = new Map(prev);
          newMap.set(targetPeerId, remoteStream);
          return newMap;
        });
      };

      pc.onconnectionstatechange = () => {
        console.log(`PeerConnection state with ${targetPeerId} changed: ${pc.connectionState}`);
        if (
          pc.connectionState === "disconnected" ||
          pc.connectionState === "failed" ||
          pc.connectionState === "closed"
        ) {
          closePeerConnection(targetPeerId);
        }
      };

      // Apply queued ICE candidates that arrived before PC construction
      const queued = pendingCandidates.current.get(targetPeerId) || [];
      for (const candidate of queued) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error("Error applying queued ICE candidate:", e);
        }
      }
      pendingCandidates.current.delete(targetPeerId);

      // Perform negotiation
      if (isInitiator) {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          sendSocketMessage("signal", {
            toPeerId: targetPeerId,
            signal: { type: "offer", sdp: offer.sdp },
          });
        } catch (err) {
          console.error("Error creating WebRTC offer:", err);
        }
      }

      return pc;
    },
    [sendSocketMessage, closePeerConnection]
  );

  // Initialize media streams and Websocket connections upon joining
  useEffect(() => {
    let active = true;

    async function initUserMediaAndSignaling() {
      try {
        // 1. Aquire microphone and camera feed
        console.log("Acquiring media devices streams...");
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true,
        });

        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStreamRef.current = stream;
        setLocalStream(stream);

        // Apply pre-join video & audio settings directly to streams
        stream.getAudioTracks().forEach((track) => {
          track.enabled = !preMuted;
        });
        stream.getVideoTracks().forEach((track) => {
          track.enabled = !preCamOff;
        });

        // 2. Set up WebSocket connection under target host proxy context
        const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${wsProtocol}//${window.location.host}`;
        console.log(`Connecting to signaling WebSocket service: ${wsUrl}`);

        const socket = new WebSocket(wsUrl);
        socketRef.current = socket;

        socket.onopen = () => {
          console.log("WebSocket connection established. Sending join-room packet.");
          // Send join room request
          socket.send(
            JSON.stringify({
              type: "join-room",
              payload: { roomId, peerId, name },
            })
          );

          // Update server with pre-selected mute/video options
          socket.send(
            JSON.stringify({
              type: "update-my-state",
              payload: { isMuted: preMuted, isCameraOff: preCamOff },
            })
          );
        };

        socket.onmessage = async (event) => {
          try {
            const data = JSON.parse(event.data);
            const { type, payload } = data;

            switch (type) {
              case "room-users": {
                // We are the newcomers, receiving list of existing room peers
                const { users } = payload as { users: PeerParticipant[] };
                console.log("Discovered existing peers in the room list:", users);
                setParticipants(users);

                // Assign Host indicator if we are first
                if (users.length === 0) {
                  setIsHost(true);
                }

                // As newcomer (initiator), create peer connections and send offer to everyone already present
                for (const user of users) {
                  await createPeerConnection(user.peerId, true);
                }
                break;
              }

              case "peer-joined": {
                const { user } = payload as { user: PeerParticipant };
                console.log(`New peer joined the call: ${user.name} (${user.peerId})`);

                // Prevent dynamic duplicate additions
                setParticipants((prev) => {
                  if (prev.some((p) => p.peerId === user.peerId)) return prev;
                  return [...prev, user];
                });
                break;
              }

              case "peer-state-updated": {
                const updated = payload as {
                  peerId: string;
                  isMuted: boolean;
                  isCameraOff: boolean;
                  isScreenSharing: boolean;
                  isHost?: boolean;
                };

                // Track if host state changed as well
                if (updated.peerId === peerId) {
                  if (typeof updated.isHost === "boolean") {
                    setIsHost(updated.isHost);
                  }
                } else {
                  setParticipants((prev) =>
                    prev.map((p) =>
                      p.peerId === updated.peerId
                        ? {
                            ...p,
                            isMuted: updated.isMuted,
                            isCameraOff: updated.isCameraOff,
                            isScreenSharing: updated.isScreenSharing,
                            isHost: typeof updated.isHost === "boolean" ? updated.isHost : p.isHost,
                          }
                        : p
                    )
                  );
                }
                break;
              }

              case "peer-disconnected": {
                const { peerId: disconnectedId } = payload as { peerId: string };
                console.log(`Peer left our room: ${disconnectedId}`);
                closePeerConnection(disconnectedId);
                setParticipants((prev) => prev.filter((p) => p.peerId !== disconnectedId));
                break;
              }

              case "signal": {
                const { fromPeerId, signal } = payload as {
                  fromPeerId: string;
                  signal: SignalData;
                };

                if (signal.type === "offer") {
                  // We act as responder: handle WebRTC Offer
                  const pc = await createPeerConnection(fromPeerId, false);
                  await pc.setRemoteDescription(new RTCSessionDescription({ type: "offer", sdp: signal.sdp }));
                  const answer = await pc.createAnswer();
                  await pc.setLocalDescription(answer);

                  sendSocketMessage("signal", {
                    toPeerId: fromPeerId,
                    signal: { type: "answer", sdp: answer.sdp },
                  });
                } else if (signal.type === "answer") {
                  // Apply Answer description to WebRTC
                  const pc = peerConnections.current.get(fromPeerId);
                  if (pc) {
                    await pc.setRemoteDescription(new RTCSessionDescription({ type: "answer", sdp: signal.sdp }));
                  }
                } else if (signal.type === "candidate") {
                  // Add ICE Candidate
                  const pc = peerConnections.current.get(fromPeerId);
                  if (pc) {
                    await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
                  } else {
                    // Queue for safety if PC not created yet
                    if (!pendingCandidates.current.has(fromPeerId)) {
                      pendingCandidates.current.set(fromPeerId, []);
                    }
                    pendingCandidates.current.get(fromPeerId)!.push(signal.candidate);
                  }
                }
                break;
              }

              case "chat-message": {
                setMessages((prev) => [...prev, payload]);
                break;
              }

              case "reaction-triggered": {
                const { peerId: rxPeerId, emoji, id } = payload as { peerId: string; emoji: string; id: string };
                setReactions((prev) => [...prev, { id, peerId: rxPeerId, emoji, createdAt: Date.now() }]);
                // Auto-dispose the reaction after 3.2 seconds
                setTimeout(() => {
                  setReactions((prev) => prev.filter((r) => r.id !== id));
                }, 3200);
                break;
              }

              default:
                console.warn(`Unrecognized socket message: ${type}`);
            }
          } catch (e) {
            console.error("Error processing incoming WebSocket message:", e);
          }
        };

        socket.onclose = () => {
          console.warn("Signaling socket server connection closed.");
          onDisconnect();
        };

        socket.onerror = (err) => {
          console.error("Signaling socket server generated error:", err);
          onDisconnect();
        };
      } catch (err) {
        console.error("Media permission request failed or was rejected:", err);
        alert("Failed to access camera/mic. Please allow permission to join the group call.");
        onDisconnect();
      }
    }

    initUserMediaAndSignaling();

    // Cleanup hook states
    return () => {
      active = false;
      console.log("Cleaning up useWebRTC hook and terminating states...");

      // Stop all local tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
      }

      // Close all peer connections
      peerConnections.current.forEach((pc) => pc.close());
      peerConnections.current.clear();

      // Shutdown socket channel
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [name, roomId, createPeerConnection, sendSocketMessage, closePeerConnection, onDisconnect]);

  // Handle Mute/Unmute toggle
  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const targetState = !isMuted;
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !targetState;
      });
      setIsMuted(targetState);
      sendSocketMessage("update-my-state", { isMuted: targetState });
    }
  }, [isMuted, sendSocketMessage]);

  // Handle Camera active/paused toggle
  const toggleCamera = useCallback(() => {
    if (localStreamRef.current) {
      const targetState = !isCameraOff;
      localStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !targetState;
      });
      setIsCameraOff(targetState);
      sendSocketMessage("update-my-state", { isCameraOff: targetState });
    }
  }, [isCameraOff, sendSocketMessage]);

  // Handle Screen Sharing toggle
  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      // Disconnect Screen Share and return to Webcam
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
        screenStreamRef.current = null;
      }

      if (localStreamRef.current) {
        const videoTrack = localStreamRef.current.getVideoTracks()[0];
        peerConnections.current.forEach((pc) => {
          const senders = pc.getSenders();
          const videoSender = senders.find((s) => s.track && s.track.kind === "video");
          if (videoSender && videoTrack) {
            videoSender.replaceTrack(videoTrack).catch((err) => {
              console.error("WebWebRTC backup camera replacement failed:", err);
            });
          }
        });
      }

      setIsScreenSharing(false);
      sendSocketMessage("update-my-state", { isScreenSharing: false });
    } else {
      // Initiate Browser display screen capture
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        screenStreamRef.current = screenStream;
        const screenVideoTrack = screenStream.getVideoTracks()[0];

        // Replace track for all established PeerConnections
        peerConnections.current.forEach((pc) => {
          const senders = pc.getSenders();
          const videoSender = senders.find((s) => s.track && s.track.kind === "video");
          if (videoSender && screenVideoTrack) {
            videoSender.replaceTrack(screenVideoTrack).catch((err) => {
              console.error("WebWebRTC screen replacement failed:", err);
            });
          }
        });

        // Track when user hits manual browser "Stop Sharing" bubble
        screenVideoTrack.onended = () => {
          toggleScreenShare(); // turn off screen sharing gracefully
        };

        setIsScreenSharing(true);
        sendSocketMessage("update-my-state", { isScreenSharing: true });
      } catch (err) {
        console.warn("Screen share capture blocked or canceled", err);
      }
    }
  }, [isScreenSharing, sendSocketMessage]);

  // Broadcast text message to room peers
  const sendChatMessage = useCallback(
    (text: string) => {
      sendSocketMessage("send-chat-message", { text });
    },
    [sendSocketMessage]
  );

  // Trigger floating emoji reaction to all room peers
  const sendReaction = useCallback(
    (emoji: string) => {
      sendSocketMessage("send-reaction", { emoji });
    },
    [sendSocketMessage]
  );

  return {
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
  };
}
