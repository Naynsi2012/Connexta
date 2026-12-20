import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  authUser: null,
  authStatus: "loading",
  otherUsers: [],
  selectedUser: null,
  onlineUsers: [],
  unreadCounts: {},
  typingUsers: {},
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setAuthUser: (state, action) => {
      state.authUser = action.payload;
    },
    setAuthStatus: (state, action) => {
      state.authStatus = action.payload;
    },
    setOtherUsers: (state, action) => {
      state.otherUsers = action.payload;
    },
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
      if (action.payload?._id) {
        delete state.unreadCounts[String(action.payload._id)];
      }
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = Array.isArray(action.payload)
        ? action.payload.map(String)
        : [];
      const onlineSet = new Set(state.onlineUsers);
      for (const typingId of Object.keys(state.typingUsers)) {
        if (!onlineSet.has(typingId)) {
          delete state.typingUsers[typingId];
        }
      }
    },
    incrementUnread: (state, action) => {
      const userId = String(action.payload);
      state.unreadCounts[userId] = (state.unreadCounts[userId] || 0) + 1;
    },
    clearUnread: (state, action) => {
      delete state.unreadCounts[String(action.payload)];
    },
    setUserTyping: (state, action) => {
      const { userId, isTyping } = action.payload || {};
      if (!userId) return;
      if (isTyping) {
        state.typingUsers[String(userId)] = true;
      } else {
        delete state.typingUsers[String(userId)];
      }
    },
    updateConversationPreview: (state, action) => {
      const { userId, message, createdAt, senderId } = action.payload || {};
      if (!userId) return;
      const targetId = String(userId);
      const index = state.otherUsers.findIndex(
        (user) => String(user._id) === targetId
      );
      if (index === -1) return;
      const updated = {
        ...state.otherUsers[index],
        lastMessage: message,
        lastMessageAt: createdAt || new Date().toISOString(),
        lastMessageSenderId: senderId ? String(senderId) : null,
      };
      state.otherUsers.splice(index, 1);
      state.otherUsers.unshift(updated);
    },
    resetUserState: () => ({
      ...initialState,
      authStatus: "unauthenticated",
    }),
  },
});

export const {
  setAuthUser,
  setAuthStatus,
  setOtherUsers,
  setSelectedUser,
  setOnlineUsers,
  incrementUnread,
  clearUnread,
  setUserTyping,
  updateConversationPreview,
  resetUserState,
} = userSlice.actions;

export default userSlice.reducer;
