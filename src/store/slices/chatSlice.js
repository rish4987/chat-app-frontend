import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as chatService from "../../services/chatService";

// Async thunk for fetching user's chats
export const fetchChats = createAsyncThunk(
  "chat/fetchChats",
  async (_, { rejectWithValue }) => {
    try {
      const data = await chatService.fetchChats();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch chats");
    }
  }
);

// Async thunk for creating a new chat
export const createChat = createAsyncThunk(
  "chat/createChat",
  async ({ participantId }, { rejectWithValue }) => {
    try {
      // Send 'userId' as expected by standard backend convention for 'participantId' equivalent
      // Send 'userId' as expected by standard backend convention for 'participantId' equivalent
      const data = await chatService.createChat(participantId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to create chat");
    }
  }
);



const chatSlice = createSlice({
  name: "chat",
  initialState: {
    chats: [],
    activeChat: null,
    notifications: [], 
    loading: false,
    error: null,
  },
  reducers: {
    setActiveChat: (state, action) => {
      state.activeChat = action.payload;
      // Clear notifications for this chat when opened
      if (state.notifications.length > 0 && action.payload) {
        state.notifications = state.notifications.filter(n => n.chatId !== action.payload._id);
      }
    },
    addNotification: (state, action) => {
      // action.payload = { chatId, type: 'message' | 'system', ... }
      // Avoid duplicate notifications if logic runs multiple times
       const exists = state.notifications.some(n => n.chatId === action.payload.chatId);
       if (!exists && state.activeChat?._id !== action.payload.chatId) {
         state.notifications.push(action.payload);
       }
    },
    addChat: (state, action) => {
      const existingChat = state.chats.find(chat => chat._id === action.payload._id);
      if (!existingChat) {
        state.chats.unshift(action.payload);
      } else {
        // Update existing chat
        Object.assign(existingChat, action.payload);
      }
    },
    updateChat: (state, action) => {
      const index = state.chats.findIndex(chat => chat._id === action.payload._id);
      if (index !== -1) {
        state.chats[index] = { ...state.chats[index], ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchChats cases
      .addCase(fetchChats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.loading = false;
        // Normalize: Ensure 'participants' exists (map from 'users' if needed)
        state.chats = action.payload.map(chat => ({
          ...chat,
          participants: chat.participants || chat.users || [],
        }));
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // createChat cases
      .addCase(createChat.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createChat.fulfilled, (state, action) => {
        state.loading = false;
        // Normalize payload
        const newChat = {
          ...action.payload,
          participants: action.payload.participants || action.payload.users || [],
        };
        
        // Check if chat already exists to prevent duplicates
        const exists = state.chats.some((chat) => chat._id === newChat._id);
        if (!exists) {
          state.chats.unshift(newChat);
        }
        state.activeChat = newChat;
      })
      .addCase(createChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

  },
});

export const { setActiveChat, addNotification, addChat, updateChat, clearError } = chatSlice.actions;
export default chatSlice.reducer;
