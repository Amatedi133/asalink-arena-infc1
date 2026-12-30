import React, { useState } from "react";

export default function LoginSiswa({ onSubmit, onLogin, loading = false, error = "" }) {
  const [nis, setNis] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = nis.trim();
    if (!clean) {
      setLocalError("Silakan masukkan NIS terlebih dahulu.");
      return;
    }
    setLocalError("");

    const handler = typeof onSubmit === "function" ? onSubmit : onLogin;
    if (typeof handler === "function") {
      handler(clean);
    } else {
      localStorage.setItem("siswa_nis", clean);
      window.location.hash = "#/siswa";
    }
  };

  const activeError = error || localError;

  return (
    <div className="login-siswa-shell">
      <style>{`
        .login-siswa-shell {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          box-sizing: border-box;
          background:
            radial-gradient(circle at 20% 15%, rgba(99, 102, 241, 0.28), transparent 45%),
            radial-gradient(circle at 80% 85%, rgba(16, 185, 129, 0.2), transparent 45%),
            #090d16;
          font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        }
        .login-siswa-card {
          width: 100%;
          max-width: 420px;
          background: #ffffff;
          color: #0f172a;
          border-radius: 24px;
          padding: 32px 28px;
          box-sizing: border-box;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.45);
          border: 1px solid rgba(15, 23, 42, 0.08);
        }
        .login-siswa-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 999px;
          background: #eef2ff;
          color: #4338ca;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        .login-siswa-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          background: #4f46e5;
        }
        .login-siswa-title {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 700;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .login-siswa-desc {
          margin: 10px 0 24px;
          font-size: 14px;
          line-height: 1.55;
          color: #475569;
        }
        .login-siswa-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #334155;
          margin-bottom: 8px;
        }
        .login-siswa-input {
          width: 100%;
          box-sizing: border-box;
          padding: 13px 16px;
          border-radius: 12px;
          border: 1.5px solid #cbd5e1;
          background: #f8fafc;
          color: #0f172a;
          font-size: 15px;
          font-weight: 500;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        }
        .login-siswa-input:focus {
          background: #ffffff;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.15);
        }
        .login-siswa-error {
          margin-top: 12px;
          padding: 10px 12px;
          border-radius: 12px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 13px;
          font-weight: 500;
        }
        .login-siswa-btn {
          margin-top: 20px;
          width: 100%;
          padding: 14px 18px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 12px 24px rgba(79, 70, 229, 0.3);
          transition: transform 0.15s ease, filter 0.15s ease;
        }
        .login-siswa-btn:hover:not(:disabled) {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }
        .login-siswa-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .login-siswa-note {
          margin: 18px 0 0;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }
      `}</style>

      <div className="login-siswa-card">
        <div className="login-siswa-badge">
          <span className="login-siswa-dot" />
          Asalink Arena • Portal Siswa
        </div>

        <h1 className="login-siswa-title">Login Siswa</h1>
        <p className="login-siswa-desc">
          Masuk menggunakan <strong>NIS</strong> untuk mengakses soal dari bank soal guru.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="nis-input" className="login-siswa-label">
            NIS
          </label>
          <input
            id="nis-input"
            type="text"
            inputMode="numeric"
            autoComplete="username"
            value={nis}
            onChange={(e) => setNis(e.target.value)}
            placeholder="Contoh: 2026001"
            className="login-siswa-input"
          />

          {activeError ? <div className="login-siswa-error">{activeError}</div> : null}

          <button
            type="submit"
            disabled={loading || !nis.trim()}
            className="login-siswa-btn"
          >
            {loading ? "Memverifikasi NIS..." : "Masuk Dashboard Siswa →"}
          </button>
        </form>

        <p className="login-siswa-note">
          Pastikan NIS sesuai dengan daftar peserta sesi aktif.
        </p>
      </div>
    </div>
  );
}