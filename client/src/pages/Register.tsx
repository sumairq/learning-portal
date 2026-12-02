import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import { ApiError } from "../lib/api";

const Register = () => {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      setSubmitting(true);
      await register(data);
      void navigate("/");
    } catch (err) {
      if (err instanceof ApiError) {
        const body = err.data as { errors?: { message: string }[] } | undefined;
        const fieldError = body?.errors?.[0]?.message;
        setError(fieldError ?? err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Main Form Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Create an account
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Fill in your details below to register.
          </p>
        </div>

        {/* Solid Error Alert */}
        {error && (
          <div className="mb-4 bg-red-600 text-white text-sm font-medium px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={data.name}
              onChange={handleChange}
              placeholder="Jane Doe"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={data.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={data.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 rounded-md transition-colors cursor-pointer"
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 hover:underline font-medium"
          >
            Login
          </Link>
        </p>
      </div>

      {/* Optional Debug Session Block (Matches Home Page) */}
      {user && (
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Current Session
          </h2>
          <pre className="bg-slate-900 text-slate-100 text-xs p-3 rounded-md overflow-x-auto">
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default Register;
