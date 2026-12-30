import { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost/asalink-arena-infc1/api";
const MAPEL_TABS = ["Semua", "Biologi", "Sejarah", "Informatika", "Matematika"];
const ENDPOINT_CANDIDATES = ["soal_list.php", "soal.php", "soal_bank.php", "bank_soal.php"];

const MAPEL_THEME = {
  Biologi: { bg: "#ecfdf5", fg: "#047857", border: "#a7f3d0", accent: "#10b981" },
  Sejarah: { bg: "#fffbeb", fg: "#b45309", border: "#fde68a", accent: "#f59e0b" },
  Informatika: { bg: "#eff6ff", fg: "#1d4ed8", border: "#bfdbfe", accent: "#3b82f6" },
  Matematika: { bg: "#fef2f2", fg: "#b91c1c", border: "#fecaca", accent: "#dc2626" },
};

function normalizeSoalItem(item, idx) {
  const opsiList = Array.isArray(item?.opsi)
    ? item.opsi
    : ["A", "B", "C", "D"]
        .map((huruf) => {
          const val = item?.["opsi" + huruf];
          return val ? { kode: huruf, label: huruf + ". " + val, teks: val } : null;
        })
        .filter(Boolean);

  return {
    ...item,
    id: item?.id ?? idx + 1,
    mapel: item?.mapel || "Umum",
    pertanyaan: item?.pertanyaan || item?.teks || item?.soal || "",
    teks: item?.teks || item?.pertanyaan || item?.soal || "",
    opsi: opsiList,
    jawabanBenar: item?.jawabanBenar || item?.kunci || item?.jawaban_benar || "",
  };
}

function extractSoalArray(json) {
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(json?.soal)) return json.soal;
  if (Array.isArray(json?.items)) return json.items;
  return null;
}

