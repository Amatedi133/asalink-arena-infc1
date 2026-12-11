import React, { useEffect, useState } from "react";

const STORAGE_SESI_KEY = "asalink_arena_sesi_list";

const INITIAL_SESSIONS = [
  {
    id: "sesi-1",
    judul: "Bab 3 - Barisan dan Deret",
    kelas: "XI IPA 2",
    jumlahSoal: 24,
    durasi: "20 Menit",
    status: "Siap Dimainkan",
  },
  {
    id: "sesi-2",
    judul: "Bab 2 - Fungsi & Logika",
    kelas: "X IPA 1",
    jumlahSoal: 18,
    durasi: "15 Menit",
    status: "Draft",
  },
];

const GAME_MODES = [
  {
    kode: "SC",
    bg: "#ffedd5",
    color: "#c2410c",
    nama: "Speed Clash",
    deskripsi: "Adu cepat menjawab benar. Cocok untuk pemanasan.",
    targetHalaman: "preview-kuis",
  },
  {
    kode: "TG",
    bg: "#e0e7ff",
    color: "#3730a3",
    nama: "Territory Grid",
    deskripsi: "Tim merebut petak. Petak sulit bernilai lebih tinggi.",
    targetHalaman: "preview-kuis",
  },
];

const NOTIFIKASI_LIST = [
  {
    id: "n1",
    judul: "Sesi selesai",
    sub: "Speed Clash - XI IPA 2",
    bg: "#dcfce7",
    color: "#15803d",
  },
  {
    id: "n2",
    judul: "6 soal perlu review",
    sub: "Hasil impor bank soal terbaru",
    bg: "#fef3c7",
    color: "#b45309",
  },
  {
    id: "n3",
    judul: "Smartboard terhubung",
    sub: "Ruang XI IPA 2",
    bg: "#e0f2fe",
    color: "#0369a1",
  },
];

