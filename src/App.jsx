import "./App.css";
import "./guru-shell.css";
import React, { useEffect, useState } from "react";
import LoginGuru from "./components/LoginGuru";
import Dashboard from "./components/Dashboard";
import KelasSiswa from "./components/KelasSiswa";
import SesiGame from "./components/SesiGame";
import LaporanPengaturan from "./components/LaporanPengaturan";
import BankSoal from "./components/BankSoal";
import TambahSoal from "./components/TambahSoal";
import PreviewKuis from "./components/PreviewKuis";
import SiswaPortal from "./siswa/SiswaPortal";

class SubTabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error("SubTabErrorBoundary:", error);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 16, borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b" }}>
          <strong>Komponen gagal dimuat:</strong>
          <pre style={{ whiteSpace: "pre-wrap", marginTop: 8 }}>
            {String(this.state.error?.message || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "kelas", label: "Kelas" },
  { id: "sesi-game", label: "Sesi Game" },
  { id: "bank-soal", label: "Bank Soal" },
  { id: "laporan", label: "Laporan & Pengaturan" },
];

const VALID_MENUS = new Set(MENU_ITEMS.map((m) => m.id));
const VALID_SUBTABS = new Set(["bank", "tambah", "preview"]);

export default function App() {
  const [routeHash, setRouteHash] = useState(() => window.location.hash || "#/guru");

  useEffect(() => {
    const onHashChange = () => setRouteHash(window.location.hash || "#/guru");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  if (routeHash.startsWith("#/siswa")) {
    return (
      <SiswaPortal
        onPindahGuru={() => {
          window.location.hash = "#/guru";
        }}
      />
    );
  }
  const [menuAktif, setMenuAktif] = useState(() => {
    try {
      const saved = localStorage.getItem("asalink_menu_aktif");
      return saved && VALID_MENUS.has(saved) ? saved : "dashboard";
    } catch {
      return "dashboard";
    }
  });

  const [soalSubTab, setSoalSubTab] = useState(() => {
    try {
      const saved = localStorage.getItem("asalink_soal_subtab");
      return saved && VALID_SUBTABS.has(saved) ? saved : "bank";
    } catch {
      return "bank";
    }
  });

  const [sesiSmartboard, setSesiSmartboard] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("asalink_sesi_smartboard") || "null");
    } catch {
      return null;
    }
  });

  const [guru, setGuru] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("asalink_guru") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("asalink_menu_aktif", menuAktif);
    } catch {}
  }, [menuAktif]);

  useEffect(() => {
    try {
      localStorage.setItem("asalink_soal_subtab", soalSubTab);
    } catch {}
  }, [soalSubTab]);

  useEffect(() => {
    try {
      if (sesiSmartboard) {
        localStorage.setItem("asalink_sesi_smartboard", JSON.stringify(sesiSmartboard));
      } else {
        localStorage.removeItem("asalink_sesi_smartboard");
      }
    } catch {}
  }, [sesiSmartboard]);

  const handleLogout = () => {
    try {
      [
        "asalink_guru",
        "asalink_menu_aktif",
        "asalink_soal_subtab",
        "asalink_sesi_smartboard",
      ].forEach((k) => localStorage.removeItem(k));
    } catch {}
    setSesiSmartboard(null);
    setMenuAktif("dashboard");
    setGuru(null);
  };

  const handleNavigate = (target) => {
    setSesiSmartboard(null);
    if (target === "tambah-soal") {
      setMenuAktif("bank-soal");
      setSoalSubTab("tambah");
      return;
    }
    if (target === "bank-soal" || target === "soal") {
      setMenuAktif("bank-soal");
      setSoalSubTab("bank");
      return;
    }
    if (target === "sesi-game" || target === "game") {
      setMenuAktif("sesi-game");
      return;
    }
    if (target === "kelas") {
      setMenuAktif("kelas");
      return;
    }
    if (target === "laporan") {
      setMenuAktif("laporan");
      return;
    }
    setMenuAktif("dashboard");
  };

  const [soalList, setSoalList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("asalink_soal_list") || "null");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("asalink_soal_list", JSON.stringify(soalList));
    } catch {}
  }, [soalList]);

  const [deletedSoalIds, setDeletedSoalIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("asalink_deleted_soal_ids") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("asalink_deleted_soal_ids", JSON.stringify(deletedSoalIds));
    } catch {}
  }, [deletedSoalIds]);

  if (!guru) {
    return (
      <LoginGuru
        apiUrl="/api/guru.php"
        onSuccess={(dataGuru) => {
          localStorage.setItem("asalink_guru", JSON.stringify(dataGuru));
          setGuru(dataGuru);
          setMenuAktif("dashboard");
        }}
      />
    );
  }

    

  const handleHapusSoal = (rawId) => {
    const key = String(rawId);
    setDeletedSoalIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setSoalList((prev) => prev.filter((item, idx) => String(item?.id ?? idx) !== key));
  };

  const sharedProps = {
    soalList,
    onHapusSoal: handleHapusSoal,
    onTambahSoal: async (soalBaru) => {
      const id = soalBaru?.id ?? `soal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item = {
        ...soalBaru,
        id,
        mapel: soalBaru?.mapel || guru?.mapel || "Sejarah",
      };
      setDeletedSoalIds((prev) => prev.filter((k) => k !== String(id)));
      setSoalList((prev) => [item, ...prev]);
      setSoalSubTab("bank");

      try {
        const res = await fetch("http://localhost/asalink-arena-infc1/api/soal_create.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          console.error("Gagal simpan soal ke DB:", data);
          alert(data?.message || "Soal tampil di layar, tapi gagal disimpan ke database.");
        }
      } catch (err) {
        console.error("Error jaringan saat simpan soal:", err);
        alert("Tidak bisa terhubung ke server API soal_create.php.");
      }
    },
    onBatal: () => setSoalSubTab("bank"),
    onTambahSoalClick: () => {
      setSesiSmartboard(null);
      setMenuAktif("bank-soal");
      setSoalSubTab("tambah");
    },
    guru,
    user: guru,
    onLogout: handleLogout,
    onNavigate: handleNavigate,
    onOpenSesiGame: () => {
      setSesiSmartboard(null);
      setMenuAktif("sesi-game");
    },
    onOpenTambahSoal: () => {
      setSesiSmartboard(null);
      setMenuAktif("bank-soal");
      setSoalSubTab("tambah");
    },
    onBukaSmartboard: (sesiData) => {
      setSesiSmartboard(sesiData || { judul: "Sesi Smartboard", kodeRoom: "#ASL-842" });
    },
    onLihatLaporan: () => {
      setSesiSmartboard(null);
      setMenuAktif("laporan");
    },
  };

  return (
    <div className="guru-shell">
      <aside className="guru-sidebar">
        <div>
          <p className="guru-brand-sub">ASALink Arena</p>
          <h1 className="guru-brand-title">Dashboard Guru</h1>
          <p className="guru-brand-meta">
            {guru.nama || guru.email}
            {guru.mapel ? ` · ${guru.mapel}` : ""}
          </p>
        </div>

        <nav className="guru-nav" aria-label="Menu Dashboard Guru">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSesiSmartboard(null);
                setMenuAktif(item.id);
              }}
              className={`guru-nav-btn ${menuAktif === item.id && !sesiSmartboard ? "is-active" : ""}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button type="button" className="guru-logout-btn" onClick={handleLogout}>
          Keluar
        </button>
      </aside>

      <main className="guru-content">
        {sesiSmartboard ? (
          <section
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
              color: "#f8fafc",
              borderRadius: 18,
              padding: 28,
              boxShadow: "0 18px 36px rgba(15, 23, 42, 0.2)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "#93c5fd" }}>
                  SMARTBOARD AKTIF · KODE ROOM: #ASL-842
                </div>
                <h2 style={{ margin: "8px 0 4px", fontSize: 24, color: "#ffffff" }}>
                  {sesiSmartboard.judul || "Sesi Game"}
                </h2>
                <p style={{ margin: 0, fontSize: 14, color: "#cbd5e1" }}>
                  {[sesiSmartboard.template, sesiSmartboard.kelas, sesiSmartboard.mode].filter(Boolean).join(" · ") || "Mode presentasi kelas"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSesiSmartboard(null);
                  setMenuAktif("sesi-game");
                }}
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  border: "1px solid #475569",
                  background: "#1e293b",
                  color: "#f8fafc",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Kembali ke Sesi Game
              </button>
            </div>

            <div
              style={{
                marginTop: 22,
                padding: 20,
                borderRadius: 14,
                background: "rgba(15, 23, 42, 0.65)",
                border: "1px solid rgba(148, 163, 184, 0.25)",
              }}
            >
              <p style={{ margin: 0, fontSize: 14, color: "#e2e8f0" }}>
                Siap diproyeksikan ke layar kelas. Jumlah soal: <strong>{sesiSmartboard.jumlahSoal ?? "-"}</strong>.
              </p>
            </div>
          </section>
        ) : (
          <>
            {menuAktif === "dashboard" && <Dashboard {...sharedProps} />}
            {menuAktif === "kelas" && <KelasSiswa {...sharedProps} />}
            {menuAktif === "sesi-game" && <SesiGame {...sharedProps} />}
            {menuAktif === "laporan" && <LaporanPengaturan {...sharedProps} />}

            {menuAktif === "bank-soal" && (
              <div data-subtab={soalSubTab}>
                <div className="guru-subtabs">
                  <button
                    type="button"
                    className={`guru-subtab-btn ${soalSubTab === "bank" ? "is-active" : ""}`}
                    onClick={() => setSoalSubTab("bank")}
                  >
                    Bank Soal
                  </button>
                  <button
                    type="button"
                    className={`guru-subtab-btn ${soalSubTab === "tambah" ? "is-active" : ""}`}
                    onClick={() => setSoalSubTab("tambah")}
                  >
                    Tambah Soal
                  </button>
                  <button
                    type="button"
                    className={`guru-subtab-btn ${soalSubTab === "preview" ? "is-active" : ""}`}
                    onClick={() => setSoalSubTab("preview")}
                  >
                    Preview Kuis
                  </button>
                </div>

                <SubTabErrorBoundary key={soalSubTab}>
                  {soalSubTab === "bank" && <BankSoal {...sharedProps} />}
                  {soalSubTab === "tambah" && <TambahSoal {...sharedProps} />}
                  {soalSubTab === "preview" && <PreviewKuis {...sharedProps} />}
                </SubTabErrorBoundary>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}









