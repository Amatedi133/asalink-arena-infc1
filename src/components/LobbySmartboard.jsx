import React, { useEffect, useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_URL || "http://localhost/asalink-arena-infc1/api";

const DAFTAR_KELAS_DEFAULT = [
  { id: "xi-ipa-2", nama: "XI IPA 2", jumlahSiswa: 32 },
  { id: "xi-ipa-1", nama: "XI IPA 1", jumlahSiswa: 34 },
  { id: "x-mipa-3", nama: "X MIPA 3", jumlahSiswa: 30 },
];

const SESI_DEFAULT = [
  {
    id: 1,
    kode: "SC",
    badgeBg: "#f59e0b",
    badgeText: "#1f1300",
    nama: "Speed Clash",
    deskripsi: "Bab 3 · Barisan dan deret · 10 soal · mode Latihan",
    kode_room: "482 913",
  },
  {
    id: 2,
    kode: "TG",
    badgeBg: "#6366f1",
    badgeText: "#ffffff",
    nama: "Territory Grid",
    deskripsi: "Bab 2 · Fungsi · 12 soal · mode Arena (tim)",
    kode_room: "519 204",
  },
  {
    id: 3,
    kode: "SC",
    badgeBg: "#34d399",
    badgeText: "#052e22",
    nama: "Speed Clash",
    deskripsi: "Bab 3 · Latihan remedial · 8 soal · mode Latihan",
    kode_room: "738 165",
  },
];

const RIWAYAT_DEFAULT = [
  { id: 1, judul: "Speed Clash · Bab 2", waktu: "Kemarin" },
  { id: 2, judul: "Speed Clash · Bab 1", waktu: "Senin" },
  { id: 3, judul: "Territory Grid · Bab 1", waktu: "Minggu lalu" },
];

// ==========================================
// KOMPONEN BERANDA SMARTBOARD (SIAP MAIN)
// ==========================================
export default function LobbySmartboard({
  user,
  onMulaiGame,
  onBukaSesi,
  onKeluar,
  onBukaMobile,
    onBukaLatihanMobile,
    onBukaRebutSawah,
}) {
  const [daftarKelas] = useState(DAFTAR_KELAS_DEFAULT);
  const [idxKelas, setIdxKelas] = useState(0);
  const [daftarSesi, setDaftarSesi] = useState(SESI_DEFAULT);
  const [riwayatSesi] = useState(RIWAYAT_DEFAULT);

  const kelasAktif = daftarKelas[idxKelas] || DAFTAR_KELAS_DEFAULT[0];
  const namaGuru = user?.nama || "[Nama Guru]";
  const mapelGuru = user?.mapel || "Matematika";

  // ==========================================
  // AMBIL DATA SESI JIKA API AKTIF (OPSIONAL)
  // ==========================================
  useEffect(() => {
    let aktif = true;
    fetch(`${API_BASE}/sesi_game.php`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!aktif || !Array.isArray(json?.data) || json.data.length === 0) return;
        const mapped = json.data.slice(0, 4).map((item, idx) => {
          const isGrid = String(item.template || item.nama || "")
            .toLowerCase()
            .includes("territory");
          return {
            id: item.id || idx + 1,
            kode: isGrid ? "TG" : "SC",
            badgeBg: isGrid ? "#6366f1" : idx === 0 ? "#f59e0b" : "#34d399",
            badgeText: isGrid ? "#ffffff" : "#111827",
            nama: item.template || item.nama || "Speed Clash",
            deskripsi:
              item.deskripsi ||
              `${item.bab || "Bab 1"} · ${item.jumlah_soal || 10} soal · mode ${
                item.mode || "Latihan"
              }`,
            kode_room: item.kode_room || "482 913",
            raw: item,
          };
        });
        setDaftarSesi(mapped);
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, []);

  const handleGantiKelas = () => {
    setIdxKelas((prev) => (prev + 1) % daftarKelas.length);
  };

  const handleBukaDiLayar = (sesiItem) => {
    const payload = {
      ...sesiItem,
      kelas: kelasAktif.nama,
      jumlahSiswa: kelasAktif.jumlahSiswa,
    };
    if (typeof onBukaSesi === "function") {
      onBukaSesi(payload);
    }
    if (typeof onMulaiGame === "function") {
      onMulaiGame(payload);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#060a18",
        color: "#f8fafc",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "24px 32px",
        boxSizing: "border-box",
      }}
    >
      {/* TOP BAR */}
      <header
        style={{
          maxWidth: "1160px",
          margin: "0 auto 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              width: "26px",
              height: "26px",
              borderRadius: "6px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "13px",
            }}
          >
            A
          </span>
          <strong style={{ fontSize: "14px", fontWeight: 700, color: "#f8fafc" }}>
            ASALink Arena
          </strong>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            {namaGuru} · {mapelGuru}
          </span>
            {typeof onKeluar === "function" && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                {typeof onBukaMobile === "function" && (
                  <button
                    type="button"
                    onClick={() => onBukaMobile()}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "1px solid #2563eb",
                      backgroundColor: "#1d4ed8",
                      color: "#ffffff",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Template Mobile
                  </button>
                )}
                {typeof onBukaLatihanMobile === "function" && (
                  <button
                    type="button"
                    onClick={() => onBukaLatihanMobile()}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      color: "#0f172a",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Template Latihan & Peringkat
                  </button>
                )}
                {typeof onBukaRebutSawah === "function" && (
                  <button
                    type="button"
                    onClick={() => onBukaRebutSawah()}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "1px solid #86efac",
                      backgroundColor: "#ecfdf5",
                      color: "#166534",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Rebut Sawah (Territory Grid)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onKeluar()}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    border: "1px solid #334155",
                    backgroundColor: "#0f172a",
                    color: "#e2e8f0",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Keluar
                </button>
              </div>
            )}
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <main style={{ maxWidth: "1160px", margin: "0 auto" }}>
        <div style={{ marginBottom: "22px" }}>
          <h1
            style={{
              margin: "0 0 6px",
              fontSize: "26px",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            Selamat datang, siap main?
          </h1>
          <p style={{ margin: 0, fontSize: "12.5px", color: "#94a3b8" }}>
            Sesi yang dibuat di dashboard guru muncul di sini.
          </p>
        </div>

        {/* GRID 2 KOLOM: DAFTAR SESI (KIRI) & KELAS + RIWAYAT (KANAN) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(380px, 2.2fr) minmax(250px, 1fr)",
            gap: "22px",
            alignItems: "start",
          }}
        >
          {/* KOLOM KIRI: SESI SIAP DIMAINKAN */}
          <section>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#cbd5e1",
                marginBottom: "10px",
              }}
            >
              Sesi siap dimainkan
            </div>

            <div style={{ display: "grid", gap: "12px" }}>
              {daftarSesi.map((sesi) => (
                <div
                  key={sesi.id}
                  style={{
                    backgroundColor: "#141c38",
                    border: "1px solid #222e59",
                    borderRadius: "12px",
                    padding: "16px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "10px",
                        backgroundColor: sesi.badgeBg,
                        color: sesi.badgeText,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: "14px",
                        flexShrink: 0,
                      }}
                    >
                      {sesi.kode}
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: "15px",
                          fontWeight: 700,
                          color: "#ffffff",
                          marginBottom: "3px",
                        }}
                      >
                        {sesi.nama}
                      </div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                        {sesi.deskripsi}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBukaDiLayar(sesi)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "7px",
                      border: "none",
                      backgroundColor: "#f97316",
                      color: "#111827",
                      fontWeight: 700,
                      fontSize: "12px",
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    Buka di layar
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* KOLOM KANAN: KELAS AKTIF & RIWAYAT SESI */}
          <aside style={{ display: "grid", gap: "16px" }}>
            {/* KARTU KELAS AKTIF */}
            <div
              style={{
                backgroundColor: "#141c38",
                border: "1px solid #222e59",
                borderRadius: "12px",
                padding: "18px",
              }}
            >
              <div style={{ fontSize: "11.5px", color: "#94a3b8", marginBottom: "6px" }}>
                Kelas aktif
              </div>
              <div
                style={{
                  fontSize: "20px",
                  fontWeight: 800,
                  color: "#ffffff",
                  marginBottom: "4px",
                }}
              >
                {kelasAktif.nama}
              </div>
              <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "14px" }}>
                {kelasAktif.jumlahSiswa} siswa terdaftar
              </div>

              <button
                type="button"
                onClick={handleGantiKelas}
                style={{
                  width: "100%",
                  padding: "7px 12px",
                  borderRadius: "7px",
                  border: "1px solid #2a3766",
                  backgroundColor: "#0e152c",
                  color: "#e2e8f0",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Ganti kelas
              </button>
            </div>

            {/* KARTU RIWAYAT SESI */}
            <div
              style={{
                backgroundColor: "#141c38",
                border: "1px solid #222e59",
                borderRadius: "12px",
                padding: "18px",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#f8fafc",
                  marginBottom: "12px",
                }}
              >
                Riwayat sesi
              </div>

              <div style={{ display: "grid", gap: "10px" }}>
                {riwayatSesi.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      fontSize: "11.5px",
                      paddingBottom: "8px",
                      borderBottom: "1px solid rgba(148, 163, 184, 0.12)",
                    }}
                  >
                    <span style={{ color: "#e2e8f0", fontWeight: 500 }}>
                      {item.judul}
                    </span>
                    <span style={{ color: "#94a3b8", flexShrink: 0 }}>
                      {item.waktu}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}







