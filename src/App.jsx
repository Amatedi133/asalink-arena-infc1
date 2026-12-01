import { useState, useEffect } from "react";
import "./App.css";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import TambahSoal from "./components/TambahSoal";
import PreviewKuis from "./components/PreviewKuis";

const STORAGE_SOAL_KEY = "asalink_arena_soal_list";
const STORAGE_USER_KEY = "asalink_arena_user";

const SOAL_AWAL = [
  {
    id: 1,
    pertanyaan: "Apa kepanjangan dari HTML dalam pengembangan web?",
    opsi: {
      A: "HyperText Markup Language",
      B: "HighText Machine Language",
      C: "Hyperlink and Text Management Language",
      D: "Home Tool Markup Language",
    },
    jawabanBenar: "A",
  },
  {
    id: 2,
    pertanyaan: "Perintah Git untuk mengirim commit lokal ke repository remote adalah...",
    opsi: {
      A: "git pull",
      B: "git push",
      C: "git clone",
      D: "git status",
    },
    jawabanBenar: "B",
  },
];

export default function App() {
  const [user, setUser] = useState(() => {
    return localStorage.getItem(STORAGE_USER_KEY) || "";
  });

  const [halaman, setHalaman] = useState("dashboard");

  const [soalList, setSoalList] = useState(() => {
    try {
      const tersimpan = localStorage.getItem(STORAGE_SOAL_KEY);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Gunakan data awal jika data tersimpan tidak valid
    }
    return SOAL_AWAL;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_SOAL_KEY, JSON.stringify(soalList));
  }, [soalList]);

  const handleLogin = (username) => {
    setUser(username);
    localStorage.setItem(STORAGE_USER_KEY, username);
    setHalaman("dashboard");
  };

  const handleLogout = () => {
    setUser("");
    localStorage.removeItem(STORAGE_USER_KEY);
  };

  const handleTambahSoal = (soalBaru) => {
    const itemBaru = {
      id: Date.now(),
      pertanyaan: soalBaru.pertanyaan || soalBaru.soal || "",
      opsi: soalBaru.opsi || {
        A: soalBaru.opsiA || soalBaru.a || "",
        B: soalBaru.opsiB || soalBaru.b || "",
        C: soalBaru.opsiC || soalBaru.c || "",
        D: soalBaru.opsiD || soalBaru.d || "",
      },
      jawabanBenar: (
        soalBaru.jawabanBenar ||
        soalBaru.kunci ||
        soalBaru.jawaban ||
        "A"
      ).toUpperCase(),
    };
    setSoalList((prev) => [...prev, itemBaru]);
    setHalaman("daftar-soal");
  };

  const handleHapusSoal = (id) => {
    setSoalList((prev) => prev.filter((item) => item.id !== id));
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <span className="brand-badge">AA</span>
          <div>
            <h1 className="app-title">Asalink Arena - Manajemen Soal</h1>
            <small className="brand-sub">Login sebagai: {user}</small>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            type="button"
            className={`nav-btn ${halaman === "dashboard" ? "active" : ""}`}
            onClick={() => setHalaman("dashboard")}
          >
            Dashboard
          </button>

          <button
            type="button"
            className={`nav-btn ${halaman === "tambah-soal" ? "active" : ""}`}
            onClick={() => setHalaman("tambah-soal")}
          >
            Tambah Soal
          </button>

          <button
            type="button"
            className={`nav-btn ${halaman === "daftar-soal" ? "active" : ""}`}
            onClick={() => setHalaman("daftar-soal")}
          >
            Daftar Soal ({soalList.length})
          </button>

          <button
            type="button"
            className={`nav-btn ${halaman === "preview-kuis" ? "active" : ""}`}
            onClick={() => setHalaman("preview-kuis")}
          >
            Preview Kuis
          </button>

          <button
            type="button"
            className="nav-btn btn-logout"
            onClick={handleLogout}
          >
            Keluar
          </button>
        </nav>
      </header>

      <main className="app-main">
        {halaman === "dashboard" && (
          <Dashboard
            soalList={soalList}
            totalSoal={soalList.length}
            onTambahSoal={() => setHalaman("tambah-soal")}
            onLihatSoal={() => setHalaman("daftar-soal")}
          />
        )}

        {halaman === "tambah-soal" && (
          <TambahSoal
            onTambahSoal={handleTambahSoal}
            onSimpanSoal={handleTambahSoal}
            onBatal={() => setHalaman("dashboard")}
          />
        )}

        {halaman === "daftar-soal" && (
          <section className="card" style={{ padding: "20px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h2 style={{ margin: 0 }}>
                Daftar Soal Tersimpan ({soalList.length})
              </h2>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setHalaman("tambah-soal")}
              >
                + Tambah Soal Baru
              </button>
            </div>

            {soalList.length === 0 ? (
              <p>Belum ada soal tersimpan.</p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "12px" }}
              >
                {soalList.map((item, idx) => (
                  <div
                    key={item.id ?? idx}
                    style={{
                      border: "1px solid #cbd5e1",
                      borderRadius: "10px",
                      padding: "14px",
                      background: "#f8fafc",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <strong>
                        {idx + 1}. {item.pertanyaan}
                      </strong>
                      <button
                        type="button"
                        onClick={() => handleHapusSoal(item.id)}
                        style={{
                          background: "#ef4444",
                          color: "#fff",
                          border: "none",
                          borderRadius: "6px",
                          padding: "4px 10px",
                          cursor: "pointer",
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                    <ul style={{ margin: "8px 0", paddingLeft: "20px" }}>
                      <li>A. {item.opsi?.A}</li>
                      <li>B. {item.opsi?.B}</li>
                      <li>C. {item.opsi?.C}</li>
                      <li>D. {item.opsi?.D}</li>
                    </ul>
                    <small style={{ color: "#1d4ed8", fontWeight: 600 }}>
                      Jawaban Benar: {item.jawabanBenar}
                    </small>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {halaman === "preview-kuis" && (
          <PreviewKuis
            soalList={soalList}
            onKembali={() => setHalaman("dashboard")}
          />
        )}
      </main>
    </div>
  );
}