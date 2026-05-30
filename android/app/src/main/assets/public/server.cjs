var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_http = __toESM(require("http"), 1);
var import_path = __toESM(require("path"), 1);
var import_ws = require("ws");
var import_vite = require("vite");
var roomsState = /* @__PURE__ */ new Map();
var socketToPeer = /* @__PURE__ */ new Map();
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.get("/api/status", (req, res) => {
    const roomsList = Array.from(roomsState.keys()).map((roomId) => {
      const room = roomsState.get(roomId);
      return {
        roomId,
        participantsCount: room ? room.size : 0,
        participants: room ? Array.from(room.values()).map((p) => p.info.name) : []
      };
    });
    res.json({
      status: "online",
      activeRoomsCount: roomsState.size,
      activeRooms: roomsList
    });
  });
  const server = import_http.default.createServer(app);
  const wss = new import_ws.WebSocketServer({ noServer: true });
  server.on("upgrade", (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });
  const sendMessage = (ws, type, payload) => {
    if (ws.readyState === import_ws.WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, payload }));
    }
  };
  wss.on("connection", (ws) => {
    console.log("New WebSocket connection established.");
    ws.on("message", (message) => {
      try {
        const { type, payload } = JSON.parse(message);
        switch (type) {
          case "join-room": {
            const { roomId, peerId, name } = payload;
            handlePeerDisconnect(ws);
            socketToPeer.set(ws, { roomId, peerId });
            if (!roomsState.has(roomId)) {
              roomsState.set(roomId, /* @__PURE__ */ new Map());
            }
            const roomPeers = roomsState.get(roomId);
            const isHost = roomPeers.size === 0;
            const newPeer = {
              peerId,
              name,
              isMuted: false,
              isCameraOff: false,
              isScreenSharing: false,
              isHost,
              joinedAt: Date.now()
            };
            roomPeers.set(peerId, { socket: ws, info: newPeer });
            console.log(`Peer "${name}" (${peerId}) joined Room "${roomId}"`);
            const otherPeers = Array.from(roomPeers.values()).filter((p) => p.info.peerId !== peerId).map((p) => p.info);
            sendMessage(ws, "room-users", { users: otherPeers });
            Array.from(roomPeers.entries()).forEach(([pId, peer]) => {
              if (pId !== peerId) {
                sendMessage(peer.socket, "peer-joined", { user: newPeer });
              }
            });
            break;
          }
          case "signal": {
            const { toPeerId, signal } = payload;
            const peerData = socketToPeer.get(ws);
            if (!peerData) return;
            const { roomId, peerId: fromPeerId } = peerData;
            const roomPeers = roomsState.get(roomId);
            if (roomPeers && roomPeers.has(toPeerId)) {
              const targetPeer = roomPeers.get(toPeerId);
              sendMessage(targetPeer.socket, "signal", {
                fromPeerId,
                signal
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
            const peerRecord = roomPeers.get(peerId);
            const updates = payload;
            peerRecord.info = {
              ...peerRecord.info,
              ...updates
            };
            Array.from(roomPeers.entries()).forEach(([pId, peer]) => {
              sendMessage(peer.socket, "peer-state-updated", {
                peerId,
                isMuted: peerRecord.info.isMuted,
                isCameraOff: peerRecord.info.isCameraOff,
                isScreenSharing: peerRecord.info.isScreenSharing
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
            const sender = roomPeers.get(peerId).info;
            const { text } = payload;
            const chatMsg = {
              id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              senderId: peerId,
              senderName: sender.name,
              text,
              timestamp: Date.now()
            };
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
            const { emoji } = payload;
            Array.from(roomPeers.values()).forEach((peer) => {
              sendMessage(peer.socket, "reaction-triggered", {
                peerId,
                emoji,
                id: `reaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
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
  const handlePeerDisconnect = (ws) => {
    const peerData = socketToPeer.get(ws);
    if (!peerData) return;
    const { roomId, peerId } = peerData;
    socketToPeer.delete(ws);
    const roomPeers = roomsState.get(roomId);
    if (roomPeers) {
      if (roomPeers.has(peerId)) {
        const deletedPeer = roomPeers.get(peerId);
        roomPeers.delete(peerId);
        console.log(`Peer "${deletedPeer.info.name}" (${peerId}) disconnected.`);
        Array.from(roomPeers.values()).forEach((peer) => {
          sendMessage(peer.socket, "peer-disconnected", { peerId });
        });
      }
      if (roomPeers.size === 0) {
        roomsState.delete(roomId);
        console.log(`Room "${roomId}" is empty. Cleaned up room.`);
      } else {
        const hasHost = Array.from(roomPeers.values()).some((p) => p.info.isHost);
        if (!hasHost) {
          const firstRemaining = Array.from(roomPeers.values())[0];
          if (firstRemaining) {
            firstRemaining.info.isHost = true;
            Array.from(roomPeers.values()).forEach((peer) => {
              sendMessage(peer.socket, "peer-state-updated", {
                peerId: firstRemaining.info.peerId,
                isMuted: firstRemaining.info.isMuted,
                isCameraOff: firstRemaining.info.isCameraOff,
                isScreenSharing: firstRemaining.info.isScreenSharing,
                isHost: true
              });
            });
            console.log(`Assigned host role to "${firstRemaining.info.name}" in room "${roomId}"`);
          }
        }
      }
    }
  };
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Full-Stack App] Server listening at http://localhost:${PORT}`);
  });
}
startServer().catch((error) => {
  console.error("Failed to start signaling server:", error);
});
//# sourceMappingURL=server.cjs.map
