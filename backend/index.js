import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dns from "node:dns";

import connectDB from "./config/database.js";
import userRoute from "./routes/userRoute.js";
import messageRoute from "./routes/messageRoute.js";
import { app, server, getOnlineUserIds } from "./socket/socket.js";
import { getAllowedOrigins } from "./utils/auth.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const port = process.env.PORT || 5000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigins = getAllowedOrigins();
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    onlineCount: getOnlineUserIds().length,
  });
});

// Routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/message", messageRoute);

// Error handler (keeps API errors in JSON instead of HTML stack traces)
app.use((err, req, res, next) => {
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  console.error(`Unhandled error: ${err?.message || err}`);
  return res.status(500).json({ message: "Internal server error" });
});

const startServer = async () => {
  try {
    await connectDB();

    server.listen(port, () => {
      console.log(`Server & Socket.IO listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
