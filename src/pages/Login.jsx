import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import AuthCard from "../components/AuthCard";
import { clearError, login } from "../store/slices/authSlice.js";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      navigate("/chat");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4 transition-colors duration-300">
      <AuthCard
        title="Welcome back"
        footer={
          <>
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="text-[var(--text-link)] hover:underline font-medium">
              Create one
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <div className="text-red-500 text-sm text-center font-medium bg-red-100/10 p-2 rounded-lg border border-red-500/20">
              {typeof error === "string" ? error : "Login failed"}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-[var(--btn-text)] font-semibold shadow-lg hover:scale-[1.02] active:scale-95 disabled:opacity-60 transition-all"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </AuthCard>
    </div>
  );
};

export default Login;
