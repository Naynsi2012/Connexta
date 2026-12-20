import { useSelector } from "react-redux";
import Avatar from "./Avatar";

const Message = ({ message }) => {
  const authUser = useSelector((state) => state.user.authUser);
  const selectedUser = useSelector((state) => state.user.selectedUser);
  const mine = String(message.senderId) === String(authUser?._id);
  const time = message.createdAt
    ? new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(
        new Date(message.createdAt)
      )
    : "";

  return (
    <div className={`message-row ${mine ? "mine" : "theirs"}`}>
      {!mine && (
        <Avatar
          src={selectedUser?.profilePhoto}
          name={selectedUser?.fullName || selectedUser?.fullname}
          username={selectedUser?.username}
          gender={selectedUser?.gender}
          size={28}
          className="message-avatar-wrap"
        />
      )}
      <div className="message-content">
        <div className="bubble">{message.message}</div>
        {time && <small className="message-time">{time}</small>}
      </div>
    </div>
  );
};

export default Message;
