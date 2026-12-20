import { useDispatch, useSelector } from "react-redux";
import { setSelectedUser } from "../redux/userSlice";
import Avatar from "./Avatar";

const formatPreviewTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    return new Intl.DateTimeFormat([], {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) return "Yesterday";

  return new Intl.DateTimeFormat([], {
    month: "short",
    day: "numeric",
  }).format(date);
};

const OtherUser = ({ user }) => {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.user.authUser);
  const selected = useSelector((state) => state.user.selectedUser);
  const onlineUsers = useSelector((state) => state.user.onlineUsers);
  const unreadCounts = useSelector((state) => state.user.unreadCounts);
  const typingUsers = useSelector((state) => state.user.typingUsers);

  const userId = String(user._id);
  const isSelected = String(selected?._id || "") === userId;
  const isOnline = onlineUsers.includes(userId);
  const isTyping = Boolean(typingUsers[userId]);
  const unread = unreadCounts[userId] || 0;

  const isLastFromMe =
    user.lastMessageSenderId &&
    String(user.lastMessageSenderId) === String(authUser?._id || "");
  const previewText = isTyping
    ? "typing…"
    : user.lastMessage
    ? `${isLastFromMe ? "You: " : ""}${user.lastMessage}`
    : `@${user.username}`;
  const timeLabel = formatPreviewTime(user.lastMessageAt);

  return (
    <button
      type="button"
      className={`person ${isSelected ? "active" : ""}`}
      onClick={() => dispatch(setSelectedUser(user))}
    >
      <Avatar
        src={user.profilePhoto}
        name={user.fullName || user.fullname}
        username={user.username}
        gender={user.gender}
        size={44}
        isOnline={isOnline}
        showStatus
      />
      <span className="person-copy">
        <span className="person-row-top">
          <strong>{user.fullName || user.fullname}</strong>
          {timeLabel && <time className="person-time">{timeLabel}</time>}
        </span>
        <span className="person-row-bottom">
          <small className={isTyping ? "typing-preview" : unread > 0 ? "unread-preview" : ""}>
            {previewText}
          </small>
          {unread > 0 ? (
            <span className="unread-badge">{unread > 99 ? "99+" : unread}</span>
          ) : (
            <span className={`presence-dot-label ${isOnline ? "online" : "offline"}`}>
              {isOnline ? "Online" : "Offline"}
            </span>
          )}
        </span>
      </span>
    </button>
  );
};

export default OtherUser;
