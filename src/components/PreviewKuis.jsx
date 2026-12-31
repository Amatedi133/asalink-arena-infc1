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
    poin: 100,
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
    poin: 100,
  },
];

const API_BASE =
  import.meta.env?.VITE_API_URL || "/api";

const STORAGE_KEY = "asalink_preview_jawaban_v1";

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
  const [statusTipe, setStatusTipe] = useState("info"); // info | ok | warn

  const soalAktif = daftarSoal[indexAktif] || daftarSoal[0];
  const opsiEntries =
    soalAktif?.opsi && typeof soalAktif.opsi === "object" && !Array.isArray(soalAktif.opsi)
      ? Object.entries(soalAktif.opsi)
      : [];

  const pilihanSaatIni = jawabanTerpilih[soalAktif.id] || "";
  const jumlahTerjawab = Object.keys(jawabanTerpilih).length;
  const progressPct = Math.round((jumlahTerjawab / daftarSoal.length) * 100);

  const pilihOpsi = (huruf) => {
    setJawabanTerpilih((prev) => ({
      ...prev,
      [soalAktif.id]: huruf,
    }));
    setStatusSimpan("");
    setStatusTipe("info");
  };

  const simpanKeLocalFallback = (payload) => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      const next = [
        { ...payload, savedAt: new Date().toISOString(), mode: "lokal" },
        ...existing,
      ].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // abaikan error storage
    }
  };

  const handleSimpanJawaban = async () => {
    if (!pilihanSaatIni) {
      setStatusTipe("warn");
      setStatusSimpan("Pilih salah satu opsi jawaban (A–D) terlebih dahulu.");
      return;
    }

    const sId = Number(inputSesiId || 0);
    const pId = Number(inputPesertaId || 0);
    if (!sId || !pId) {
      setStatusTipe("warn");
      setStatusSimpan("Sesi ID dan Peserta ID wajib diisi.");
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

    const payload = {
      sesi_id: sId,
      peserta_id: pId,
      soal_id: soalAktif.id,
      opsi_id: soalAktif.opsiIdMap?.[pilihanSaatIni] ?? null,
      jawaban_teks: `${pilihanSaatIni}. ${teksOpsi}`,
      is_benar: isBenar,
      poin_diperoleh: poinDiperoleh,
    };

    setMenyimpan(true);
    setStatusTipe("info");
    setStatusSimpan("Menyimpan jawaban ke server...");

    const endpoints = [
      `${API_BASE.replace(/\/$/, "")}/jawaban_peserta.php`,
      "http://localhost/asalink-arena-infc1/api/jawaban_peserta.php",
    ];

    let tersimpanServer = false;
    let lastError = "";

    for (const url of [...new Set(endpoints)]) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success !== false) {
          tersimpanServer = true;
          break;
        }
        lastError = data.message || `HTTP ${res.status}`;
      } catch (err) {
        lastError = err?.message || "Gagal terhubung ke API";
      }
    }

    if (tersimpanServer) {
      setStatusTipe("ok");
      setStatusSimpan(
        `Tersimpan ke database (Soal ${indexAktif + 1}: ${pilihanSaatIni}, +${poinDiperoleh} poin).`
      );
    } else {
      simpanKeLocalFallback(payload);
      setStatusTipe("warn");
      setStatusSimpan(
        `API belum merespons (${lastError || "offline"}). Disimpan sementara ke riwayat lokal browser.`
      );
    }

    setMenyimpan(false);
  };

  return (
    <div className="pk-shell">
      <div className="pk-hero">
        <div>
          <span className="pk-badge">Mode Simulasi Guru</span>
          <h2 className="pk-title">Simulasi &amp; Preview Soal</h2>
          <p className="pk-subtitle">
            Uji tampilan soal, pilihan jawaban, dan penyimpanan percobaan sebelum sesi dimulai.
          </p>
        </div>

        <div className="pk-meta-inputs">
          <label className="pk-field">
            <span>Sesi ID</span>
            <input
              type="number"
              min="1"
              value={inputSesiId}
              onChange={(e) => setInputSesiId(e.target.value)}
            />
          </label>
          <label className="pk-field">
            <span>Peserta ID</span>
            <input
              type="number"
              min="1"
              value={inputPesertaId}
              onChange={(e) => setInputPesertaId(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="pk-progress-wrap">
        <div className="pk-progress-meta">
          <span>
            Soal <strong>{indexAktif + 1}</strong> dari <strong>{daftarSoal.length}</strong>
          </span>
          <span>
            Terjawab <strong>{jumlahTerjawab}</strong>/{daftarSoal.length} ({progressPct}%)
          </span>
        </div>
        <div className="pk-progress-track">
          <div className="pk-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="pk-card">
        <div className="pk-pills">
          {daftarSoal.map((s, idx) => {
            const sudah = Boolean(jawabanTerpilih[s.id]);
            return (
              <button
                key={s.id ?? idx}
                type="button"
                onClick={() => setIndexAktif(idx)}
                className={`pk-pill ${idx === indexAktif ? "is-active" : ""} ${sudah ? "is-done" : ""}`}
              >
                No. {idx + 1}
              </button>
            );
          })}
        </div>

        <h3 className="pk-question">{soalAktif.pertanyaan}</h3>

        <div className="pk-options">
          {opsiEntries.map(([huruf, teks]) => {
            const dipilih = pilihanSaatIni === huruf;
            return (
              <button
                key={huruf}
                type="button"
                onClick={() => pilihOpsi(huruf)}
                className={`pk-option ${dipilih ? "is-selected" : ""}`}
              >
                <span className="pk-option-key">{huruf}</span>
                <span className="pk-option-text">{teks}</span>
              </button>
            );
          })}
        </div>

        <div className="pk-actions">
          <button
            type="button"
            className="pk-btn pk-btn-ghost"
            disabled={indexAktif === 0}
            onClick={() => setIndexAktif((i) => Math.max(0, i - 1))}
          >
            Sebelumnya
          </button>

          <button
            type="button"
            className="pk-btn pk-btn-dark"
            disabled={indexAktif === daftarSoal.length - 1}
            onClick={() =>
              setIndexAktif((i) => Math.min(daftarSoal.length - 1, i + 1))
            }
          >
            Soal Berikutnya
          </button>

          <button
            type="button"
            className="pk-btn pk-btn-primary"
            disabled={menyimpan}
            onClick={handleSimpanJawaban}
          >
            {menyimpan ? "Menyimpan..." : "Simpan Jawaban"}
          </button>
        </div>

        {statusSimpan && (
          <div className={`pk-status is-${statusTipe}`}>{statusSimpan}</div>
        )}
      </div>
    </div>
  );
}