export default function DashboardSiswa({ siswa, onLogout }) {
  const [soalList, setSoalList] = useState([]);
  const [mapelAktif, setMapelAktif] = useState("Semua");
  const [jawaban, setJawaban] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusSimpan, setStatusSimpan] = useState("");
  const [sumberEndpoint, setSumberEndpoint] = useState("");

  const muatSoal = async () => {
    setLoading(true);
    setError("");
    try {
      let loaded = false;
      for (const ep of ENDPOINT_CANDIDATES) {
        try {
          const res = await fetch(`${API_BASE}/${ep}`);
          if (!res.ok) continue;
          const json = await res.json();
          const list = extractSoalArray(json);
          if (list) {
            setSoalList(list.map((item, i) => normalizeSoalItem(item, i)));
            setSumberEndpoint(ep);
            loaded = true;
            break;
          }
        } catch {
          // coba kandidat berikutnya
        }
      }
      if (!loaded) {
        setError("Gagal memuat soal dari bank soal guru. Periksa endpoint API soal.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    muatSoal();
    const timer = setInterval(() => { muatSoal(); }, 8000);
    return () => clearInterval(timer);
  }, []);

  const countByMapel = useMemo(() => {
    const map = { Semua: soalList.length };
    for (const tab of MAPEL_TABS.slice(1)) {
      map[tab] = soalList.filter(
        (s) => String(s.mapel || "").toLowerCase() === tab.toLowerCase()
      ).length;
    }
    return map;
  }, [soalList]);

  const filteredSoal = useMemo(() => {
    if (mapelAktif === "Semua") return soalList;
    return soalList.filter((s) => {
      const m = String(s.mapel || "").toLowerCase();
      if (m) return m === mapelAktif.toLowerCase();
      return false;
    });
  }, [soalList, mapelAktif]);

  const jumlahTerjawab = useMemo(
    () => Object.values(jawaban).filter((v) => String(v ?? "").trim() !== "").length,
    [jawaban]
  );

  const progressPct = soalList.length > 0 ? Math.round((jumlahTerjawab / soalList.length) * 100) : 0;

  const setNilaiJawaban = (id, val) => {
    setStatusSimpan("");
    setJawaban((prev) => ({ ...prev, [id]: val }));
  };

  const [mengirim, setMengirim] = useState(false);

  const handleSimpanSemua = async () => {
    const payload = {
      nis: nisSiswa,
      nama: namaSiswa,
      tim: timSiswa,
      jawaban: soalList.map((s, i) => {
        const id = s.id ?? i;
        return {
          soal_id: s.id ?? i,
          kuis_id: s.kuis_id ?? 1,
          jawaban: jawaban[id] ?? "",
        };
      }),
    };

    try {
      localStorage.setItem(`edugame_jawaban_${nisSiswa}`, JSON.stringify(payload));
    } catch {
      // abaikan jika storage penuh
    }

    setMengirim(true);
    setStatusSimpan("");
    try {
      const candidates = ["jawaban_peserta.php", "hasil_sesi.php"];
      let terkirim = false;

      for (const ep of candidates) {
        try {
          const res = await fetch(`${API_BASE}/${ep}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            terkirim = true;
            setStatusSimpan(`Jawaban terkirim ke dashboard guru (${ep}).`);
            break;
          }
        } catch {
          // coba endpoint berikutnya
        }
      }

      if (!terkirim) {
        setStatusSimpan(
          `Draft tersimpan lokal (${jumlahTerjawab}/${soalList.length}). Endpoint POST jawaban belum tersedia di /api.`
        );
      }
    } finally {
      setMengirim(false);
    }
  };

  const handleLogoutKlik = () => {
    if (typeof onLogout === "function") {
      onLogout();
      return;
    }
    localStorage.removeItem("edugame_siswa");
    window.location.reload();
  };

  const namaSiswa = siswa?.nama || "Siswa";
  const nisSiswa = siswa?.nis || "-";
  const timSiswa = siswa?.tim_default || siswa?.tim || "-";
  const inisial = namaSiswa
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "S";

  const handleKirimKeGuru = async () => {
    const draftPayload = {
      nis: nisSiswa,
      nama: namaSiswa,
      tim: timSiswa,
      jawaban: soalList.map((s, i) => {
        const id = s.id ?? i;
        return {
          soal_id: s.id ?? i,
          kuis_id: s.kuis_id ?? 1,
          jawaban: jawaban[id] ?? "",
        };
      }),
    };

    try {
      localStorage.setItem(`edugame_jawaban_${nisSiswa}`, JSON.stringify(draftPayload));
    } catch {}

    setMengirim(true);
    setStatusSimpan("");

    try {
      const [sesiRes, pesertaRes, siswaRes] = await Promise.all([
        fetch(`${API_BASE}/sesi_game.php`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_BASE}/peserta_sesi.php`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${API_BASE}/siswa.php`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      const sesiArr = Array.isArray(sesiRes?.data) ? sesiRes.data : [];
      const pesertaArr = Array.isArray(pesertaRes?.data) ? pesertaRes.data : [];
      const siswaArr = Array.isArray(siswaRes?.data) ? siswaRes.data : [];

      const sesiAktif =
        sesiArr.find((s) => String(s.status || "").toLowerCase() === "berlangsung") ||
        sesiArr[0];

      const siswaCocok = siswaArr.find(
        (sw) => String(sw.nis || "").trim() === String(nisSiswa || "").trim()
      );

      let pesertaCocok = pesertaArr.find(
        (p) =>
          (!sesiAktif || Number(p.sesi_id) === Number(sesiAktif.id)) &&
          ((siswaCocok && Number(p.siswa_id) === Number(siswaCocok.id)) ||
            String(p.nis || "").trim() === String(nisSiswa || "").trim())
      );

      // Jika siswa belum terdaftar di peserta_sesi untuk sesi aktif, coba join otomatis
      if (!pesertaCocok && sesiAktif?.id && siswaCocok?.id) {
        const joinRes = await fetch(`${API_BASE}/peserta_sesi.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sesi_id: Number(sesiAktif.id),
            siswa_id: Number(siswaCocok.id),
            tim: timSiswa ? String(timSiswa).trim().toUpperCase().slice(0, 1) : null,
            poin: 0,
            tereliminasi: 0,
          }),
        });
        if (joinRes.ok) {
          const joinJson = await joinRes.json().catch(() => null);
          pesertaCocok = joinJson?.data || null;
        }
      }

      const sesiId = Number(sesiAktif?.id || 0);
      const pesertaId = Number(pesertaCocok?.id || pesertaCocok?.peserta_id || 0);

      if (!sesiId || !pesertaId) {
        setStatusSimpan(
          `Tersimpan lokal (${jumlahTerjawab}/${soalList.length}). Sesi/peserta belum terdaftar di peserta_sesi.`
        );
        return;
      }

      let suksesCount = 0;
      for (let i = 0; i < soalList.length; i++) {
        const s = soalList[i];
        const id = s.id ?? i;
        const val = jawaban[id];
        if (val === undefined || val === null || String(val).trim() === "") continue;

        const opsiId =
          s.opsiIdMap && typeof s.opsiIdMap === "object"
            ? s.opsiIdMap[String(val)] ?? null
            : null;

        const res = await fetch(`${API_BASE}/jawaban_peserta.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sesi_id: sesiId,
            peserta_id: pesertaId,
            soal_id: Number(s.id ?? i + 1),
            opsi_id: opsiId,
            jawaban_teks: String(val),
          }),
        });

        if (res.ok) suksesCount++;
      }

      if (suksesCount > 0) {
        setStatusSimpan(
          `Terkirim ke DB (${suksesCount} jawaban � sesi #${sesiId}).`
        );
      } else {
        setStatusSimpan(
          `Tersimpan lokal (${jumlahTerjawab}/${soalList.length}). Gagal upsert ke jawaban_peserta.php.`
        );
      }
    } catch {
      setStatusSimpan(
        `Tersimpan lokal (${jumlahTerjawab}/${soalList.length}). Koneksi API bermasalah.`
      );
    } finally {
      setMengirim(false);
    }
  };
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#f1f5f9",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        color: "#0f172a",
      }}
    >
      {/* SIDEBAR NAVIGASI SAMPING */}
      <aside
        style={{
          width: 272,
          flexShrink: 0,
          background: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)",
          color: "#f8fafc",
          padding: "24px 18px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          height: "100vh",
          boxSizing: "border-box",
          boxShadow: "8px 0 28px -18px rgba(15, 23, 42, 0.55)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20, overflowY: "auto" }}>
          {/* Brand */}
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.1em",
                color: "#fca5a5",
                textTransform: "uppercase",
              }}
            >
              Asalink Arena
            </div>
            <div style={{ fontSize: 19, fontWeight: 800, marginTop: 2 }}>Portal Siswa</div>
          </div>

          {/* Profil Siswa */}
          <div
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 16,
              padding: 14,
              display: "flex",
              gap: 12,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: "linear-gradient(135deg, #dc2626, #f97316)",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                fontSize: 15,
                flexShrink: 0,
              }}
            >
              {inisial}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {namaSiswa}
              </div>
              <div style={{ fontSize: 12, color: "#cbd5e1", marginTop: 2 }}>NIS {nisSiswa}</div>
              <div
                style={{
                  display: "inline-block",
                  marginTop: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  background: "rgba(239,68,68,0.22)",
                  color: "#fecaca",
                  border: "1px solid rgba(248,113,113,0.4)",
                  padding: "2px 8px",
                  borderRadius: 999,
                }}
              >
                Tim {timSiswa}
              </div>
            </div>
          </div>

          {/* Progres */}
          <div
            style={{
              background: "rgba(255,255,255,0.05)",
              borderRadius: 14,
              padding: 12,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#cbd5e1" }}>
              <span>Progres Soal</span>
              <strong style={{ color: "#ffffff" }}>{progressPct}%</strong>
            </div>
            <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.14)", marginTop: 8, overflow: "hidden" }}>
              <div
                style={{
                  width: `${progressPct}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #ef4444, #fb923c)",
                  transition: "width 220ms ease",
                }}
              />
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>
              {jumlahTerjawab} dari {soalList.length} terjawab
            </div>
          </div>

          {/* Menu Mapel */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.06em", marginBottom: 8 }}>
              MATA PELAJARAN
            </div>
            <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {MAPEL_TABS.map((tab) => {
                const active = mapelAktif === tab;
                const theme = MAPEL_THEME[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMapelAktif(tab)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: 12,
                      border: active ? "1px solid rgba(248,113,113,0.5)" : "1px solid transparent",
                      background: active ? "rgba(220,38,38,0.22)" : "transparent",
                      color: active ? "#ffffff" : "#cbd5e1",
                      fontSize: 13,
                      fontWeight: active ? 700 : 500,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 999,
                          background: theme?.accent || "#f87171",
                        }}
                      />
                      {tab}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        padding: "2px 7px",
                        borderRadius: 999,
                        background: active ? "#dc2626" : "rgba(255,255,255,0.1)",
                        color: "#ffffff",
                        fontWeight: 700,
                      }}
                    >
                      {countByMapel[tab] ?? 0}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tombol Aksi Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <button
            type="button"
            onClick={muatSoal}
            disabled={loading}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {loading ? "Memuat..." : "Refresh Soal"}
          </button>
          <button
            type="button"
            onClick={handleLogoutKlik}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 12,
              border: "none",
              background: "#dc2626",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Logout Siswa
          </button>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <main style={{ flex: 1, minWidth: 0, padding: "28px 28px 98px" }}>
        <div style={{ maxWidth: 940, margin: "0 auto" }}>
          {/* Top Bar */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#dc2626" }}>
                BANK SOAL AKTIF {sumberEndpoint ? `· ${sumberEndpoint}` : ""}
              </div>
              <h1 style={{ margin: "2px 0 0", fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>
                {mapelAktif === "Semua" ? "Semua Latihan Soal" : `Latihan ${mapelAktif}`}
              </h1>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              {[
                { label: "Ditampilkan", val: filteredSoal.length },
                { label: "Terjawab", val: jumlahTerjawab },
                { label: "Sisa", val: Math.max(0, soalList.length - jumlahTerjawab) },
              ].map((st) => (
                <div
                  key={st.label}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    padding: "8px 14px",
                    minWidth: 84,
                  }}
                >
                  <div style={{ fontSize: 11, color: "#64748b" }}>{st.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>{st.val}</div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#991b1b",
                borderRadius: 14,
                padding: "12px 16px",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          {/* Kartu Soal */}
          <div style={{ display: "grid", gap: 14 }}>
            {filteredSoal.length === 0 && !loading ? (
              <div
                style={{
                  background: "#ffffff",
                  border: "1px dashed #cbd5e1",
                  borderRadius: 18,
                  padding: 36,
                  textAlign: "center",
                  color: "#64748b",
                  fontSize: 14,
                }}
              >
                Belum ada soal untuk kategori <strong>{mapelAktif}</strong>.
              </div>
            ) : (
              filteredSoal.map((s, i) => {
                const id = s.id ?? i;
                const mapel = s.mapel || (s.kuis_id ? `Kuis #${s.kuis_id}` : "Umum");
                const theme = MAPEL_THEME[mapel] || {
                  bg: "#f1f5f9",
                  fg: "#334155",
                  border: "#cbd5e1",
                  accent: "#64748b",
                };
                let rawOpsi = s.opsi;
                if (typeof rawOpsi === "string") {
                  try { rawOpsi = JSON.parse(rawOpsi); } catch { rawOpsi = null; }
                }
                const opsi = Array.isArray(rawOpsi)
                  ? rawOpsi
                  : [s.opsi_a, s.opsi_b, s.opsi_c, s.opsi_d].filter(Boolean);
                const nilai = jawaban[id] ?? "";

                return (
                  <article
                    key={id}
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderLeft: `5px solid ${theme.accent}`,
                      borderRadius: 16,
                      padding: "18px 22px",
                      boxShadow: "0 8px 24px -18px rgba(15, 23, 42, 0.35)",
                    }}
                  >
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
                      <span style={{ fontWeight: 800, fontSize: 13, color: "#0f172a" }}>#{i + 1}</span>
                      <span
                        style={{
                          background: theme.bg,
                          color: theme.fg,
                          border: `1px solid ${theme.border}`,
                          padding: "3px 10px",
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {mapel}
                      </span>
                      {s.bab && <span style={{ fontSize: 12, color: "#64748b" }}>{s.bab}</span>}
                      {s.kesulitan && (
                        <span
                          style={{
                            marginLeft: "auto",
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#475569",
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            padding: "3px 9px",
                            borderRadius: 999,
                          }}
                        >
                          {s.kesulitan}
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.5, marginBottom: 14, color: "#0f172a" }}>
                      {s.teks || s.pertanyaan || s.soal || "(Tanpa teks pertanyaan)"}
                    </div>

                    {opsi.length > 0 ? (
                      <div style={{ display: "grid", gap: 8 }}>
                        {opsi.map((opt, idx) => {
                          const label = typeof opt === "string" ? opt : opt?.teks || opt?.label || "";
                          const huruf = ["A", "B", "C", "D", "E"][idx] || String(idx + 1);
                          const terpilih = nilai === huruf;
                          return (
                            <label
                              key={huruf}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                padding: "10px 14px",
                                borderRadius: 12,
                                border: terpilih ? "1.5px solid #dc2626" : "1px solid #e2e8f0",
                                background: terpilih ? "#fef2f2" : "#f8fafc",
                                cursor: "pointer",
                                fontSize: 14,
                                fontWeight: terpilih ? 700 : 500,
                              }}
                            >
                              <input
                                type="radio"
                                name={`soal-${id}`}
                                checked={terpilih}
                                onChange={() => setNilaiJawaban(id, huruf)}
                                style={{ accentColor: "#dc2626" }}
                              />
                              <span>
                                <strong>{huruf}.</strong> {label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={nilai}
                        onChange={(e) => setNilaiJawaban(id, e.target.value)}
                        placeholder="Tulis jawaban..."
                        style={{
                          width: "100%",
                          boxSizing: "border-box",
                          padding: "11px 14px",
                          borderRadius: 12,
                          border: "1px solid #cbd5e1",
                          fontSize: 14,
                          background: "#f8fafc",
                          outline: "none",
                        }}
                      />
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <div
          data-testid="bottom-submit-bar"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            paddingLeft: 288,
            paddingRight: 24,
            paddingTop: 12,
            paddingBottom: 12,
            background: "#ffffff",
            borderTop: "1px solid #cbd5e1",
            boxShadow: "0 -6px 20px rgba(15, 23, 42, 0.08)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 940,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 13, color: statusSimpan ? "#047857" : "#0f172a", fontWeight: 600 }}>
              {statusSimpan || `${jumlahTerjawab} jawaban siap dikirim`}
            </div>
            <button
              type="button"
              onClick={handleKirimKeGuru}
              disabled={mengirim}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 140,
                background: "#dc2626",
                color: "#ffffff",
                border: "2px solid #991b1b",
                borderRadius: 12,
                padding: "10px 18px",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                opacity: mengirim ? 0.7 : 1,
                flexShrink: 0,
              }}
            >
              {mengirim ? "Mengirim..." : "Kirim Jawaban"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
