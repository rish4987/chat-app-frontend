import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signup, clearError } from "../store/slices/authSlice.js";
import AuthCard from "../components/AuthCard";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (formData.password !== formData.confirmPassword) {
      return; 
    }

    const result = await dispatch(
      signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })
    );

    if (signup.fulfilled.match(result)) {
      navigate("/chat");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4 transition-colors duration-300">
      <AuthCard
        title="Create Account"
        footer={
          <>
            Already have an account?{" "}
            <Link to="/login" className="text-[var(--text-link)] hover:underline font-medium">
              Sign in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {formData.password !== formData.confirmPassword && formData.confirmPassword && (
            <div className="text-red-500 text-sm text-center font-medium">
              Passwords do not match
            </div>
          )}

          {error && (
            <div className="text-red-500 text-sm text-center font-medium bg-red-100/10 p-2 rounded-lg border border-red-500/20">
              {typeof error === "string" ? error : "Signup failed"}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || formData.password !== formData.confirmPassword}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-[var(--btn-text)] font-semibold shadow-lg hover:scale-[1.02] active:scale-95 disabled:opacity-60 transition-all"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </AuthCard>
    </div>
  );
};

export default Signup;
