import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import api from "../api/axios";
import { fetchMe } from "../store/slices/authSlice.js";

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileImg, setProfileImg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setProfileImg(user.profileImg || "");
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        Loading profile...
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();

    if (
      name === user.name &&
      email === user.email &&
      profileImg === user.profileImg
    ) {
      toast("No changes detected", { icon: "ℹ️" });
      return;
    }

    try {
      setSaving(true);
      await api.put("/users/me", { name, email, profileImg });
      await dispatch(fetchMe());
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300 flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-[var(--surface-glass-strong)] backdrop-blur-xl border border-[var(--border-soft)] rounded-3xl p-8 shadow-card animate-ios-scale-in">
        <h2 className="text-3xl font-bold text-center mb-6 bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-transparent bg-clip-text">
          Your Profile
        </h2>

        <div className="flex flex-col items-center mb-6">
          <img
            src={profileImg || "https://via.placeholder.com/120"}
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/120";
            }}
            alt="avatar"
            className="w-28 h-28 rounded-full object-cover border-4 border-[var(--bg-primary)] shadow-lg"
          />
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <input
            type="text"
            placeholder="Full name"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--input-text)] placeholder-[var(--placeholder-text)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--input-text)] placeholder-[var(--placeholder-text)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Profile image URL"
            className="w-full p-4 rounded-xl bg-[var(--input-bg)] border border-[var(--border-soft)] focus:border-[var(--accent-gradient-start)] outline-none text-[var(--input-text)] placeholder-[var(--placeholder-text)] transition-all focus:ring-2 focus:ring-[var(--accent-glow)]"
            value={profileImg}
            onChange={(e) => setProfileImg(e.target.value)}
          />

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-white font-bold shadow-lg hover:scale-[1.02] active:scale-95 disabled:opacity-60 transition-all"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
