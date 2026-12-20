import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: [],
    loading: false,
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = Array.isArray(action.payload) ? action.payload : [];
    },
    addMessage: (state, action) => {
      const incoming = action.payload;
      if (!incoming) return;
      const incomingId = incoming._id ? String(incoming._id) : null;
      if (
        incomingId &&
        state.messages.some((msg) => String(msg._id) === incomingId)
      ) {
        return;
      }
      state.messages.push(incoming);
    },
    setMessagesLoading: (state, action) => {
      state.loading = Boolean(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
      state.loading = false;
    },
  },
});

export const {
  setMessages,
  addMessage,
  setMessagesLoading,
  clearMessages,
} = messageSlice.actions;

export default messageSlice.reducer;
