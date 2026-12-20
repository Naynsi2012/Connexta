import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import useGetMessages from "../hooks/useGetMessages";
import Avatar from "./Avatar";
import Message from "./Message";

const Messages = () => {
  useGetMessages();
  const messages = useSelector((state) => state.message.messages);
  const loading = useSelector((state) => state.message.loading);
  const selectedUser = useSelector((state) => state.user.selectedUser);
  const typingUsers = useSelector((state) => state.user.typingUsers);
  const bottom = useRef(null);

  const isTyping = selectedUser?._id
    ? Boolean(typingUsers[String(selectedUser._id)])
    : false;

  useEffect(() => {
    if (bottom.current) {
      bottom.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  if (loading) {
    return (
      <div className="messages messages-centered">
        <span className="spinner" aria-hidden="true" />
        <p className="messages-hint">Loading messages…</p>
      </div>
    );
  }

  return (
    <div className="messages">
      {messages.length === 0 && !isTyping && (
        <div className="empty-conversation">
          <Avatar
            src={selectedUser?.profilePhoto}
            name={selectedUser?.fullName || selectedUser?.fullname}
            username={selectedUser?.username}
            gender={selectedUser?.gender}
            size={60}
          />
          <h3>Say hello to {selectedUser?.fullName || selectedUser?.fullname}</h3>
          <p>Messages you send will appear here in real time.</p>
        </div>
      )}

      {messages.map((message) => (
        <Message key={message._id} message={message} />
      ))}

      {isTyping && (
        <div className="message-row theirs">
          <Avatar
            src={selectedUser?.profilePhoto}
            name={selectedUser?.fullName || selectedUser?.fullname}
            username={selectedUser?.username}
            gender={selectedUser?.gender}
            size={28}
            className="message-avatar-wrap"
          />
          <div className="bubble typing-bubble" aria-label="Typing">
            <span />
            <span />
            <span />
          </div>
        </div>
      )}

      <div ref={bottom} />
    </div>
  );
};

export default Messages;
