const AuthCard = ({ title, children, footer }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(168,85,247,0.18),transparent_50%),radial-gradient(900px_circle_at_80%_30%,rgba(236,72,153,0.14),transparent_45%)]" />
      <div className="w-full max-w-md bg-slate-950 backdrop-blur border border-slate-800 rounded-2xl p-8 shadow-xl">
        <h2 className="text-3xl font-semibold text-center mb-6 bg-gradient-to-r from-purple-400 to-pink-500 text-transparent bg-clip-text">
          {title}
        </h2>

        {children}

        {footer && (
          <div className="mt-6 text-center text-sm text-gray-400">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthCard;
