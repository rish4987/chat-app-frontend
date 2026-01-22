import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { logoutThunk } from "../store/slices/authSlice.js";
import { disconnectSocket } from "../socket/socket.js";

const AvatarMenu = () => {
  const { user, loading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (!user) return null;

  const initials =
    user?.name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "U";
//logout handler disconnects socket and dispatches logout thunk
  const onLogout = async () => {
    disconnectSocket();
    await dispatch(logoutThunk());
    navigate("/login");
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500/60"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {user.profileImg ? (
          <img
            src={user.profileImg}
            alt={`${user.name || "User"} avatar`}
            className="h-10 w-10 rounded-full object-cover border border-gray-700"
            onError={(e) => {
              e.currentTarget.src = "";
            }}
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-slate-700 border border-slate-600 grid place-items-center text-sm font-semibold text-white">
            {initials}
          </div>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-3 w-56 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-dropdown)] backdrop-blur-xl shadow-xl overflow-hidden animate-ios-scale-in origin-top-right"
        >
          <div className="px-4 py-3 border-b border-[var(--border-soft)]">
            <div className="text-sm text-[var(--text-primary)] font-semibold truncate">
              {user.name || "User"}
            </div>
            <div className="text-xs text-[var(--text-secondary)] truncate">
              {user.email || ""}
            </div>
          </div>

          <div className="p-2">
            <Link
              to="/chat"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block w-full px-3 py-2 rounded-xl text-sm text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors"
            >
              Chat
            </Link>
            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block w-full px-3 py-2 rounded-xl text-sm text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors"
            >
              Profile
            </Link>
            <button
              type="button"
              role="menuitem"
              disabled={loading}
              onClick={onLogout}
              className="mt-1 w-full text-left px-3 py-2 rounded-xl text-sm text-red-200 hover:bg-red-500/10 disabled:opacity-60"
            >
              {loading ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvatarMenu;
