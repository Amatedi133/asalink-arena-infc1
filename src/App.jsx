import SmartboardLaporanSesi from './components/SmartboardLaporanSesi';
import React, { useEffect, useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import BankSoal from "./components/BankSoal";
import TambahSoal from "./components/TambahSoal";
import SesiGame from "./components/SesiGame";
import PreviewKuis from "./components/PreviewKuis";
import KelasSiswa from "./components/KelasSiswa";
import LaporanPengaturan from "./components/LaporanPengaturan";

const STORAGE_KEY_SOAL = "asalink_arena_soal_list";
const STORAGE_KEY_USER = "asalink_arena_user";

const DEFAULT_SOAL = [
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
    pertanyaan: "Perintah Git mana yang digunakan untuk mengunggah commit ke remote?",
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
  
  const [sesiAktifSmartboard, setSesiAktifSmartboard] = React.useState(null);
  const [sesiLaporanAktif, setSesiLaporanAktif] = React.useState(null);
const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? JSON.parse(saved) : { nama: "Admin", role: "admin" };
    } catch {
      return { nama: "Admin", role: "admin" };
    }
  });

  const [soalList, setSoalList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SOAL);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Gunakan default
    }
    return DEFAULT_SOAL;
  });

  const [activePage, setActivePage] = useState("sesi-game");

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SOAL, JSON.stringify(soalList));
  }, [soalList]);

  const handleTambahSoal = (soalBaru) => {
    const item = {
      ...soalBaru,
      id: Date.now(),
    };
    setSoalList((prev) => [item, ...prev]);
    setActivePage("bank-soal");
  };

  const handleHapusSoal = (id) => {
    setSoalList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={(dataUser) => setUser(dataUser)} />;
  }

  const menuItems = [
    { id: "beranda", label: "Beranda" },
    { id: "bank-soal", label: "Bank soal", badge: soalList.length },
    { id: "sesi-game", label: "Sesi game" },
    { id: "kelas-siswa", label: "Kelas & siswa" },
    { id: "laporan", label: "Laporan" },
    { id: "tambah-soal", label: "Tambah soal" },
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <aside
        style={{
          width: "240px",
          backgroundColor: "#ffffff",
          borderRight: "1px solid #e2e8f0",
          padding: "20px 14px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "6px 8px 18px",
              borderBottom: "1px solid #f1f5f9",
              marginBottom: "14px",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                backgroundColor: "#e0e7ff",
                color: "#2563eb",
                fontWeight: 800,
                fontSize: "13px",
                display: "grid",
                placeItems: "center",
              }}
            >
              AA
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "14px", letterSpacing: "0.02em" }}>
                ASALINK
              </div>
              <div style={{ fontSize: "11px", color: "#64748b" }}>
                {user.nama || "Admin"} · {user.role || "admin"}
              </div>
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {menuItems.map((item) => {
              const isActive =
                activePage === item.id ||
                (item.id === "sesi-game" && activePage === "preview-kuis");

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: isActive ? "#eff6ff" : "transparent",
                    color: isActive ? "#2563eb" : "#334155",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: "13px",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span>{item.label}</span>
                  {typeof item.badge === "number" && (
                    <span
                      style={{
                        backgroundColor: isActive ? "#dbeafe" : "#f1f5f9",
                        color: isActive ? "#1d4ed8" : "#475569",
                        padding: "2px 8px",
                        borderRadius: "999px",
                        fontSize: "11px",
                        fontWeight: 700,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            color: "#0f172a",
            fontWeight: 600,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Keluar
        </button>
      </aside>

      <main style={{ flex: 1, padding: "24px", overflowX: "auto" }}>
        {activePage === "beranda" && (
          <Dashboard
            soalList={soalList}
            onNavigate={(target) => setActivePage(target)}
          />
        )}

        {activePage === "bank-soal" && (
          <BankSoal
            soalList={soalList}
            onHapusSoal={handleHapusSoal}
            onTambahSoalClick={() => setActivePage("tambah-soal")}
            onPreviewClick={() => setActivePage("preview-kuis")}
          />
        )}

        {activePage === "tambah-soal" && (
          <TambahSoal
            onTambahSoal={handleTambahSoal}
            onBatal={() => setActivePage("bank-soal")}
          />
        )}

        {activePage === "sesi-game" && (
          <SesiGame
            onBukaSmartboard={() => setActivePage("preview-kuis")}
            onLihatLaporan={() => setActivePage("laporan")}
          />
        )}

        {activePage === "preview-kuis" && (
          <PreviewKuis
            soalList={soalList}
            onKembali={() => setActivePage("sesi-game")}
          />
        )}

        {activePage === "kelas-siswa" && <KelasSiswa />}

        {activePage === "laporan" && <LaporanPengaturan />}
      </main>

            {sesiAktifSmartboard ? (
        <SmartboardLaporanSesi sesi={sesiAktifSmartboard} soalList={soalList} soalList={soalList}
          mode="smartboard"
          onKembali={() => setSesiAktifSmartboard(null)}
          onSesiDiperbarui={(updated) => setSesiAktifSmartboard(updated)}
        />
      ) : null}
      {sesiLaporanAktif ? (
        <SmartboardLaporanSesi
          sesi={sesiLaporanAktif}
          mode="laporan"
        />
      ) : null}
      </div>
  
  
  );
}








