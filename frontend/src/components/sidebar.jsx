import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiLogOut, FiSearch, FiX } from "react-icons/fi";
import api from "../api";
import { useSocket } from "../context/SocketContext";
import { clearMessages } from "../redux/messageSlice";
import { resetUserState } from "../redux/userSlice";
import Avatar from "./Avatar";
import OtherUsers from "./OtherUsers";

const Sidebar = () => {
  const [query, setQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { connected } = useSocket();

  const users = useSelector((state) => state.user.otherUsers);
  const authUser = useSelector((state) => state.user.authUser);
  const onlineUsers = useSelector((state) => state.user.onlineUsers);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return users;
    return users.filter(
      (user) =>
        (user.fullName || user.fullname || "").toLowerCase().includes(normalized) ||
        (user.username || "").toLowerCase().includes(normalized)
    );
  }, [users, query]);

  const onlineCount = useMemo(
    () => users.filter((user) => onlineUsers.includes(String(user._id))).length,
    [users, onlineUsers]
  );

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await api.post("/api/v1/user/logout");
      dispatch(clearMessages());
      dispatch(resetUserState());
      toast.success("Logged out");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Unable to log out");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span>Connexta</span>
        </div>
        <button
          className="logout-pill"
          onClick={logout}
          disabled={loggingOut}
          title="Log out"
        >
          <FiLogOut />
          <span>{loggingOut ? "…" : "Log out"}</span>
        </button>
      </header>

      <div className="search-box">
        <FiSearch />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people"
          aria-label="Search people"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            <FiX />
          </button>
        )}
      </div>

      <div className="conversation-label">
        <span>People ({filtered.length})</span>
        <span className={`online-pill ${onlineCount > 0 ? "has-online" : ""}`}>
          {onlineCount} online
        </span>
      </div>

      <OtherUsers users={filtered} search={query} />

      <div className="current-user">
        <Avatar
          src={authUser?.profilePhoto}
          name={authUser?.fullName || authUser?.fullname}
          username={authUser?.username}
          gender={authUser?.gender}
          size={40}
          isOnline={connected}
          showStatus
        />
        <div className="current-user-meta">
          <strong>{authUser?.fullName || authUser?.fullname}</strong>
          <small>
            @{authUser?.username} ·{" "}
            <span className={connected ? "status-text-online" : "status-text-offline"}>
              {connected ? "Connected" : "Reconnecting…"}
            </span>
          </small>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
