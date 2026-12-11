import React, { useEffect, useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_URL || "http://localhost/asalink-arena-infc1/api";

const DAFTAR_SOAL_DEFAULT = [
  {
    id: 1,
    pertanyaan: "Suku ke-8 dari barisan aritmetika 3, 7, 11, 15, ... adalah?",
    opsi: [
      { kode: "A", nilai: "28", bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "31", bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "35", bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "27", bg: "#f9a8d4", text: "#500724" },
    ],
    jawabanBenar: "B",
    totalSiswa: 32,
    sudahMenjawab: 24,
    peringkat: [
      { nama: "Tim Komering", skor: 840 },
      { nama: "Rara", skor: 790 },
      { nama: "Dimas", skor: 750 },
      { nama: "Salsa", skor: 720 },
      { nama: "Fajar", skor: 680 },
    ],
  },
  {
    id: 2,
    pertanyaan: "Jika suku pertama deret aritmetika a = 5 dan beda b = 4, maka U6 adalah?",
    opsi: [
      { kode: "A", nilai: "21", bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "25", bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "29", bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "20", bg: "#f9a8d4", text: "#500724" },
    ],
    jawabanBenar: "B",
    totalSiswa: 32,
    sudahMenjawab: 21,
    peringkat: [
      { nama: "Tim Komering", skor: 860 },
      { nama: "Rara", skor: 805 },
      { nama: "Dimas", skor: 770 },
      { nama: "Salsa", skor: 740 },
      { nama: "Fajar", skor: 690 },
    ],
  },
  {
    id: 3,
    pertanyaan: "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
    opsi: [
      { kode: "A", nilai: "100", bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "110", bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "120", bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "90", bg: "#f9a8d4", text: "#500724" },
    ],
    jawabanBenar: "B",
    totalSiswa: 32,
    sudahMenjawab: 18,
    peringkat: [
      { nama: "Tim Komering", skor: 880 },
      { nama: "Rara", skor: 820 },
      { nama: "Dimas", skor: 790 },
      { nama: "Salsa", skor: 760 },
      { nama: "Fajar", skor: 700 },
    ],
  },
  {
    id: 4,
    pertanyaan: "Rasio dari barisan geometri 3, 6, 12, 24, ... adalah?",
    opsi: [
      { kode: "A", nilai: "2", bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "3", bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "4", bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "6", bg: "#f9a8d4", text: "#500724" },
    ],
    jawabanBenar: "A",
    totalSiswa: 32,
    sudahMenjawab: 26,
    peringkat: [
      { nama: "Tim Komering", skor: 910 },
      { nama: "Rara", skor: 850 },
      { nama: "Dimas", skor: 810 },
      { nama: "Salsa", skor: 775 },
      { nama: "Fajar", skor: 720 },
    ],
  },
  {
    id: 5,
    pertanyaan: "Suku ke-5 dari barisan geometri 2, 6, 18, ... adalah?",
    opsi: [
      { kode: "A", nilai: "54", bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "108", bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "162", bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "72", bg: "#f9a8d4", text: "#500724" },
    ],
    jawabanBenar: "C",
    totalSiswa: 32,
    sudahMenjawab: 29,
    peringkat: [
      { nama: "Tim Komering", skor: 940 },
      { nama: "Rara", skor: 880 },
      { nama: "Dimas", skor: 830 },
      { nama: "Salsa", skor: 790 },
      { nama: "Fajar", skor: 740 },
    ],
  },
];

// ==========================================
// KOMPONEN HOST VIEW SMARTBOARD (SESI KUIS)
// ==========================================
export default function HostViewSmartboard({
  user,
  sesi,
  onKembaliLobby,
  onSelesaiSesi,
}) {
  const [daftarSoal] = useState(DAFTAR_SOAL_DEFAULT);
  const [idxSoal, setIdxSoal] = useState(0);
  const [sisaDetik, setSisaDetik] = useState(12);
  const [jawabanTerbuka, setJawabanTerbuka] = useState(false);
  const [jawabanDipilih, setJawabanDipilih] = useState({});
  const [jawabanTerkirim, setJawabanTerkirim] = useState({});
  const [skorBonus, setSkorBonus] = useState(0);
  const [statusKirim, setStatusKirim] = useState("");

  const soalAktif = daftarSoal[idxSoal] || daftarSoal[0];
  const nomorTampil = idxSoal + 1;
  const totalSoalTampil = daftarSoal.length;
  const isSoalTerakhir = idxSoal >= daftarSoal.length - 1;
  const namaGame = sesi?.nama || "Speed Clash";
  const mapel = user?.mapel || "Matematika";
  const babLabel = "Bab 3";
  const kodeRoom = sesi?.kode_room || "482 913";
  const totalSiswa = sesi?.jumlahSiswa || soalAktif.totalSiswa || 32;

  const pilihanSoalIni = jawabanDipilih[soalAktif.id] || null;
  const terkirimSoalIni = jawabanTerkirim[soalAktif.id] || null;
  const sudahMenjawab = Math.min(
    soalAktif.sudahMenjawab + (terkirimSoalIni ? 1 : 0),
    totalSiswa
  );
  const persenJawab = Math.round((sudahMenjawab / Math.max(totalSiswa, 1)) * 100);

  // ==========================================
  // HITUNG MUNDUR WAKTU PER SOAL
  // ==========================================
  useEffect(() => {
    if (jawabanTerbuka) return;
    const timer = setInterval(() => {
      setSisaDetik((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [idxSoal, jawabanTerbuka]);

  // ==========================================
  // PILIH & KIRIM JAWABAN OPSI A / B / C / D
  // ==========================================
  const handlePilihJawaban = (kodeOpsi) => {
    if (terkirimSoalIni) return;
    setStatusKirim("");
    setJawabanDipilih((prev) => ({
      ...prev,
      [soalAktif.id]: prev[soalAktif.id] === kodeOpsi ? null : kodeOpsi,
    }));
  };

  const handleKirimJawaban = async () => {
    if (!pilihanSoalIni || terkirimSoalIni) return;
    const isBenar = pilihanSoalIni === soalAktif.jawabanBenar;
    const poinDidapat = isBenar ? 50 + sisaDetik * 2 : 0;

    setJawabanTerkirim((prev) => ({
      ...prev,
      [soalAktif.id]: {
        kode: pilihanSoalIni,
        benar: isBenar,
        poin: poinDidapat,
      },
    }));

    if (poinDidapat > 0) {
      setSkorBonus((prev) => prev + poinDidapat);
    }

    setStatusKirim(
      isBenar
        ? `Jawaban ${pilihanSoalIni} terkirim (+${poinDidapat} pts)`
        : `Jawaban ${pilihanSoalIni} terkirim (belum tepat)`
    );

    fetch(`${API_BASE}/kirim_jawaban.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kode_room: kodeRoom,
        soal_id: soalAktif.id,
        jawaban: pilihanSoalIni,
        benar: isBenar ? 1 : 0,
        poin: poinDidapat,
      }),
    }).catch(() => {});
  };

  // ==========================================
  // NAVIGASI SOAL BERIKUTNYA / RINGKASAN AKHIR
  // ==========================================
  const handleSoalBerikutnya = () => {
    setJawabanTerbuka(false);
    setSisaDetik(12);
    setStatusKirim("");
    if (!isSoalTerakhir) {
      setIdxSoal((prev) => prev + 1);
    } else if (typeof onSelesaiSesi === "function") {
      onSelesaiSesi(sesi);
    }
  };

  const peringkatTampil = soalAktif.peringkat.map((pemain, idx) =>
    idx === 0 ? { ...pemain, skor: pemain.skor + skorBonus } : pemain
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#060a18",
        color: "#f8fafc",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "20px 28px",
        boxSizing: "border-box",
      }}
    >
      {/* HEADER ATAS & KODE ROOM */}
      <header
        style={{
          maxWidth: "1200px",
          margin: "0 auto 18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={onKembaliLobby}
            title="Kembali ke Lobby Smartboard"
            style={{
              width: "26px",
              height: "26px",
              borderRadius: "6px",
              border: "none",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "13px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            A
          </button>
          <strong style={{ fontSize: "14px", fontWeight: 700, color: "#ffffff" }}>
            ASALink Arena
          </strong>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            {namaGame} · {mapel} · {babLabel}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            Soal {nomorTampil} / {totalSoalTampil}
          </span>
          <div
            style={{
              backgroundColor: "#141c38",
              border: "1px solid #24315e",
              borderRadius: "8px",
              padding: "6px 12px",
              display: "flex",
              alignItems: "baseline",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: "10.5px", color: "#94a3b8" }}>Kode room</span>
            <span
              style={{
                fontSize: "17px",
                fontWeight: 800,
                color: "#fbbf24",
                letterSpacing: "0.06em",
              }}
            >
              {kodeRoom}
            </span>
          </div>
        </div>
      </header>

      {/* GRID UTAMA: PERTANYAAN & OPSI (KIRI) + TIMER & PERINGKAT (KANAN) */}
      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "minmax(420px, 2.35fr) minmax(240px, 1fr)",
          gap: "18px",
          alignItems: "stretch",
        }}
      >
        {/* KOLOM KIRI: KARTU SOAL & 4 PILIHAN JAWABAN */}
        <section style={{ display: "grid", gridTemplateRows: "1.45fr auto", gap: "14px" }}>
          <div
            style={{
              backgroundColor: "#151d3b",
              border: "1px solid #24315e",
              borderRadius: "12px",
              padding: "28px",
              display: "flex",
              alignItems: "center",
              minHeight: "235px",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: "24px",
                lineHeight: 1.38,
                fontWeight: 700,
                color: "#ffffff",
                maxWidth: "620px",
              }}
            >
              {soalAktif.pertanyaan}
            </h1>
          </div>

          {/* GRID OPSI A, B, C, D */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "12px",
            }}
          >
            {soalAktif.opsi.map((item) => {
              const isDipilih = pilihanSoalIni === item.kode;
              const isBenar = jawabanTerbuka && item.kode === soalAktif.jawabanBenar;
              const isSalahDipilih =
                jawabanTerbuka && isDipilih && item.kode !== soalAktif.jawabanBenar;

              return (
                <button
                  key={item.kode}
                  type="button"
                  onClick={() => handlePilihJawaban(item.kode)}
                  aria-pressed={isDipilih}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    border: isDipilih ? "3px solid #ffffff" : "none",
                    backgroundColor: item.bg,
                    color: item.text,
                    borderRadius: "10px",
                    padding: "13px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    fontWeight: 700,
                    fontSize: "15px",
                    cursor: terkirimSoalIni ? "default" : "pointer",
                    outline: isBenar
                      ? "3px solid #22c55e"
                      : isSalahDipilih
                      ? "3px solid #ef4444"
                      : "none",
                    opacity: jawabanTerbuka && !isBenar && !isDipilih ? 0.65 : 1,
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "5px",
                        backgroundColor: "rgba(15, 23, 42, 0.14)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {item.kode}
                    </span>
                    <span>{item.nilai}</span>
                  </span>

                  <span style={{ fontSize: "11px", fontWeight: 800 }}>
                    {isBenar
                      ? "BENAR"
                      : terkirimSoalIni?.kode === item.kode
                      ? "TERKIRIM"
                      : isDipilih
                      ? "DIPILIH"
                      : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* KOLOM KANAN: SISA WAKTU, PAPAN PERINGKAT & KONTROL */}
        <aside style={{ display: "grid", gap: "14px", alignContent: "space-between" }}>
          {/* PANEL SISA WAKTU */}
          <div
            style={{
              backgroundColor: "#151d3b",
              border: "1px solid #24315e",
              borderRadius: "12px",
              padding: "16px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "4px" }}>
              Sisa waktu
            </div>
            <div
              style={{
                fontSize: "34px",
                fontWeight: 800,
                lineHeight: 1.05,
                color: "#fb923c",
              }}
            >
              {sisaDetik}
            </div>
            <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "10px" }}>
              detik
            </div>

            <div
              style={{
                height: "5px",
                borderRadius: "999px",
                backgroundColor: "#26335e",
                overflow: "hidden",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  width: `${persenJawab}%`,
                  height: "100%",
                  backgroundColor: "#f97316",
                }}
              />
            </div>

            <div style={{ fontSize: "11px", color: "#cbd5e1", fontWeight: 600 }}>
              {sudahMenjawab} dari {totalSiswa} siswa sudah menjawab
            </div>
          </div>

          {/* PANEL PAPAN PERINGKAT */}
          <div
            style={{
              backgroundColor: "#151d3b",
              border: "1px solid #24315e",
              borderRadius: "12px",
              padding: "16px",
            }}
          >
            <div
              style={{
                fontSize: "11.5px",
                fontWeight: 700,
                color: "#cbd5e1",
                marginBottom: "10px",
              }}
            >
              Papan peringkat
            </div>

            <div style={{ display: "grid", gap: "8px" }}>
              {peringkatTampil.map((pemain, i) => (
                <div
                  key={pemain.nama}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                    paddingBottom: "6px",
                    borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
                  }}
                >
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span style={{ color: "#94a3b8", width: "12px" }}>{i + 1}</span>
                    <span style={{ color: "#f8fafc", fontWeight: 600 }}>{pemain.nama}</span>
                  </div>
                  <span style={{ color: "#cbd5e1", fontWeight: 700 }}>{pemain.skor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* KONTROL KIRIM JAWABAN, BUKA JAWABAN & SOAL BERIKUTNYA */}
          <div style={{ display: "grid", gap: "8px" }}>
            <button
              type="button"
              onClick={handleKirimJawaban}
              disabled={!pilihanSoalIni || Boolean(terkirimSoalIni)}
              style={{
                width: "100%",
                padding: "9px 10px",
                borderRadius: "7px",
                border: "1px solid #3b82f6",
                backgroundColor: terkirimSoalIni
                  ? "#1e3a8a"
                  : pilihanSoalIni
                  ? "#2563eb"
                  : "#111830",
                color: pilihanSoalIni || terkirimSoalIni ? "#ffffff" : "#64748b",
                fontSize: "11.5px",
                fontWeight: 700,
                cursor: !pilihanSoalIni || terkirimSoalIni ? "not-allowed" : "pointer",
              }}
            >
              {terkirimSoalIni
                ? `Jawaban ${terkirimSoalIni.kode} terkirim`
                : "Kirim jawaban"}
            </button>

            {statusKirim && (
              <div
                style={{
                  fontSize: "11px",
                  color: "#93c5fd",
                  textAlign: "center",
                  fontWeight: 600,
                }}
              >
                {statusKirim}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setJawabanTerbuka((prev) => !prev)}
                style={{
                  padding: "9px 10px",
                  borderRadius: "7px",
                  border: "1px solid #2a3869",
                  backgroundColor: "#121933",
                  color: "#e2e8f0",
                  fontSize: "11.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {jawabanTerbuka ? "Sembunyikan" : "Buka jawaban"}
              </button>

              <button
                type="button"
                onClick={handleSoalBerikutnya}
                style={{
                  padding: "9px 10px",
                  borderRadius: "7px",
                  border: "none",
                  backgroundColor: "#f97316",
                  color: "#111827",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {isSoalTerakhir ? "Lihat ringkasan" : "Soal berikutnya"}
              </button>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
