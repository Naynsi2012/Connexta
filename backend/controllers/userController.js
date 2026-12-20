import { User } from "../models/userModel.js";
import { Conversation } from "../models/conversationModel.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { getCookieOptions, getJwtSecret } from "../utils/auth.js";
import { getAvatarUrl, normalizeProfilePhoto } from "../utils/avatar.js";

const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  fullName: user.fullName,
  profilePhoto: normalizeProfilePhoto(user),
  gender: user.gender,
});

export const register = async (req, res) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword ?? req.body.conformPassword ?? "");
    const gender = String(req.body.gender || "").trim().toLowerCase();

    if (!fullName || !username || !password || !confirmPassword || !gender) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!["male", "female"].includes(gender)) {
      return res.status(400).json({
        message: "Gender must be either male or female",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Password must match confirm password",
      });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({
        message: "Username already exists, try a different one",
      });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const newUser = await User.create({
      fullName,
      username,
      password: hashedPassword,
      profilePhoto: getAvatarUrl(username, gender),
      gender,
    });

    return res.status(201).json({
      message: "Account created successfully",
      user: publicUser(newUser),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({
        message: "Username already exists, try a different one",
      });
    }
    console.log(`Register error: ${error.message}`);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const login = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");

    if (!username || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(400).json({
        message: "Incorrect username or password",
        success: false,
      });
    }

    const isPasswordMatch = await bcryptjs.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(400).json({
        message: "Incorrect username or password",
        success: false,
      });
    }

    const token = jwt.sign({ userId: user._id }, getJwtSecret(), {
      expiresIn: "1d",
    });

    return res
      .status(200)
      .cookie("token", token, {
        ...getCookieOptions(),
        maxAge: 24 * 60 * 60 * 1000,
      })
      .json(publicUser(user));
  } catch (error) {
    console.log(`Login error: ${error.message}`);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const logout = (req, res) => {
  try {
    return res
      .status(200)
      .cookie("token", "", {
        ...getCookieOptions(),
        maxAge: 0,
      })
      .json({
        message: "Logged out successfully",
        success: true,
      });
  } catch (error) {
    console.log(`Logout error: ${error.message}`);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getOtherusers = async (req, res) => {
  try {
    const loggedInUserId = req.id;
    const search = String(req.query.search || "").trim();
    const filters = { _id: { $ne: loggedInUserId } };

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filters.$or = [
        { fullName: { $regex: safeSearch, $options: "i" } },
        { username: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const otherUsers = await User.find(filters)
      .select("-password")
      .sort({ fullName: 1 });

    // Attach latest message preview & timestamp for each conversation
    const conversations = await Conversation.find(
      { participants: loggedInUserId },
      { participants: 1, messages: { $slice: -1 } }
    ).populate({
      path: "messages",
      select: "message senderId createdAt",
    });

    const previewByUserId = new Map();
    for (const convo of conversations) {
      const otherParticipant = convo.participants.find(
        (id) => String(id) !== String(loggedInUserId)
      );
      if (!otherParticipant) continue;
      const latest = convo.messages?.[0];
      if (!latest) continue;
      previewByUserId.set(String(otherParticipant), {
        lastMessage: latest.message,
        lastMessageAt: latest.createdAt,
        lastMessageSenderId: String(latest.senderId),
      });
    }

    const enrichedUsers = otherUsers
      .map((user) => {
        const preview = previewByUserId.get(String(user._id));
        return {
          ...publicUser(user),
          lastMessage: preview?.lastMessage || null,
          lastMessageAt: preview?.lastMessageAt || null,
          lastMessageSenderId: preview?.lastMessageSenderId || null,
        };
      })
      .sort((a, b) => {
        const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        if (timeA !== timeB) return timeB - timeA;
        return a.fullName.localeCompare(b.fullName);
      });

    return res.status(200).json(enrichedUsers);
  } catch (error) {
    console.log(`Get other users error: ${error.message}`);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json(publicUser(user));
  } catch (error) {
    console.log(`Get me error: ${error.message}`);
    return res.status(500).json({ message: "Internal server error" });
  }
};
