import React, { useState } from "react";

const SCREENS = [
  { id: "splash", label: "1. Splash DOLAN" },
  { id: "home", label: "2. Beranda Siswa" },
  { id: "join", label: "3. Join Room" },
  { id: "question", label: "4. Layar Soal" },
  { id: "result", label: "5. Hasil Jawaban" },
];

const DAFTAR_SOAL = [
  {
    nomor: 1,
    label: "Soal 1 / 3",
    progress: "33%",
    pertanyaan: "Suku ke-5 barisan aritmetika 20, 35, 50, ... adalah?",
    kunci: "B",
    teksKunci: "B (80)",
    pembahasan: "U5 = a + (5 - 1)b = 20 + 4 x 15 = 20 + 60 = 80",
    opsi: [
      { kode: "A", nilai: "65", bg: "#a5b4fc", text: "#1e1b4b", poin: 90, detik: 8 },
      { kode: "B", nilai: "80", bg: "#fdba74", text: "#431407", poin: 120, detik: 5 },
      { kode: "C", nilai: "95", bg: "#6ee7b7", text: "#064e3b", poin: 85, detik: 9 },
      { kode: "D", nilai: "50", bg: "#f9a8d4", text: "#500724", poin: 80, detik: 10 },
    ],
  },
  {
    nomor: 2,
    label: "Soal 2 / 3",
    progress: "66%",
    pertanyaan: "Jumlah 4 suku pertama deret aritmetika 10 + 20 + 30 + ... adalah?",
    kunci: "C",
    teksKunci: "C (100)",
    pembahasan: "S4 = 4/2 x (2(10) + (4 - 1)10) = 2 x (20 + 30) = 100",
    opsi: [
      { kode: "A", nilai: "60", bg: "#a5b4fc", text: "#1e1b4b", poin: 95, detik: 7 },
      { kode: "B", nilai: "80", bg: "#fdba74", text: "#431407", poin: 100, detik: 6 },
      { kode: "C", nilai: "100", bg: "#6ee7b7", text: "#064e3b", poin: 130, detik: 4 },
      { kode: "D", nilai: "120", bg: "#f9a8d4", text: "#500724", poin: 85, detik: 8 },
    ],
  },
  {
    nomor: 3,
    label: "Soal 3 / 3",
    progress: "100%",
    pertanyaan: "Rasio barisan geometri 3, 6, 12, 24 adalah?",
    kunci: "A",
    teksKunci: "A (2)",
    pembahasan: "r = U2 / U1 = 6 / 3 = 2",
    opsi: [
      { kode: "A", nilai: "2", bg: "#a5b4fc", text: "#1e1b4b", poin: 140, detik: 4 },
      { kode: "B", nilai: "3", bg: "#fdba74", text: "#431407", poin: 90, detik: 7 },
      { kode: "C", nilai: "4", bg: "#6ee7b7", text: "#064e3b", poin: 85, detik: 9 },
      { kode: "D", nilai: "6", bg: "#f9a8d4", text: "#500724", poin: 80, detik: 10 },
    ],
  },
];
const OPSI_JAWABAN = [
  { kode: "A", nilai: "100", bg: "#a5b4fc", text: "#1e1b4b", poin: 90, detik: 9 },
  { kode: "B", nilai: "110", bg: "#fdba74", text: "#431407", poin: 120, detik: 6 },
  { kode: "C", nilai: "120", bg: "#6ee7b7", text: "#064e3b", poin: 85, detik: 10 },
  { kode: "D", nilai: "90", bg: "#f9a8d4", text: "#500724", poin: 80, detik: 11 },
];

