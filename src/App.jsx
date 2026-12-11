import "./App.css";
import React, { useEffect, useState } from "react";
import MobileSiswaTemplate from "./components/MobileSiswaTemplate";
import MobileLatihanPeringkatTemplate from "./components/MobileLatihanPeringkatTemplate";
import RebutSawahTerritoryTemplate from "./components/RebutSawahTerritoryTemplate";
import RingkasanSmartboard from "./components/RingkasanSmartboard";
import HostViewSmartboard from "./components/HostViewSmartboard";
import LoginSmartboardView from "./components/Login";
import LobbySmartboard from "./components/LobbySmartboard";
import SmartboardLaporanSesi from "./components/SmartboardLaporanSesi";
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
const STORAGE_KEY_ACTIVE_PAGE = "asalink_active_page";
const STORAGE_KEY_STAGE = "asalink_smartboard_stage";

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

function readStorage(key, fallback) {
  try {
    return localStorage.getItem(key) || sessionStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (value) {
      localStorage.setItem(key, value);
      sessionStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }
  } catch {
    // Abaikan jika storage dibatasi
  }
}

export default function App() {
  // ==========================================
  // STATE USER, SOAL & NAVIGASI
  // ==========================================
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

  const [activePage, setActivePage] = useState(() =>
    readStorage(STORAGE_KEY_ACTIVE_PAGE, "beranda")
  );

  const [smartboardStage, setSmartboardStage] = useState(() => {
    const savedStage = readStorage(STORAGE_KEY_STAGE, "app");
    return savedStage === "lobby" ? "app" : savedStage;
  });

  const [smartboardGuru, setSmartboardGuru] = useState(null);
  const [smartboardSesi, setSmartboardSesi] = useState(null);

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

  useEffect(() => {
    writeStorage(STORAGE_KEY_ACTIVE_PAGE, activePage);
  }, [activePage]);

  useEffect(() => {
    writeStorage(STORAGE_KEY_STAGE, smartboardStage);
  }, [smartboardStage]);

  const handleTambahSoal = (soalBaru) => {
    const item = {
      ...soalBaru,
      id: Date.now(),
    };
    setSoalList((prev) => [item, ...prev]);
    setActivePage("bank-soal");
    setSmartboardStage("app");
  };

  const handleHapusSoal = (id) => {
    setSoalList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLogout = () => {
    setUser(null);
    setSmartboardStage("app");
    writeStorage(STORAGE_KEY_STAGE, "app");
  };

  const bukaHalaman = (halaman = "beranda") => {
    setActivePage(halaman);
    setSmartboardStage("app");
  };

  if (!user) {
    return <Login onLogin={(dataUser) => setUser(dataUser)} />;
  }

  // ==========================================
  // MODE LAYAR PENUH SMARTBOARD / MOBILE
  // ==========================================
  if (smartboardStage === "login") {
    return (
      <LoginSmartboardView
        onLoginSuccess={(guruData) => {
          setSmartboardGuru(guruData);
          setSmartboardStage("lobby");
        }}
      />
    );
  }

  if (smartboardStage === "lobby") {
    return (
      <LobbySmartboard
        user={smartboardGuru}
        sesi={smartboardSesi}
        onMulaiGame={(sesiDipilih) => {
          if (sesiDipilih) setSmartboardSesi(sesiDipilih);
          setSmartboardStage("host");
        }}
        onKeluar={() => bukaHalaman("beranda")}
        onBukaMobile={() => setSmartboardStage("mobile")}
        onBukaLatihanMobile={() => setSmartboardStage("latihan_mobile")}
        onBukaRebutSawah={() => bukaHalaman("rebut-sawah")}
        onBukaDashboard={() => bukaHalaman("beranda")}
      />
    );
  }

  if (smartboardStage === "rebut_sawah") {
    return (
      <RebutSawahTerritoryTemplate
        onKembali={() => bukaHalaman("beranda")}
      />
    );
  }

  if (smartboardStage === "host") {
    return (
      <HostViewSmartboard
        user={smartboardGuru}
        sesi={smartboardSesi}
        onKembaliLobby={() => setSmartboardStage("lobby")}
        onSelesaiSesi={() => setSmartboardStage("ringkasan")}
      />
    );
  }

  if (smartboardStage === "ringkasan") {
    return (
      <RingkasanSmartboard
        user={smartboardGuru}
        sesi={smartboardSesi}
        onMainLagi={() => setSmartboardStage("host")}
        onKembaliLobby={() => setSmartboardStage("lobby")}
        onMasukDashboard={() => bukaHalaman("beranda")}
        onKeluar={handleLogout}
      />
    );
  }

  if (smartboardStage === "mobile") {
    return (
      <MobileSiswaTemplate
        kodeRoomAwal={smartboardSesi?.kode_room || "482 913"}
        onKembali={() => bukaHalaman("beranda")}
      />
    );
  }

  if (smartboardStage === "latihan_mobile") {
    return (
      <MobileLatihanPeringkatTemplate
        namaSiswa={smartboardGuru?.nama || "Rara"}
        onKembali={() => bukaHalaman("beranda")}
      />
    );
  }

  const menuItems = [
    { id: "beranda", label: "Dashboard" },
    { id: "bank-soal", label: "Bank soal", badge: soalList.length },
    { id: "sesi-game", label: "Sesi game" },
    { id: "kelas-siswa", label: "Kelas & siswa" },
    { id: "rebut-sawah", label: "Rebut sawah" },
    { id: "latihan-soal", label: "Latihan soal" },
    { id: "mobile-siswa", label: "Mobile siswa" },
    { id: "laporan", label: "Laporan" },
    { id: "tambah-soal", label: "Tambah soal" },
  ];

  // ==========================================
  // LAYOUT UTAMA: SIDEBAR KIRI + KONTEN KANAN
  // ==========================================
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#061512",
        color: "#ecfdf5",
        display: "flex",
        flexDirection: "row",
      }}
    >
      {/* Sidebar Navigasi di Samping Kiri */}
      <aside
        style={{
          width: "240px",
          minWidth: "240px",
          backgroundColor: "#0b241f",
          borderRight: "1px solid #1b433b",
          padding: "20px 14px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ padding: "0 6px" }}>
            <div style={{ fontSize: "16px", fontWeight: 800, color: "#ffffff" }}>
              ASALink Arena
            </div>
            <div style={{ fontSize: "11.5px", color: "#94a3b8", marginTop: "2px" }}>
              {user?.nama || "Admin"} · Menu Utama
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {menuItems.map((item) => {
              const aktif = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => bukaHalaman(item.id)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: aktif ? "1px solid #fb923c" : "1px solid transparent",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 700,
                    backgroundColor: aktif ? "#ea580c" : (item.id === "sesi-game" ? "#164e3f" : "#112f29"),
                    color: item.id === "sesi-game" ? "#fde047" : "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{item.label}</span>
                  {typeof item.badge === "number" && (
                    <span
                      style={{
                        backgroundColor: "rgba(0,0,0,0.28)",
                        padding: "2px 7px",
                        borderRadius: "999px",
                        fontSize: "11px",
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

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setSmartboardStage("lobby")}
            style={{
              width: "100%",
              padding: "9px 12px",
              borderRadius: "10px",
              border: "1px solid #2c5c52",
              backgroundColor: "#0f2e28",
              color: "#d1fae5",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Layar Lobby
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "9px 12px",
              borderRadius: "10px",
              border: "1px solid #7f1d1d",
              backgroundColor: "#450a0a",
              color: "#fecaca",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* Kolom Kanan: Konten + Footer */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <main
          style={{
            flex: 1,
            padding: "24px",
            overflowX: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "28px",
          }}
        >
                                        <style id="asalink-fullwidth-override">{`
            main,
            main > div,
            main > section,
            main > div > div,
            main > section > div {
              width: 100% !important;
              max-width: 100% !important;
              margin-left: 0 !important;
              margin-right: 0 !important;
              box-sizing: border-box !important;
            }

            /* Paksa teks di atas latar gelap menjadi terang & jelas */
            main,
            main p,
            main span,
            main div,
            main h1,
            main h2,
            main h3,
            main h4,
            main a,
            main label,
            main button {
              color: #f8fafc;
            }

            /* Kembalikan teks di dalam kartu / kotak latar putih agar gelap & mudah dibaca */
            main [style*="background: #fff"],
            main [style*="background: #ffffff"],
            main [style*="background: white"],
            main [style*="backgroundColor: #fff"],
            main [style*="backgroundColor: #ffffff"],
            main [style*="backgroundColor: white"],
            main [style*="background-color: #fff"],
            main [style*="background-color: #ffffff"],
            main [style*="background-color: white"],
            main .app-container,
            main .card-box {
              color: #0f172a !important;
            }

            main [style*="background: #fff"] *,
            main [style*="background: #ffffff"] *,
            main [style*="background: white"] *,
            main [style*="backgroundColor: #fff"] *,
            main [style*="backgroundColor: #ffffff"] *,
            main [style*="backgroundColor: white"] *,
            main [style*="background-color: #fff"] *,
            main [style*="background-color: #ffffff"] *,
            main [style*="background-color: white"] *,
            main .app-container *,
            main .card-box * {
              color: #0f172a !important;
            }

            /* Jaga badge/tombol berwarna di dalam kartu putih tetap kontras */
            main [style*="background: #fff"] button[style*="background"],
            main [style*="background: #ffffff"] button[style*="background"],
            main [style*="background-color: #fff"] button[style*="background"],
            main [style*="background-color: #ffffff"] button[style*="background"] {
              color: #ffffff !important;
            }

            main input,
            main select,
            main textarea {
              color: #0f172a !important;
              background-color: #ffffff !important;
            }
          `}</style>

          {activePage === "beranda" && (
            <>
              <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>
                  Dashboard
                </div>
                <Dashboard
                  soalList={soalList}
                  onNavigate={(target) => bukaHalaman(target)}
                />
              </section>

              <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>
                  Rebut Sawah (Territory Grid)
                </div>
                <RebutSawahTerritoryTemplate onKembali={() => bukaHalaman("beranda")} />
              </section>

              <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>
                  Latihan Soal & Peringkat
                </div>
                <MobileLatihanPeringkatTemplate
                  namaSiswa={smartboardGuru?.nama || "Rara"}
                  onKembali={() => bukaHalaman("beranda")}
                />
              </section>

              <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>
                  Mode Mobile Siswa
                </div>
                <MobileSiswaTemplate
                  kodeRoomAwal={smartboardSesi?.kode_room || "482 913"}
                  onKembali={() => bukaHalaman("beranda")}
                />
              </section>

              <section style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>
                  Laporan Sesi & Aktivitas
                </div>
                <SmartboardLaporanSesi />
                <LaporanPengaturan />
              </section>
            </>
          )}

          {activePage === "bank-soal" && (
            <BankSoal
              soalList={soalList}
              onHapusSoal={handleHapusSoal}
              onTambahSoalClick={() => bukaHalaman("tambah-soal")}
              onPreviewClick={() => bukaHalaman("preview-kuis")}
            />
          )}

          {activePage === "tambah-soal" && (
            <TambahSoal
              onTambahSoal={handleTambahSoal}
              onBatal={() => bukaHalaman("bank-soal")}
            />
          )}

          {activePage === "sesi-game" && (
            <SesiGame
              onBukaSmartboard={() => bukaHalaman("preview-kuis")}
              onLihatLaporan={() => bukaHalaman("laporan")}
            />
          )}

          {activePage === "preview-kuis" && (
            <PreviewKuis
              soalList={soalList}
              onKembali={() => bukaHalaman("sesi-game")}
            />
          )}

          {activePage === "kelas-siswa" && <KelasSiswa />}

          {activePage === "rebut-sawah" && (
            <RebutSawahTerritoryTemplate onKembali={() => bukaHalaman("beranda")} />
          )}

          {activePage === "latihan-soal" && (
            <MobileLatihanPeringkatTemplate
              namaSiswa={smartboardGuru?.nama || "Rara"}
              onKembali={() => bukaHalaman("beranda")}
            />
          )}

          {activePage === "mobile-siswa" && (
            <MobileSiswaTemplate
              kodeRoomAwal={smartboardSesi?.kode_room || "482 913"}
              onKembali={() => bukaHalaman("beranda")}
            />
          )}

          {activePage === "laporan" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <SmartboardLaporanSesi />
              <LaporanPengaturan />
            </div>
          )}
        </main>

        <footer
          style={{
            padding: "12px 24px",
            backgroundColor: "#0b241f",
            borderTop: "1px solid #1b433b",
            fontSize: "11.5px",
            color: "#94a3b8",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <span>ASALink Arena · Sidebar Kiri + Dashboard, Rebut Sawah, Latihan Soal & Laporan</span>
          <span>Halaman aktif: {activePage}</span>
        </footer>
      </div>
    </div>
  );
}




