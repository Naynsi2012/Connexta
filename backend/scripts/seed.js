import dotenv from "dotenv";
import dns from "node:dns";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../models/userModel.js";
import { Conversation } from "../models/conversationModel.js";
import { Message } from "../models/messageModel.js";
import { getAvatarUrl } from "../utils/avatar.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const users = [
  { fullName: "Aarav Sharma", username: "aarav", password: "password123", gender: "male" },
  { fullName: "Maya Patel", username: "maya", password: "password123", gender: "female" },
  { fullName: "Liam Chen", username: "liam", password: "password123", gender: "male" },
  { fullName: "Nora Williams", username: "nora", password: "password123", gender: "female" },
  { fullName: "Ethan Kim", username: "ethan", password: "password123", gender: "male" },
  { fullName: "Zara Khan", username: "zara", password: "password123", gender: "female" }
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const created = [];
  for (const seedUser of users) {
    const password = await bcrypt.hash(seedUser.password, 10);
    const user = await User.findOneAndUpdate(
      { username: seedUser.username },
      {
        fullName: seedUser.fullName,
        username: seedUser.username,
        password,
        gender: seedUser.gender,
        profilePhoto: getAvatarUrl(seedUser.username, seedUser.gender)
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    created.push(user);
  }

  await Conversation.deleteMany({});
  await Message.deleteMany({});

  const conversationPairs = [[0, 1], [0, 2], [0, 3]];
  for (const [left, right] of conversationPairs) {
    const conversation = await Conversation.create({
      participants: [created[left]._id, created[right]._id],
      messages: []
    });
    const messages = await Message.create([
      { senderId: created[left]._id, reciverId: created[right]._id, message: "Hey! How is your day going?" },
      { senderId: created[right]._id, reciverId: created[left]._id, message: "Really good — I was just thinking of catching up!" }
    ]);
    conversation.messages = messages.map((message) => message._id);
    await conversation.save();
  }

  console.log(`Seeded ${created.length} users and 3 sample conversations.`);
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
