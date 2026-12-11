import React, { useState } from "react";

export default function TambahSoal({
  onTambahSoal = () => {},
  onSimpanSoal,
  onBatal = () => {},
}) {
  const simpanCallback = onSimpanSoal || onTambahSoal;

  const [mapel, setMapel] = useState("Matematika");
  const [bab, setBab] = useState("Bab 3 - Barisan dan deret");
  const [tipeSoal, setTipeSoal] = useState("Pilihan ganda");
  const [levelBloom, setLevelBloom] = useState("C3 - Menerapkan");
  const [kesulitan, setKesulitan] = useState("Sedang");
  const [durasi, setDurasi] = useState("30");

  const [pertanyaan, setPertanyaan] = useState("");
  const [opsiA, setOpsiA] = useState("");
  const [opsiB, setOpsiB] = useState("");
  const [opsiC, setOpsiC] = useState("");
  const [opsiD, setOpsiD] = useState("");
  const [jawabanBenar, setJawabanBenar] = useState("B");
  const [pembahasan, setPembahasan] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pertanyaan.trim()) {
      setErrorMsg("Teks soal wajib diisi terlebih dahulu.");
      return;
    }

    setErrorMsg("");

    simpanCallback({
      pertanyaan: pertanyaan.trim(),
      opsi: {
        A: opsiA.trim() || "Opsi A",
        B: opsiB.trim() || "Opsi B",
        C: opsiC.trim() || "Opsi C",
        D: opsiD.trim() || "Opsi D",
      },
      jawabanBenar,
      mapel,
      bab,
      tipeSoal,
      levelBloom,
      kesulitan,
      durasi: Number(durasi) > 0 ? Number(durasi) : 30,
      pembahasan: pembahasan.trim(),
    });
  };

  return (
    <div className="tambah-soal-panel" style={{ maxWidth: "860px", margin: "0 auto", color: "#0f172a"}}>
      <div style={{ marginBottom: "10px" }}>
        <button
          type="button"
          onClick={onBatal}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            color: "#0f172a",
            fontSize: "13px",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          ← Kembali ke bank soal
        </button>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "18px",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "26px", fontWeight: 700, color: "#0f172a"}}>
          Tambah soal
        </h2>
        <span
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            padding: "7px 12px",
            fontSize: "12px",
            color: "#0f172a",
            fontWeight: 500,
          }}
        >
          Generator AI · semester depan
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <section
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "20px 24px",
          }}
        >
          <h3 style={{ margin: "0 0 16px", fontSize: "15px", fontWeight: 700, color: "#0f172a"}}>
            Identitas soal
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "14px",
            }}
          >
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
                Mapel
              </label>
              <select
                value={mapel}
                onChange={(e) => setMapel(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                }}
              >
                <option value="Matematika">Matematika</option>
                <option value="Informatika">Informatika</option>
                <option value="Biologi">Biologi</option>
                <option value="Sejarah">Sejarah</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
                Bab
              </label>
              <select
                value={bab}
                onChange={(e) => setBab(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                }}
              >
                <option value="Bab 3 - Barisan dan deret">Bab 3 - Barisan dan deret</option>
                <option value="Bab 2 - Fungsi">Bab 2 - Fungsi</option>
                <option value="Bab 1 - Eksponen dan logaritma">Bab 1 - Eksponen dan logaritma</option>
                <option value="Dasar Pemrograman & Git">Dasar Pemrograman &amp; Git</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
                Tipe soal
              </label>
              <select
                value={tipeSoal}
                onChange={(e) => setTipeSoal(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                }}
              >
                <option value="Pilihan ganda">Pilihan ganda</option>
                <option value="Benar/salah">Benar/salah</option>
                <option value="Isian singkat">Isian singkat</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
                Level Bloom
              </label>
              <select
                value={levelBloom}
                onChange={(e) => setLevelBloom(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                }}
              >
                <option value="C1 - Mengingat">C1 - Mengingat</option>
                <option value="C2 - Memahami">C2 - Memahami</option>
                <option value="C3 - Menerapkan">C3 - Menerapkan</option>
                <option value="C4 - Menganalisis (HOTS)">C4 - Menganalisis (HOTS)</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
                Kesulitan
              </label>
              <select
                value={kesulitan}
                onChange={(e) => setKesulitan(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                }}
              >
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Sulit">Sulit</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
                Durasi (detik)
              </label>
              <input
                type="number"
                min="5"
                value={durasi}
                onChange={(e) => setDurasi(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                  fontSize: "13px",
                }}
              />
            </div>
          </div>
        </section>

        <section
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#0f172a"}}>
            Isi soal
          </h3>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
              Teks soal
            </label>
            <textarea
              rows={3}
              placeholder="Contoh: Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?"
              value={pertanyaan}
              onChange={(e) => setPertanyaan(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
                fontSize: "13px",
                resize: "vertical",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "#0f172a"}}>
              Opsi jawaban — pilih satu sebagai kunci
            </label>

            {[
              { huruf: "A", val: opsiA, setVal: setOpsiA, ph: "Opsi A" },
              { huruf: "B", val: opsiB, setVal: setOpsiB, ph: "Opsi B" },
              { huruf: "C", val: opsiC, setVal: setOpsiC, ph: "Opsi C" },
              { huruf: "D", val: opsiD, setVal: setOpsiD, ph: "Opsi D" },
            ].map((item) => {
              const terpilih = jawabanBenar === item.huruf;
              return (
                <div key={item.huruf} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <input
                    type="radio"
                    name="kunciJawaban"
                    checked={terpilih}
                    onChange={() => setJawabanBenar(item.huruf)}
                    style={{ width: "16px", height: "16px", cursor: "pointer" }}
                  />
                  <span
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "6px",
                      backgroundColor: terpilih ? "#dbeafe" : "#f1f5f9",
                      color: "#0f172a",
                      fontWeight: 700,
                      fontSize: "12px",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    {item.huruf}
                  </span>
                  <input
                    type="text"
                    placeholder={item.ph}
                    value={item.val}
                    onChange={(e) => item.setVal(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: terpilih ? "1px solid #3b82f6" : "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      color: "#0f172a",
                      fontSize: "13px",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "6px" }}>
              Pembahasan (tampil setelah jawaban dibuka)
            </label>
            <textarea
              rows={2}
              placeholder="Tulis langkah penyelesaian atau kunci alasan jawaban..."
              value={pembahasan}
              onChange={(e) => setPembahasan(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
                fontSize: "13px",
                resize: "vertical",
              }}
            />
          </div>

          {errorMsg && (
            <div style={{ color: "#dc2626", fontSize: "12px", fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}
        </section>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button
            type="button"
            onClick={onBatal}
            style={{
              backgroundColor: "#ffffff",
              color: "#0f172a",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "10px 18px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Batal
          </button>
          <button
            type="submit"
            style={{
              backgroundColor: "#4f46e5",
              color: "#0f172a",
              border: "none",
              borderRadius: "8px",
              padding: "10px 20px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Simpan soal
          </button>
        </div>
      </form>
    </div>
  );
}
