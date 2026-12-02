import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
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
      navigate("/");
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
    <div>
      <Link to="/login">login</Link>
      <Link to="/">home</Link>
      <h1>Register</h1>
      <h2>{JSON.stringify(user, null, 2)}</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="name">Name: </label>
          <input
            id="name"
            name="name"
            value={data.name}
            onChange={handleChange}
          />
        </div>
        <div className="input-group">
          <label htmlFor="email">Email: </label>
          <input
            id="email"
            name="email"
            type="email"
            value={data.email}
            onChange={handleChange}
          />
        </div>
        <div className="input-group">
          <label htmlFor="password">Password: </label>
          <input
            id="password"
            name="password"
            type="password"
            value={data.password}
            onChange={handleChange}
          />
        </div>
        <button type="submit" disabled={submitting}>
          Register
        </button>
      </form>
    </div>
  );
};

export default Register;
