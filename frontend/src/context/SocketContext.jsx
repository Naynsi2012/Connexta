import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../api";
import { addMessage } from "../redux/messageSlice";
import {
  incrementUnread,
  setOnlineUsers,
  setUserTyping,
  updateConversationPreview,
} from "../redux/userSlice";

const SocketContext = createContext({
  socket: null,
  connected: false,
  emitTyping: () => {},
  emitStopTyping: () => {},
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.user.authUser);
  const authStatus = useSelector((state) => state.user.authStatus);
  const selectedUser = useSelector((state) => state.user.selectedUser);

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  const socketRef = useRef(null);
  const authUserRef = useRef(authUser);
  const selectedUserRef = useRef(selectedUser);

  useEffect(() => {
    authUserRef.current = authUser;
  }, [authUser]);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  useEffect(() => {
    if (authStatus !== "authenticated" || !authUser?._id) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setSocket(null);
      setConnected(false);
      dispatch(setOnlineUsers([]));
      return undefined;
    }

    const newSocket = io(API_BASE_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    newSocket.on("connect", () => {
      setConnected(true);
    });

    newSocket.on("disconnect", () => {
      setConnected(false);
    });

    newSocket.on("connect_error", () => {
      setConnected(false);
    });

    newSocket.on("getOnlineUsers", (users) => {
      dispatch(setOnlineUsers(Array.isArray(users) ? users : []));
    });

    newSocket.on("newMessage", (message) => {
      const currentUserId = String(authUserRef.current?._id || "");
      const activeChatUserId = String(selectedUserRef.current?._id || "");
      const senderId = String(message?.senderId || "");
      const receiverId = String(message?.reciverId || message?.receiverId || "");

      if (!currentUserId || !message) return;

      const otherUserId =
        senderId === currentUserId ? receiverId : senderId;

      if (otherUserId) {
        dispatch(
          updateConversationPreview({
            userId: otherUserId,
            message: message.message,
            createdAt: message.createdAt,
            senderId,
          })
        );
      }

      const belongsToActiveChat =
        activeChatUserId &&
        ((senderId === activeChatUserId && receiverId === currentUserId) ||
          (senderId === currentUserId && receiverId === activeChatUserId));

      if (belongsToActiveChat) {
        dispatch(addMessage(message));
        dispatch(setUserTyping({ userId: senderId, isTyping: false }));
      } else if (senderId && senderId !== currentUserId) {
        dispatch(incrementUnread(senderId));
      }
    });

    newSocket.on("typing", ({ from } = {}) => {
      if (from) {
        dispatch(setUserTyping({ userId: from, isTyping: true }));
      }
    });

    newSocket.on("stopTyping", ({ from } = {}) => {
      if (from) {
        dispatch(setUserTyping({ userId: from, isTyping: false }));
      }
    });

    return () => {
      newSocket.disconnect();
      if (socketRef.current === newSocket) {
        socketRef.current = null;
      }
      setSocket(null);
      setConnected(false);
    };
  }, [authStatus, authUser?._id, dispatch]);

  const emitTyping = useCallback((to) => {
    if (to && socketRef.current?.connected) {
      socketRef.current.emit("typing", { to: String(to) });
    }
  }, []);

  const emitStopTyping = useCallback((to) => {
    if (to && socketRef.current?.connected) {
      socketRef.current.emit("stopTyping", { to: String(to) });
    }
  }, []);

  return (
    <SocketContext.Provider
      value={{ socket, connected, emitTyping, emitStopTyping }}
    >
      {children}
    </SocketContext.Provider>
  );
};
