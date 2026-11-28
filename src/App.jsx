import { useState } from "react";
import Dashboard from "./components/Dashboard";
import TambahSoal from "./components/TambahSoal";

const SOAL_AWAL = [
  {
    id: 1,
    pertanyaan: "Apa kepanjangan dari HTML?",
    pilihanA: "Hyper Text Markup Language",
    pilihanB: "High Transfer Machine Language",
    pilihanC: "Hyperlink and Text Management List",
    pilihanD: "Home Tool Markup Language",
    kunci: "A",
  },
  {
    id: 2,
    pertanyaan: "Hook React mana yang digunakan untuk menyimpan state komponen?",
    pilihanA: "useEffect",
    pilihanB: "useState",
    pilihanC: "useRef",
    pilihanD: "useMemo",
    kunci: "B",
  },
];

export default function App() {
  const [halaman, setHalaman] = useState("dashboard");
  const [daftarSoal, setDaftarSoal] = useState(SOAL_AWAL);

  function tambahSoalBaru(soalBaru) {
    setDaftarSoal((prev) => [
      ...prev,
      {
        ...soalBaru,
        id: Date.now(),
      },
    ]);
    setHalaman("dashboard");
  }

  return (
    <div style={{ maxWidth: "800px", margin: "32px auto", padding: "0 16px", fontFamily: "sans-serif" }}>
      <header style={{ marginBottom: "24px", borderBottom: "1px solid #ddd", paddingBottom: "12px" }}>
        <h1 style={{ margin: "0 0 12px 0" }}>ASALink Arena</h1>
        <nav style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setHalaman("dashboard")}
            style={{ fontWeight: halaman === "dashboard" ? "bold" : "normal" }}
          >
            Dashboard
          </button>
          <button
            onClick={() => setHalaman("tambah-soal")}
            style={{ fontWeight: halaman === "tambah-soal" ? "bold" : "normal" }}
          >
            Tambah Soal
          </button>
        </nav>
      </header>

      <main>
        {halaman === "dashboard" ? (
          <Dashboard
            daftarSoal={daftarSoal}
            keTambahSoal={() => setHalaman("tambah-soal")}
          />
        ) : (
          <TambahSoal
            onTambahSoal={tambahSoalBaru}
            keDashboard={() => setHalaman("dashboard")}
          />
        )}
      </main>
    </div>
  );
}