import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as messageService from "../../services/messageService";

// Async thunk for fetching messages of a chat
export const fetchMessages = createAsyncThunk(
  "message/fetchMessages",
  async (chatId, { rejectWithValue }) => {
    try {
      const data = await messageService.fetchMessages(chatId);
      return { chatId, messages: data };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch messages");
    }
  }
);

// Async thunk for sending a message
export const sendMessage = createAsyncThunk(
  "message/sendMessage",
  async ({ chatId, content }, { rejectWithValue }) => {
    try {
      const data = await messageService.sendMessage({ chatId, content });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to send message");
    }
  }
);

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: {}, 
    loading: false,
    error: null,
  },
  reducers: {
    addMessage: (state, action) => {
      const { chatId, message } = action.payload;
      if (!state.messages[chatId]) {
        state.messages[chatId] = [];
      }
      // Deduplicate: Check if message with same _id already exists
      const exists = state.messages[chatId].some(msg => msg._id === message._id);
      if (!exists) {
        state.messages[chatId].push(message);
      }
    },
    updateMessage: (state, action) => {
      const { chatId, messageId, updates } = action.payload;
      const messages = state.messages[chatId];
      if (messages) {
        const index = messages.findIndex(msg => msg._id === messageId);
        if (index !== -1) {
          messages[index] = { ...messages[index], ...updates };
        }
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchMessages cases
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        const { chatId, messages } = action.payload;
        state.messages[chatId] = messages;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // sendMessage cases
      .addCase(sendMessage.fulfilled, (state, action) => {
        const message = action.payload;
        const chatId = message.chat._id;
        if (!state.messages[chatId]) {
          state.messages[chatId] = [];
        }
        // Deduplicate: Check if message with same _id already exists
        const exists = state.messages[chatId].some(msg => msg._id === message._id);
        if (!exists) {
          state.messages[chatId].push(message);
        }
      });
  },
});

export const { addMessage, updateMessage, clearError } = messageSlice.actions;
export default messageSlice.reducer;
