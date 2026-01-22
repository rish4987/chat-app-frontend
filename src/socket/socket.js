import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "/";

// Singleton socket instance
let socket = null;
let connectionCount = 0; 

/**
 * Connect socket (singleton pattern for React 18 StrictMode)
 * @param {string} userId - Current user ID
 * @returns {Socket} socket instance
 */
export const connectSocket = (userId) => {
  if (!userId) {
    console.warn("Cannot connect socket: userId is required");
    return null;
  }

  if (socket?.connected) {
    // If already connected but userId changed, reconnect
    if (socket.userId !== userId) {
      socket.disconnect();
      socket = null;
    } else {
      // Ensure setup is emitted even on existing connection if needed,
      // but usually the backend handles this on 'connection'. 
      // Safe to just return socket if same user.
      return socket; 
    }
  }

  // Disconnect old instance if exists but not connected or different user
  if (socket) {
    socket.disconnect();
    socket = null;
  }

  socket = io(SOCKET_URL, {
    withCredentials: true,
    transports: ["websocket"],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  // Store userId on socket for reference
  socket.userId = userId;

  // Emit setup event when connected
  socket.on("connect", () => {
    // console.log("Socket connected, emitting setup for:", userId);
    socket.emit("setup", userId);
  });

  connectionCount++;
  return socket;
};

/**
 * Get socket instance (throws if not initialized)
 */
export const getSocket = () => {
  if (!socket) {
    throw new Error("Socket not initialized. Call connectSocket() first.");
  }
  return socket;
};

/**
 * Join a chat room
 */
export const joinChat = (chatId) => {
  if (socket?.connected) {
    socket.emit("join chat", chatId);
  }
};

/**
 * Leave a chat room
 */
export const leaveChat = (chatId) => {
  if (socket?.connected) {
    socket.emit("leave chat", chatId);
  }
};

/**
 * Emit typing indicator
 */
export const typing = (chatId) => {
  if (socket?.connected) {
    socket.emit("typing", chatId);
  }
};

/**
 * Emit stop typing indicator
 */
export const stopTyping = (chatId) => {
  if (socket?.connected) {
    socket.emit("stop typing", chatId);
  }
};

/**
 * Disconnect socket (only if no components are using it)
 * In production, components should cleanup listeners, not disconnect
 */
export const disconnectSocket = () => {
  connectionCount--;
  if (connectionCount <= 0 && socket) {
    socket.disconnect();
    socket = null;
    connectionCount = 0;
  }
};
