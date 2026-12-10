import React, { useEffect, useMemo, useState } from "react";
import {
  pesertaSesiService,
  sesiGameService,
  siswaService,
} from "../services/edugameService";

const darkStyle = {
  color: "#0f172a",
  WebkitTextFillColor: "#0f172a",
  background: "none",
};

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

export default function SmartboardLaporanSesi({
  sesi,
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

  useEffect(() => {
    setSesiAktif(sesi || null);
  }, [sesi]);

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

  const namaSiswaMap = useMemo(() => {
    const map = {};
    siswaList.forEach((s) => {
      map[String(s.id)] = s.nama || s.nama_siswa || `Siswa #${s.id}`;
    });
    return map;
  }, [siswaList]);

  const rankedPeserta = useMemo(() => {
    return [...pesertaList].sort((a, b) => (Number(b.poin) || 0) - (Number(a.poin) || 0));
  }, [pesertaList]);

  const handleTambahPoin = async (peserta, delta = 100) => {
    if (!pesiIdValid(sesiAktif) || saving) return;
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
    if (!pesiIdValid(sesiAktif) || saving) return;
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

  const handleSelesaikanSesi = async () => {
    if (!pesiIdValid(sesiAktif) || saving) return;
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

  return (
    <div
      style={{
        marginTop: "20px",
        backgroundColor: "#ffffff",
        border: "1px solid #cbd5e1",
        borderRadius: "14px",
        padding: "20px",
        ...darkStyle,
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
          <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 700, ...darkStyle }}>
            {isLaporan ? "Laporan Hasil Sesi" : "Smartboard Sesi Berlangsung"} · {sesiAktif.nama}
          </h3>
          <div style={{ fontSize: "14px", color: "#475569", marginTop: "4px" }}>
            Kode Room: <strong>{sesiAktif.kode_room}</strong> · Template:{" "}
            <strong>{sesiAktif.template}</strong> · Mode: <strong>{sesiAktif.mode}</strong> · Status:{" "}
            <strong>{sesiAktif.status}</strong>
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
              cursor: "pointer",
              fontWeight: 600,
              ...darkStyle,
            }}
          >
            Refresh skor
          </button>

          {sesiAktif.status !== "selesai" && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSelesaikanSesi}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#0f172a",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Selesaikan sesi
            </button>
          )}

          <button
            type="button"
            onClick={onKembali}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              backgroundColor: "#f8fafc",
              cursor: "pointer",
              fontWeight: 600,
              ...darkStyle,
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
        <div style={{ padding: "14px", color: "#64748b" }}>Memuat data peserta...</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
              <th style={{ padding: "10px" }}>Peringkat</th>
              <th style={{ padding: "10px" }}>Peserta</th>
              <th style={{ padding: "10px" }}>Tim</th>
              <th style={{ padding: "10px" }}>Poin</th>
              <th style={{ padding: "10px" }}>Status</th>
              {!isLaporan && <th style={{ padding: "10px" }}>Aksi Smartboard</th>}
            </tr>
          </thead>
          <tbody>
            {rankedPeserta.length === 0 ? (
              <tr>
                <td colSpan={isLaporan ? 5 : 6} style={{ padding: "14px", color: "#64748b" }}>
                  Belum ada peserta pada sesi ini.
                </td>
              </tr>
            ) : (
              rankedPeserta.map((p, idx) => {
                const elim = Number(p.tereliminasi) === 1;
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "10px", fontWeight: 700, ...darkStyle }}>#{idx + 1}</td>
                    <td style={{ padding: "10px", ...darkStyle }}>
                      {namaSiswaMap[String(p.siswa_id)] || `Siswa #${p.siswa_id}`}
                    </td>
                    <td style={{ padding: "10px", ...darkStyle }}>{p.tim || "-"}</td>
                    <td style={{ padding: "10px", fontWeight: 700, ...darkStyle }}>{p.poin ?? 0}</td>
                    <td style={{ padding: "10px", ...darkStyle }}>
                      {elim ? "Tereliminasi" : "Aktif"}
                    </td>
                    {!isLaporan && (
                      <td style={{ padding: "10px", display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleTambahPoin(p, 100)}
                        >
                          +100 Poin
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleEliminasi(p)}
                        >
                          {elim ? "Pulihkan" : "Eliminasi"}
                        </button>
                      </td>
                    )}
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

function pesiIdValid(sesi) {
  return Boolean(sesi && sesi.id);
}
