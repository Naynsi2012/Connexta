import { useEffect, useState } from "react";
import { getAvatarUrl, getInitials } from "../utils/avatar";

const Avatar = ({
  src,
  name = "",
  username = "",
  gender = "male",
  size = 44,
  isOnline = false,
  showStatus = false,
  className = "",
}) => {
  const resolvedSrc = src || getAvatarUrl(username || name, gender);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  const dimensionStyle = { width: size, height: size };

  return (
    <span
      className={`avatar-wrap ${className}`.trim()}
      style={dimensionStyle}
    >
      {failed ? (
        <span
          className={`avatar-fallback ${gender === "female" ? "female" : "male"}`}
          style={{ ...dimensionStyle, fontSize: Math.max(11, Math.round(size * 0.36)) }}
          aria-hidden="true"
        >
          {getInitials(name || username)}
        </span>
      ) : (
        <img
          src={resolvedSrc}
          alt={name || username || "User avatar"}
          style={dimensionStyle}
          onError={() => setFailed(true)}
        />
      )}
      {showStatus && (
        <i
          className={`status-dot ${isOnline ? "online" : "offline"}`}
          aria-label={isOnline ? "Online" : "Offline"}
        />
      )}
    </span>
  );
};

export default Avatar;
