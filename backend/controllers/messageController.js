import mongoose from "mongoose";
import { Conversation } from "../models/conversationModel.js";
import { Message } from "../models/messageModel.js";
import { User } from "../models/userModel.js";
import { getReceiverSocketIds, io } from "../socket/socket.js";

export const sendMessage = async (req, res) => {
  try {
    const senderId = String(req.id);
    const reciverId = String(req.params.id || "");
    const message = String(req.body.message || "").trim();

    if (!mongoose.Types.ObjectId.isValid(reciverId)) {
      return res.status(400).json({ message: "Invalid recipient id" });
    }
    if (!message) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }
    if (senderId === reciverId) {
      return res.status(400).json({ message: "Cannot message yourself" });
    }

    const receiverExists = await User.exists({ _id: reciverId });
    if (!receiverExists) {
      return res.status(404).json({ message: "Recipient not found" });
    }

    let gotConversation = await Conversation.findOne({
      participants: { $all: [senderId, reciverId] },
    });

    if (!gotConversation) {
      gotConversation = await Conversation.create({
        participants: [senderId, reciverId],
      });
    }

    const newMessage = await Message.create({
      senderId,
      reciverId,
      message,
    });

    if (newMessage) {
      gotConversation.messages.push(newMessage._id);
      await gotConversation.save();
    }

    // Emit real-time message to all active tabs of receiver and sender
    const receiverSocketIds = getReceiverSocketIds(reciverId);
    const senderSocketIds = getReceiverSocketIds(senderId);
    const targetSocketIds = new Set([...receiverSocketIds, ...senderSocketIds]);

    for (const socketId of targetSocketIds) {
      io.to(socketId).emit("newMessage", newMessage);
    }

    return res.status(201).json(newMessage);
  } catch (error) {
    console.log(`Send message error: ${error.message}`);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getMessage = async (req, res) => {
  try {
    const reciverId = String(req.params.id || "");
    const senderId = String(req.id);

    if (!mongoose.Types.ObjectId.isValid(reciverId)) {
      return res.status(400).json({ message: "Invalid conversation id" });
    }

    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, reciverId] },
    }).populate("messages");

    return res.status(200).json(conversation?.messages || []);
  } catch (error) {
    console.log(`Get message error: ${error.message}`);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
