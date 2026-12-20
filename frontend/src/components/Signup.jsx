import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMessageCircle,
  FiShield,
  FiUser,
  FiZap,
} from "react-icons/fi";
import api from "../api";
import Avatar from "./Avatar";
import { getAvatarUrl } from "../utils/avatar";

const Signup = () => {
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    password: "",
    conformPassword: "",
    gender: "male",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      password: form.password,
      conformPassword: form.conformPassword,
      gender: form.gender,
    };

    if (!payload.fullName || !payload.username) {
      toast.error("Please fill in your name and username");
      return;
    }
    if (payload.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (payload.password !== payload.conformPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/v1/user/register", payload);
      toast.success("Account created! Please sign in.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  const set = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const previewSeed = form.username.trim() || form.fullName.trim() || "connexta";

  return (
    <main className="auth-page signup-page">
      <section className="auth-art" aria-hidden="true">
        <div className="auth-art-copy">
          <div className="auth-art-brand">
            <span className="brand-mark">C</span>
            <span>Connexta</span>
          </div>
          <h2>Make every hello feel meaningful.</h2>
          <p className="auth-art-lead">
            Set up your profile in seconds and start chatting in real time with your circle.
          </p>
          <ul className="auth-features">
            <li>
              <FiZap />
              <span>Instant Socket.IO delivery</span>
            </li>
            <li>
              <FiMessageCircle />
              <span>Personalized avatars by gender</span>
            </li>
            <li>
              <FiShield />
              <span>Private, authenticated conversations</span>
            </li>
          </ul>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <span className="brand-mark">C</span> Connexta
          </div>
          <p className="eyebrow">Join the circle</p>
          <h1>Create your account</h1>
          <p className="auth-lead">A calmer, brighter place to stay connected.</p>
          <form onSubmit={submit}>
            <div className="avatar-preview-row">
              <Avatar
                src={getAvatarUrl(previewSeed, form.gender)}
                name={form.fullName || form.username || "User"}
                username={previewSeed}
                gender={form.gender}
                size={52}
              />
              <div>
                <strong>{form.fullName.trim() || "Your profile avatar"}</strong>
                <small>
                  Updates live from your username &amp; gender
                </small>
              </div>
            </div>

            <label htmlFor="signup-fullname">Full name</label>
            <div className="input-shell">
              <FiUser />
              <input
                id="signup-fullname"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                placeholder="Alex Morgan"
                required
              />
            </div>

            <label htmlFor="signup-username">Username</label>
            <div className="input-shell">
              <FiUser />
              <input
                id="signup-username"
                autoComplete="username"
                value={form.username}
                onChange={(e) => set("username", e.target.value)}
                placeholder="alex"
                required
              />
            </div>

            <div className="form-grid">
              <div>
                <label htmlFor="signup-password">Password</label>
                <div className="input-shell">
                  <FiLock />
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => set("password", e.target.value)}
                    placeholder="Min. 6 chars"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="signup-confirm">Confirm password</label>
                <div className="input-shell">
                  <FiLock />
                  <input
                    id="signup-confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.conformPassword}
                    onChange={(e) => set("conformPassword", e.target.value)}
                    placeholder="Repeat password"
                    required
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
            </div>

            <label>Gender</label>
            <div className="gender-options">
              {["male", "female"].map((gender) => (
                <button
                  type="button"
                  key={gender}
                  className={form.gender === gender ? "active" : ""}
                  onClick={() => set("gender", gender)}
                >
                  {gender}
                </button>
              ))}
            </div>

            <button className="primary-button" disabled={loading}>
              {loading ? "Creating…" : "Create account"} <FiArrowRight />
            </button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Signup;
