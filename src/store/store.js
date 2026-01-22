import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice.js";
import chatReducer from "./slices/chatSlice.js";
import messageReducer from "./slices/messageSlice.js";
import usersReducer from "./slices/usersSlice.js";

const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    message: messageReducer,
    users: usersReducer,
  },
});

export default store;
