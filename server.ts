import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { JoinRoomPayload, PeerParticipant, SignalData, ChatMessage } from "./src/types";

// Keep track of active sockets and room state
// Room ID -> Map of (Peer ID -> { WebSocket, info })
const roomsState = new Map<
  string,
  Map<string, { socket: WebSocket; info: PeerParticipant }>
>();

// WebSocket -> { roomId, peerId } for quick lookup during disconnects
const socketToPeer = new Map<WebSocket, { roomId: string; peerId: string }>();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON request body parser
  app.use(express.json());

  // Simple check API for signaling server health
  app.get("/api/status", (req, res) => {
    const roomsList = Array.from(roomsState.keys()).map((roomId) => {
      const room = roomsState.get(roomId);
      return {
        roomId,
        participantsCount: room ? room.size : 0,
        participants: room
          ? Array.from(room.values()).map((p) => p.info.name)
          : [],
      };
    });
    res.json({
      status: "online",
      activeRoomsCount: roomsState.size,
      activeRooms: roomsList,
    });
  });

  // Create Node HTTP Server
  const server = http.createServer(app);

  // Initialize WebSockets server
  const wss = new WebSocketServer({ noServer: true });

  // Handle upgrade of HTTP connections to WebSocket
  server.on("upgrade", (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });

  // Helper to send typed message safely
  const sendMessage = (ws: WebSocket, type: string, payload: any) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, payload }));
    }
  };

  wss.on("connection", (ws: WebSocket) => {
    console.log("New WebSocket connection established.");

    ws.on("message", (message: string) => {
      try {
        const { type, payload } = JSON.parse(message);

        switch (type) {
          case "join-room": {
            const { roomId, peerId, name } = payload as JoinRoomPayload;

            // Remove peer from existing Room if already registered
            handlePeerDisconnect(ws);

            // Register socket
            socketToPeer.set(ws, { roomId, peerId });

            // Initialize room tracking
            if (!roomsState.has(roomId)) {
              roomsState.set(roomId, new Map());
            }
            const roomPeers = roomsState.get(roomId)!;

            // Check if they are the host (first person in the room)
            const isHost = roomPeers.size === 0;

            const newPeer: PeerParticipant = {
              peerId,
              name,
              isMuted: false,
              isCameraOff: false,
              isScreenSharing: false,
              isHost,
              joinedAt: Date.now(),
            };

            // Save to room state
            roomPeers.set(peerId, { socket: ws, info: newPeer });

            console.log(`Peer "${name}" (${peerId}) joined Room "${roomId}"`);

            // 1. Send other room participants to the newcomer
            const otherPeers = Array.from(roomPeers.values())
              .filter((p) => p.info.peerId !== peerId)
              .map((p) => p.info);

            sendMessage(ws, "room-users", { users: otherPeers });

            // 2. Broadcast the "peer-joined" event to all existing peers in the room
            Array.from(roomPeers.entries()).forEach(([pId, peer]) => {
              if (pId !== peerId) {
                sendMessage(peer.socket, "peer-joined", { user: newPeer });
              }
            });
            break;
          }

          case "signal": {
            const { toPeerId, signal } = payload as {
              toPeerId: string;
              signal: SignalData;
            };
            const peerData = socketToPeer.get(ws);
            if (!peerData) return;

            const { roomId, peerId: fromPeerId } = peerData;
            const roomPeers = roomsState.get(roomId);

            if (roomPeers && roomPeers.has(toPeerId)) {
              const targetPeer = roomPeers.get(toPeerId)!;
              sendMessage(targetPeer.socket, "signal", {
                fromPeerId,
                signal,
              });
            }
            break;
          }

          case "update-my-state": {
            const peerData = socketToPeer.get(ws);
            if (!peerData) return;

            const { roomId, peerId } = peerData;
            const roomPeers = roomsState.get(roomId);
            if (!roomPeers || !roomPeers.has(peerId)) return;

            const peerRecord = roomPeers.get(peerId)!;
            const updates = payload as Partial<PeerParticipant>;

            // Merge updates
            peerRecord.info = {
              ...peerRecord.info,
              ...updates,
            };

            // Broadcast state update to everyone in the room
            Array.from(roomPeers.entries()).forEach(([pId, peer]) => {
              sendMessage(peer.socket, "peer-state-updated", {
                peerId,
                isMuted: peerRecord.info.isMuted,
                isCameraOff: peerRecord.info.isCameraOff,
                isScreenSharing: peerRecord.info.isScreenSharing,
              });
            });
            break;
          }

          case "send-chat-message": {
            const peerData = socketToPeer.get(ws);
            if (!peerData) return;

            const { roomId, peerId } = peerData;
            const roomPeers = roomsState.get(roomId);
            if (!roomPeers || !roomPeers.has(peerId)) return;

            const sender = roomPeers.get(peerId)!.info;
            const { text } = payload as { text: string };

            const chatMsg: ChatMessage = {
              id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              senderId: peerId,
              senderName: sender.name,
              text,
              timestamp: Date.now(),
            };

            // Broadcast rich ChatMessage to everyone in the room (including sender)
            Array.from(roomPeers.values()).forEach((peer) => {
              sendMessage(peer.socket, "chat-message", chatMsg);
            });
            break;
          }

          case "send-reaction": {
            const peerData = socketToPeer.get(ws);
            if (!peerData) return;

            const { roomId, peerId } = peerData;
            const roomPeers = roomsState.get(roomId);
            if (!roomPeers || !roomPeers.has(peerId)) return;

            const { emoji } = payload as { emoji: string };

            // Broadcast reaction to everyone in the room (including sender)
            Array.from(roomPeers.values()).forEach((peer) => {
              sendMessage(peer.socket, "reaction-triggered", {
                peerId,
                emoji,
                id: `reaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              });
            });
            break;
          }

          default:
            console.warn(`Unhandled signal: ${type}`);
        }
      } catch (err) {
        console.error("Error processing WebSocket message:", err);
      }
    });

    ws.on("close", () => {
      console.log("WebSocket connection closed.");
      handlePeerDisconnect(ws);
    });

    ws.on("error", (err) => {
      console.error("WebSocket socket error:", err);
      handlePeerDisconnect(ws);
    });
  });

  const handlePeerDisconnect = (ws: WebSocket) => {
    const peerData = socketToPeer.get(ws);
    if (!peerData) return;

    const { roomId, peerId } = peerData;
    socketToPeer.delete(ws);

    const roomPeers = roomsState.get(roomId);
    if (roomPeers) {
      if (roomPeers.has(peerId)) {
        const deletedPeer = roomPeers.get(peerId)!;
        roomPeers.delete(peerId);
        console.log(`Peer "${deletedPeer.info.name}" (${peerId}) disconnected.`);

        // Broadcast peer-disconnected to remaining peers
        Array.from(roomPeers.values()).forEach((peer) => {
          sendMessage(peer.socket, "peer-disconnected", { peerId });
        });
      }

      // If room is empty, clean it up
      if (roomPeers.size === 0) {
        roomsState.delete(roomId);
        console.log(`Room "${roomId}" is empty. Cleaned up room.`);
      } else {
        // If the host disconnected, assign the host role to another random remaining participant
        const hasHost = Array.from(roomPeers.values()).some((p) => p.info.isHost);
        if (!hasHost) {
          const firstRemaining = Array.from(roomPeers.values())[0];
          if (firstRemaining) {
            firstRemaining.info.isHost = true;
            // Broadcast states
            Array.from(roomPeers.values()).forEach((peer) => {
              sendMessage(peer.socket, "peer-state-updated", {
                peerId: firstRemaining.info.peerId,
                isMuted: firstRemaining.info.isMuted,
                isCameraOff: firstRemaining.info.isCameraOff,
                isScreenSharing: firstRemaining.info.isScreenSharing,
                isHost: true,
              });
            });
            console.log(`Assigned host role to "${firstRemaining.info.name}" in room "${roomId}"`);
          }
        }
      }
    }
  };

  // Mount Vite middleware for development or fallback static files for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Full-Stack App] Server listening at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start signaling server:", error);
});
