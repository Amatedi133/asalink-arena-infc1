import React, { useEffect, useState } from "react";

const STORAGE_KELAS_KEY = "asalink_arena_kelas_list";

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
  const [daftarKelas, setDaftarKelas] = useState(() => {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KELAS_KEY);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Gunakan data kelas awal jika storage tidak valid
    }
    return DATA_KELAS_AWAL;
  });

  const [namaKelas, setNamaKelas] = useState("");
  const [waliKelas, setWaliKelas] = useState("");
  const [jumlahSiswa, setJumlahSiswa] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KELAS_KEY, JSON.stringify(daftarKelas));
  }, [daftarKelas]);

  const handleTambahKelas = (e) => {
    e.preventDefault();
    if (!namaKelas.trim()) return;

    const kelasBaru = {
      id: `kls-${Date.now()}`,
      namaKelas: namaKelas.trim(),
      waliKelas: waliKelas.trim() || "Admin Arena",
      jumlahSiswa: Number(jumlahSiswa) > 0 ? Number(jumlahSiswa) : 25,
      rataRataSkor: 80,
      status: "Aktif",
    };

    setDaftarKelas((prev) => [kelasBaru, ...prev]);
    setNamaKelas("");
    setWaliKelas("");
    setJumlahSiswa("");
  };

  const handleResetKelas = () => {
    setDaftarKelas(DATA_KELAS_AWAL);
    localStorage.setItem(STORAGE_KELAS_KEY, JSON.stringify(DATA_KELAS_AWAL));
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

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={handleResetKelas}
            style={{
              padding: "8px 14px",
              cursor: "pointer",
              backgroundColor: "#f8fafc",
              color: "#111827",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          >
            Reset Data Kelas
          </button>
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
            flex: "1 1 190px",
            padding: "8px 12px",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            color: "#111827",
            backgroundColor: "#ffffff",
          }}
        />
        <input
          type="text"
          placeholder="Wali kelas / penanggung jawab"
          value={waliKelas}
          onChange={(e) => setWaliKelas(e.target.value)}
          style={{
            flex: "1 1 190px",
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
            width: "145px",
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
              <th style={{ padding: "8px" }}>Wali Kelas</th>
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