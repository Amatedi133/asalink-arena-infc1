import React, { useMemo, useState } from "react";

const DAFTAR_LATIHAN = [
  {
    id: "barisan-deret",
    kode: "B3",
    bgKode: "#dbeafe",
    textKode: "#1d4ed8",
    judul: "Barisan dan deret",
    meta: "Matematika · 10 soal · C1–C4",
    status: "Sedang",
    bgStatus: "#fef3c7",
    textStatus: "#b45309",
    mapel: "Matematika",
    progressText: "6/10",
    progressPct: 60,
  },
  {
    id: "fungsi",
    kode: "B2",
    bgKode: "#e0e7ff",
    textKode: "#4338ca",
    judul: "Fungsi",
    meta: "Matematika · 12 soal · nilai terbaik 80",
    status: "Selesai",
    bgStatus: "#dcfce7",
    textStatus: "#15803d",
    mapel: "Matematika",
    progressText: "12/12",
    progressPct: 100,
  },
  {
    id: "sistem-gerak",
    kode: "BIO",
    bgKode: "#d1fae5",
    textKode: "#047857",
    judul: "Sistem gerak manusia",
    meta: "Biologi · 12 soal · C1–C4",
    status: "Baru",
    bgStatus: "#f1f5f9",
    textStatus: "#475569",
    mapel: "Biologi",
    progressText: "0/12",
    progressPct: 0,
  },
  {
    id: "pergerakan-nasional",
    kode: "SEJ",
    bgKode: "#ffedd5",
    textKode: "#c2410c",
    judul: "Pergerakan nasional",
    meta: "Sejarah · 8 soal · C1–C4",
    status: "Baru",
    bgStatus: "#f1f5f9",
    textStatus: "#475569",
    mapel: "Sejarah",
    progressText: "0/8",
    progressPct: 0,
  },
];

const SOAL_LATIHAN_LIST = [
  {
    nomor: 7,
    total: 10,
    topik: "Barisan dan deret",
    level: "level C3",
    pertanyaan: "Suku ke-7 dari barisan aritmetika 3, 7, 11, 15, ... adalah?",
    petunjuk: "Rumus Un = a + (n - 1)b. Di sini a = 3 dan beda b = 4.",
    kunci: "B",
    pembahasan: "U7 = 3 + (7 - 1) × 4 = 3 + 24 = 27.",
    opsi: [
      { kode: "A", teks: "23" },
      { kode: "B", teks: "27" },
      { kode: "C", teks: "31" },
      { kode: "D", teks: "28" },
    ],
  },
  {
    nomor: 8,
    total: 10,
    topik: "Barisan dan deret",
    level: "level C3",
    pertanyaan: "Suku ke-5 dari barisan geometri 2, 6, 18, ... adalah?",
    petunjuk: "Rumus Un = a × r^(n - 1). Di sini a = 2 dan rasio r = 3.",
    kunci: "C",
    pembahasan: "U5 = 2 × 3^(5 - 1) = 2 × 81 = 162.",
    opsi: [
      { kode: "A", teks: "54" },
      { kode: "B", teks: "108" },
      { kode: "C", teks: "162" },
      { kode: "D", teks: "243" },
    ],
  },
];

const RIWAYAT_NOMOR_10 = [
  { no: 1, status: "benar" },
  { no: 2, status: "benar" },
  { no: 3, status: "salah" },
  { no: 4, status: "benar" },
  { no: 5, status: "salah" },
  { no: 6, status: "benar" },
  { no: 7, status: "benar" },
  { no: 8, status: "benar" },
  { no: 9, status: "benar" },
  { no: 10, status: "benar" },
];

const DATA_PERINGKAT_SISWA = [
  { rank: 4, inisial: "FR", nama: "Fajar Ramadhan", delta: "▲ 2", deltaColor: "#16a34a", poin: 880 },
  { rank: 5, inisial: "NK", nama: "Nadia Kusuma", delta: "▼ 1", deltaColor: "#dc2626", poin: 860 },
  { rank: 6, inisial: "BP", nama: "Bagas Pratama", delta: "▲ 1", deltaColor: "#16a34a", poin: 820 },
  { rank: 7, inisial: "IP", nama: "Intan Permata", delta: "—", deltaColor: "#64748b", poin: 790 },
];

