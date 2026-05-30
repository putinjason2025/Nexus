export interface VideoComment {
  id: string;
  userName: string;
  text: string;
  timestamp: number;
}

export interface VideoClip {
  id: string;
  authorName: string;
  videoUrl: string;
  title: string;
  description: string;
  likes: number;
  comments: VideoComment[];
  isLikedByUser?: boolean;
  isFollowingAuthor?: boolean;
  isUserUploaded?: boolean;
  isFavoritedByUser?: boolean;
  favoritesCount?: number;
  isFriend?: boolean;
}

export interface PeerParticipant {
  peerId: string;
  name: string;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isHost: boolean;
  joinedAt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export type SignalData = 
  | { type: "offer"; sdp: string }
  | { type: "answer"; sdp: string }
  | { type: "candidate"; candidate: RTCIceCandidateInit };

export interface SignalMessage {
  type: "signal";
  fromPeerId: string;
  toPeerId: string;
  signal: SignalData;
}

export interface JoinRoomPayload {
  roomId: string;
  peerId: string;
  name: string;
}

export interface PeerStateUpdatePayload {
  peerId: string;
  isMuted?: boolean;
  isCameraOff?: boolean;
  isScreenSharing?: boolean;
}

export type SocketMessage =
  | { type: "join-room"; payload: JoinRoomPayload }
  | { type: "room-users"; payload: { users: PeerParticipant[] } }
  | { type: "peer-joined"; payload: { user: PeerParticipant } }
  | { type: "peer-disconnected"; payload: { peerId: string } }
  | { type: "signal"; payload: { toPeerId: string; fromPeerId: string; signal: SignalData } }
  | { type: "peer-state-updated"; payload: { peerId: string; isMuted: boolean; isCameraOff: boolean; isScreenSharing: boolean } }
  | { type: "chat-message"; payload: ChatMessage }
  | { type: "send-chat-message"; payload: { text: string } }
  | { type: "update-my-state"; payload: { isMuted?: boolean; isCameraOff?: boolean; isScreenSharing?: boolean } }
  | { type: "send-reaction"; payload: { emoji: string } }
  | { type: "reaction-triggered"; payload: { peerId: string; emoji: string; id: string } };
