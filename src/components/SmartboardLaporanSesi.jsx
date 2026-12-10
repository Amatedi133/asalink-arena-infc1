import React, { useEffect, useMemo, useState } from "react";
import {
  pesertaSesiService,
  sesiGameService,
  siswaService,
} from "../services/edugameService";

// ==========================================
// KONFIGURASI WARNA & DATA DEFAULT SOAL
// ==========================================
const OPSI_WARNA = {
  A: { bg: "#c4b5fd", border: "#a78bfa", badge: "#5b21b6" },
  B: { bg: "#fdba74", border: "#fb923c", badge: "#9a3412" },
  C: { bg: "#6ee7b7", border: "#34d399", badge: "#065f46" },
  D: { bg: "#fda4af", border: "#fb7185", badge: "#9f1239" },
};

const DEFAULT_SOAL_HOST = [
  {
    id: 1,
    pertanyaan:
      "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
    opsi: {
      A: "100",
      B: "110",
      C: "120",
      D: "90",
    },
    jawabanBenar: "B",
    durasi: 15,
  },
  {
    id: 2,
    pertanyaan:
      "Apa kepanjangan dari HTML dalam pengembangan web modern?",
    opsi: {
      A: "HyperText Markup Language",
      B: "HighText Machine Language",
      C: "Hyperlink Text Management",
      D: "Home Tool Markup Language",
    },
    jawabanBenar: "A",
    durasi: 15,
  },
];

function extractList(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
}

function extractItem(res) {
  if (!res) return null;
  if (res?.data?.data && !Array.isArray(res.data.data)) return res.data.data;
  if (res?.data && !Array.isArray(res.data)) return res.data;
  return res;
}

function sesiIdValid(sesi) {
  return Boolean(sesi && sesi.id);
}

