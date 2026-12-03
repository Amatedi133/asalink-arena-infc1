import React, { useState } from "react";

const RIWAYAT_LAPORAN_AWAL = [
  {
    id: "lap-1",
    judulKuis: "Kuis Latihan Dasar Informatika",
    kelas: "X IPA 1",
    peserta: "32 / 32 Siswa",
    rataRata: 86,
    nilaiTertinggi: 100,
    tanggal: "02 Des 2026",
  },
  {
    id: "lap-2",
    judulKuis: "Evaluasi Logika & Algoritma",
    kelas: "X IPA 2",
    peserta: "29 / 30 Siswa",
    rataRata: 81,
    nilaiTertinggi: 95,
    tanggal: "03 Des 2026",
  },
];

export default function LaporanPengaturan({
  soalList = [],
  onKembali = () => {},
  onResetSoal = () => {},
}) {
  const [namaArena, setNamaArena] = useState("Asalink Arena");
  const [durasiDefault, setDurasiDefault] = useState("15 Menit");
  const [acakSoal, setAcakSoal] = useState(true);
  const [tampilkanPembahasan, setTampilkanPembahasan] = useState(true);
  const [pesanSimpan, setPesanSimpan] = useState("");

  const handleSimpanPengaturan = (e) => {
    e.preventDefault();
    setPesanSimpan("Pengaturan arena berhasil disimpan.");
    setTimeout(() => setPesanSimpan(""), 3000);
  };

  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        color: "#111827",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        padding: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: "#111827" }}>Laporan & Pengaturan</h2>
          <p style={{ margin: "4px 0 0", color: "#4b5563", fontSize: "14px" }}>
            Rekap hasil sesi kuis dan konfigurasi dasar Asalink Arena.
          </p>
        </div>

        <button
          type="button"
          onClick={onKembali}
          style={{
            padding: "8px 14px",
            cursor: "pointer",
            backgroundColor: "#ffffff",
            color: "#111827",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
          }}
        >
          Kembali ke Dashboard
        </button>
      </div>

      {/* Ringkasan Laporan Hasil */}
      <div style={{ marginBottom: "24px" }}>
        <h3 style={{ marginTop: 0, color: "#111827" }}>Rekap Hasil Sesi Kuis</h3>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              color: "#111827",
            }}
          >
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                <th style={{ padding: "8px" }}>Judul Kuis</th>
                <th style={{ padding: "8px" }}>Kelas</th>
                <th style={{ padding: "8px" }}>Partisipasi</th>
                <th style={{ padding: "8px" }}>Rata-Rata</th>
                <th style={{ padding: "8px" }}>Tertinggi</th>
                <th style={{ padding: "8px" }}>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {RIWAYAT_LAPORAN_AWAL.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "8px", fontWeight: 600 }}>{item.judulKuis}</td>
                  <td style={{ padding: "8px" }}>{item.kelas}</td>
                  <td style={{ padding: "8px" }}>{item.peserta}</td>
                  <td style={{ padding: "8px" }}>{item.rataRata}</td>
                  <td style={{ padding: "8px" }}>{item.nilaiTertinggi}</td>
                  <td style={{ padding: "8px" }}>{item.tanggal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "20px 0" }} />

      {/* Form Pengaturan Arena */}
      <div>
        <h3 style={{ marginTop: 0, color: "#111827" }}>Pengaturan Umum Arena</h3>
        <form
          onSubmit={handleSimpanPengaturan}
          style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "520px" }}
        >
          <div>
            <label style={{ display: "block", fontSize: "14px", marginBottom: "4px", color: "#374151" }}>
              Nama Ruang / Arena
            </label>
            <input
              type="text"
              value={namaArena}
              onChange={(e) => setNamaArena(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                color: "#111827",
                backgroundColor: "#ffffff",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "14px", marginBottom: "4px", color: "#374151" }}>
              Durasi Default Kuis
            </label>
            <input
              type="text"
              value={durasiDefault}
              onChange={(e) => setDurasiDefault(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                color: "#111827",
                backgroundColor: "#ffffff",
              }}
            />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={acakSoal}
              onChange={(e) => setAcakSoal(e.target.checked)}
            />
            <span>Acak urutan soal saat kuis dimulai</span>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={tampilkanPembahasan}
              onChange={(e) => setTampilkanPembahasan(e.target.checked)}
            />
            <span>Tampilkan kunci jawaban di akhir sesi</span>
          </label>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "6px" }}>
            <button
              type="submit"
              style={{
                padding: "8px 14px",
                cursor: "pointer",
                backgroundColor: "#2563eb",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                fontWeight: 600,
              }}
            >
              Simpan Pengaturan
            </button>

            <button
              type="button"
              onClick={onResetSoal}
              style={{
                padding: "8px 14px",
                cursor: "pointer",
                backgroundColor: "#fef2f2",
                color: "#b91c1c",
                border: "1px solid #fecaca",
                borderRadius: "6px",
              }}
            >
              Reset ke Soal Default ({soalList.length} Soal)
            </button>
          </div>

          {pesanSimpan && (
            <small style={{ color: "#15803d", fontWeight: 600 }}>{pesanSimpan}</small>
          )}
        </form>
      </div>
    </section>
  );
}