import React, { useState } from "react";

export default function BankSoal({
  soalList = [],
  onHapusSoal = () => {},
  onTambahSoalClick = () => {},
  onPreviewClick = () => {},
}) {
  const [kataKunci, setKataKunci] = useState("");
  const [filterJawaban, setFilterJawaban] = useState("SEMUA");

  const soalTersaring = soalList.filter((item) => {
    const teksPertanyaan = (item.pertanyaan || item.soal || "").toLowerCase();
    const cocokKata = teksPertanyaan.includes(kataKunci.trim().toLowerCase());
    const kunci = (item.jawabanBenar || item.kunci || "").toUpperCase();
    const cocokKunci = filterJawaban === "SEMUA" || kunci === filterJawaban;
    return cocokKata && cocokKunci;
  });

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
          <h2 style={{ margin: 0, color: "#111827" }}>
            Bank Soal ({soalList.length})
          </h2>
          <p style={{ margin: "4px 0 0", color: "#4b5563", fontSize: "14px" }}>
            Kelola soal, cari pertanyaan, atau langsung uji di Preview Kuis.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={onPreviewClick}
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
          <button
            type="button"
            onClick={onTambahSoalClick}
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
            + Tambah Soal Baru
          </button>
        </div>
      </div>

      {/* Filter & Pencarian Ringkas */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "16px",
        }}
      >
        <input
          type="text"
          placeholder="Cari isi pertanyaan..."
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
          style={{
            flex: "1 1 240px",
            padding: "8px 12px",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            color: "#111827",
            backgroundColor: "#ffffff",
          }}
        />
        <select
          value={filterJawaban}
          onChange={(e) => setFilterJawaban(e.target.value)}
          style={{
            padding: "8px 12px",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            color: "#111827",
            backgroundColor: "#ffffff",
          }}
        >
          <option value="SEMUA">Semua Kunci (A-D)</option>
          <option value="A">Kunci A</option>
          <option value="B">Kunci B</option>
          <option value="C">Kunci C</option>
          <option value="D">Kunci D</option>
        </select>
      </div>

      {soalTersaring.length === 0 ? (
        <p style={{ color: "#4b5563" }}>
          Tidak ada soal yang cocok dengan filter saat ini.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {soalTersaring.map((item, idx) => (
            <div
              key={item.id ?? idx}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                padding: "14px",
                backgroundColor: "#f8fafc",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
                }}
              >
                <strong style={{ color: "#111827" }}>
                  {idx + 1}. {item.pertanyaan || item.soal}
                </strong>
                <button
                  type="button"
                  onClick={() => onHapusSoal(item.id)}
                  style={{
                    backgroundColor: "#ef4444",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    cursor: "pointer",
                  }}
                >
                  Hapus
                </button>
              </div>

              <ul
                style={{
                  margin: "8px 0",
                  paddingLeft: "20px",
                  color: "#1f2937",
                }}
              >
                <li>A. {item.opsi?.A}</li>
                <li>B. {item.opsi?.B}</li>
                <li>C. {item.opsi?.C}</li>
                <li>D. {item.opsi?.D}</li>
              </ul>

              <small style={{ color: "#1d4ed8", fontWeight: 600 }}>
                Jawaban Benar: {item.jawabanBenar || item.kunci}
              </small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}