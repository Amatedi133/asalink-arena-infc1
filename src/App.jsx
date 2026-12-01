import { useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import TambahSoal from "./components/TambahSoal";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [halaman, setHalaman] = useState("dashboard");
  const [soalList, setSoalList] = useState([
    {
      id: 1,
      pertanyaan: "Apa kepanjangan dari HTML?",
      opsi: {
        A: "Hyper Text Markup Language",
        B: "High Tech Modern Language",
        C: "Hyperlink and Text Management Language",
        D: "Home Tool Markup Language",
      },
      jawaban: "A",
    },
    {
      id: 2,
      pertanyaan: "Perintah Git untuk mengunggah commit lokal ke remote adalah...",
      opsi: {
        A: "git pull",
        B: "git clone",
        C: "git push",
        D: "git fetch",
      },
      jawaban: "C",
    },
  ]);

  const handleTambahSoal = (soalBaru) => {
    setSoalList((prev) => [...prev, { id: Date.now(), ...soalBaru }]);
    setHalaman("daftar");
  };

  if (!user) {
    return (
      <div className="app-wrapper">
        <Login onLoginSuccess={(namaUser) => setUser(namaUser)} />
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      <div className="app-container">
        <header className="app-header">
          <div className="brand-group">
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
              className={`nav-btn ${halaman === "tambah" ? "active" : ""}`}
              onClick={() => setHalaman("tambah")}
            >
              Tambah Soal
            </button>
            <button
              type="button"
              className={`nav-btn ${halaman === "daftar" ? "active" : ""}`}
              onClick={() => setHalaman("daftar")}
            >
              Daftar Soal ({soalList.length})
            </button>
            <button
              type="button"
              className="nav-btn logout-btn"
              onClick={() => {
                setUser(null);
                setHalaman("dashboard");
              }}
            >
              Keluar
            </button>
          </nav>
        </header>

        {halaman === "dashboard" && (
          <Dashboard
            jumlahSoal={soalList.length}
            onPindahHalaman={setHalaman}
          />
        )}

        {halaman === "tambah" && (
          <TambahSoal onTambahSoal={handleTambahSoal} />
        )}

        {halaman === "daftar" && (
          <div className="daftar-section">
            <h2>Daftar Soal Tersimpan</h2>
            {soalList.map((item, index) => (
              <div key={item.id} className="card-box">
                <p className="soal-judul">
                  {index + 1}. {item.pertanyaan}
                </p>
                <ul className="opsi-list">
                  <li>A: {item.opsi.A}</li>
                  <li>B: {item.opsi.B}</li>
                  <li>C: {item.opsi.C}</li>
                  <li>D: {item.opsi.D}</li>
                </ul>
                <p className="kunci-jawaban">Kunci Jawaban: {item.jawaban}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;