export default function MobileLatihanPeringkatTemplate({
  namaSiswa = "Rara",
  onKembali,
}) {
  // ==========================================
  // STATE NAVIGASI & INTERAKSI 4 LAYAR
  // ==========================================
  const [screen, setScreen] = useState("latihan");
  const [mapelAktif, setMapelAktif] = useState("Semua");
  const [soalIdx, setSoalIdx] = useState(0);
  const [jawabanTerpilih, setJawabanTerpilih] = useState("B");
  const [keyakinan, setKeyakinan] = useState("Yakin");
  const [tampilPetunjuk, setTampilPetunjuk] = useState(false);
  const [statusCek, setStatusCek] = useState(null);
  const [nomorTerpilihHasil, setNomorTerpilihHasil] = useState(3);
  const [tampilPembahasanHasil, setTampilPembahasanHasil] = useState(false);
  const [modePeringkat, setModePeringkat] = useState("Siswa");
  const [periodePeringkat, setPeriodePeringkat] = useState("Minggu ini");

  const daftarLatihanTersaring = useMemo(() => {
    if (mapelAktif === "Semua") return DAFTAR_LATIHAN;
    return DAFTAR_LATIHAN.filter((item) => item.mapel === mapelAktif);
  }, [mapelAktif]);

  const soalAktif = SOAL_LATIHAN_LIST[soalIdx] || SOAL_LATIHAN_LIST[0];

  const handlePeriksaJawaban = () => {
    if (!jawabanTerpilih) return;
    setStatusCek(jawabanTerpilih === soalAktif.kunci ? "benar" : "salah");
  };

  const handleUlangiSoalSalah = () => {
    setSoalIdx(0);
    setJawabanTerpilih(null);
    setStatusCek(null);
    setTampilPetunjuk(false);
    setScreen("soal_latihan");
  };

  const handleSoalLatihanBerikutnya = () => {
    if (soalIdx + 1 < SOAL_LATIHAN_LIST.length) {
      setSoalIdx((prev) => prev + 1);
      setJawabanTerpilih(null);
      setStatusCek(null);
      setTampilPetunjuk(false);
    } else {
      setScreen("hasil_latihan");
    }
  };

  // ==========================================
  // RENDER KOMPONEN
  // ==========================================
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0f172a",
        color: "#0f172a",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top Switcher 4 Layar */}
      <div
        style={{
          width: "100%",
          maxWidth: "960px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          backgroundColor: "#1e293b",
          padding: "10px 14px",
          borderRadius: "12px",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {[
            { id: "latihan", label: "1. Latihan" },
            { id: "soal_latihan", label: "2. Soal Latihan" },
            { id: "hasil_latihan", label: "3. Hasil Latihan" },
            { id: "peringkat", label: "4. Peringkat" },
          ].map((tab) => {
            const aktif = screen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: 700,
                  backgroundColor: aktif ? "#2563eb" : "#334155",
                  color: "#ffffff",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {typeof onKembali === "function" && (
          <button
            type="button"
            onClick={onKembali}
            style={{
              padding: "6px 12px",
              borderRadius: "8px",
              border: "1px solid #475569",
              backgroundColor: "transparent",
              color: "#e2e8f0",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ← Kembali ke Lobby
          </button>
        )}
      </div>

      {/* Bingkai Ponsel */}
      <div
        style={{
          width: "100%",
          maxWidth: "390px",
          minHeight: "740px",
          backgroundColor: "#f8fafc",
          borderRadius: "28px",
          border: "6px solid #1e293b",
          boxShadow: "0 20px 45px rgba(0, 0, 0, 0.45)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        {/* ==========================================
            LAYAR 1: LATIHAN
            ========================================== */}
        {screen === "latihan" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "18px 16px 12px", gap: "12px", overflowY: "auto" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#0f172a" }}>Latihan</h2>
              <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#64748b" }}>
                Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.
              </p>
            </div>

            {/* Filter Mapel */}
            <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
              {["Semua", "Matematika", "Biologi", "Sejarah"].map((mapel) => {
                const isSel = mapelAktif === mapel;
                return (
                  <button
                    key={mapel}
                    type="button"
                    onClick={() => setMapelAktif(mapel)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      border: isSel ? "none" : "1px solid #e2e8f0",
                      backgroundColor: isSel ? "#0f172a" : "#ffffff",
                      color: isSel ? "#ffffff" : "#334155",
                      fontSize: "11px",
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {mapel}
                  </button>
                );
              })}
            </div>

            {/* Kartu Lanjutkan Latihan Terakhir */}
            <div
              style={{
                background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                color: "#ffffff",
                borderRadius: "16px",
                padding: "14px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ fontSize: "10px", opacity: 0.85, fontWeight: 600 }}>Lanjutkan latihan terakhir</div>
              <div style={{ fontSize: "14px", fontWeight: 800 }}>Barisan dan deret · Bab 3</div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ flex: 1, height: "6px", borderRadius: "999px", backgroundColor: "rgba(255,255,255,0.25)", overflow: "hidden" }}>
                  <div style={{ width: "60%", height: "100%", backgroundColor: "#ffffff", borderRadius: "999px" }} />
                </div>
                <span style={{ fontSize: "10.5px", fontWeight: 700 }}>6/10</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSoalIdx(0);
                  setStatusCek(null);
                  setScreen("soal_latihan");
                }}
                style={{
                  marginTop: "2px",
                  width: "100%",
                  padding: "8px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#ffffff",
                  color: "#1d4ed8",
                  fontWeight: 800,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Lanjutkan
              </button>
            </div>

            {/* Daftar Semua Latihan */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ fontSize: "12px", fontWeight: 800, color: "#0f172a" }}>Semua latihan</div>
              {daftarLatihanTersaring.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setScreen("soal_latihan")}
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "10px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "10px",
                        backgroundColor: item.bgKode,
                        color: item.textKode,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "10.5px",
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {item.kode}
                    </div>
                    <div>
                      <div style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a" }}>{item.judul}</div>
                      <div style={{ fontSize: "10px", color: "#64748b" }}>{item.meta}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: "999px",
                      backgroundColor: item.bgStatus,
                      color: item.textStatus,
                      fontSize: "10px",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==========================================
            LAYAR 2: SOAL LATIHAN
            ========================================== */}
        {screen === "soal_latihan" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "16px", gap: "10px", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {/* Header Topik */}
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setScreen("latihan")}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "999px",
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  &lt;
                </button>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 800, color: "#0f172a" }}>{soalAktif.topik}</div>
                  <div style={{ fontSize: "10px", color: "#64748b" }}>
                    Soal {soalAktif.nomor} dari {soalAktif.total} · {soalAktif.level}
                  </div>
                </div>
              </div>

              {/* Indikator 10 Butir Soal */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: "4px" }}>
                {Array.from({ length: 10 }, (_, idx) => {
                  const num = idx + 1;
                  const isCurrent = num === soalAktif.nomor;
                  const isDone = num < soalAktif.nomor;
                  return (
                    <div
                      key={num}
                      style={{
                        height: "5px",
                        borderRadius: "999px",
                        backgroundColor: isCurrent ? "#2563eb" : isDone ? "#93c5fd" : "#e2e8f0",
                      }}
                    />
                  );
                })}
              </div>

              {/* Kartu Pertanyaan */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "14px",
                  fontSize: "14px",
                  fontWeight: 700,
                  lineHeight: 1.45,
                  color: "#0f172a",
                }}
              >
                {soalAktif.pertanyaan}
              </div>

              {/* Opsi A - D */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {soalAktif.opsi.map((opt) => {
                  const terpilih = jawabanTerpilih === opt.kode;
                  return (
                    <button
                      key={opt.kode}
                      type="button"
                      onClick={() => {
                        setJawabanTerpilih(opt.kode);
                        setStatusCek(null);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 12px",
                        borderRadius: "12px",
                        border: terpilih ? "2px solid #2563eb" : "1px solid #e2e8f0",
                        backgroundColor: terpilih ? "#eff6ff" : "#ffffff",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <span
                        style={{
                          width: "24px",
                          height: "24px",
                          borderRadius: "6px",
                          backgroundColor: terpilih ? "#2563eb" : "#f1f5f9",
                          color: terpilih ? "#ffffff" : "#334155",
                          fontSize: "11px",
                          fontWeight: 800,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {opt.kode}
                      </span>
                      <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#0f172a" }}>{opt.teks}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tingkat Keyakinan */}
              <div>
                <div style={{ fontSize: "10.5px", color: "#64748b", marginBottom: "6px", textAlign: "center" }}>
                  Seberapa yakin dengan jawabanmu?
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px" }}>
                  {["Ragu", "Cukup yakin", "Yakin"].map((tingkat) => {
                    const aktif = keyakinan === tingkat;
                    return (
                      <button
                        key={tingkat}
                        type="button"
                        onClick={() => setKeyakinan(tingkat)}
                        style={{
                          padding: "7px 6px",
                          borderRadius: "8px",
                          border: aktif ? "1.5px solid #2563eb" : "1px solid #e2e8f0",
                          backgroundColor: aktif ? "#eff6ff" : "#ffffff",
                          color: aktif ? "#1d4ed8" : "#475569",
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {tingkat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {tampilPetunjuk && (
                <div
                  style={{
                    backgroundColor: "#fef9c3",
                    border: "1px solid #fde047",
                    color: "#713f12",
                    padding: "8px 10px",
                    borderRadius: "10px",
                    fontSize: "11px",
                  }}
                >
                  {soalAktif.petunjuk}
                </div>
              )}

              {statusCek && (
                <div
                  style={{
                    backgroundColor: statusCek === "benar" ? "#dcfce7" : "#fee2e2",
                    color: statusCek === "benar" ? "#166534" : "#991b1b",
                    padding: "8px 10px",
                    borderRadius: "10px",
                    fontSize: "11px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span>
                    {statusCek === "benar"
                      ? `Tepat! ${soalAktif.pembahasan}`
                      : `Belum tepat. ${soalAktif.pembahasan}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setScreen("hasil_latihan")}
                    style={{
                      padding: "4px 8px",
                      borderRadius: "6px",
                      border: "none",
                      backgroundColor: "#2563eb",
                      color: "#ffffff",
                      fontSize: "10px",
                      fontWeight: 700,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    Lihat Hasil
                  </button>
                </div>
              )}
            </div>

            {/* Tombol Bawah Soal Latihan */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "8px", paddingTop: "6px" }}>
              <button
                type="button"
                onClick={() => setTampilPetunjuk((prev) => !prev)}
                style={{
                  padding: "10px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Petunjuk
              </button>
              <button
                type="button"
                onClick={handlePeriksaJawaban}
                style={{
                  padding: "10px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: jawabanTerpilih ? "#2563eb" : "#cbd5e1",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Periksa jawaban
              </button>
            </div>
          </div>
        )}

        {/* ==========================================
            LAYAR 3: HASIL LATIHAN
            ========================================== */}
        {screen === "hasil_latihan" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "16px", gap: "10px", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a" }}>Hasil latihan</div>
              <button
                type="button"
                onClick={() => setScreen("latihan")}
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#ffffff",
                  color: "#475569",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {/* Kartu Skor Utama */}
            <div
              style={{
                background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                color: "#ffffff",
                borderRadius: "16px",
                padding: "14px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "999px",
                  border: "4px solid rgba(255,255,255,0.45)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                80
              </div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 800 }}>Bagus, {namaSiswa}!</div>
                <div style={{ fontSize: "10.5px", opacity: 0.9 }}>Barisan dan deret · 8 dari 10 benar</div>
                <div style={{ fontSize: "10px", opacity: 0.8, marginTop: "2px" }}>6 mnt 20 dtk · +160 poin</div>
              </div>
            </div>

            {/* Per Level Berpikir */}
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ fontSize: "11.5px", fontWeight: 800, color: "#0f172a" }}>Per level berpikir</div>
              {[
                { label: "C1–C2", pct: 100, color: "#16a34a" },
                { label: "C3", pct: 75, color: "#2563eb" },
                { label: "C4", pct: 50, color: "#f97316" },
              ].map((row) => (
                <div key={row.label} style={{ display: "grid", gridTemplateColumns: "48px 1fr 34px", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>{row.label}</span>
                  <div style={{ height: "6px", borderRadius: "999px", backgroundColor: "#f1f5f9", overflow: "hidden" }}>
                    <div style={{ width: `${row.pct}%`, height: "100%", backgroundColor: row.color, borderRadius: "999px" }} />
                  </div>
                  <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#0f172a", textAlign: "right" }}>{row.pct}%</span>
                </div>
              ))}
            </div>

            {/* Catatan Keyakinan */}
            <div
              style={{
                backgroundColor: "#fff7ed",
                border: "1px solid #fed7aa",
                borderRadius: "12px",
                padding: "10px 12px",
                fontSize: "10.5px",
                color: "#7c2d12",
                lineHeight: 1.4,
              }}
            >
              Kamu <strong>yakin</strong> di 2 soal yang ternyata salah. Coba bahas ulang soal nomor 3 dan 5 sebelum lanjut.
            </div>

            {/* Grid Jawabanmu 1 - 10 */}
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "12px",
              }}
            >
              <div style={{ fontSize: "11.5px", fontWeight: 800, color: "#0f172a", marginBottom: "8px" }}>Jawabanmu</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "6px" }}>
                {RIWAYAT_NOMOR_10.map((item) => {
                  const isSalah = item.status === "salah";
                  const isSelected = nomorTerpilihHasil === item.no;
                  return (
                    <button
                      key={item.no}
                      type="button"
                      onClick={() => {
                        setNomorTerpilihHasil(item.no);
                        setTampilPembahasanHasil(true);
                      }}
                      style={{
                        padding: "7px 0",
                        borderRadius: "8px",
                        border: isSelected ? "2px solid #0f172a" : "none",
                        backgroundColor: isSalah ? "#fee2e2" : "#dcfce7",
                        color: isSalah ? "#b91c1c" : "#15803d",
                        fontWeight: 800,
                        fontSize: "11.5px",
                        cursor: "pointer",
                      }}
                    >
                      {item.no}
                    </button>
                  );
                })}
              </div>

              {tampilPembahasanHasil && (
                <div
                  style={{
                    marginTop: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    fontSize: "10.5px",
                    color: "#334155",
                  }}
                >
                  <strong>Soal #{nomorTerpilihHasil}:</strong>{" "}
                  {nomorTerpilihHasil === 3 || nomorTerpilihHasil === 5
                    ? "Periksa kembali tanda selisih/rasio pada barisan sebelum menghitung suku ke-n."
                    : "Jawaban sudah tepat sesuai rumus barisan/deret."}
                </div>
              )}
            </div>

            {/* Aksi Hasil Latihan */}
            <button
              type="button"
              onClick={handleUlangiSoalSalah}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#2563eb",
                color: "#ffffff",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Ulangi 2 soal yang salah
            </button>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setTampilPembahasanHasil((prev) => !prev)}
                style={{
                  padding: "9px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Lihat pembahasan
              </button>
              <button
                type="button"
                onClick={() => setScreen("peringkat")}
                style={{
                  padding: "9px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Peringkat
              </button>
            </div>
          </div>
        )}

        {/* ==========================================
            LAYAR 4: PERINGKAT
            ========================================== */}
        {screen === "peringkat" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "16px 16px 10px", gap: "10px", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#0f172a" }}>Peringkat</h2>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#64748b" }}>XI IPA 2</span>
            </div>

            {/* Segmented Siswa / Tim */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                backgroundColor: "#e2e8f0",
                padding: "3px",
                borderRadius: "10px",
              }}
            >
              {["Siswa", "Tim"].map((tab) => {
                const aktif = modePeringkat === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setModePeringkat(tab)}
                    style={{
                      padding: "6px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: aktif ? "#ffffff" : "transparent",
                      color: aktif ? "#0f172a" : "#475569",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Filter Minggu ini / Bulan ini */}
            <div style={{ display: "flex", gap: "6px" }}>
              {["Minggu ini", "Bulan ini"].map((periode) => {
                const aktif = periodePeringkat === periode;
                return (
                  <button
                    key={periode}
                    type="button"
                    onClick={() => setPeriodePeringkat(periode)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "999px",
                      border: aktif ? "none" : "1px solid #cbd5e1",
                      backgroundColor: aktif ? "#0f172a" : "#ffffff",
                      color: aktif ? "#ffffff" : "#475569",
                      fontSize: "10.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {periode}
                  </button>
                );
              })}
            </div>

            {/* Podium 3 Besar */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.12fr 1fr", alignItems: "end", gap: "8px", paddingTop: "6px" }}>
              {/* Juara 2 */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "999px",
                    backgroundColor: "#dbeafe",
                    color: "#1d4ed8",
                    fontWeight: 800,
                    fontSize: "11.5px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  RA
                </div>
                <div style={{ fontSize: "10.5px", fontWeight: 700, color: "#0f172a", textAlign: "center" }}>{namaSiswa} (kamu)</div>
                <div style={{ fontSize: "9.5px", color: "#64748b" }}>940 poin</div>
                <div
                  style={{
                    width: "100%",
                    height: "56px",
                    borderRadius: "10px 10px 0 0",
                    backgroundColor: "#e2e8f0",
                    color: "#334155",
                    fontWeight: 800,
                    fontSize: "15px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  2
                </div>
              </div>

              {/* Juara 1 */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "999px",
                    backgroundColor: "#fef3c7",
                    color: "#b45309",
                    fontWeight: 800,
                    fontSize: "12.5px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  DS
                </div>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#0f172a" }}>Dimas</div>
                <div style={{ fontSize: "10px", color: "#64748b" }}>1020 poin</div>
                <div
                  style={{
                    width: "100%",
                    height: "74px",
                    borderRadius: "10px 10px 0 0",
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: "17px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  1
                </div>
              </div>

              {/* Juara 3 */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "999px",
                    backgroundColor: "#ede9fe",
                    color: "#6d28d9",
                    fontWeight: 800,
                    fontSize: "11.5px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  SP
                </div>
                <div style={{ fontSize: "10.5px", fontWeight: 700, color: "#0f172a" }}>Salsabila</div>
                <div style={{ fontSize: "9.5px", color: "#64748b" }}>910 poin</div>
                <div
                  style={{
                    width: "100%",
                    height: "46px",
                    borderRadius: "10px 10px 0 0",
                    backgroundColor: "#cbd5e1",
                    color: "#334155",
                    fontWeight: 800,
                    fontSize: "15px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  3
                </div>
              </div>
            </div>

            {/* Daftar Peringkat 4 - 7 */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {DATA_PERINGKAT_SISWA.map((row) => (
                <div
                  key={row.rank}
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "8px 10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "14px", fontSize: "11px", fontWeight: 800, color: "#64748b" }}>{row.rank}</span>
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "999px",
                        backgroundColor: "#f1f5f9",
                        color: "#0f172a",
                        fontSize: "10px",
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {row.inisial}
                    </span>
                    <span style={{ fontSize: "11.5px", fontWeight: 700, color: "#0f172a" }}>{row.nama}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "9.5px", fontWeight: 700, color: row.deltaColor }}>{row.delta}</span>
                    <span style={{ fontSize: "11.5px", fontWeight: 800, color: "#0f172a" }}>{row.poin}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Banner Posisi Kamu */}
            <div
              style={{
                backgroundColor: "#0f172a",
                color: "#ffffff",
                borderRadius: "12px",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "11px",
              }}
            >
              <span>
                <strong>#2</strong> Kamu · 80 poin lagi untuk naik ke #1
              </span>
              <strong style={{ color: "#fbbf24" }}>940</strong>
            </div>
          </div>
        )}

        {/* ==========================================
            BOTTOM NAVIGATION BAR
            ========================================== */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderTop: "1px solid #e2e8f0",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            padding: "8px 4px",
          }}
        >
          {[
            { id: "latihan", icon: "🏠", label: "Beranda" },
            { id: "soal_latihan", icon: "☰", label: "Latihan" },
            { id: "peringkat", icon: "🏆", label: "Peringkat" },
            { id: "hasil_latihan", icon: "👤", label: "Profil" },
          ].map((nav) => {
            const aktif = screen === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setScreen(nav.id)}
                style={{
                  border: "none",
                  backgroundColor: "transparent",
                  color: aktif ? "#2563eb" : "#64748b",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "2px",
                  cursor: "pointer",
                  fontSize: "10px",
                  fontWeight: aktif ? 800 : 600,
                }}
              >
                <span style={{ fontSize: "13px" }}>{nav.icon}</span>
                <span>{nav.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

