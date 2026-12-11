import React, { useEffect, useState } from "react";
import MobileSiswaTemplate from './components/MobileSiswaTemplate';
import MobileLatihanPeringkatTemplate from "./components/MobileLatihanPeringkatTemplate";
import RebutSawahTerritoryTemplate from "./components/RebutSawahTerritoryTemplate";
import RingkasanSmartboard from './components/RingkasanSmartboard';
import HostViewSmartboard from './components/HostViewSmartboard';
// ==========================================
// IMPORT KOMPONEN LOGIN & LOBBY SMARTBOARD
// ==========================================
import LoginSmartboardView from './components/Login';
import LobbySmartboard from './components/LobbySmartboard';
import SmartboardLaporanSesi from './components/SmartboardLaporanSesi';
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

              
  // ==========================================
  // GUARD ALUR SMARTBOARD (LOGIN -> LOBBY -> APP)
  // ==========================================

  // ==========================================
  // GUARD ALUR SMARTBOARD (LOGIN -> LOBBY -> HOST -> RINGKASAN -> MOBILE -> APP)
  // ==========================================
  const [smartboardStage, setSmartboardStage] = useState(() => { try { return localStorage.getItem("asalink_smartboard_stage") || sessionStorage.getItem("asalink_smartboard_stage") || "lobby"; } catch { return "lobby"; } });

  useEffect(() => {
    if (smartboardStage) {
      try { localStorage.setItem("asalink_smartboard_stage", smartboardStage); try { localStorage.setItem("asalink_smartboard_stage", smartboardStage); sessionStorage.setItem("asalink_smartboard_stage", smartboardStage); } catch {} } catch {}
    }
  }, [smartboardStage]);
  const [smartboardGuru, setSmartboardGuru] = React.useState(null);
  const [smartboardSesi, setSmartboardSesi] = React.useState(null);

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
        onKeluar={() => {
          setSmartboardGuru(null);
          setSmartboardSesi(null);
          setSmartboardStage("login");
        }}
        onBukaMobile={() => setSmartboardStage("mobile")}
        onBukaLatihanMobile={() => setSmartboardStage("latihan_mobile")}
      
          onBukaRebutSawah={() => setSmartboardStage("rebut_sawah")}
        />
    );
  }
  if (smartboardStage === "rebut_sawah") {
    return (
      <RebutSawahTerritoryTemplate
        onKembali={() => setSmartboardStage("lobby")}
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
        onMasukDashboard={() => setSmartboardStage("app")}
        onKeluar={() => {
          setSmartboardGuru(null);
          setSmartboardSesi(null);
          setSmartboardStage("login");
        }}
      />
    );
  }

  if (smartboardStage === "mobile") {
    return (
      <MobileSiswaTemplate
        kodeRoomAwal={smartboardSesi?.kode_room || "482 913"}
        onKembali={() => setSmartboardStage("lobby")}
      />
    );
  }
  if (smartboardStage === "latihan_mobile") {
    return (
      <MobileLatihanPeringkatTemplate
        namaSiswa={smartboardGuru?.nama || "Rara"}
        onKembali={() => setSmartboardStage("lobby")}
      />
    );
  }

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
}






















