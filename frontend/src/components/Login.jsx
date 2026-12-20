import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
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
import { setAuthStatus, setAuthUser } from "../redux/userSlice";

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      username: form.username.trim(),
      password: form.password,
    };
    if (!payload.username || !payload.password) {
      toast.error("Please enter both username and password");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/api/v1/user/login", payload);
      dispatch(setAuthUser(res.data));
      dispatch(setAuthStatus("authenticated"));
      toast.success(`Welcome back, ${res.data.fullName || res.data.username}`);
      navigate("/messages", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-art" aria-hidden="true">
        <div className="auth-art-copy">
          <div className="auth-art-brand">
            <span className="brand-mark">C</span>
            <span>Connexta</span>
          </div>
          <h2>Conversations feel closer when distance disappears.</h2>
          <p className="auth-art-lead">
            Instant messaging with live presence, real-time delivery, and a calm, focused workspace.
          </p>
          <ul className="auth-features">
            <li>
              <FiZap />
              <span>Real-time messages via Socket.IO</span>
            </li>
            <li>
              <FiMessageCircle />
              <span>Accurate online &amp; typing indicators</span>
            </li>
            <li>
              <FiShield />
              <span>Secure cookie-based sessions</span>
            </li>
          </ul>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <span className="brand-mark">C</span> Connexta
          </div>
          <p className="eyebrow">Welcome back</p>
          <h1>Sign in to Connexta</h1>
          <p className="auth-lead">Pick up where your conversations left off.</p>
          <form onSubmit={submit}>
            <label htmlFor="login-username">Username</label>
            <div className="input-shell">
              <FiUser />
              <input
                id="login-username"
                autoComplete="username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Enter your username"
                required
              />
            </div>

            <label htmlFor="login-password">Password</label>
            <div className="input-shell">
              <FiLock />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="input-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <button className="primary-button" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"} <FiArrowRight />
            </button>
          </form>
          <p className="auth-switch">
            New to Connexta? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Login;
