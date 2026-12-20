import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiSend } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../api";
import { useSocket } from "../context/SocketContext";
import { addMessage } from "../redux/messageSlice";
import { updateConversationPreview } from "../redux/userSlice";

const SendInput = () => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.user.authUser);
  const selectedUser = useSelector((state) => state.user.selectedUser);
  const { emitTyping, emitStopTyping } = useSocket();
  const typingTimerRef = useRef(null);
  const lastTargetRef = useRef(null);

  useEffect(() => {
    const previousTarget = lastTargetRef.current;
    if (previousTarget && previousTarget !== selectedUser?._id) {
      emitStopTyping(previousTarget);
    }
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    lastTargetRef.current = selectedUser?._id || null;
    setText("");

    return () => {
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, [selectedUser?._id, emitStopTyping]);

  const handleChange = (event) => {
    const value = event.target.value;
    setText(value);

    if (!selectedUser?._id) return;

    if (value.trim()) {
      emitTyping(selectedUser._id);
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
      }
      typingTimerRef.current = window.setTimeout(() => {
        emitStopTyping(selectedUser._id);
        typingTimerRef.current = null;
      }, 1500);
    } else {
      emitStopTyping(selectedUser._id);
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const message = text.trim();
    if (!message || !selectedUser || sending) return;

    setSending(true);
    emitStopTyping(selectedUser._id);
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    try {
      const res = await api.post(`/api/v1/message/send/${selectedUser._id}`, {
        message,
      });
      dispatch(addMessage(res.data));
      dispatch(
        updateConversationPreview({
          userId: selectedUser._id,
          message: res.data.message,
          createdAt: res.data.createdAt,
          senderId: authUser?._id,
        })
      );
      setText("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Message could not be sent");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="composer" onSubmit={submit}>
      <input
        value={text}
        onChange={handleChange}
        placeholder={`Message ${selectedUser?.fullName || selectedUser?.fullname || ""}`}
        disabled={!selectedUser}
        aria-label="Message input"
      />
      <button
        type="submit"
        disabled={sending || !text.trim() || !selectedUser}
        title="Send message"
        aria-label="Send message"
      >
        <FiSend />
      </button>
    </form>
  );
};

export default SendInput;