// ==========================================
// KOMPONEN SMARTBOARD & LAPORAN SESI
// ==========================================
export default function SmartboardLaporanSesi({
  sesi,
  soalList = DEFAULT_SOAL_HOST,
  mode = "smartboard",
  onKembali = () => {},
  onSesiDiperbarui = () => {},
}) {
  const [sesiAktif, setSesiAktif] = useState(sesi || null);
  const [pesertaList, setPesertaList] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState("");

  // State khusus Host View Smartboard
  const daftarSoal = useMemo(
    () =>
      Array.isArray(soalList) && soalList.length > 0
        ? soalList
        : DEFAULT_SOAL_HOST,
    [soalList]
  );
  const [indexSoal, setIndexSoal] = useState(0);
  const [bukaJawaban, setBukaJawaban] = useState(false);
  const [sisaDetik, setSisaDetik] = useState(15);
  const [sudahMenjawab, setSudahMenjawab] = useState(18);

  useEffect(() => {
    setSesiAktif(sesi || null);
  }, [sesi]);

  // ==========================================
  // MUAT PESERTA SESI & DATA SISWA
  // ==========================================
  const muatData = async (sesiId) => {
    if (!sesiId) return;
    setLoading(true);
    setPesan("");
    try {
      const [pRes, sRes] = await Promise.allSettled([
        pesertaSesiService.getBySesi(sesiId),
        siswaService.getAll(),
      ]);
      if (pRes.status === "fulfilled") {
        setPesertaList(extractList(pRes.value));
      }
      if (sRes.status === "fulfilled") {
        setSiswaList(extractList(sRes.value));
      }
    } catch (err) {
      setPesan(err?.message || "Gagal memuat data peserta sesi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sesiAktif?.id) {
      muatData(sesiAktif.id);
    }
  }, [sesiAktif?.id]);

  // Timer hitung mundur saat di mode smartboard
  useEffect(() => {
    if (mode !== "smartboard" || !sesiAktif || sesiAktif.status === "selesai") {
      return;
    }
    const timer = setInterval(() => {
      setSisaDetik((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, sesiAktif, indexSoal]);

  const namaSiswaMap = useMemo(() => {
    const map = {};
    siswaList.forEach((s) => {
      map[String(s.id)] = s.nama || s.nama_siswa || `Siswa #${s.id}`;
    });
    return map;
  }, [siswaList]);

  const rankedPeserta = useMemo(() => {
    return [...pesertaList].sort(
      (a, b) => (Number(b.poin) || 0) - (Number(a.poin) || 0)
    );
  }, [pesertaList]);

  const soalAktif = daftarSoal[indexSoal] || daftarSoal[0];
  const totalPesertaTampil = Math.max(pesertaList.length, 32);

  // ==========================================
  // AKSI POIN, ELIMINASI & NAVIGASI SOAL
  // ==========================================
  const handleTambahPoin = async (peserta, delta = 100) => {
    if (!sesiIdValid(sesiAktif) || saving) return;
    setSaving(true);
    try {
      await pesertaSesiService.update(peserta.id, { tambah_poin: delta });
      await muatData(sesiAktif.id);
    } catch (err) {
      setPesan(err?.message || "Gagal menambah poin peserta.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEliminasi = async (peserta) => {
    if (!sesiIdValid(sesiAktif) || saving) return;
    setSaving(true);
    try {
      await pesertaSesiService.update(peserta.id, {
        tereliminasi: Number(peserta.tereliminasi) === 1 ? 0 : 1,
      });
      await muatData(sesiAktif.id);
    } catch (err) {
      setPesan(err?.message || "Gagal mengubah status eliminasi.");
    } finally {
      setSaving(false);
    }
  };

  const handleSoalBerikutnya = () => {
    const nextIdx = (indexSoal + 1) % daftarSoal.length;
    setIndexSoal(nextIdx);
    setBukaJawaban(false);
    setSisaDetik(Number(daftarSoal[nextIdx]?.durasi) || 15);
    setSudahMenjawab((prev) =>
      prev + 3 <= totalPesertaTampil ? prev + 3 : Math.min(4, totalPesertaTampil)
    );
  };

  const handleSelesaikanSesi = async () => {
    if (!sesiIdValid(sesiAktif) || saving) return;
    setSaving(true);
    const nowSql = new Date().toISOString().slice(0, 19).replace("T", " ");
    try {
      const res = await sesiGameService.update(sesiAktif.id, {
        status: "selesai",
        selesai_at: nowSql,
      });
      const updated = extractItem(res) || { ...sesiAktif, status: "selesai" };
      setSesiAktif(updated);
      onSesiDiperbarui(updated);
      setPesan("Sesi telah ditandai selesai dan tersimpan ke database.");
    } catch (err) {
      setPesan(err?.message || "Gagal menyelesaikan sesi.");
    } finally {
      setSaving(false);
    }
  };

  if (!sesiAktif) return null;

  const isLaporan = mode === "laporan" || sesiAktif.status === "selesai";

  // ==========================================
  // TAMPILAN LAPORAN HASIL SESI
  // ==========================================
  if (isLaporan) {
    return (
      <div
        style={{
          marginTop: "20px",
          backgroundColor: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: "14px",
          padding: "22px",
          color: "#0f172a",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>
              Laporan Hasil Sesi · {sesiAktif.nama || `Sesi #${sesiAktif.id}`}
            </h3>
            <div style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
              Kode Room: <strong>{sesiAktif.kode_room || "-"}</strong> · Template:{" "}
              <strong>{sesiAktif.template || "Speed Clash"}</strong> · Status:{" "}
              <strong>{sesiAktif.status || "selesai"}</strong>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={loading}
              onClick={() => muatData(sesiAktif.id)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Refresh skor
            </button>
            <button
              type="button"
              onClick={onKembali}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#f8fafc",
                color: "#0f172a",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Tutup
            </button>
          </div>
        </div>

        {pesan && (
          <div
            style={{
              marginBottom: "14px",
              padding: "10px 14px",
              borderRadius: "8px",
              backgroundColor: "#eff6ff",
              color: "#1e3a8a",
              fontWeight: 500,
            }}
          >
            {pesan}
          </div>
        )}

        {loading ? (
          <div style={{ padding: "14px", color: "#64748b" }}>
            Memuat data peserta...
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                <th style={{ padding: "10px" }}>Peringkat</th>
                <th style={{ padding: "10px" }}>Peserta</th>
                <th style={{ padding: "10px" }}>Tim</th>
                <th style={{ padding: "10px" }}>Poin</th>
                <th style={{ padding: "10px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rankedPeserta.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "14px", color: "#64748b" }}>
                    Belum ada peserta pada sesi ini.
                  </td>
                </tr>
              ) : (
                rankedPeserta.map((p, idx) => {
                  const elim = Number(p.tereliminasi) === 1;
                  return (
                    <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "10px", fontWeight: 700 }}>#{idx + 1}</td>
                      <td style={{ padding: "10px" }}>
                        {namaSiswaMap[String(p.siswa_id)] || `Siswa #${p.siswa_id}`}
                      </td>
                      <td style={{ padding: "10px" }}>{p.tim || "-"}</td>
                      <td style={{ padding: "10px", fontWeight: 700 }}>{p.poin ?? 0}</td>
                      <td style={{ padding: "10px" }}>
                        {elim ? "Tereliminasi" : "Aktif"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  // ==========================================
  // HOST VIEW SMARTBOARD (TEMA GELAP ASALINK)
  // ==========================================
  return (
    <div
      style={{
        marginTop: "18px",
        backgroundColor: "#090e1d",
        border: "1px solid #1e293b",
        borderRadius: "16px",
        padding: "20px",
        color: "#f8fafc",
        boxShadow: "0 20px 45px rgba(2, 6, 23, 0.35)",
      }}
    >
      {/* HEADER SMARTBOARD */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "16px",
          paddingBottom: "12px",
          borderBottom: "1px solid #1e293b",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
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
          <strong style={{ fontSize: "14px" }}>ASALink Arena</strong>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>
            {sesiAktif.nama || "Speed Clash"} · {sesiAktif.mode || "Latihan"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "12px", color: "#cbd5e1" }}>
            Soal <strong>{indexSoal + 1}</strong> / {daftarSoal.length}
          </span>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "10px", color: "#94a3b8" }}>Kode room</div>
            <div
              style={{
                fontSize: "16px",
                fontWeight: 800,
                color: "#f97316",
                letterSpacing: "1.5px",
              }}
            >
              {sesiAktif.kode_room || "482 913"}
            </div>
          </div>
          <button
            type="button"
            onClick={onKembali}
            style={{
              padding: "6px 10px",
              borderRadius: "7px",
              border: "1px solid #334155",
              backgroundColor: "#131c38",
              color: "#e2e8f0",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Tutup
          </button>
        </div>
      </div>

      {pesan && (
        <div
          style={{
            marginBottom: "12px",
            padding: "8px 12px",
            borderRadius: "8px",
            backgroundColor: "rgba(37, 99, 235, 0.2)",
            color: "#bfdbfe",
            fontSize: "12px",
          }}
        >
          {pesan}
        </div>
      )}

      {/* GRID KIRI (SOAL & OPSI) + KANAN (TIMER & PERINGKAT) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.85fr) minmax(240px, 1fr)",
          gap: "16px",
          alignItems: "stretch",
        }}
      >
        {/* KOLOM KIRI */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div
            style={{
              minHeight: "190px",
              backgroundColor: "#111f4d",
              border: "1px solid #1d4ed8",
              borderRadius: "14px",
              padding: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: "24px",
                fontWeight: 700,
                lineHeight: 1.4,
                color: "#ffffff",
              }}
            >
              {soalAktif.pertanyaan}
            </h3>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "10px",
            }}
          >
            {Object.entries(soalAktif.opsi || {}).map(([huruf, teks]) => {
              const palet = OPSI_WARNA[huruf] || OPSI_WARNA.A;
              const isBenar =
                bukaJawaban &&
                String(soalAktif.jawabanBenar).toUpperCase() ===
                  String(huruf).toUpperCase();

              return (
                <div
                  key={huruf}
                  style={{
                    backgroundColor: palet.bg,
                    border: isBenar ? "3px solid #16a34a" : `1px solid ${palet.border}`,
                    borderRadius: "10px",
                    padding: "12px 14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    color: "#090d1e",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "6px",
                        backgroundColor: palet.badge,
                        color: "#ffffff",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: "12px",
                        flexShrink: 0,
                      }}
                    >
                      {huruf}
                    </span>
                    <strong style={{ fontSize: "15px" }}>{teks}</strong>
                  </div>

                  {isBenar && (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 800,
                        backgroundColor: "#16a34a",
                        color: "#ffffff",
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                    >
                      BENAR
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* KOLOM KANAN: TIMER, PAPAN PERINGKAT & TOMBOL */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div
            style={{
              backgroundColor: "#131c38",
              border: "1px solid #243256",
              borderRadius: "12px",
              padding: "14px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "11px", color: "#94a3b8" }}>Sisa waktu</div>
            <div
              style={{
                fontSize: "30px",
                fontWeight: 800,
                color: "#f97316",
                lineHeight: 1.15,
                marginTop: "2px",
              }}
            >
              {sisaDetik}
            </div>
            <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
              detik
            </div>
            <div style={{ fontSize: "11px", color: "#cbd5e1" }}>
              {Math.min(sudahMenjawab, totalPesertaTampil)} dari {totalPesertaTampil} siswa sudah menjawab
            </div>
          </div>

          <div
            style={{
              flex: 1,
              backgroundColor: "#131c38",
              border: "1px solid #243256",
              borderRadius: "12px",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <strong style={{ fontSize: "12px", color: "#e2e8f0" }}>
                  Papan peringkat
                </strong>
                <button
                  type="button"
                  onClick={() => muatData(sesiAktif.id)}
                  style={{
                    border: "none",
                    background: "none",
                    color: "#93c5fd",
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  Refresh
                </button>
              </div>

              {loading ? (
                <div style={{ fontSize: "12px", color: "#94a3b8" }}>Memuat...</div>
              ) : rankedPeserta.length === 0 ? (
                <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Belum ada skor peserta.
                </div>
              ) : (
                <div style={{ display: "grid", gap: "6px" }}>
                  {rankedPeserta.slice(0, 5).map((p, idx) => {
                    const elim = Number(p.tereliminasi) === 1;
                    return (
                      <div
                        key={p.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "12px",
                          padding: "5px 8px",
                          borderRadius: "7px",
                          backgroundColor: "#0c1326",
                          opacity: elim ? 0.55 : 1,
                        }}
                      >
                        <span>
                          <strong>{idx + 1}</strong>{" "}
                          {namaSiswaMap[String(p.siswa_id)] || `Peserta #${p.id}`}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <strong>{p.poin ?? 0}</strong>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleTambahPoin(p, 100)}
                            title="Tambah 100 poin"
                            style={{
                              padding: "1px 5px",
                              fontSize: "10px",
                              borderRadius: "4px",
                              border: "1px solid #334155",
                              backgroundColor: "#1e293b",
                              color: "#ffffff",
                              cursor: "pointer",
                            }}
                          >
                            +100
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleToggleEliminasi(p)}
                            title={elim ? "Pulihkan" : "Eliminasi"}
                            style={{
                              padding: "1px 5px",
                              fontSize: "10px",
                              borderRadius: "4px",
                              border: "1px solid #334155",
                              backgroundColor: "#1e293b",
                              color: "#fca5a5",
                              cursor: "pointer",
                            }}
                          >
                            {elim ? "Pulih" : "Elim"}
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setBukaJawaban((prev) => !prev)}
                style={{
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #334155",
                  backgroundColor: "#1e293b",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {bukaJawaban ? "Tutup jawaban" : "Buka jawaban"}
              </button>

              <button
                type="button"
                onClick={handleSoalBerikutnya}
                style={{
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#f97316",
                  color: "#090d1e",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Soal berikutnya
              </button>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleSelesaikanSesi}
              style={{
                width: "100%",
                padding: "7px 10px",
                borderRadius: "8px",
                border: "1px solid #334155",
                backgroundColor: "transparent",
                color: "#cbd5e1",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Selesaikan sesi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
