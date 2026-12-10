import React, { useMemo, useState } from "react";

const DEFAULT_SOAL_LIST = [
  {
    id: 1,
    pertanyaan: "Apa kepanjangan dari HTML dalam pengembangan web?",
    opsi: {
      A: "HyperText Markup Language",
      B: "HighText Machine Language",
      C: "Hyperlink and Text Management Language",
      D: "Home Tool Markup Language",
    },
    jawabanBenar: "A",
  },
  {
    id: 2,
    pertanyaan:
      "Properti CSS mana yang digunakan untuk mengatur jarak antar-item pada Grid atau Flexbox?",
    opsi: {
      A: "margin-collapse",
      B: "gap",
      C: "text-spacing",
      D: "z-index",
    },
    jawabanBenar: "B",
  },
];

const darkText = {
  color: "#0f172a",
  WebkitTextFillColor: "#0f172a",
  background: "none",
};

const API_BASE =
  import.meta.env?.VITE_API_URL || "http://localhost/asalink-arena-infc1/api";

export default function SimulasiPreviewSoal({
  soalList = DEFAULT_SOAL_LIST,
  sesiId = 1,
  pesertaId = 1,
}) {
  const daftarSoal = useMemo(
    () =>
      Array.isArray(soalList) && soalList.length > 0
        ? soalList
        : DEFAULT_SOAL_LIST,
    [soalList]
  );

  const [indexAktif, setIndexAktif] = useState(0);
  const [jawabanTerpilih, setJawabanTerpilih] = useState({});
  const [inputSesiId, setInputSesiId] = useState(sesiId ?? 1);
  const [inputPesertaId, setInputPesertaId] = useState(pesertaId ?? 1);
  const [menyimpan, setMenyimpan] = useState(false);
  const [statusSimpan, setStatusSimpan] = useState("");

  const soalAktif = daftarSoal[indexAktif] || daftarSoal[0];
  const pilihanSaatIni = jawabanTerpilih[soalAktif.id] || "";
  const jumlahTerjawab = Object.keys(jawabanTerpilih).length;

  const pilihOpsi = (huruf) => {
    setJawabanTerpilih((prev) => ({
      ...prev,
      [soalAktif.id]: huruf,
    }));
    setStatusSimpan("");
  };

  const handleSimpanJawaban = async () => {
    if (!pilihanSaatIni) {
      setStatusSimpan("Pilih salah satu opsi jawaban terlebih dahulu.");
      return;
    }

    const sId = Number(inputSesiId || 0);
    const pId = Number(inputPesertaId || 0);
    if (!sId || !pId) {
      setStatusSimpan("ID Sesi dan ID Peserta wajib diisi.");
      return;
    }

    const teksOpsi = soalAktif.opsi?.[pilihanSaatIni] || pilihanSaatIni;
    const isBenar =
      soalAktif.jawabanBenar &&
      String(soalAktif.jawabanBenar).toUpperCase() ===
        String(pilihanSaatIni).toUpperCase()
        ? 1
        : 0;
    const poinDiperoleh = isBenar ? Number(soalAktif.poin ?? 100) : 0;

    setMenyimpan(true);
    setStatusSimpan("Menyimpan jawaban...");

    try {
      const res = await fetch(`${API_BASE}/jawaban_peserta.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sesi_id: sId,
          peserta_id: pId,
          soal_id: soalAktif.id,
          opsi_id: soalAktif.opsiIdMap?.[pilihanSaatIni] ?? null,
          jawaban_teks: `${pilihanSaatIni}. ${teksOpsi}`,
          is_benar: isBenar,
          poin_diperoleh: poinDiperoleh,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        throw new Error(data.message || `HTTP ${res.status}`);
      }

      setStatusSimpan(
        `Jawaban soal ${indexAktif + 1} (${pilihanSaatIni}) tersimpan ke database.`
      );
    } catch (err) {
      setStatusSimpan(`Gagal menyimpan jawaban: ${err.message}`);
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "860px",
        margin: "24px auto",
        padding: "28px 24px",
        backgroundColor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        ...darkText,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "22px" }}>
        <h2
          style={{
            margin: "0 0 10px",
            fontSize: "28px",
            fontWeight: 700,
            ...darkText,
          }}
        >
          Simulasi &amp; Preview Soal
        </h2>
        <div style={{ fontSize: "15px", color: "#475569", marginBottom: "4px" }}>
          Soal {indexAktif + 1} dari {daftarSoal.length}
        </div>
        <div style={{ fontSize: "15px", color: "#475569" }}>
          Terjawab: {jumlahTerjawab}/{daftarSoal.length}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "18px",
          fontSize: "13px",
        }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span>Sesi ID:</span>
          <input
            type="number"
            min="1"
            value={inputSesiId}
            onChange={(e) => setInputSesiId(e.target.value)}
            style={{
              width: "76px",
              padding: "5px 8px",
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
              ...darkText,
            }}
          />
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span>Peserta ID:</span>
          <input
            type="number"
            min="1"
            value={inputPesertaId}
            onChange={(e) => setInputPesertaId(e.target.value)}
            style={{
              width: "76px",
              padding: "5px 8px",
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
              ...darkText,
            }}
          />
        </label>
      </div>

      <h3
        style={{
          margin: "0 0 20px",
          fontSize: "21px",
          fontWeight: 700,
          textAlign: "center",
          ...darkText,
        }}
      >
        {soalAktif.pertanyaan}
      </h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "12px",
        }}
      >
        {Object.entries(soalAktif.opsi).map(([huruf, teks]) => {
          const dipilih = pilihanSaatIni === huruf;
          return (
            <button
              key={huruf}
              type="button"
              onClick={() => pilihOpsi(huruf)}
              style={{
                padding: "13px 16px",
                borderRadius: "10px",
                border: dipilih ? "2px solid #2563eb" : "1px solid #475569",
                backgroundColor: dipilih ? "#1d4ed8" : "#64748b",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
                fontWeight: 600,
                fontSize: "14px",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <strong>{huruf}.</strong> {teks}
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: "22px",
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <button
          type="button"
          disabled={indexAktif === 0}
          onClick={() => setIndexAktif((i) => Math.max(0, i - 1))}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: indexAktif === 0 ? "#94a3b8" : "#334155",
            color: "#ffffff",
            WebkitTextFillColor: "#ffffff",
            fontWeight: 600,
            cursor: indexAktif === 0 ? "not-allowed" : "pointer",
          }}
        >
          Sebelumnya
        </button>

        <button
          type="button"
          disabled={indexAktif === daftarSoal.length - 1}
          onClick={() =>
            setIndexAktif((i) => Math.min(daftarSoal.length - 1, i + 1))
          }
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            backgroundColor:
              indexAktif === daftarSoal.length - 1 ? "#94a3b8" : "#475569",
            color: "#ffffff",
            WebkitTextFillColor: "#ffffff",
            fontWeight: 600,
            cursor:
              indexAktif === daftarSoal.length - 1 ? "not-allowed" : "pointer",
          }}
        >
          Soal Berikutnya
        </button>

        <button
          type="button"
          disabled={menyimpan}
          onClick={handleSimpanJawaban}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: menyimpan ? "#86efac" : "#16a34a",
            color: "#ffffff",
            WebkitTextFillColor: "#ffffff",
            fontWeight: 600,
            cursor: menyimpan ? "not-allowed" : "pointer",
          }}
        >
          {menyimpan ? "Menyimpan..." : "Simpan Jawaban"}
        </button>
      </div>

      {statusSimpan && (
        <div
          style={{
            marginTop: "14px",
            textAlign: "center",
            fontSize: "14px",
            fontWeight: 600,
            ...darkText,
          }}
        >
          {statusSimpan}
        </div>
      )}
    </div>
  );
}
