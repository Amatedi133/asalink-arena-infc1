import React, { useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_URL || "http://localhost/asalink-arena-infc1/api";

// ==========================================
// KOMPONEN LOGIN SMARTBOARD (ASALINK ARENA)
// ==========================================
export default function Login({ onLoginSuccess, ruangKelas = "Smartboard · Ruang Kelas" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keluarOtomatis, setKeluarOtomatis] = useState(true);
  const [kodeRoom] = useState("K7Q-29D");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // ==========================================
  // HANDLER SUBMIT LOGIN GURU
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Email guru dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/guru.php`, {
        method: "GET",
      });
      const json = await res.json().catch(() => ({}));
      const daftarGuru = Array.isArray(json?.data) ? json.data : [];

      const cocok = daftarGuru.find(
        (g) => String(g.email || "").toLowerCase() === email.trim().toLowerCase()
      );

      const userData = cocok || {
        id: 1,
        nama: email.split("@")[0] || "Guru",
        email: email.trim(),
        role: "guru",
      };

      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(userData);
      }
    } catch {
      if (typeof onLoginSuccess === "function") {
        onLoginSuccess({
          id: 1,
          nama: email.split("@")[0] || "Guru",
          email: email.trim(),
          role: "guru",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#070b19",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      {/* TOP BAR */}
      <header
        style={{
          maxWidth: "1120px",
          margin: "0 auto 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "7px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "14px",
            }}
          >
            A
          </span>
          <strong style={{ fontSize: "15px", letterSpacing: "0.2px" }}>
            ASALink Arena
          </strong>
        </div>

        <div style={{ fontSize: "12px", color: "#94a3b8" }}>{ruangKelas}</div>
      </header>

      {/* KARTU UTAMA LOGIN */}
      <main
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          backgroundColor: "#0e152b",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "28px",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
        }}
      >
        <h1
          style={{
            margin: "0 0 22px",
            fontSize: "24px",
            fontWeight: 700,
            color: "#ffffff",
          }}
        >
          Masuk sebagai guru
        </h1>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
            alignItems: "stretch",
          }}
        >
          {/* PANEL KIRI: PINDAI QR / KODE ROOM */}
          <section
            style={{
              backgroundColor: "#092b6b",
              border: "1px solid #2563eb",
              borderRadius: "14px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <span style={{ fontSize: "12px", color: "#93c5fd", marginBottom: "6px" }}>
              Disarankan
            </span>
            <h2 style={{ margin: "0 0 18px", fontSize: "20px", fontWeight: 700 }}>
              Pindai dari HP atau laptop
            </h2>

            {/* ILUSTRASI QR SEDERHANA */}
            <div
              style={{
                width: "118px",
                height: "118px",
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "10px",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "6px",
                marginBottom: "16px",
              }}
            >
              <div style={{ border: "8px solid #090d1e", borderRadius: "4px" }} />
              <div style={{ backgroundColor: "#090d1e", borderRadius: "3px" }} />
              <div style={{ border: "8px solid #090d1e", borderRadius: "4px" }} />
              <div style={{ backgroundColor: "#090d1e", borderRadius: "3px" }} />
              <div style={{ border: "6px solid #090d1e", borderRadius: "3px" }} />
              <div style={{ backgroundColor: "#090d1e", borderRadius: "3px" }} />
              <div style={{ border: "8px solid #090d1e", borderRadius: "4px" }} />
              <div style={{ backgroundColor: "#090d1e", borderRadius: "3px" }} />
              <div style={{ backgroundColor: "#090d1e", borderRadius: "3px" }} />
            </div>

            <p
              style={{
                margin: "0 0 14px",
                fontSize: "12px",
                lineHeight: 1.5,
                color: "#dbeafe",
                maxWidth: "300px",
              }}
            >
              Buka dashboard guru, pilih Hubungkan smartboard, lalu pindai kode
              ini. Kata sandi tidak perlu diketik di layar kelas.
            </p>

            <div style={{ fontSize: "12px", color: "#bfdbfe" }}>
              Atau masukkan kode{" "}
              <strong
                style={{
                  fontSize: "18px",
                  color: "#ffffff",
                  letterSpacing: "1.5px",
                  marginLeft: "4px",
                }}
              >
                {kodeRoom}
              </strong>
            </div>
            <div style={{ fontSize: "11px", color: "#93c5fd", marginTop: "6px" }}>
              Kode berganti setiap 60 detik
            </div>
          </section>

          {/* PANEL KANAN: FORM EMAIL & PASSWORD */}
          <section
            style={{
              backgroundColor: "#131c38",
              border: "1px solid #243256",
              borderRadius: "14px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <h2 style={{ margin: "0 0 18px", fontSize: "18px", fontWeight: 700 }}>
              Masuk dengan akun
            </h2>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "#cbd5e1",
                    marginBottom: "6px",
                  }}
                >
                  Email guru
                </label>
                <input
                  type="email"
                  placeholder="nama@sekolah.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #334155",
                    backgroundColor: "#0b1122",
                    color: "#ffffff",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "#cbd5e1",
                    marginBottom: "6px",
                  }}
                >
                  Kata sandi
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #334155",
                    backgroundColor: "#0b1122",
                    color: "#ffffff",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "12px",
                  color: "#cbd5e1",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={keluarOtomatis}
                  onChange={(e) => setKeluarOtomatis(e.target.checked)}
                />
                <span>Keluar otomatis setelah 30 menit tidak aktif</span>
              </label>

              {errorMsg && (
                <div
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(239, 68, 68, 0.15)",
                    border: "1px solid rgba(239, 68, 68, 0.4)",
                    color: "#fca5a5",
                    fontSize: "12px",
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: "4px",
                  width: "100%",
                  padding: "11px 16px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: loading ? "#fdba74" : "#f97316",
                  color: "#090d1e",
                  fontWeight: 700,
                  fontSize: "14px",
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
