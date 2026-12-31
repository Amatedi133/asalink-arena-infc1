import React, { useMemo, useState } from "react";
import "./LoginGuru.css";

const MAPEL_THEMES = {
  Matematika: {
    label: "Matematika",
    email: "matematika@asalink.id",
    tagline: "Logika, aljabar, dan kuis cepat di smartboard.",
    gradient: "linear-gradient(135deg, #4f46e5 0%, #2563eb 52%, #06b6d4 100%)",
    btn: "#4f46e5",
  },
  Biologi: {
    label: "Biologi",
    email: "biologi@asalink.id",
    tagline: "Eksplorasi sel, ekosistem, dan bank soal visual.",
    gradient: "linear-gradient(135deg, #059669 0%, #0d9488 52%, #84cc16 100%)",
    btn: "#059669",
  },
  Sejarah: {
    label: "Sejarah",
    email: "sejarah@asalink.id",
    tagline: "Linimasa peradaban, arsip, dan diskusi kelas.",
    gradient: "linear-gradient(135deg, #d97706 0%, #ea580c 52%, #f43f5e 100%)",
    btn: "#d97706",
  },
  Informatika: {
    label: "Informatika",
    email: "informatika@asalink.id",
    tagline: "Komputasi, algoritma, dan arena latihan interaktif.",
    gradient: "linear-gradient(135deg, #7c3aed 0%, #c026d3 52%, #ec4899 100%)",
    btn: "#7c3aed",
  },
};

export default function LoginGuru({ apiUrl = "/api/guru.php", onSuccess }) {
  const [selectedMapel, setSelectedMapel] = useState("Matematika");
  const [email, setEmail] = useState(MAPEL_THEMES.Matematika.email);
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const theme = useMemo(
    () => MAPEL_THEMES[selectedMapel] || MAPEL_THEMES.Matematika,
    [selectedMapel]
  );

  const handleQuickPick = (mapelKey) => {
    setSelectedMapel(mapelKey);
    setEmail(MAPEL_THEMES[mapelKey].email);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !(data.status ?? data.success)) {
        setError(data.message || "Email atau sandi tidak sesuai.");
        return;
      }
      localStorage.setItem("asalink_guru", JSON.stringify(data.data));
      onSuccess?.(data.data);
    } catch {
      setError("Gagal terhubung ke server. Cek Laragon / api/guru.php.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lg-page" style={{ "--lg-btn": theme.btn }}>
      <div className="lg-glow lg-glow-top" style={{ background: theme.gradient }} />
      <div className="lg-glow lg-glow-bottom" />

      <div className="lg-card">
        <div className="lg-left" style={{ background: theme.gradient }}>
          <div>
            <div className="lg-top-row">
              <span className="lg-pill">
                <span className="lg-dot" />
                ASALink Arena · Portal Guru
              </span>
              <span className="lg-badge">{theme.label}</span>
            </div>

            <h1 className="lg-hero-title">
              Masuk ke ruang kelas {theme.label.toLowerCase()}.
            </h1>
            <p className="lg-hero-desc">
              {theme.tagline} Kelola bank soal, sesi smartboard, dan pantau peringkat siswa dalam satu layar.
            </p>

            <div className="lg-pick-label">Pratinjau &amp; isi cepat akun mapel</div>
            <div className="lg-pick-grid">
              {Object.keys(MAPEL_THEMES).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleQuickPick(key)}
                  className={`lg-pick-btn ${key === selectedMapel ? "active" : ""}`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="lg-left-footer">
            <span>Autentikasi BCrypt (password_verify)</span>
            <span>4 Mapel Aktif</span>
          </div>
        </div>

        <div className="lg-right">
          <p className="lg-eyebrow">Selamat datang kembali</p>
          <h2 className="lg-title">Login Dashboard Guru</h2>
          <p className="lg-subtitle">
            Gunakan email mapel yang terdaftar di database <code>guru</code>.
          </p>

          {error && <div className="lg-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="lg-field">
              <label className="lg-label">Email Guru</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="matematika@asalink.id"
                className="lg-input"
              />
            </div>

            <div className="lg-field">
              <div className="lg-label-row">
                <label className="lg-label" style={{ marginBottom: 0 }}>
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="lg-toggle-pass"
                >
                  {showPass ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="lg-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="lg-submit"
              style={{ background: theme.btn }}
            >
              {loading ? "Memverifikasi..." : `Masuk sebagai Guru ${theme.label}`}
            </button>
          </form>

          <div className="lg-info">
            <strong>Akun terdaftar (4 mapel):</strong>
            matematika@asalink.id · biologi@asalink.id · sejarah@asalink.id · informatika@asalink.id
          </div>
        </div>
      </div>
    </div>
  );
}


