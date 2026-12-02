import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user, logout } = useAuth();
  return (
    <div>
      <Link to="/login">login</Link>
      <button onClick={() => logout()}>logout</button>

      <h1>Home</h1>
      <h2>{JSON.stringify(user, null, 2)}</h2>
    </div>
  );
};

export default Home;
