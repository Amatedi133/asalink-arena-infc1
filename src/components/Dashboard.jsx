import React, { useEffect, useState } from "react";

const INITIAL_SESSIONS = [
  {
    id: "sesi-1",
    judul: "Kuis Latihan Dasar Informatika",
    kelas: "X IPA 1",
    jumlahSoal: 10,
    durasi: "15 Menit",
    status: "Siap Dimainkan",
  },
  {
    id: "sesi-2",
    judul: "Evaluasi Logika & Algoritma",
    kelas: "X IPA 2",
    jumlahSoal: 8,
    durasi: "20 Menit",
    status: "Draft",
  },
];

function readQuestionsFromStorage() {
  try {
    const possibleKeys = [
      "asalink_arena_soal_list",
      "asalink_questions",
      "questions",
      "daftarSoal",
      "soalList",
      "bankSoal",
    ];

    for (const key of possibleKeys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }

    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        typeof parsed[0] === "object" &&
        parsed[0] !== null &&
        ("pertanyaan" in parsed[0] ||
          "soal" in parsed[0] ||
          "question" in parsed[0] ||
          "opsi" in parsed[0] ||
          "pilihan" in parsed[0])
      ) {
        return parsed;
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
  const [selectedTab, setSelectedTab] = useState("ringkasan");
  const [storageQuestions, setStorageQuestions] = useState([]);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [judulSesi, setJudulSesi] = useState("");
  const [kelasSesi, setKelasSesi] = useState("X IPA 1");
  const [durasiSesi, setDurasiSesi] = useState("15 Menit");

  const navigate = onNavigate || onPindahHalaman || (() => {});

  useEffect(() => {
    const syncStorage = () => {
      setStorageQuestions(readQuestionsFromStorage());
    };
    syncStorage();
    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, []);

  const propQuestions =
    soalList.length > 0
      ? soalList
      : questions.length > 0
      ? questions
      : daftarSoal.length > 0
      ? daftarSoal
      : soal;

  const activeQuestions =
    propQuestions.length > 0 ? propQuestions : storageQuestions;

  const totalSoal =
    typeof jumlahSoal === "number" ? jumlahSoal : activeQuestions.length;

  const totalKuisSiap = sessions.filter(
    (item) => item.status === "Siap Dimainkan"
  ).length;

  const handleAddSession = (e) => {
    e.preventDefault();
    if (!judulSesi.trim()) return;

    const baru = {
      id: `sesi-${Date.now()}`,
      judul: judulSesi.trim(),
      kelas: kelasSesi.trim() || "Umum",
      jumlahSoal: totalSoal > 0 ? totalSoal : 5,
      durasi: durasiSesi.trim() || "15 Menit",
      status: "Siap Dimainkan",
    };

    setSessions((prev) => [baru, ...prev]);
    setJudulSesi("");
  };

  const toggleStatus = (id) => {
    setSessions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === "Siap Dimainkan" ? "Draft" : "Siap Dimainkan",
            }
          : item
      )
    );
  };

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "1120px",
        margin: "0 auto",
        color: "#111827",
      }}
    >
      {/* Header & Aksi Cepat */}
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
          <h2 style={{ margin: 0, color: "#111827" }}>Dashboard Asalink Arena</h2>
          <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
            Ringkasan bank soal, sesi kuis, dan akses cepat pengelolaan arena.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={() => navigate("tambah-soal")}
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
            + Tambah Soal
          </button>
          <button
            type="button"
            onClick={() => navigate("daftar-soal")}
            style={{
              padding: "8px 14px",
              cursor: "pointer",
              backgroundColor: "#ffffff",
              color: "#111827",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          >
            Lihat Daftar Soal
          </button>
          <button
            type="button"
            onClick={() => navigate("kelas-siswa")}
            style={{
              padding: "8px 14px",
              cursor: "pointer",
              backgroundColor: "#ffffff",
              color: "#111827",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          >
            Kelas & Siswa
          </button>
          <button
            type="button"
            onClick={() => navigate("preview-kuis")}
            style={{
              padding: "8px 14px",
              cursor: "pointer",
              backgroundColor: "#ffffff",
              color: "#111827",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          >
            Preview Kuis
          </button>
        </div>
      </div>

      {/* Kartu Statistik */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "14px",
          marginBottom: "22px",
        }}
      >
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <div style={{ fontSize: "13px", color: "#4b5563" }}>
            Total Soal Tersimpan
          </div>
          <div
            style={{
              fontSize: "26px",
              fontWeight: "bold",
              marginTop: "6px",
              color: "#111827",
            }}
          >
            {totalSoal} Soal
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
            Kapasitas Opsi (A – D)
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <div style={{ fontSize: "13px", color: "#4b5563" }}>Sesi Kuis Siap</div>
          <div
            style={{
              fontSize: "26px",
              fontWeight: "bold",
              marginTop: "6px",
              color: "#111827",
            }}
          >
            {totalKuisSiap} Sesi
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
            Dari {sessions.length} sesi terdaftar
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <div style={{ fontSize: "13px", color: "#4b5563" }}>Mode Pratayang</div>
          <div
            style={{
              fontSize: "20px",
              fontWeight: "bold",
              marginTop: "8px",
              color: "#111827",
            }}
          >
            Preview Kuis Aktif
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "6px" }}>
            Uji tampilan soal sebelum dibagikan
          </div>
        </div>
      </div>

      {/* Navigasi Tab */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "14px",
        }}
      >
        <button
          type="button"
          onClick={() => setSelectedTab("ringkasan")}
          style={{
            padding: "6px 12px",
            cursor: "pointer",
            backgroundColor: selectedTab === "ringkasan" ? "#1e293b" : "#ffffff",
            color: selectedTab === "ringkasan" ? "#ffffff" : "#111827",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            fontWeight: selectedTab === "ringkasan" ? "bold" : "normal",
          }}
        >
          Ringkasan & Sesi Kuis
        </button>
        <button
          type="button"
          onClick={() => setSelectedTab("catatan")}
          style={{
            padding: "6px 12px",
            cursor: "pointer",
            backgroundColor: selectedTab === "catatan" ? "#1e293b" : "#ffffff",
            color: selectedTab === "catatan" ? "#ffffff" : "#111827",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            fontWeight: selectedTab === "catatan" ? "bold" : "normal",
          }}
        >
          Alur Admin & Anggota Tim
        </button>
      </div>

      {selectedTab === "ringkasan" ? (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <h3 style={{ marginTop: 0, color: "#111827" }}>
            Buat Sesi Kuis Cepat
          </h3>
          <form
            onSubmit={handleAddSession}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "18px",
            }}
          >
            <input
              type="text"
              placeholder="Judul sesi kuis..."
              value={judulSesi}
              onChange={(e) => setJudulSesi(e.target.value)}
              style={{
                flex: "1 1 220px",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                color: "#111827",
                backgroundColor: "#ffffff",
              }}
            />
            <input
              type="text"
              placeholder="Kelas (mis. X IPA 1)"
              value={kelasSesi}
              onChange={(e) => setKelasSesi(e.target.value)}
              style={{
                width: "130px",
                padding: "8px 10px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                color: "#111827",
                backgroundColor: "#ffffff",
              }}
            />
            <input
              type="text"
              placeholder="Durasi"
              value={durasiSesi}
              onChange={(e) => setDurasiSesi(e.target.value)}
              style={{
                width: "120px",
                padding: "8px 10px",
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
                backgroundColor: "#0f766e",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                fontWeight: 600,
              }}
            >
              + Tambah Sesi
            </button>
          </form>

          <h3 style={{ marginTop: 0, color: "#111827" }}>Daftar Sesi Kuis</h3>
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
                  <th style={{ padding: "8px" }}>Jumlah Soal</th>
                  <th style={{ padding: "8px" }}>Durasi</th>
                  <th style={{ padding: "8px" }}>Status</th>
                  <th style={{ padding: "8px" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((item) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "8px" }}>{item.judul}</td>
                    <td style={{ padding: "8px" }}>{item.kelas}</td>
                    <td style={{ padding: "8px" }}>{item.jumlahSoal} Soal</td>
                    <td style={{ padding: "8px" }}>{item.durasi}</td>
                    <td style={{ padding: "8px" }}>{item.status}</td>
                    <td
                      style={{
                        padding: "8px",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleStatus(item.id)}
                        style={{
                          padding: "4px 10px",
                          cursor: "pointer",
                          backgroundColor: "#f8fafc",
                          color: "#111827",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                        }}
                      >
                        Ubah Status
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("preview-kuis")}
                        style={{
                          padding: "4px 10px",
                          cursor: "pointer",
                          backgroundColor: "#ffffff",
                          color: "#111827",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                        }}
                      >
                        Buka Preview
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <h3 style={{ marginTop: 0, color: "#111827" }}>
            Alur Kerja Admin & Anggota Tim
          </h3>
          <p style={{ margin: "0 0 8px", color: "#111827" }}>
            Struktur dashboard utama diatur oleh admin agar konsisten, lalu
            anggota tim cukup menjalankan <code>git pull origin main</code>{" "}
            untuk mengambil kode terbaru.
          </p>
          <p style={{ margin: 0, color: "#4b5563" }}>
            Komponen terpisah seperti <code>BankSoal.jsx</code> dan{" "}
            <code>KelasSiswa.jsx</code> memudahkan pembagian tugas tanpa
            menumpuk kode di satu file.
          </p>
        </div>
      )}
    </div>
  );
}