import React, { useEffect, useMemo, useState } from "react";

const STORAGE_PENGATURAN_KEY = "asalink_arena_pengaturan_v1";

const DEFAULT_PENGATURAN = {
  namaLengkap: "Rizky Pratama",
  email: "guru@sekolah.sch.id",
  mapel: "Matematika",
  sekolah: "SMA Negeri 1 Palembang",
  smartboards: [
    {
      id: "sb-1",
      nama: "Smartboard ruang XI IPA 2",
      status: "Aktif sekarang · terhubung 07.31",
      aktif: true,
    },
    {
      id: "sb-2",
      nama: "Smartboard laboratorium",
      status: "Terakhir dipakai Jumat 28 Nov",
      aktif: true,
    },
  ],
  durasiDefault: "30 detik",
  modeDefault: "Latihan (semua main sampai akhir)",
  tampilkanPembahasan: true,
  efekSuaraSmartboard: true,
  acakOpsiJawaban: true,
  keluarOtomatis: "30 menit tidak aktif",
  pengingatSesi: true,
  ringkasanMingguan: false,
};

const DATA_LAPORAN = {
  "XI IPA 2": {
    sesiDimainkan: 12,
    rataSkor: 71,
    partisipasi: "94% (30/32 siswa)",
    hotsAkurasi: "44%",
    bloom: [
      { level: "C1", persen: 88, warna: "#2563eb" },
      { level: "C2", persen: 79, warna: "#2563eb" },
      { level: "C3", persen: 64, warna: "#2563eb" },
      { level: "C4", persen: 48, warna: "#f97316" },
      { level: "C5", persen: 35, warna: "#f97316" },
    ],
    soalSulit: [
      {
        soal: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?",
        bloom: "C4",
        benar: "31%",
        pengecoh: "Jawaban 20 minggu (lupa nilai awal)",
      },
      {
        soal: "Model mana yang cocok untuk pertumbuhan bakteri: aritmetika atau geometri?",
        bloom: "C5",
        benar: "35%",
        pengecoh: "Aritmetika",
      },
    ],
  },
  "XI IPA 1": {
    sesiDimainkan: 10,
    rataSkor: 74,
    partisipasi: "90% (27/30 siswa)",
    hotsAkurasi: "49%",
    bloom: [
      { level: "C1", persen: 90, warna: "#2563eb" },
      { level: "C2", persen: 81, warna: "#2563eb" },
      { level: "C3", persen: 68, warna: "#2563eb" },
      { level: "C4", persen: 52, warna: "#f97316" },
      { level: "C5", persen: 45, warna: "#f97316" },
    ],
    soalSulit: [
      {
        soal: "Jika suku ke-3 barisan aritmetika 11 dan suku ke-7 adalah 23, tentukan suku ke-15.",
        bloom: "C4",
        benar: "38%",
        pengecoh: "Jawaban 41 (salah menghitung beda)",
      },
    ],
  },
};

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{
        width: "44px",
        height: "24px",
        borderRadius: "999px",
        border: "none",
        backgroundColor: checked ? "#2563eb" : "#cbd5e1",
        position: "relative",
        cursor: "pointer",
        transition: "background-color 0.2s ease",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: "2px",
          left: checked ? "22px" : "2px",
          width: "20px",
          height: "20px",
          borderRadius: "999px",
          backgroundColor: "#ffffff",
          transition: "left 0.2s ease",
        }}
      />
    </button>
  );
}

