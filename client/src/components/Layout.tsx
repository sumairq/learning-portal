import { Outlet, Link } from "react-router-dom";
import { useAuth } from "../context/auth-context";

export default function Layout() {
  const { user, logout, isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Shared Header / Navbar */}
      <header className="bg-slate-900 text-white">
        <nav className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand / Logo */}
          <Link to="/" className="text-lg font-bold tracking-tight">
            Learning Portal
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-slate-300 transition-colors">
              Home
            </Link>
            <Link
              to="/about"
              className="hover:text-slate-300 transition-colors"
            >
              About
            </Link>

            {isLoading ? (
              /* Same padding & rounded corners as the button, with invisible text to lock exact dimensions */
              <div
                aria-hidden="true"
                className="bg-slate-700 motion-safe:animate-pulse px-4 py-2 rounded-md text-transparent select-none"
              >
                Login
              </div>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-slate-300">Hi, {user?.name}</span>
                <button
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition-colors"
                  onClick={logout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition-colors"
              >
                Login
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* Dynamic Page Content Renders Here */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10">
        <Outlet />
      </main>

      {/* Shared Footer */}
      <footer className="bg-slate-200 text-slate-600 text-sm">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center">
          <p>© 2026 Learning Portal. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
