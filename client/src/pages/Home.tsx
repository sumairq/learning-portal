import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Home</h1>
          <p className="text-sm text-slate-500">
            {user
              ? "You are currently signed in."
              : "Welcome! Please log in to continue."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              onClick={() => logout()}
              className="bg-red-600 hover:bg-red-500 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-medium px-4 py-2 rounded-md transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      {/* User Data Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Session State
        </h2>
        <pre className="bg-slate-900 text-slate-100 text-sm p-4 rounded-md overflow-x-auto">
          {JSON.stringify(user?.name, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default Home;
