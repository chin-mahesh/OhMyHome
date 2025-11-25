import { useState, useEffect } from "react";

export default function Navbar() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <nav className="w-full bg-brand-bg text-brand-text shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* LEFT: Brand */}
        <h1 className="text-xl md:text-2xl font-bold tracking-wide text-brand-primary">
          OhMyHome
        </h1>

        {/* RIGHT: Theme + Links + Mobile Menu */}
        <div className="flex items-center gap-6">

          {/* Desktop Nav Links */}
          <div className="hidden md:flex gap-6 text-sm font-medium">
            <button className="hover:text-brand-primary transition">Home</button>
            <button className="hover:text-brand-primary transition">Listings</button>
            <button className="hover:text-brand-primary transition">Contact</button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="text-xl hover:text-brand-primary transition"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {/* Mobile Menu */}
          <button className="md:hidden text-2xl hover:text-brand-primary transition">
            ☰
          </button>
        </div>

      </div>
    </nav>
  );
}
