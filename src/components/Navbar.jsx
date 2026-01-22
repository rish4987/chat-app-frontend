import { useSelector } from "react-redux";
import AvatarMenu from "./AvatarMenu";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const { theme, toggleTheme } = useTheme();

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 w-full bg-[var(--surface-glass)] backdrop-blur-md border-b border-[var(--border-soft)] shadow-sm px-6 py-4 flex items-center justify-between transition-colors duration-300">
      <h1 className="text-xl font-semibold">
        <span className="bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-transparent bg-clip-text">
          DevConnect
        </span>
      </h1>

      <div className="flex items-center gap-4">
        {/* THEME TOGGLE */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-[var(--surface-glass-strong)] transition-all active:scale-95"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === "light" ? (
            <span className="text-xl">🌙</span>
          ) : (
            <span className="text-xl">☀️</span>
          )}
        </button>

        <span className="text-sm font-medium text-[var(--text-primary)] hidden sm:block">
          {user.name}
        </span>
        <AvatarMenu />
      </div>
    </nav>
  );
};

export default Navbar;
