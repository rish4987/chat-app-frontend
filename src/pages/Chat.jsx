import { useEffect, useRef, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { connectSocket, getSocket, joinChat, leaveChat, typing, stopTyping } from "../socket/socket.js";
import { fetchChats, setActiveChat, updateChat, createChat } from "../store/slices/chatSlice.js";
import { fetchMessages, sendMessage as sendMessageThunk, addMessage, updateMessage } from "../store/slices/messageSlice.js";
import { fetchUsers } from "../store/slices/usersSlice.js";

const Chat = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { chats, activeChat, loading: chatLoading } = useSelector((state) => state.chat);
  const { messages } = useSelector((state) => state.message);
  const { users: allUsers, loading: usersLoading } = useSelector((state) => state.users);
  const userId = user?.id || user?._id;

  const [content, setContent] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]); 
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [isTyping, setIsTyping] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  /* SOCKET INIT & LISTENERS  */
  
  // Define handlers with stable references
  const handleConnected = useCallback(() => {
    // Socket connected
  }, []);

  const handleMessageReceived = useCallback((message) => {
    dispatch(addMessage({ chatId: message.chat._id, message }));
    dispatch(updateChat(message.chat));
  }, [dispatch]);

  const handleMessageSeen = useCallback(({ chatId, messageId, seenBy }) => {
    dispatch(updateMessage({ chatId, messageId, updates: { seen: true, seenBy } }));
  }, [dispatch]);

  const onTypingStart = useCallback(({ chatId, userId: typingUserId }) => {
    if (activeChat?._id === chatId && typingUserId !== userId) {
      setTypingUsers((prev) => new Set(prev).add(typingUserId));
    }
  }, [activeChat?._id, userId]);

  const onTypingStop = useCallback(({ chatId, userId: typingUserId }) => {
    if (activeChat?._id === chatId) {
      setTypingUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(typingUserId);
        return newSet;
      });
    }
  }, [activeChat?._id]);

  const handleOnlineUsers = useCallback((users) => {
    setOnlineUsers(Array.isArray(users) ? users : []);
  }, []);

  useEffect(() => {
    if (!userId) return;
    
    const socket = connectSocket(userId);

    socket.on("connected", handleConnected);
    socket.on("message received", handleMessageReceived);
    socket.on("message seen", handleMessageSeen);
    socket.on("typing", onTypingStart);
    socket.on("stop typing", onTypingStop);
    socket.on("online users", handleOnlineUsers);

    return () => {
      socket.off("connected", handleConnected);
      socket.off("message received", handleMessageReceived);
      socket.off("message seen", handleMessageSeen);
      socket.off("typing", onTypingStart);
      socket.off("stop typing", onTypingStop);
      socket.off("online users", handleOnlineUsers);
    };
  }, [
    userId, 
    handleConnected, 
    handleMessageReceived, 
    handleMessageSeen, 
    onTypingStart, 
    onTypingStop, 
    handleOnlineUsers
  ]);

  useEffect(() => {
    if (userId) {
      dispatch(fetchChats());
      dispatch(fetchUsers());
    }
  }, [userId, dispatch]);

  useEffect(() => {
    if (showNewChatModal && userId) {
      dispatch(fetchUsers(searchTerm));
    }
  }, [searchTerm, showNewChatModal, userId, dispatch]);

  useEffect(() => {
    if (chats.length > 0 && !activeChat) {
      dispatch(setActiveChat(chats[0]));
    }
  }, [chats, activeChat, dispatch]);

  useEffect(() => {
    if (activeChat?._id && userId) {
      try {
        const socket = getSocket();
        if (socket?.connected) {
          joinChat(activeChat._id);
          dispatch(fetchMessages(activeChat._id));
        }
      } catch (err) {
        console.warn("Socket not ready:", err);
      }

      return () => {
        if (activeChat?._id) {
          leaveChat(activeChat._id);
        }
      };
    }
  }, [activeChat?._id, userId, dispatch]);

  /* ================= AUTO SCROLL ================= */
  useEffect(() => {
    if (activeChat?._id) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages[activeChat?._id], activeChat?._id]);

  /* ================= TYPING HANDLER ================= */
  /* ================= TYPING HANDLER ================= */
  const handleInputTyping = useCallback(() => {
    if (!activeChat?._id) return;

    if (!isTyping) {
      setIsTyping(true);
      typing(activeChat._id);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      stopTyping(activeChat._id);
    }, 3000);
  }, [isTyping, activeChat?._id]);

  /*SEND MESSAGE  */
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!content.trim() || !activeChat?._id) return;

    const chatId = activeChat._id;
    const messageContent = content.trim();

    try {
      const result = await dispatch(sendMessageThunk({ chatId, content: messageContent }));
      if (sendMessageThunk.fulfilled.match(result)) {
        setContent("");
        setIsTyping(false);
        stopTyping(chatId);
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
      }
    } catch (err) {
      console.error("Send message failed:", err);
      toast.error("Failed to send message");
    }
  };

  /*START NEW CHAT */
  const handleStartChat = async (participantId) => {
    try {
      const result = await dispatch(createChat({ participantId }));
      if (createChat.fulfilled.match(result)) {
        setShowNewChatModal(false);
        toast.success("Chat created!");
      } else {
        toast.error(result.payload || "Failed to create chat");
      }
    } catch (err) {
      console.error("Failed to start chat:", err);
    }
  };

  const availableUsers = allUsers.filter(
    (u) => (u._id || u.id) !== userId && !chats.some((chat) => {
      const parts = chat.participants || chat.users || [];
      const participant = parts.find((p) => (p._id || p.id) === (u._id || u.id));
      return participant;
    })
  );

  const currentMessages = (activeChat?._id && messages[activeChat._id]) || [];
  
  const otherParticipant = activeChat?.participants?.find(
    (p) => (p._id || p.id) !== userId
  ) || activeChat?.users?.find(
    (p) => (p._id || p.id) !== userId
  );

  return (
    <div className="flex h-[calc(100vh-72px)] overflow-hidden rounded-2xl mx-4 mb-4 border border-[var(--border-soft)] shadow-2xl bg-[var(--surface-glass)] backdrop-blur-xl animate-ios-fade-in">
      {/* CHAT LIST SIDEBAR */}
      <div className="w-80 border-r border-[var(--border-soft)] flex flex-col bg-[var(--surface-glass-strong)] backdrop-blur-md">
        <div className="p-4 border-b border-[var(--border-soft)] flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Chats</h3>
          <button
            onClick={() => setShowNewChatModal(true)}
            className="w-8 h-8 flex items-center justify-center bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-white rounded-full shadow-lg transition-all hover:scale-105"
            title="New Chat"
          >
            +
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chatLoading ? (
             <div className="flex h-full items-center justify-center">
              <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : chats.length === 0 ? (
            <div className="p-4 text-center text-gray-400">No chats yet</div>
          ) : (
            chats.map((chat, index) => {
              const participant = (chat.participants || chat.users || []).find(
                (p) => (p._id || p.id) !== userId
              );
              const lastMessage = chat.lastMessage;
              const participantId = participant?._id || participant?.id;
              return (
                <div
                  key={chat._id}
                  onClick={() => dispatch(setActiveChat(chat))}
                  className={`p-4 border-b border-[var(--border-soft)] cursor-pointer transition-all hover:bg-[var(--hover-bg)] animate-ios-slide-up ${
                    activeChat?._id === chat._id ? "bg-[var(--hover-bg)] border-l-4 border-l-[var(--accent-gradient-start)] shadow-sm" : "border-l-4 border-l-transparent"
                  }`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={participant?.profileImg || "https://via.placeholder.com/40"}
                        alt={participant?.name || "User"}
                        className="w-10 h-10 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/40";
                        }}
                      />
                      {onlineUsers.includes(participantId) && (
                        <span
                          className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[var(--bg-primary)]"
                          title="Online"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`font-bold truncate ${
                         activeChat?._id === chat._id ? "text-[var(--text-highlight)]" : "text-[var(--text-primary)]"
                      }`}>
                        {participant?.name || "Unknown"}
                      </div>
                      <div className="text-sm text-[var(--text-secondary)] truncate">
                        {lastMessage ? (
                          <span>
                            {lastMessage.sender?._id === userId || lastMessage.sender?.id === userId
                              ? "You: "
                              : ""}
                            {lastMessage.content}
                          </span>
                        ) : (
                          "No messages yet"
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 flex flex-col">
        {activeChat ? (
          <>
            {/* HEADER */}
            <div className="bg-[var(--surface-glass)] backdrop-blur-md p-4 border-b border-[var(--border-soft)] flex items-center gap-3 shadow-sm z-10 animate-ios-fade-in">
              <img
                src={otherParticipant?.profileImg || "https://via.placeholder.com/40"}
                alt={otherParticipant?.name || "User"}
                className="w-10 h-10 rounded-full shadow-md border-2 border-[var(--bg-primary)]"
              />
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{otherParticipant?.name || "Chat"}</h2>
                <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2 font-medium">
                  {onlineUsers.includes(otherParticipant?._id || otherParticipant?.id) ? (
                    <>
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <span>Online</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                      <span>Offline</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* MESSAGES */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {currentMessages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <div className="text-4xl mb-2">💬</div>
                    <div>No messages yet. Start the conversation!</div>
                  </div>
                </div>
              ) : (
                currentMessages.map((msg) => {
                  const msgSenderId = msg.sender?._id || msg.sender?.id;
                  const isOwnMessage = msgSenderId === userId;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-md px-5 py-3 rounded-2xl shadow-sm animate-ios-scale-in ${
                          isOwnMessage 
                            ? "text-[var(--msg-sent-text)] rounded-br-none shadow-md" 
                            : "bg-[var(--msg-received-bg)] text-[var(--msg-received-text)] rounded-bl-none shadow-md border border-[var(--border-soft)]"
                        }`}
                        style={{
                           background: isOwnMessage ? "var(--msg-sent-bg)" : "var(--msg-received-bg)"
                        }}
                      >
                        <div className="break-words leading-relaxed">{msg.content}</div>
                        {isOwnMessage && (
                          <div className="text-[10px] mt-1 flex items-center justify-end gap-1 opacity-80">
                            {msg.seen ? (
                              <span className="text-white font-bold" title="Seen">
                                ✓✓
                              </span>
                            ) : (
                              <span className="text-white" title="Delivered">
                                ✓
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              {typingUsers.size > 0 && (
                <div className="flex items-center gap-2 text-gray-400 italic text-sm py-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span>
                    {Array.from(typingUsers)
                      .map((id) => {
                        const user = (activeChat.participants || activeChat.users || []).find(
                          (p) => (p._id || p.id) === id
                        );
                        return user?.name || "Someone";
                      })
                      .join(", ")}{" "}
                    {typingUsers.size === 1 ? "is" : "are"} typing...
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* INPUT */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-[var(--border-soft)] bg-[var(--surface-glass)] backdrop-blur-md flex gap-3"
            >
              <input
                type="text"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  handleInputTyping();
                }}
                placeholder="Type a message..."
                className="flex-1 bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] px-5 py-3 rounded-full outline-none focus:ring-2 focus:ring-[var(--accent-gradient-start)] border border-[var(--border-soft)] shadow-inner transition-all"
              />
              <button
                type="submit"
                disabled={!content.trim()}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-white font-bold shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="text-center p-8 bg-[var(--surface-glass)] backdrop-blur-lg rounded-3xl border border-[var(--border-soft)] shadow-card max-w-md mx-4 animate-ios-scale-in">
              <div className="text-6xl mb-6 animate-bounce">👋</div>
              <h2 className="text-3xl font-bold mb-3 text-[var(--text-primary)]">Welcome to DevConnect!</h2>
              <p className="text-[var(--text-secondary)] mb-8 leading-relaxed">
                Select a chat from the sidebar to start messaging, or start a new conversation.
              </p>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="px-8 py-3 bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-white rounded-full font-bold shadow-lg hover:scale-105 transition-all"
              >
                Start New Chat
              </button>
            </div>
          </div>
        )}
      </div>

      {/* NEW CHAT MODAL */}
      {showNewChatModal && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-ios-fade-in"
          onClick={() => setShowNewChatModal(false)}
        >
          <div
            className="bg-[var(--surface-glass-strong)] backdrop-blur-2xl rounded-3xl p-6 w-full max-w-md max-h-[80vh] flex flex-col border border-[var(--border-soft)] shadow-2xl animate-ios-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[var(--text-primary)]">Start New Chat</h3>
              <button
                onClick={() => {
                  setShowNewChatModal(false);
                  setSearchTerm("");
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[var(--surface-glass)] text-[var(--text-secondary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users..."
              className="w-full mb-4 px-5 py-3 bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] rounded-full outline-none focus:ring-2 focus:ring-[var(--accent-gradient-start)] border border-[var(--border-soft)]"
            />
            <div className="flex-1 overflow-y-auto">
              {usersLoading ? (
                <div className="text-center text-[var(--text-secondary)] py-8">Loading users...</div>
              ) : availableUsers.length === 0 ? (
                <div className="text-center text-[var(--text-secondary)] py-8">
                  {allUsers.length === 0
                    ? "No users available"
                    : "All users already have chats"}
                </div>
              ) : (
                <div className="space-y-2">
                  {availableUsers.map((user) => (
                    <button
                      key={user._id || user.id}
                      onClick={() => handleStartChat(user._id || user.id)}
                      className="w-full p-3 rounded-2xl hover:bg-[var(--surface-glass)] transition-colors flex items-center gap-3 text-left border border-transparent"
                    >
                      <img
                        src={user.profileImg || "https://via.placeholder.com/40"}
                        alt={user.name || "User"}
                        className="w-10 h-10 rounded-full object-cover shadow-sm"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/40";
                        }}
                      />
                      <div className="flex-1">
                        <div className="font-bold text-[var(--text-primary)]">{user.name || "Unknown"}</div>
                        <div className="text-sm text-[var(--text-secondary)]">{user.email}</div>
                      </div>
                      {onlineUsers.includes(user._id || user.id) && (
                        <span className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-sm ring-2 ring-[var(--bg-primary)]" title="Online" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
