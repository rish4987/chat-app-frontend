import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import { fetchMe } from "./store/slices/authSlice.js";
import { Toaster, toast } from "react-hot-toast";
import { connectSocket, getSocket } from "./socket/socket.js";
import { addNotification } from "./store/slices/chatSlice.js";

function App() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (user?._id || user?.id) {
      const socket = connectSocket(user._id || user.id);
      
      const handleNotification = (notification) => {
        dispatch(addNotification(notification));
        
        if (notification.type === "message") {
            toast.success(`New message from ${notification.sender.name}: ${notification.content.substring(0, 30)}...`, {
                id: notification.chatId, 
                duration: 4000,
            });
        }
      };

      if (socket) {
        socket.on("notification received", handleNotification);
      }

      return () => {
        if (socket) {
          socket.off("notification received", handleNotification);
        }
      };
    }
  }, [user, dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)] font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />
      {user && <Navbar />}

      <Routes>
        <Route 
          path="/" 
          element={!user ? <Landing /> : <Navigate to="/chat" />} 
        />
        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/chat" />}
        />
        <Route
          path="/signup"
          element={!user ? <Signup /> : <Navigate to="/chat" />}
        />

        <Route
          path="/profile"
          element={user ? <Profile /> : <Navigate to="/login" />}
        />
        <Route
          path="/chat"
          element={user ? <Chat /> : <Navigate to="/login" />}
        />

        <Route
          path="*"
          element={<Navigate to={user ? "/chat" : "/"} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