function readQuestionsFromStorage() {
  try {
    const keys = [
      "asalink_arena_soal_list",
      "asalink_questions",
      "questions",
      "daftarSoal",
      "soalList",
      "bankSoal",
    ];
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {
    return [];
  }
  return [];
}

export default function Dashboard({
  questions = [],
  soal = [],
  daftarSoal = [],
  soalList = [],
  jumlahSoal,
  onNavigate,
  onPindahHalaman,
}) {
  const navigate = onNavigate || onPindahHalaman || (() => {});
  const [storageQuestions, setStorageQuestions] = useState([]);
  const [sessions, setSessions] = useState(() => {
    try {
      const tersimpan = localStorage.getItem(STORAGE_SESI_KEY);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Gunakan data awal jika rusak
    }
    return INITIAL_SESSIONS;
  });

  const [judulSesi, setJudulSesi] = useState("");
  const [kelasSesi, setKelasSesi] = useState("XI IPA 2");
  const [durasiSesi, setDurasiSesi] = useState("15 Menit");
  const [ajakanStatus, setAjakanStatus] = useState({});

  useEffect(() => {
    const syncStorage = () => setStorageQuestions(readQuestionsFromStorage());
    syncStorage();
    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_SESI_KEY, JSON.stringify(sessions));
  }, [sessions]);

  const activeQuestions =
    soalList.length > 0
      ? soalList
      : questions.length > 0
      ? questions
      : daftarSoal.length > 0
      ? daftarSoal
      : soal.length > 0
      ? soal
      : storageQuestions;

  const totalSoal =
    typeof jumlahSoal === "number" ? jumlahSoal : activeQuestions.length;

  const siapCount = sessions.filter((s) => s.status === "Siap Dimainkan").length;

  const handleCreateSession = (e) => {
    e.preventDefault();
    if (!judulSesi.trim()) return;
    const baru = {
      id: `sesi-${Date.now()}`,
      judul: judulSesi.trim(),
      kelas: kelasSesi.trim() || "XI IPA 1",
      jumlahSoal: totalSoal > 0 ? totalSoal : 10,
      durasi: durasiSesi.trim() || "15 Menit",
      status: "Siap Dimainkan",
    };
    setSessions((prev) => [baru, ...prev]);
    setJudulSesi("");
  };

  return (
    <div
      className="dashboard-panel"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1.75fr) minmax(270px, 1fr)",
        gap: "20px",
        alignItems: "start",
        color: "#0f172a",
      }}
    >
      {/* Kolom Utama Kiri */}
      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        {/* Hero Arena Kelas */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "24px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div style={{ maxWidth: "360px" }}>
            <h2
              style={{
                margin: "0 0 12px",
                fontSize: "30px",
                lineHeight: 1.15,
                color: "#0f172a",
                fontWeight: 700,
              }}
            >
              Ubah bab jadi arena kelas
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <button
                type="button"
                onClick={() => navigate("preview-kuis")}
                style={{
                  backgroundColor: "#e2e8f0",
                  color: "#0f172a",
                  border: "none",
                  borderRadius: "10px",
                  padding: "10px 18px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Buat sesi game →
              </button>
              <button
                type="button"
                onClick={() => navigate("tambah-soal")}
                style={{
                  backgroundColor: "#e2e8f0",
                  color: "#0f172a",
                  border: "1px solid #cbd5e1",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                + Tambah soal
              </button>
            </div>
          </div>

          {/* Grid Ilustrasi Kotak A / B / C / D */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 46px)",
              gap: "8px",
              backgroundColor: "#f8fafc",
              padding: "14px",
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#e2e8f0", display: "grid", placeItems: "center", fontWeight: 700, color: "#0f172a"}}>A</div>
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#f1f5f9" }} />
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#f1f5f9" }} />
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#fde68a", display: "grid", placeItems: "center", fontWeight: 700, color: "#0f172a"}}>B</div>

            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#f1f5f9" }} />
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#e2e8f0" }} />
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#3b82f6", color: "#0f172a", display: "grid", placeItems: "center", fontWeight: 700 }}>★</div>
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#f1f5f9" }} />

            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#99f6e4", display: "grid", placeItems: "center", fontWeight: 700, color: "#0f172a"}}>C</div>
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#f1f5f9" }} />
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#f1f5f9" }} />
            <div style={{ height: "46px", borderRadius: "10px", backgroundColor: "#fbcfe8", display: "grid", placeItems: "center", fontWeight: 700, color: "#0f172a"}}>D</div>
          </div>
        </div>

        {/* 3 Kartu Metrik */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
          }}
        >
          <div
            onClick={() => navigate("daftar-soal")}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "16px",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>Total soal</span>
              <span style={{ backgroundColor: "#ffedd5", color: "#c2410c", padding: "4px 8px", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>≡</span>
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, marginTop: "10px" }}>
              {totalSoal} soal
            </div>
            <div style={{ fontSize: "12px", color: "#0f172a", marginTop: "4px" }}>
              Bank soal aktif Asalink Arena
            </div>
          </div>

          <div
            onClick={() => navigate("kelas-siswa")}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "16px",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>Sesi siap</span>
              <span style={{ backgroundColor: "#dcfce7", color: "#15803d", padding: "4px 8px", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>✓</span>
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, marginTop: "10px" }}>
              {siapCount} dari {sessions.length}
            </div>
            <div style={{ fontSize: "12px", color: "#0f172a", marginTop: "4px" }}>
              Siap dimainkan di kelas
            </div>
          </div>

          <div
            onClick={() => navigate("laporan")}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "16px",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>Evaluasi kelas</span>
              <span style={{ backgroundColor: "#e0e7ff", color: "#3730a3", padding: "4px 8px", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>★</span>
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, marginTop: "10px" }}>
              84%
            </div>
            <div style={{ fontSize: "12px", color: "#0f172a", marginTop: "4px" }}>
              Rata-rata ketuntasan kuis
            </div>
          </div>
        </div>

        {/* Kartu Mode Game (Speed Clash & Territory Grid) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {GAME_MODES.map((mode) => (
            <div
              key={mode.kode}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "12px",
                    backgroundColor: mode.bg,
                    color: "#0f172a",
                    fontWeight: 800,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {mode.kode}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "15px" }}>{mode.nama}</div>
                  <div style={{ fontSize: "13px", color: "#0f172a"}}>{mode.deskripsi}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(mode.targetHalaman)}
                style={{
                  backgroundColor: "#f8fafc",
                  color: "#0f172a",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Pakai
              </button>
            </div>
          ))}
        </div>

        {/* Kelola Sesi Game Cepat */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "18px",
          }}
        >
          <h3 style={{ margin: "0 0 12px", fontSize: "16px" }}>Buat & Kelola Sesi Game</h3>
          <form
            onSubmit={handleCreateSession}
            style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}
          >
            <input
              type="text"
              placeholder="Judul sesi baru..."
              value={judulSesi}
              onChange={(e) => setJudulSesi(e.target.value)}
              style={{
                flex: "1 1 200px",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
              }}
            />
            <input
              type="text"
              placeholder="Kelas"
              value={kelasSesi}
              onChange={(e) => setKelasSesi(e.target.value)}
              style={{
                width: "120px",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
              }}
            />
            <input
              type="text"
              placeholder="Durasi"
              value={durasiSesi}
              onChange={(e) => setDurasiSesi(e.target.value)}
              style={{
                width: "120px",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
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
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              + Tambah Sesi
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  fontSize: "14px",
                }}
              >
                <div>
                  <strong>{s.judul}</strong> · <span style={{ color: "#0f172a"}}>{s.kelas}</span> ·{" "}
                  <span style={{ color: "#0f172a"}}>{s.jumlahSoal} soal · {s.durasi}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSessions((prev) =>
                      prev.map((item) =>
                        item.id === s.id
                          ? {
                              ...item,
                              status:
                                item.status === "Siap Dimainkan"
                                  ? "Draft"
                                  : "Siap Dimainkan",
                            }
                          : item
                      )
                    )
                  }
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {s.status}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel Kanan: Notifikasi, Tips Hari Ini, Ajakan Berbagi Soal */}
      <aside style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "16px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
            <strong style={{ fontSize: "15px", color: "#0f172a" }}>Notifikasi</strong>
            <span style={{ color: "#2563eb", fontSize: "12px", fontWeight: 600 }}>•</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {NOTIFIKASI_LIST.map((n) => (
              <div key={n.id} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    backgroundColor: n.bg,
                    color: n.color,
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    fontSize: "13px",
                    flexShrink: 0,
                  }}
                >
                  !
                </div>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 700 }}>{n.judul}</div>
                  <div style={{ fontSize: "12px", color: "#0f172a"}}>{n.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "16px",
          }}
        >
          <strong style={{ fontSize: "15px", display: "block", marginBottom: "10px" }}>
            Tips hari ini
          </strong>
          <div
            style={{
              backgroundColor: "#fffbeb",
              border: "1px solid #fde68a",
              borderRadius: "12px",
              padding: "12px",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "4px" }}>
              Campur tingkat soal
            </div>
            <p style={{ margin: 0, fontSize: "12px", color: "#0f172a", lineHeight: 1.5 }}>
              Sisipkan soal analisis di sela soal konsep agar siswa tidak hanya adu cepat menebak.
            </p>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "16px",
          }}
        >
          <strong style={{ fontSize: "15px", display: "block", marginBottom: "10px" }}>
            Ajakan berbagi soal
          </strong>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[
              { id: "tim1", badge: "TM", nama: "[Tim Konten]", detail: "Membagikan paket soal kuis baru" },
              { id: "tim2", badge: "EV", nama: "[Tim Evaluasi]", detail: "Menyusun bank soal latihan kelas" },
            ].map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px",
                  borderRadius: "10px",
                  backgroundColor: "#f8fafc",
                }}
              >
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "8px",
                      backgroundColor: "#e0e7ff",
                      color: "#0f172a",
                      fontWeight: 700,
                      fontSize: "11px",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {item.badge}
                  </span>
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700 }}>{item.nama}</div>
                    <div style={{ fontSize: "11px", color: "#0f172a"}}>{item.detail}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAjakanStatus((prev) => ({ ...prev, [item.id]: true }))
                  }
                  style={{
                    backgroundColor: ajakanStatus[item.id] ? "#16a34a" : "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "5px 10px",
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {ajakanStatus[item.id] ? "Diterima" : "Terima"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