// ==========================================
// KOMPONEN TEMPLATE APLIKASI SISWA (EXPO UI)
// ==========================================
export default function MobileSiswaTemplate({
  kodeRoomAwal = "482 913",
  onKembali,
}) {
  const [activeScreen, setActiveScreen] = useState("join");
  const [kodeRoom, setKodeRoom] = useState(kodeRoomAwal);
  const [namaPanggilan, setNamaPanggilan] = useState("Rara");
    const [indeksSoal, setIndeksSoal] = useState(0);
  const soalAktif = DAFTAR_SOAL[indeksSoal] || DAFTAR_SOAL[0];
  const opsiAktif = soalAktif.opsi || OPSI_JAWABAN;
  const adaSoalBerikutnya = indeksSoal + 1 < DAFTAR_SOAL.length;
  const [jawabanDipilih, setJawabanDipilih] = useState(opsiAktif[1] || opsiAktif[0]);
  const [poinSiswa, setPoinSiswa] = useState(940);

  const namaTampil = namaPanggilan.trim() || "Rara";
  const isBenar = jawabanDipilih?.kode === soalAktif.kunci;

  // ==========================================
  // HANDLER PILIH JAWABAN & PINDAH KE HASIL
  // ==========================================
  const handleJawabSoal = (opsi) => {
    setJawabanDipilih(opsi);
    if (opsi.kode === soalAktif.kunci) {
      setPoinSiswa((prev) => prev + (opsi.poin || 100));
    } else {
      setPoinSiswa((prev) => Math.max(0, prev - 20));
    }
    setActiveScreen("result");
  };

  const handleSoalBerikutnya = () => {
    if (adaSoalBerikutnya) {
      const nextIndex = indeksSoal + 1;
      const nextSoal = DAFTAR_SOAL[nextIndex];
      setIndeksSoal(nextIndex);
      setJawabanDipilih(nextSoal.opsi?.[0] || null);
      setActiveScreen("question");
    } else {
      setIndeksSoal(0);
      setPoinSiswa(0);
      setJawabanDipilih(DAFTAR_SOAL[0].opsi?.[0] || null);
      setActiveScreen("home");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#060a18",
        color: "#f8fafc",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "20px 24px",
        boxSizing: "border-box",
      }}
    >
      {/* BAR KONTROL PREVIEW TEMPLATE */}
      <div
        style={{
          maxWidth: "1180px",
          margin: "0 auto 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ fontSize: "15px", fontWeight: 700, color: "#ffffff" }}>
            Pemrograman Mobile — aplikasi siswa (Expo)
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8" }}>
            Template interaktif 5 layar DOLAN &amp; ASALink Arena
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {SCREENS.map((scr) => {
            const aktif = activeScreen === scr.id;
            return (
              <button
                key={scr.id}
                type="button"
                onClick={() => setActiveScreen(scr.id)}
                style={{
                  padding: "6px 11px",
                  borderRadius: "7px",
                  border: aktif ? "1px solid #60a5fa" : "1px solid #24315e",
                  backgroundColor: aktif ? "#1d4ed8" : "#121933",
                  color: "#ffffff",
                  fontSize: "11.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {scr.label}
              </button>
            );
          })}

          {typeof onKembali === "function" && (
            <button
              type="button"
              onClick={onKembali}
              style={{
                padding: "6px 11px",
                borderRadius: "7px",
                border: "1px solid #334155",
                backgroundColor: "#0d142c",
                color: "#cbd5e1",
                fontSize: "11.5px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Tutup
            </button>
          )}
        </div>
      </div>

      {/* FRAME HP TENGAH */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: "340px",
            minHeight: "640px",
            borderRadius: "28px",
            overflow: "hidden",
            border: "6px solid #1e293b",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
            backgroundColor: activeScreen === "home" ? "#f8fafc" : "#0b1128",
            color: activeScreen === "home" ? "#0f172a" : "#f8fafc",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* ==========================================
              LAYAR 1: SPLASH DOLAN
              ========================================== */}
          {activeScreen === "splash" && (
            <div
              style={{
                flex: 1,
                background: "linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)",
                color: "#ffffff",
                padding: "36px 24px 22px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div style={{ marginTop: "28px" }}>
                <div
                  style={{
                    width: "68px",
                    height: "68px",
                    borderRadius: "18px",
                    backgroundColor: "#ffffff",
                    margin: "0 auto 16px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "5px",
                    padding: "11px",
                    boxSizing: "border-box",
                  }}
                >
                  <span style={{ borderRadius: "4px", backgroundColor: "#60a5fa" }} />
                  <span style={{ borderRadius: "4px", backgroundColor: "#fbbf24" }} />
                  <span style={{ borderRadius: "4px", backgroundColor: "#34d399" }} />
                  <span
                    style={{
                      borderRadius: "4px",
                      backgroundColor: "#1d4ed8",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    ★
                  </span>
                </div>

                <div style={{ fontSize: "28px", fontWeight: 900, letterSpacing: "0.04em" }}>
                  DOLAN
                </div>
                <div style={{ fontSize: "11px", opacity: 0.9, marginTop: "4px" }}>
                  Digital Olah Logika Ajar Nusantara
                </div>

                <button
                  type="button"
                  onClick={() => setActiveScreen("home")}
                  style={{
                    marginTop: "18px",
                    padding: "8px 18px",
                    borderRadius: "999px",
                    border: "1px solid rgba(255,255,255,0.45)",
                    backgroundColor: "rgba(255,255,255,0.16)",
                    color: "#ffffff",
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Main sambil mikir →
                </button>
              </div>

              <div style={{ fontSize: "10px", opacity: 0.85, lineHeight: 1.45 }}>
                <div>Dikembangkan oleh</div>
                <strong>Pendidikan Teknologi Informasi</strong>
                <div>Universitas Nurul Huda</div>
              </div>
            </div>
          )}

          {/* ==========================================
              LAYAR 2: BERANDA SISWA
              ========================================== */}
          {activeScreen === "home" && (
            <>
              <div style={{ padding: "16px 16px 12px", display: "grid", gap: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                    <span
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "999px",
                        backgroundColor: "#dbeafe",
                        color: "#1d4ed8",
                        fontSize: "11px",
                        fontWeight: 800,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      RA
                    </span>
                    <div>
                      <div style={{ fontSize: "9.5px", color: "#64748b" }}>
                        XI IPA 2 · SMAN 1 [Nama]
                      </div>
                      <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a" }}>
                        Hai, {namaTampil}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: "13px", color: "#475569" }}>🔔</span>
                </div>

                {/* KARTU SESI BERLANGSUNG */}
                <div
                  style={{
                    backgroundColor: "#1e40af",
                    color: "#ffffff",
                    borderRadius: "14px",
                    padding: "13px 14px",
                  }}
                >
                  <div style={{ fontSize: "9.5px", opacity: 0.85, marginBottom: "4px" }}>
                    • Sedang berlangsung di kelasmu
                  </div>
                  <div style={{ fontSize: "14px", fontWeight: 800 }}>Speed Clash</div>
                  <div style={{ fontSize: "11px", opacity: 0.92, marginBottom: "8px" }}>
                    Matematika · Bab 3
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span style={{ fontSize: "9.5px", opacity: 0.85 }}>
                      [Nama Guru] · 18 siswa sudah bergabung
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveScreen("join")}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "999px",
                        border: "none",
                        backgroundColor: "#ffffff",
                        color: "#1e3a8a",
                        fontSize: "10px",
                        fontWeight: 700,
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      Gabung sekarang →
                    </button>
                  </div>
                </div>

                {/* BARIS KODE ROOM */}
                <div
                  onClick={() => setActiveScreen("join")}
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "11px",
                    padding: "9px 12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#0f172a" }}>
                      Punya kode room?
                    </div>
                    <div style={{ fontSize: "9.5px", color: "#64748b" }}>
                      Ketik kode atau pindai QR di smartboard
                    </div>
                  </div>
                  <span style={{ color: "#94a3b8", fontSize: "13px" }}>›</span>
                </div>

                {/* STATISTIK 3 KOLOM */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "8px",
                    }}
                  >
                    <div style={{ fontSize: "8.5px", color: "#64748b" }}>Poin minggu ini</div>
                    <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a" }}>
                      {poinSiswa}
                    </div>
                    <div style={{ fontSize: "8.5px", color: "#16a34a", fontWeight: 700 }}>
                      +20%
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "8px",
                    }}
                  >
                    <div style={{ fontSize: "8.5px", color: "#64748b" }}>Peringkat kelas</div>
                    <div style={{ fontSize: "14px", fontWeight: 800, color: "#1d4ed8" }}>
                      #2
                    </div>
                    <div style={{ fontSize: "8.5px", color: "#64748b" }}>dari 32</div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "8px",
                    }}
                  >
                    <div style={{ fontSize: "8.5px", color: "#64748b" }}>Akurasi</div>
                    <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a" }}>
                      78%
                    </div>
                    <div style={{ fontSize: "8.5px", color: "#ea580c", fontWeight: 600 }}>
                      4 hari beruntun
                    </div>
                  </div>
                </div>

                {/* LATIHAN MANDIRI */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "11px",
                      fontWeight: 700,
                      marginBottom: "7px",
                    }}
                  >
                    <span>Latihan mandiri</span>
                    <span style={{ color: "#2563eb", fontSize: "10px" }}>Semua</span>
                  </div>

                  <div style={{ display: "grid", gap: "7px" }}>
                    <div
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        padding: "8px 10px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span
                          style={{
                            backgroundColor: "#dbeafe",
                            color: "#1e40af",
                            fontSize: "9px",
                            fontWeight: 700,
                            padding: "4px 6px",
                            borderRadius: "6px",
                          }}
                        >
                          Bab 3
                        </span>
                        <div>
                          <div style={{ fontSize: "11px", fontWeight: 700 }}>Barisan dan deret</div>
                          <div style={{ fontSize: "9px", color: "#64748b" }}>
                            Matematika · 10 soal · lanjutan 6/10
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSoalBerikutnya}
                        style={{
                          backgroundColor: "#dbeafe",
                          color: "#1d4ed8",
                          border: "none",
                          borderRadius: "6px",
                          padding: "4px 8px",
                          fontSize: "9.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Main
                      </button>
                    </div>

                    <div
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        padding: "8px 10px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span
                          style={{
                            backgroundColor: "#dcfce7",
                            color: "#15803d",
                            fontSize: "9px",
                            fontWeight: 700,
                            padding: "4px 6px",
                            borderRadius: "6px",
                          }}
                        >
                          Bab 2
                        </span>
                        <div>
                          <div style={{ fontSize: "11px", fontWeight: 700 }}>Sistem gerak manusia</div>
                          <div style={{ fontSize: "9px", color: "#64748b" }}>
                            Biologi · 12 soal · baru
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSoalBerikutnya}
                        style={{
                          backgroundColor: "#dcfce7",
                          color: "#15803d",
                          border: "none",
                          borderRadius: "6px",
                          padding: "4px 8px",
                          fontSize: "9.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Main
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* BOTTOM NAV */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderTop: "1px solid #e2e8f0",
                  padding: "8px 12px",
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  textAlign: "center",
                  fontSize: "9px",
                  fontWeight: 700,
                  color: "#2563eb",
                }}
              >
                <span>Beranda</span>
                <span style={{ color: "#64748b" }}>Latihan</span>
                <span style={{ color: "#64748b" }}>Peringkat</span>
                <span style={{ color: "#64748b" }}>Profil</span>
              </div>
            </>
          )}

          {/* ==========================================
              LAYAR 3: JOIN ROOM ASALINK ARENA
              ========================================== */}
          {activeScreen === "join" && (
            <div
              style={{
                flex: 1,
                padding: "24px 18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "8px",
                    backgroundColor: "#4f46e5",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: "15px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "10px",
                  }}
                >
                  A
                </div>
                <div style={{ fontSize: "18px", fontWeight: 800, color: "#ffffff" }}>
                  ASALink Arena
                </div>
                <div style={{ fontSize: "10.5px", color: "#94a3b8", marginTop: "4px" }}>
                  Masukkan kode yang tampil di smartboard kelas.
                </div>
              </div>

              <div style={{ display: "grid", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "10px", color: "#94a3b8", marginBottom: "5px" }}>
                    Kode room
                  </label>
                  <input
                    type="text"
                    value={kodeRoom}
                    onChange={(e) => setKodeRoom(e.target.value)}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "11px 12px",
                      borderRadius: "10px",
                      border: "1px solid #2a3766",
                      backgroundColor: "#141d3d",
                      color: "#e2e8f0",
                      fontSize: "20px",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textAlign: "center",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "10px", color: "#94a3b8", marginBottom: "5px" }}>
                    Nama panggilan
                  </label>
                  <input
                    type="text"
                    value={namaPanggilan}
                    onChange={(e) => setNamaPanggilan(e.target.value)}
                    placeholder="Contoh: Rara"
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "9px 12px",
                      borderRadius: "9px",
                      border: "1px solid #24315e",
                      backgroundColor: "#121a36",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setKodeRoom("482 913")}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "9px",
                    border: "1px solid #24315e",
                    backgroundColor: "#101730",
                    color: "#cbd5e1",
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  ⊞ Pindai QR di smartboard
                </button>
              </div>

              <button
                type="button"
                onClick={handleSoalBerikutnya}
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#f97316",
                  color: "#111827",
                  fontSize: "12.5px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Masuk arena
              </button>
            </div>
          )}

          {/* ==========================================
              LAYAR 4: LAYAR SOAL SISWA
              ========================================== */}
          {activeScreen === "question" && (
            <div
              style={{
                flex: 1,
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "10px",
                    color: "#94a3b8",
                    marginBottom: "6px",
                  }}
                >
                  <span>{soalAktif.label}</span>
                  <strong style={{ color: "#fbbf24" }}>{namaTampil} · 820 poin</strong>
                </div>
                <div style={{ height: "4px", borderRadius: "999px", backgroundColor: "#1e293b", overflow: "hidden" }}>
                  <div style={{ width: soalAktif.progress, height: "100%", backgroundColor: "#f97316" }} />
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#141d3d",
                  border: "1px solid #253260",
                  borderRadius: "12px",
                  padding: "16px 14px",
                }}
              >
                <div style={{ fontSize: "15px", fontWeight: 700, lineHeight: 1.38, color: "#ffffff" }}>
                  Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?
                </div>
                <div style={{ fontSize: "10px", color: "#94a3b8", marginTop: "6px" }}>
                  Lihat juga di smartboard · sisa 12 detik
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", flex: 1 }}>
                {opsiAktif.map((item) => (
                  <button
                    key={item.kode}
                    type="button"
                    onClick={() => handleJawabSoal(item)}
                    style={{
                      backgroundColor: item.bg,
                      color: item.text,
                      border: "none",
                      borderRadius: "12px",
                      padding: "12px 8px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ fontSize: "16px", fontWeight: 800 }}>{item.kode}</span>
                    <span style={{ fontSize: "13px", fontWeight: 700 }}>{item.nilai}</span>
                  </button>
                ))}
              </div>

              <div style={{ fontSize: "9.5px", color: "#94a3b8", textAlign: "center" }}>
                Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
              </div>
            </div>
          )}

          {/* ==========================================
              LAYAR 5: HASIL JAWABAN SISWA
              ========================================== */}
          {activeScreen === "result" && (
            <div
              style={{
                flex: 1,
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div style={{ fontSize: "10px", color: "#94a3b8" }}>{soalAktif.label}</div>

              <div
                style={{
                  backgroundColor: isBenar ? "#34d399" : "#fca5a5",
                  color: isBenar ? "#052e22" : "#450a0a",
                  borderRadius: "14px",
                  padding: "18px 14px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "22px", fontWeight: 800 }}>{isBenar ? "✓" : "✕"}</div>
                <div style={{ fontSize: "20px", fontWeight: 800, marginTop: "4px" }}>
                  {isBenar ? "Benar!" : `Kurang tepat (${jawabanDipilih?.kode || "A"})`}
                </div>
                <div style={{ fontSize: "10.5px", marginTop: "4px", fontWeight: 600 }}>
                  {isBenar
                    ? `+${jawabanDipilih.poin} poin · menjawab dalam ${jawabanDipilih.detik} detik`
                    : "{Jawaban benar adalah ${soalAktif.teksKunci}}"}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div
                  style={{
                    backgroundColor: "#141d3d",
                    border: "1px solid #24315e",
                    borderRadius: "11px",
                    padding: "12px",
                  }}
                >
                  <div style={{ fontSize: "9.5px", color: "#94a3b8" }}>Peringkat</div>
                  <div style={{ fontSize: "18px", fontWeight: 800, color: "#ffffff", marginTop: "3px" }}>
                    #2
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#141d3d",
                    border: "1px solid #24315e",
                    borderRadius: "11px",
                    padding: "12px",
                  }}
                >
                  <div style={{ fontSize: "9.5px", color: "#94a3b8" }}>Total poin</div>
                  <div style={{ fontSize: "18px", fontWeight: 800, color: "#fbbf24", marginTop: "3px" }}>
                    {poinSiswa}
                  </div>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#141d3d",
                  border: "1px solid #24315e",
                  borderRadius: "11px",
                  padding: "12px",
                }}
              >
                <div style={{ fontSize: "9.5px", color: "#94a3b8", marginBottom: "4px" }}>
                  Pembahasan
                </div>
                <div style={{ fontSize: "11.5px", fontWeight: 600, color: "#e2e8f0" }}>
                  {soalAktif.pembahasan}
                </div>
              </div>

              <div>
                <div style={{ fontSize: "9.5px", color: "#94a3b8", textAlign: "center", marginBottom: "8px" }}>
                  {adaSoalBerikutnya ? "Lanjut ke soal berikutnya untuk menambah poin." : "Semua soal pada sesi ini sudah selesai dijawab."}
                </div>
                <button
                  type="button"
                  onClick={handleSoalBerikutnya}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "9px",
                    border: "1px solid #2b3866",
                    backgroundColor: "#101730",
                    color: "#e2e8f0",
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {adaSoalBerikutnya ? "Soal Berikutnya →" : "Selesai & Kembali ke Beranda"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}




