import { useState, useEffect } from "react";
import "./App.css";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import TambahSoal from "./components/TambahSoal";
import BankSoal from "./components/BankSoal";
import KelasSiswa from "./components/KelasSiswa";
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
    return <Login onLoginSuccess={handleLogin} />;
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
            className={`nav-btn ${halaman === "kelas-siswa" ? "active" : ""}`}
            onClick={() => setHalaman("kelas-siswa")}
          >
            Kelas & Siswa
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
            questions={soalList}
            soalList={soalList}
            jumlahSoal={soalList.length}
            onNavigate={setHalaman}
            onPindahHalaman={setHalaman}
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
          <BankSoal
            soalList={soalList}
            onHapusSoal={handleHapusSoal}
            onTambahSoalClick={() => setHalaman("tambah-soal")}
            onPreviewClick={() => setHalaman("preview-kuis")}
          />
        )}

        {halaman === "kelas-siswa" && (
          <KelasSiswa onKembali={() => setHalaman("dashboard")} />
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