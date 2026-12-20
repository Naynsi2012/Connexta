import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import api from "./api";
import HomePage from "./components/HomePage";
import Login from "./components/Login";
import Signup from "./components/Signup";
import { setAuthStatus, setAuthUser } from "./redux/userSlice";
import "./App.css";

const AppLoader = () => (
  <div className="app-loading">
    <div className="loader-card">
      <span className="brand-mark">C</span>
      <span className="spinner" aria-hidden="true" />
      <p>Loading Connexta…</p>
    </div>
  </div>
);

const Protected = ({ children }) => {
  const authUser = useSelector((state) => state.user.authUser);
  const status = useSelector((state) => state.user.authStatus);
  if (status === "loading") return <AppLoader />;
  return authUser ? children : <Navigate to="/login" replace />;
};

const PublicOnly = ({ children }) => {
  const authUser = useSelector((state) => state.user.authUser);
  const status = useSelector((state) => state.user.authStatus);
  if (status === "loading") return <AppLoader />;
  return authUser ? <Navigate to="/messages" replace /> : children;
};

function AppRoutes() {
  const authUser = useSelector((state) => state.user.authUser);
  const status = useSelector((state) => state.user.authStatus);

  if (status === "loading") return <AppLoader />;

  return (
    <Routes>
      <Route path="/" element={<Navigate to={authUser ? "/messages" : "/login"} replace />} />
      <Route path="/messages" element={<Protected><HomePage /></Protected>} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Signup /></PublicOnly>} />
      <Route path="*" element={<Navigate to={authUser ? "/messages" : "/login"} replace />} />
    </Routes>
  );
}

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setAuthStatus("loading"));
    let active = true;
    api
      .get("/api/v1/user/me")
      .then((res) => {
        if (!active) return;
        dispatch(setAuthUser(res.data));
        dispatch(setAuthStatus("authenticated"));
      })
      .catch(() => {
        if (!active) return;
        dispatch(setAuthUser(null));
        dispatch(setAuthStatus("unauthenticated"));
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}

export default App;
