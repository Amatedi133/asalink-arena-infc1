import React from "react";

const PERINGKAT_AKHIR_DEFAULT = [
  { posisi: 1, nama: "Tim Komering", skor: 940, akurasi: "90%", badge: "#f59e0b" },
  { posisi: 2, nama: "Rara", skor: 880, akurasi: "80%", badge: "#94a3b8" },
  { posisi: 3, nama: "Dimas", skor: 830, akurasi: "80%", badge: "#fb923c" },
  { posisi: 4, nama: "Salsa", skor: 790, akurasi: "70%", badge: "#6366f1" },
  { posisi: 5, nama: "Fajar", skor: 740, akurasi: "70%", badge: "#34d399" },
];

// ==========================================
// KOMPONEN RINGKASAN & PODIUM SMARTBOARD
// ==========================================
export default function RingkasanSmartboard({
  user,
  sesi,
  onMainLagi,
  onKembaliLobby,
  onMasukDashboard,
  onKeluar,
}) {
  const namaGame = sesi?.nama || "Speed Clash";
  const kelasLabel = sesi?.kelas || "XI IPA 2";
  const mapel = user?.mapel || "Matematika";
  const kodeRoom = sesi?.kode_room || "482 913";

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
      {/* HEADER ATAS */}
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
          <strong style={{ fontSize: "14px", fontWeight: 700, color: "#ffffff" }}>
            ASALink Arena
          </strong>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            {namaGame} · {kelasLabel} · {mapel}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              backgroundColor: "#141c38",
              border: "1px solid #24315e",
              borderRadius: "7px",
              padding: "5px 10px",
              fontSize: "11.5px",
              color: "#fbbf24",
              fontWeight: 700,
            }}
          >
            Room {kodeRoom}
          </span>
          {typeof onKeluar === "function" && (
            <button
              type="button"
              onClick={onKeluar}
              style={{
                padding: "5px 12px",
                borderRadius: "6px",
                border: "1px solid #2b3863",
                backgroundColor: "#0d142c",
                color: "#e2e8f0",
                fontSize: "11.5px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Keluar
            </button>
          )}
        </div>
      </header>

      {/* KONTEN RINGKASAN SESI */}
      <main style={{ maxWidth: "1160px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "16px",
            flexWrap: "wrap",
            marginBottom: "22px",
          }}
        >
          <div>
            <h1
              style={{
                margin: "0 0 6px",
                fontSize: "26px",
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              Sesi selesai! Kerja bagus, {kelasLabel}
            </h1>
            <p style={{ margin: 0, fontSize: "12.5px", color: "#94a3b8" }}>
              Rekap skor akhir dan performa peserta pada {namaGame}.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={onKembaliLobby}
              style={{
                padding: "8px 14px",
                borderRadius: "7px",
                border: "1px solid #2a3766",
                backgroundColor: "#0e152c",
                color: "#e2e8f0",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Kembali ke Lobby
            </button>
            <button
              type="button"
              onClick={onMainLagi}
              style={{
                padding: "8px 14px",
                borderRadius: "7px",
                border: "none",
                backgroundColor: "#f97316",
                color: "#111827",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Main lagi di layar
            </button>
            {typeof onMasukDashboard === "function" && (
              <button
                type="button"
                onClick={onMasukDashboard}
                style={{
                  padding: "8px 14px",
                  borderRadius: "7px",
                  border: "1px solid #334155",
                  backgroundColor: "#141c38",
                  color: "#93c5fd",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Dashboard guru
              </button>
            )}
          </div>
        </div>

        {/* DAFTAR PERINGKAT AKHIR */}
        <section
          style={{
            backgroundColor: "#141c38",
            border: "1px solid #222e59",
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <div
            style={{
              fontSize: "12.5px",
              fontWeight: 700,
              color: "#cbd5e1",
              marginBottom: "14px",
            }}
          >
            Papan peringkat akhir
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            {PERINGKAT_AKHIR_DEFAULT.map((row) => (
              <div
                key={row.posisi}
                style={{
                  backgroundColor: "#0e152c",
                  border: "1px solid #212e58",
                  borderRadius: "10px",
                  padding: "12px 16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span
                    style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "7px",
                      backgroundColor: row.badge,
                      color: "#111827",
                      fontWeight: 800,
                      fontSize: "12px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    #{row.posisi}
                  </span>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "#ffffff" }}>
                      {row.nama}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>
                      Akurasi jawaban: {row.akurasi}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: "16px", fontWeight: 800, color: "#fbbf24" }}>
                  {row.skor} pts
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
