import React, { useEffect, useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_URL || "http://localhost/asalink-arena-infc1/api";

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let left = "";
  let right = "";
  for (let i = 0; i < 3; i += 1) {
    left += chars[Math.floor(Math.random() * chars.length)];
    right += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${left}-${right}`;
}

// ==========================================
// KOMPONEN LOGIN SMARTBOARD GURU
// ==========================================
export default function Login({
  onLogin,
  onLoginSuccess,
  ruangKelas = "Smartboard · [Nama Ruang Kelas]",
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keluarOtomatis, setKeluarOtomatis] = useState(true);
  const [kodePairing, setKodePairing] = useState("K7Q-29D");
  const [detikTersisa, setDetikTersisa] = useState(60);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // ==========================================
  // HITUNG MUNDUR KODE SMARTBOARD (60 DETIK)
  // ==========================================
  useEffect(() => {
    const interval = setInterval(() => {
      setDetikTersisa((prev) => {
        if (prev <= 1) {
          setKodePairing(generateRoomCode());
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLoginSelesai = (userData) => {
    if (typeof onLoginSuccess === "function") {
      onLoginSuccess(userData);
    }
    if (typeof onLogin === "function") {
      onLogin(userData);
    }
  };

  // ==========================================
  // SUBMIT FORM LOGIN GURU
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

      handleLoginSelesai(
        cocok || {
          id: 1,
          nama: email.split("@")[0] || "Guru",
          email: email.trim(),
          role: "guru",
          autoLogout30Min: keluarOtomatis,
        }
      );
    } catch {
      handleLoginSelesai({
        id: 1,
        nama: email.split("@")[0] || "Guru",
        email: email.trim(),
        role: "guru",
        autoLogout30Min: keluarOtomatis,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#060a18",
        color: "#f8fafc",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "28px 32px",
        boxSizing: "border-box",
      }}
    >
      {/* TOP BAR */}
      <header
        style={{
          maxWidth: "1140px",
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
              width: "26px",
              height: "26px",
              borderRadius: "6px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "13px",
            }}
          >
            A
          </span>
          <strong style={{ fontSize: "14px", fontWeight: 700, color: "#f8fafc" }}>
            ASALink Arena
          </strong>
        </div>

        <div style={{ fontSize: "12px", color: "#94a3b8" }}>{ruangKelas}</div>
      </header>

      {/* KONTEN UTAMA */}
      <main style={{ maxWidth: "1140px", margin: "0 auto" }}>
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
            gridTemplateColumns: "minmax(340px, 1.35fr) minmax(300px, 1fr)",
            gap: "24px",
            alignItems: "stretch",
          }}
        >
          {/* PANEL KIRI: PINDAI QR & KODE PAIRING */}
          <section
            style={{
              backgroundColor: "#0c1438",
              border: "1px solid #1b2a6b",
              borderRadius: "16px",
              padding: "32px 28px",
              display: "flex",
              alignItems: "center",
              gap: "28px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: "152px",
                height: "152px",
                backgroundColor: "#ffffff",
                borderRadius: "14px",
                padding: "14px",
                boxSizing: "border-box",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "8px",
                flexShrink: 0,
              }}
            >
              <div style={{ border: "9px solid #090e24", borderRadius: "5px" }} />
              <div style={{ backgroundColor: "#090e24", borderRadius: "4px" }} />
              <div style={{ border: "9px solid #090e24", borderRadius: "5px" }} />
              <div style={{ backgroundColor: "#090e24", borderRadius: "4px" }} />
              <div style={{ border: "7px solid #090e24", borderRadius: "4px" }} />
              <div style={{ backgroundColor: "#090e24", borderRadius: "4px" }} />
              <div style={{ border: "9px solid #090e24", borderRadius: "5px" }} />
              <div style={{ backgroundColor: "#090e24", borderRadius: "4px" }} />
              <div style={{ backgroundColor: "#090e24", borderRadius: "4px" }} />
            </div>

            <div style={{ flex: 1, minWidth: "220px" }}>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#60a5fa",
                  marginBottom: "6px",
                }}
              >
                Disarankan
              </div>
              <h2
                style={{
                  margin: "0 0 12px",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#ffffff",
                }}
              >
                Pindai dari HP atau laptop
              </h2>
              <p
                style={{
                  margin: "0 0 18px",
                  fontSize: "12.5px",
                  lineHeight: 1.55,
                  color: "#cbd5e1",
                }}
              >
                Buka dashboard guru, pilih{" "}
                <strong style={{ color: "#ffffff" }}>Hubungkan smartboard</strong>,
                lalu pindai kode ini. Kata sandi tidak perlu diketik di layar
                kelas.
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "8px",
                }}
              >
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Atau masukkan kode
                </span>
                <strong
                  style={{
                    fontSize: "22px",
                    fontWeight: 800,
                    letterSpacing: "2px",
                    color: "#ffffff",
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  }}
                >
                  {kodePairing}
                </strong>
              </div>

              <div style={{ fontSize: "11px", color: "#64748b" }}>
                Kode berganti setiap 60 detik. (Pembaruan berikut: {detikTersisa}d)
              </div>
            </div>
          </section>

          {/* PANEL KANAN: FORM MASUK DENGAN AKUN */}
          <section
            style={{
              backgroundColor: "#141c38",
              border: "1px solid #232f5c",
              borderRadius: "16px",
              padding: "28px 26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <h2
                style={{
                  margin: "0 0 18px",
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#ffffff",
                }}
              >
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
                      border: "1px solid #2b3863",
                      backgroundColor: "#0c1226",
                      color: "#f8fafc",
                      fontSize: "13.5px",
                      boxSizing: "border-box",
                      outline: "none",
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
                      border: "1px solid #2b3863",
                      backgroundColor: "#0c1226",
                      color: "#f8fafc",
                      fontSize: "13.5px",
                      boxSizing: "border-box",
                      outline: "none",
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
                    marginTop: "2px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={keluarOtomatis}
                    onChange={(e) => setKeluarOtomatis(e.target.checked)}
                    style={{ accentColor: "#f97316", cursor: "pointer" }}
                  />
                  <span>Keluar otomatis setelah 30 menit tidak aktif</span>
                </label>

                {errorMsg && (
                  <div
                    style={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      backgroundColor: "rgba(239, 68, 68, 0.15)",
                      border: "1px solid rgba(239, 68, 68, 0.45)",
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
                    marginTop: "10px",
                    width: "100%",
                    padding: "11px 16px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: loading ? "#fdba74" : "#f97316",
                    color: "#090d1e",
                    fontWeight: 700,
                    fontSize: "13.5px",
                    cursor: loading ? "not-allowed" : "pointer",
                  }}
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
