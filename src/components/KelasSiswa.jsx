import React, { useState } from "react";

const DATA_KELAS_AWAL = [
  {
    id: "kls-1",
    namaKelas: "X IPA 1",
    waliKelas: "Budi Santoso",
    jumlahSiswa: 32,
    rataRataSkor: 84,
    status: "Aktif",
  },
  {
    id: "kls-2",
    namaKelas: "X IPA 2",
    waliKelas: "Siti Aminah",
    jumlahSiswa: 30,
    rataRataSkor: 79,
    status: "Aktif",
  },
  {
    id: "kls-3",
    namaKelas: "XI TKJ 1",
    waliKelas: "Rudi Hartono",
    jumlahSiswa: 28,
    rataRataSkor: 88,
    status: "Siap Kuis",
  },
];

export default function KelasSiswa({ onKembali = () => {} }) {
  const [daftarKelas, setDaftarKelas] = useState(DATA_KELAS_AWAL);
  const [namaKelas, setNamaKelas] = useState("");
  const [jumlahSiswa, setJumlahSiswa] = useState("");

  const handleTambahKelas = (e) => {
    e.preventDefault();
    if (!namaKelas.trim()) return;

    const kelasBaru = {
      id: `kls-${Date.now()}`,
      namaKelas: namaKelas.trim(),
      waliKelas: "Admin Arena",
      jumlahSiswa: Number(jumlahSiswa) > 0 ? Number(jumlahSiswa) : 25,
      rataRataSkor: 80,
      status: "Aktif",
    };

    setDaftarKelas((prev) => [kelasBaru, ...prev]);
    setNamaKelas("");
    setJumlahSiswa("");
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
          marginBottom: "16px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: "#111827" }}>Kelas & Siswa</h2>
          <p style={{ margin: "4px 0 0", color: "#4b5563", fontSize: "14px" }}>
            Pantau daftar kelas peserta arena dan ringkasan keikutsertaan.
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

      <form
        onSubmit={handleTambahKelas}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "18px",
        }}
      >
        <input
          type="text"
          placeholder="Nama kelas (mis. X IPA 3)"
          value={namaKelas}
          onChange={(e) => setNamaKelas(e.target.value)}
          style={{
            flex: "1 1 200px",
            padding: "8px 12px",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            color: "#111827",
            backgroundColor: "#ffffff",
          }}
        />
        <input
          type="number"
          min="1"
          placeholder="Jumlah siswa"
          value={jumlahSiswa}
          onChange={(e) => setJumlahSiswa(e.target.value)}
          style={{
            width: "150px",
            padding: "8px 12px",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            color: "#111827",
            backgroundColor: "#ffffff",
          }}
        />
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
          + Tambah Kelas
        </button>
      </form>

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
              <th style={{ padding: "8px" }}>Kelas</th>
              <th style={{ padding: "8px" }}>Penanggung Jawab</th>
              <th style={{ padding: "8px" }}>Jumlah Siswa</th>
              <th style={{ padding: "8px" }}>Rata-Rata Skor</th>
              <th style={{ padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {daftarKelas.map((kls) => (
              <tr key={kls.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                <td style={{ padding: "8px", fontWeight: 600 }}>{kls.namaKelas}</td>
                <td style={{ padding: "8px" }}>{kls.waliKelas}</td>
                <td style={{ padding: "8px" }}>{kls.jumlahSiswa} Siswa</td>
                <td style={{ padding: "8px" }}>{kls.rataRataSkor}</td>
                <td style={{ padding: "8px" }}>{kls.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}