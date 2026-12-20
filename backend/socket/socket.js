import { Server } from "socket.io";
import http from "http";
import express from "express";
import jwt from "jsonwebtoken";
import { getAllowedOrigins, getJwtSecret, parseCookies } from "../utils/auth.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin(origin, callback) {
      const allowedOrigins = getAllowedOrigins();
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by Socket.IO CORS"));
    },
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Map of userId -> Set of active socket IDs (supports multiple open tabs per user)
const userSocketMap = new Map();

export const getOnlineUserIds = () => Array.from(userSocketMap.keys());

export const getReceiverSocketIds = (receiverId) => {
  const sockets = userSocketMap.get(String(receiverId));
  return sockets ? Array.from(sockets) : [];
};

const emitOnlineUsers = () => {
  io.emit("getOnlineUsers", getOnlineUserIds());
};

// Authenticate Socket.IO connections using the HTTP-only JWT cookie
io.use((socket, next) => {
  try {
    const cookies = parseCookies(socket.handshake.headers.cookie || "");
    const token = cookies.token || socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.userId) {
      return next(new Error("Invalid authentication token"));
    }

    socket.userId = String(decoded.userId);
    return next();
  } catch (error) {
    return next(new Error("Invalid or expired token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;

  if (!userSocketMap.has(userId)) {
    userSocketMap.set(userId, new Set());
  }
  userSocketMap.get(userId).add(socket.id);

  console.log(`Socket connected: user=${userId} socket=${socket.id}`);
  emitOnlineUsers();

  socket.on("typing", ({ to } = {}) => {
    if (!to) return;
    const targetSockets = getReceiverSocketIds(to);
    for (const targetSocketId of targetSockets) {
      io.to(targetSocketId).emit("typing", { from: userId });
    }
  });

  socket.on("stopTyping", ({ to } = {}) => {
    if (!to) return;
    const targetSockets = getReceiverSocketIds(to);
    for (const targetSocketId of targetSockets) {
      io.to(targetSocketId).emit("stopTyping", { from: userId });
    }
  });

  socket.on("disconnect", () => {
    const sockets = userSocketMap.get(userId);
    if (sockets) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        userSocketMap.delete(userId);
      }
    }

    console.log(`Socket disconnected: user=${userId} socket=${socket.id}`);
    emitOnlineUsers();
  });
});

export { app, io, server };
