import { useState } from "react";

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (username.trim() === "admin" && password === "admin123") {
      setError("");
      onLoginSuccess(username.trim());
    } else {
      setError("Username atau password salah. Gunakan: admin / admin123");
    }
  };

  return (
    <div className="login-box">
      <div className="login-header">
        <span className="brand-badge">AA</span>
        <div>
          <h2 className="login-title">Login Asalink Arena</h2>
          <p className="login-subtitle">Masuk untuk mengelola bank soal.</p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="admin123"
          />
        </div>

        <button type="submit" className="btn-primary full-width">
          Masuk
        </button>
      </form>
    </div>
  );
};

export default Login;