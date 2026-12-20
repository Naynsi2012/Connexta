import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowLeft, FiInfo, FiX } from "react-icons/fi";
import { setSelectedUser } from "../redux/userSlice";
import Avatar from "./Avatar";
import Messages from "./Messages";
import SendInput from "./SendInput";

const MessageContainer = () => {
  const dispatch = useDispatch();
  const selectedUser = useSelector((state) => state.user.selectedUser);
  const onlineUsers = useSelector((state) => state.user.onlineUsers);
  const typingUsers = useSelector((state) => state.user.typingUsers);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    setShowInfo(false);
  }, [selectedUser?._id]);

  if (!selectedUser) {
    return (
      <section className="chat-panel empty-chat">
        <div className="empty-orb">
          <span>C</span>
        </div>
        <h2>Your conversations live here</h2>
        <p>Choose someone from the list to start chatting.</p>
      </section>
    );
  }

  const userId = String(selectedUser._id);
  const isOnline = onlineUsers.includes(userId);
  const isTyping = Boolean(typingUsers[userId]);
  const displayName = selectedUser.fullName || selectedUser.fullname;

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <button
          type="button"
          className="icon-button mobile-back"
          onClick={() => dispatch(setSelectedUser(null))}
          title="Back to conversations"
          aria-label="Back to conversations"
        >
          <FiArrowLeft />
        </button>

        <div className="chat-person">
          <Avatar
            src={selectedUser.profilePhoto}
            name={displayName}
            username={selectedUser.username}
            gender={selectedUser.gender}
            size={40}
            isOnline={isOnline}
            showStatus
          />
          <div>
            <strong>{displayName}</strong>
            <small
              className={
                isTyping
                  ? "status-typing"
                  : isOnline
                  ? "status-online"
                  : "status-offline"
              }
            >
              {isTyping ? "typing…" : isOnline ? "Online" : "Offline"}
            </small>
          </div>
        </div>

        <div className="chat-actions">
          <button
            type="button"
            className={showInfo ? "active" : ""}
            onClick={() => setShowInfo((value) => !value)}
            title="Contact details"
            aria-label="Contact details"
          >
            {showInfo ? <FiX /> : <FiInfo />}
          </button>
        </div>
      </header>

      {showInfo && (
        <aside className="contact-drawer">
          <Avatar
            src={selectedUser.profilePhoto}
            name={displayName}
            username={selectedUser.username}
            gender={selectedUser.gender}
            size={56}
            isOnline={isOnline}
            showStatus
          />
          <div className="contact-drawer-info">
            <h3>{displayName}</h3>
            <p>@{selectedUser.username}</p>
            <div className="contact-chips">
              <span className={`status-chip ${isOnline ? "online" : "offline"}`}>
                {isOnline ? "Online now" : "Currently offline"}
              </span>
              {selectedUser.gender && (
                <span className="meta-chip">{selectedUser.gender}</span>
              )}
            </div>
          </div>
        </aside>
      )}

      <Messages />
      <SendInput />
    </section>
  );
};

export default MessageContainer;