export default function LaporanPengaturan({ initialTab = "pengaturan" }) {
  const [jawabanDb, setJawabanDb] = useState([]);
  const [pesertaDbMap, setPesertaDbMap] = useState({});
  const [loadingJawabanDb, setLoadingJawabanDb] = useState(false);
  const [errorJawabanDb, setErrorJawabanDb] = useState("");
  const [filterSesiDb, setFilterSesiDb] = useState("all");
  const [lastSyncDb, setLastSyncDb] = useState("");

  const muatJawabanDb = async () => {
    setLoadingJawabanDb(true);
    setErrorJawabanDb("");
    try {
      const base = import.meta.env?.VITE_API_URL || "http://localhost/asalink-arena-infc1/api";
      const [resJ, resP] = await Promise.all([
        fetch(base + "/jawaban_peserta.php"),
        fetch(base + "/peserta_sesi.php").catch(() => null),
      ]);
      const jsonJ = await resJ.json();
      setJawabanDb(Array.isArray(jsonJ?.data) ? jsonJ.data : []);
      if (resP && resP.ok) {
        const jsonP = await resP.json();
        const map = {};
        (Array.isArray(jsonP?.data) ? jsonP.data : []).forEach((row) => {
          map[Number(row.id)] = "Siswa #" + row.siswa_id + (row.tim ? " (Tim " + row.tim + ")" : "");
        });
        setPesertaDbMap(map);
      }
      setLastSyncDb(new Date().toLocaleTimeString("id-ID"));
    } catch (e) {
      setErrorJawabanDb("Gagal memuat jawaban_peserta.php");
    } finally {
      setLoadingJawabanDb(false);
    }
  };

  useEffect(() => {
    muatJawabanDb();
    const timer = setInterval(muatJawabanDb, 5000);
    return () => clearInterval(timer);
  }, []);

  const sesiTersediaDb = useMemo(() => {
    return Array.from(new Set(jawabanDb.map((r) => String(r.sesi_id)))).sort((a, b) => Number(a) - Number(b));
  }, [jawabanDb]);

  const jawabanTerfilterDb = useMemo(() => {
    if (filterSesiDb === "all") return jawabanDb;
    return jawabanDb.filter((r) => String(r.sesi_id) === String(filterSesiDb));
  }, [jawabanDb, filterSesiDb]);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PENGATURAN_KEY);
      if (raw) {
        return { ...DEFAULT_PENGATURAN, ...JSON.parse(raw) };
      }
    } catch {
      // Gunakan default
    }
    return DEFAULT_PENGATURAN;
  });

  const [toast, setToast] = useState("");
  const [showHubungkanForm, setShowHubungkanForm] = useState(false);
  const [namaSmartboardBaru, setNamaSmartboardBaru] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordBaru, setPasswordBaru] = useState("");
  const [kelasLaporan, setKelasLaporan] = useState("XI IPA 2");

  useEffect(() => {
    localStorage.setItem(STORAGE_PENGATURAN_KEY, JSON.stringify(settings));
  }, [settings]);

  const inisialProfil = useMemo(() => {
    const clean = (settings.namaLengkap || "RZ").trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase() || "RZ";
  }, [settings.namaLengkap]);

  const handleSimpanProfil = (e) => {
    e.preventDefault();
    setToast("Profil guru berhasil disimpan.");
  };

  const handleHubungkanSmartboard = (e) => {
    e.preventDefault();
    const judul = namaSmartboardBaru.trim();
    if (!judul) return;
    const itemBaru = {
      id: `sb-${Date.now()}`,
      nama: judul,
      status: "Aktif sekarang · baru terhubung",
      aktif: true,
    };
    setSettings((prev) => ({
      ...prev,
      smartboards: [itemBaru, ...prev.smartboards],
    }));
    setNamaSmartboardBaru("");
    setShowHubungkanForm(false);
    setToast(`"${judul}" berhasil dihubungkan.`);
  };

  const handlePutuskanSmartboard = (id) => {
    setSettings((prev) => ({
      ...prev,
      smartboards: prev.smartboards.filter((item) => item.id !== id),
    }));
    setToast("Koneksi smartboard diputuskan.");
  };

  const handleGantiPassword = (e) => {
    e.preventDefault();
    if (passwordBaru.trim().length < 6) return;
    setPasswordBaru("");
    setShowPasswordModal(false);
    setToast("Kata sandi berhasil diperbarui.");
  };

  const laporanAktif = DATA_LAPORAN[kelasLaporan] || DATA_LAPORAN["XI IPA 2"];

  return (
    <div className="laporan-pengaturan-panel" style={{ display: "flex", flexDirection: "column", gap: "18px", color: "#0f172a"}}>
      {/* Bar Tab Pengaturan / Laporan */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <div style={{ display: "inline-flex", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setActiveTab("pengaturan")}
            style={{
              backgroundColor: activeTab === "pengaturan" ? "#2563eb" : "#ffffff",
              color: activeTab === "pengaturan" ? "#ffffff" : "#334155",
              border: activeTab === "pengaturan" ? "none" : "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "8px 14px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Pengaturan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("laporan")}
            style={{
              backgroundColor: activeTab === "laporan" ? "#2563eb" : "#ffffff",
              color: activeTab === "laporan" ? "#ffffff" : "#334155",
              border: activeTab === "laporan" ? "none" : "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "8px 14px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Laporan
          </button>
        </div>

        {toast && (
          <div
            style={{
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
              color: "#0f172a",
              borderRadius: "8px",
              padding: "7px 12px",
              fontSize: "12px",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast("")}
              style={{
                background: "none",
                border: "none",
                color: "#1e40af",
                fontWeight: 700,
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              Tutup
            </button>
          </div>
        )}
      </div>

      {activeTab === "pengaturan" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 700, color: "#0f172a"}}>
              Pengaturan
            </h2>
          </div>

          {/* 1. Profil guru */}
          <form
            onSubmit={handleSimpanProfil}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0f172a"}}>
              Profil guru
            </h3>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "10px",
                  backgroundColor: "#14b8a6",
                  color: "#0f172a",
                  fontWeight: 800,
                  fontSize: "14px",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {inisialProfil}
              </div>
              <button
                type="button"
                onClick={() =>
                  setToast("Foto profil diperbarui berdasarkan inisial nama guru.")
                }
                style={{
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "7px 12px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Ganti foto
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Nama lengkap
                </label>
                <input
                  type="text"
                  value={settings.namaLengkap}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, namaLengkap: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, email: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Mapel utama
                </label>
                <select
                  value={settings.mapel}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, mapel: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <option value="Matematika">Matematika</option>
                  <option value="Informatika">Informatika</option>
                  <option value="Fisika">Fisika</option>
                  <option value="Biologi">Biologi</option>
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Sekolah
                </label>
                <input
                  type="text"
                  value={settings.sekolah}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, sekolah: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="submit"
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Simpan profil
              </button>
            </div>
          </form>

          {/* 2. Smartboard terhubung */}
          <section
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0f172a"}}>
                Smartboard terhubung
              </h3>
              <button
                type="button"
                onClick={() => setShowHubungkanForm((prev) => !prev)}
                style={{
                  backgroundColor: "#10b981",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Hubungkan smartboard
              </button>
            </div>

            {showHubungkanForm && (
              <form
                onSubmit={handleHubungkanSmartboard}
                style={{
                  display: "flex",
                  gap: "8px",
                  backgroundColor: "#f8fafc",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <input
                  type="text"
                  placeholder="Nama smartboard, misal: Smartboard ruang XI IPA 1"
                  value={namaSmartboardBaru}
                  onChange={(e) => setNamaSmartboardBaru(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Sambungkan
                </button>
              </form>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {settings.smartboards.map((sb) => (
                <div
                  key={sb.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 14px",
                    borderRadius: "12px",
                    border: "1px solid #f1f5f9",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "8px",
                        backgroundColor: "#e0e7ff",
                        color: "#0f172a",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 700,
                        fontSize: "13px",
                      }}
                    >
                      SB
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "13px", color: "#0f172a"}}>
                        {sb.nama}
                      </div>
                      <div style={{ fontSize: "11px", color: "#0f172a", marginTop: "2px" }}>
                        {sb.status}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePutuskanSmartboard(sb.id)}
                    style={{
                      backgroundColor: "#fff1f2",
                      color: "#e11d48",
                      border: "1px solid #fecdd3",
                      borderRadius: "8px",
                      padding: "6px 12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Putuskan
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Preferensi game */}
          <section
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0f172a"}}>
              Preferensi game
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Durasi default per soal
                </label>
                <select
                  value={settings.durasiDefault}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, durasiDefault: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <option value="15 detik">15 detik</option>
                  <option value="30 detik">30 detik</option>
                  <option value="45 detik">45 detik</option>
                  <option value="60 detik">60 detik</option>
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Mode default
                </label>
                <select
                  value={settings.modeDefault}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, modeDefault: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <option value="Latihan (semua main sampai akhir)">
                    Latihan (semua main sampai akhir)
                  </option>
                  <option value="Rebut Sawah (beregu di smartboard)">
                    Rebut Sawah (beregu di smartboard)
                  </option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "4px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "13px" }}>Tampilkan pembahasan</div>
                  <div style={{ fontSize: "11px", color: "#0f172a"}}>
                    Pembahasan muncul di HP siswa setelah jawaban dibuka
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.tampilkanPembahasan}
                  label="Tampilkan pembahasan"
                  onChange={(val) =>
                    setSettings((prev) => ({ ...prev, tampilkanPembahasan: val }))
                  }
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "13px" }}>Efek suara di smartboard</div>
                  <div style={{ fontSize: "11px", color: "#0f172a"}}>
                    Bunyi saat timer habis dan saat petak direbut
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.efekSuaraSmartboard}
                  label="Efek suara di smartboard"
                  onChange={(val) =>
                    setSettings((prev) => ({ ...prev, efekSuaraSmartboard: val }))
                  }
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "13px" }}>Acak urutan opsi jawaban</div>
                  <div style={{ fontSize: "11px", color: "#0f172a"}}>
                    Mengurangi siswa saling menyontek pilihan huruf
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.acakOpsiJawaban}
                  label="Acak urutan opsi jawaban"
                  onChange={(val) =>
                    setSettings((prev) => ({ ...prev, acakOpsiJawaban: val }))
                  }
                />
              </div>
            </div>
          </section>

          {/* 4. Keamanan dan notifikasi */}
          <section
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0f172a"}}>
              Keamanan dan notifikasi
            </h3>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#0f172a",
                  marginBottom: "6px",
                }}
              >
                Keluar otomatis di smartboard
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
                <select
                  value={settings.keluarOtomatis}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, keluarOtomatis: e.target.value }))
                  }
                  style={{
                    minWidth: "240px",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <option value="15 menit tidak aktif">15 menit tidak aktif</option>
                  <option value="30 menit tidak aktif">30 menit tidak aktif</option>
                  <option value="60 menit tidak aktif">60 menit tidak aktif</option>
                </select>

                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "9px 14px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Ganti kata sandi
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "13px" }}>
                    Pengingat sebelum sesi terjadwal
                  </div>
                  <div style={{ fontSize: "11px", color: "#0f172a"}}>
                    Notifikasi 10 menit sebelum sesi dimulai
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.pengingatSesi}
                  label="Pengingat sebelum sesi terjadwal"
                  onChange={(val) =>
                    setSettings((prev) => ({ ...prev, pengingatSesi: val }))
                  }
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "13px" }}>
                    Ringkasan mingguan lewat email
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.ringkasanMingguan}
                  label="Ringkasan mingguan lewat email"
                  onChange={(val) =>
                    setSettings((prev) => ({ ...prev, ringkasanMingguan: val }))
                  }
                />
              </div>
            </div>
          </section>
        </div>
      ) : (
        <section
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "22px 24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "24px", fontWeight: 700 }}>Laporan</h2>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#0f172a"}}>
                Capaian kelas per level Bloom (C1-C5)
              </p>
            </div>
            <select
              value={kelasLaporan}
              onChange={(e) => setKelasLaporan(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "13px",
                backgroundColor: "#ffffff",
              }}
            >
              <option value="XI IPA 2">XI IPA 2</option>
              <option value="XI IPA 1">XI IPA 1</option>
            </select>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "12px",
            }}
          >
            <div style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "#0f172a"}}>Sesi dimainkan</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px" }}>
                {laporanAktif.sesiDimainkan}
              </div>
            </div>
            <div style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "#0f172a"}}>Rata-rata skor</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px" }}>
                {laporanAktif.rataSkor}
              </div>
            </div>
            <div style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "#0f172a"}}>Partisipasi</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px" }}>
                {laporanAktif.partisipasi}
              </div>
            </div>
            <div style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "#0f172a"}}>Akurasi soal HOTS</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px" }}>
                {laporanAktif.hotsAkurasi}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: "10px",
              alignItems: "end",
              height: "170px",
              padding: "12px",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
            }}
          >
            {laporanAktif.bloom.map((b) => (
              <div
                key={b.level}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  height: "100%",
                  justifyContent: "flex-end",
                  gap: "6px",
                }}
              >
                <span style={{ fontSize: "12px", fontWeight: 700 }}>{b.persen}%</span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: "48px",
                    height: `${Math.max(10, b.persen * 1.15)}px`,
                    backgroundColor: b.warna,
                    borderRadius: "6px 6px 0 0",
                  }}
                />
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#0f172a"}}>
                  {b.level}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal Ganti Kata Sandi */}
      
      <div style={{ marginTop: "20px", backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "12px" }}>
          <div>
            <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>Rekap Jawaban Siswa (DB)</div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Total: {jawabanTerfilterDb.length} baris{lastSyncDb ? " - Sync " + lastSyncDb : ""}
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <select value={filterSesiDb} onChange={(e) => setFilterSesiDb(e.target.value)} style={{ padding: "6px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "12px" }}>
              <option value="all">Semua Sesi</option>
              {sesiTersediaDb.map((sId) => <option key={sId} value={sId}>Sesi #{sId}</option>)}
            </select>
            <button type="button" onClick={muatJawabanDb} style={{ backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
              {loadingJawabanDb ? "Memuat..." : "Refresh"}
            </button>
          </div>
        </div>
        {errorJawabanDb ? (
          <div style={{ color: "#dc2626", fontSize: "13px" }}>{errorJawabanDb}</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #e2e8f0", color: "#475569", textAlign: "left" }}>
                  <th style={{ padding: "8px" }}>ID</th>
                  <th style={{ padding: "8px" }}>Sesi</th>
                  <th style={{ padding: "8px" }}>Peserta</th>
                  <th style={{ padding: "8px" }}>Soal</th>
                  <th style={{ padding: "8px" }}>Jawaban</th>
                  <th style={{ padding: "8px" }}>Benar</th>
                  <th style={{ padding: "8px" }}>Poin</th>
                  <th style={{ padding: "8px" }}>Waktu</th>
                </tr>
              </thead>
              <tbody>
                {jawabanTerfilterDb.map((row) => (
                  <tr key={row.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "8px" }}>#{row.id}</td>
                    <td style={{ padding: "8px" }}>Sesi #{row.sesi_id}</td>
                    <td style={{ padding: "8px" }}>{pesertaDbMap[Number(row.peserta_id)] || ("Peserta #" + row.peserta_id)}</td>
                    <td style={{ padding: "8px" }}>Soal #{row.soal_id}</td>
                    <td style={{ padding: "8px", fontWeight: 600 }}>{row.jawaban_teks || "-"}</td>
                    <td style={{ padding: "8px" }}>{Number(row.is_benar) === 1 ? "Ya" : "Tidak"}</td>
                    <td style={{ padding: "8px", fontWeight: 600, color: "#2563eb" }}>{Number(row.poin_diperoleh) || 0}</td>
                    <td style={{ padding: "8px", color: "#64748b" }}>{row.created_at || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showPasswordModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "grid",
            placeItems: "center",
            padding: "16px",
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleGantiPassword}
            style={{
              width: "100%",
              maxWidth: "380px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "20px",
              border: "1px solid #e2e8f0",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>Ganti kata sandi</h3>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Kata sandi baru (minimal 6 karakter)"
              value={passwordBaru}
              onChange={(e) => setPasswordBaru(e.target.value)}
              style={{
                width: "100%",
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "13px",
              }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "7px 12px",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "7px 14px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Simpan sandi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
