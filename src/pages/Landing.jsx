import { Link } from "react-router-dom";
import { useEffect, useRef } from "react";

const Landing = () => {
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-ios-slide-up");
            entry.target.classList.remove("opacity-0", "translate-y-4");
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
      observerRef.current.observe(el);
    });

    return () => observerRef.current.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-indigo-500/30">
      
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-[var(--surface-glass)] backdrop-blur-md border-b border-[var(--border-soft)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-transparent bg-clip-text">
              DevConnect
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              Log in
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2 rounded-full bg-[var(--text-primary)] text-[var(--bg-primary)] text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full -z-10" />
        
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-glass-strong)] border border-[var(--border-soft)] text-xs font-medium text-[var(--text-secondary)] animate-ios-fade-in">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            v2.0 is now live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] animate-ios-slide-up" style={{ animationDelay: "0.1s" }}>
            The communication tool for <br />
            <span className="bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-transparent bg-clip-text">
              high-performance teams
            </span>
          </h1>
          
          <p className="text-xl text-[var(--text-secondary)] max-w-2xl mx-auto animate-ios-slide-up" style={{ animationDelay: "0.2s" }}>
            Connect, collaborate, and ship faster with a chat experience designed for developers. 
            Real-time messaging, code sharing, and seamless integration.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-ios-slide-up" style={{ animationDelay: "0.3s" }}>
            <Link
              to="/signup"
              className="px-8 py-4 rounded-full bg-gradient-to-r from-[var(--accent-gradient-start)] to-[var(--accent-gradient-end)] text-white font-bold text-lg shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              Start for free
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 rounded-full bg-[var(--surface-glass-strong)] border border-[var(--border-soft)] text-[var(--text-primary)] font-bold text-lg hover:bg-[var(--hover-bg)] transition-all"
            >
              Log in
            </Link>
          </div>

          {/* MOCKUP */}
          <div className="mt-16 relative rounded-2xl border border-[var(--border-soft)] shadow-2xl overflow-hidden bg-[var(--bg-secondary)] reveal-on-scroll opacity-0 translate-y-4 transition-all duration-700">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-purple-500/5" />
            <img 
              src="https://mir-s3-cdn-cf.behance.net/project_modules/fs/ba4730101193071.664d2a04586ec.png"
              alt="App Interface" 
              className="w-full h-auto opacity-90"
            />
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="py-12 border-y border-[var(--border-soft)] bg-[var(--surface-glass)]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-medium text-[var(--text-secondary)] mb-8">TRUSTED BY INNOVATIVE TEAMS AT</p>
          <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            {["Acme Corp", "GlobalTech", "Nebula", "Velocity", "FoxRun"].map((logo) => (
              <span key={logo} className="text-xl font-bold text-[var(--text-primary)]">{logo}</span>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 reveal-on-scroll opacity-0 translate-y-4 transition-all duration-700">
            <h2 className="text-4xl font-bold mb-4">Built for speed</h2>
            <p className="text-xl text-[var(--text-secondary)]">Everything you need to sync with your team, minus the clutter.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Real-time Sync", desc: "Messages delivered instantly via WebSocket connections.", icon: "⚡" },
              { title: "Secure by Default", desc: "End-to-end encryption for all your private conversations.", icon: "🔒" },
              { title: "Developer First", desc: "Code syntax highlighting and markdown support built-in.", icon: "💻" },
              { title: "Global Search", desc: "Find any message or file in milliseconds.", icon: "🔍" },
              { title: "Team Management", desc: "Organize users with advanced permissions and roles.", icon: "👥" },
              { title: "Dark Mode", desc: "Beautiful dark theme that's easy on the eyes.", icon: "🌙" }
            ].map((feature, i) => (
              <div 
                key={i} 
                className="p-8 rounded-3xl bg-[var(--surface-glass-strong)] border border-[var(--border-soft)] hover:border-[var(--accent-gradient-start)] transition-colors group reveal-on-scroll opacity-0 translate-y-4 duration-700"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-2xl bg-[var(--bg-primary)] flex items-center justify-center text-2xl mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 px-6 bg-[var(--bg-secondary)] border-y border-[var(--border-soft)]">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-16 reveal-on-scroll opacity-0 translate-y-4 transition-all duration-700">Workflow meant for humans</h2>
          <div className="grid md:grid-cols-3 gap-12 relative">
             {/* Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-[var(--border-soft)] to-transparent" />
            
            {[
              { step: "01", title: "Create Account", desc: "Sign up in seconds and set up your profile." },
              { step: "02", title: "Invites Team", desc: "Send links to your teammates and organize channels." },
              { step: "03", title: "Start Shipping", desc: "Collaborate in real-time and move work forward." }
            ].map((step, i) => (
              <div key={i} className="relative text-center reveal-on-scroll opacity-0 translate-y-4 transition-all duration-700" style={{ transitionDelay: `${i * 200}ms` }}>
                <div className="w-24 h-24 mx-auto rounded-full bg-[var(--surface-glass)] border border-[var(--border-soft)] flex items-center justify-center text-3xl font-bold text-[var(--accent-gradient-start)] mb-6 shadow-lg relative z-10 backdrop-blur-xl">
                  {step.step}
                </div>
                <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                <p className="text-[var(--text-secondary)]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Loved by developers</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {[
            { quote: "DevConnect changed how our engineering team communicates. It's fast, simple, and just works.", author: "Sarah J.", role: "CTO at TechFlow" },
            { quote: "Finally a chat app that doesn't feel bloated. The code snippet sharing is a game changer.", author: "Mike T.", role: "Senior Dev at CodeBase" }
          ].map((t, i) => (
            <div key={i} className="p-8 rounded-3xl bg-[var(--surface-glass-strong)] border border-[var(--border-soft)] shadow-sm">
              <div className="text-yellow-500 text-xl mb-4">★★★★★</div>
              <p className="text-lg font-medium mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[var(--bg-secondary)]" />
                <div className="text-left">
                  <div className="font-bold">{t.author}</div>
                  <div className="text-sm text-[var(--text-secondary)]">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto rounded-[3rem] bg-[var(--text-primary)] relative overflow-hidden text-center py-20 px-6">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20" />
            <div className="relative z-10 space-y-8">
              <h2 className="text-4xl md:text-5xl font-bold text-[var(--bg-primary)]">Ready to transform your workflow?</h2>
              <p className="text-xl text-[var(--bg-primary)]/80 max-w-2xl mx-auto">
                Join thousands of teams already shipping faster with DevConnect.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/signup"
                  className="px-8 py-4 rounded-full bg-[var(--bg-primary)] text-[var(--text-primary)] font-bold text-lg hover:scale-105 transition-transform"
                >
                  Get Started for Free
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-4 rounded-full border border-[var(--bg-primary)]/30 text-[var(--bg-primary)] font-bold text-lg hover:bg-[var(--bg-primary)]/10 transition-colors"
                >
                  Contact Sales
                </Link>
              </div>
            </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-[var(--border-soft)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8">
          <div>
            <div className="font-bold text-xl mb-4">DevConnect</div>
            <p className="text-[var(--text-secondary)] text-sm">
              Making remote work feel less distant. <br />
              © 2026 DevConnect Inc.
            </p>
          </div>
          {["Product", "Company", "Resources"].map((col) => (
            <div key={col}>
              <h4 className="font-bold mb-4">{col}</h4>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li><a href="#" className="hover:text-[var(--text-primary)]">Overview</a></li>
                <li><a href="#" className="hover:text-[var(--text-primary)]">Pricing</a></li>
                <li><a href="#" className="hover:text-[var(--text-primary)]">Blog</a></li>
              </ul>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
};

export default Landing;
