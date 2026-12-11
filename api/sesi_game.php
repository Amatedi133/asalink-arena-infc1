import React, { useEffect, useMemo, useState } from "react";
import {
  sesiGameService,
  pesertaSesiService,
  kelasService,
  kuisService,
  siswaService,
} from "../services/edugameService";

const TEMPLATE_OPTIONS = [
  {
    key: "speed_clash",
    nama: "Speed Clash",
    badge: "MVP",
    badgeBg: "#ffedd5",
    badgeColor: "#c2410c",
    deskripsi:
      "Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.",
    tag: "C1-C2 · individu",
    disabled: false,
  },
  {
    key: "rebut_sawah",
    nama: "Territory Grid",
    badge: "Bonus",
    badgeBg: "#fef3c7",
    badgeColor: "#b45309",
    deskripsi:
      "Tim merebut petak papan di smartboard. Petak sulit bernilai lebih tinggi.",
    tag: "C2-C3 · tim",
    disabled: false,
  },
  {
    key: "coin_wager",
    nama: "Coin Wager",
    badge: "Semester depan",
    badgeBg: "#f1f5f9",
    badgeColor: "#64748b",
    deskripsi:
      "Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.",
    tag: "C4-C5 · metakognisi",
    disabled: true,
  },
];

const TEMPLATE_LABEL = {
  speed_clash: "Speed Clash",
  rebut_sawah: "Territory Grid",
};

const MODE_LABEL = {
  latihan: "Latihan",
  arena: "Arena",
};

const STATUS_LABEL = {
  draf: "Draf",
  terjadwal: "Terjadwal",
  berlangsung: "Berlangsung",
  selesai: "Selesai",
};

function badgeTemplateStyle(tpl) {
  if (tpl === "speed_clash" || tpl === "Speed Clash") {
    return { backgroundColor: "#ffedd5", color: "#c2410c" };
  }
  return { backgroundColor: "#dcfce7", color: "#15803d" };
}

function badgeStatusStyle(st) {
  const key = String(st || "").toLowerCase();
  if (key === "berlangsung") {
    return { backgroundColor: "#dcfce7", color: "#15803d" };
  }
  if (key === "terjadwal") {
    return { backgroundColor: "#e0e7ff", color: "#3730a3" };
  }
  if (key === "selesai") {
    return { backgroundColor: "#f1f5f9", color: "#475569" };
  }
  return { backgroundColor: "#ffedd5", color: "#c2410c" };
}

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

const darkTextStyle = {
  color: "#0f172a",
  WebkitTextFillColor: "#0f172a",
  background: "none",
};

export default function SesiGame({
  guruId = 1,
  onBukaSmartboard = () => {},
  onLihatLaporan = () => {},
}) {
  // ==========================================
  // 1. STATE DATA DARI MYSQL
  // ==========================================
  const [sesiList, setSesiList] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [kuisList, setKuisList] = useState([]);
  const [siswaList, setSiswaList] = useState([]);

  const [viewMode, setViewMode] = useState("daftar");
  const [editingId, setEditingId] = useState(null);
  const [filterTab, setFilterTab] = useState("Semua");
  const [roomSearch, setRoomSearch] = useState("");

  // ==========================================
  // 2. STATE FORM SESI
  // ==========================================
  const [judulForm, setJudulForm] = useState("");
  const [kelasForm, setKelasForm] = useState("XI IPA 2");
  const [kelasIdForm, setKelasIdForm] = useState("1");
  const [babForm, setBabForm] = useState("Bab 3 · Barisan dan deret");
  const [kuisIdForm, setKuisIdForm] = useState("1");
  const [jumlahSoalForm, setJumlahSoalForm] = useState("10");
  const [templateForm, setTemplateForm] = useState("speed_clash");
  const [modeForm, setModeForm] = useState("latihan");
  const [statusForm, setStatusForm] = useState("berlangsung");
  const [jadwalForm, setJadwalForm] = useState("");

  // ==========================================
  // 3. STATE LOBBY PESERTA, MODAL & STATUS
  // ==========================================
  const [activeLobbySesi, setActiveLobbySesi] = useState(null);
  const [pesertaList, setPesertaList] = useState([]);
  const [siswaIdJoin, setSiswaIdJoin] = useState("1");
  const [timJoin, setTimJoin] = useState("");
  const [smartboardModal, setSmartboardModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // ==========================================
  // 4. LOAD DATA DARI BACKEND PHP / MYSQL
  // ==========================================
  const muatSesiDariDb = async () => {
    setLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await sesiGameService.getAll();
      setSesiList(extractList(res));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal memuat data sesi dari database.",
      });
    } finally {
      setLoading(false);
    }
  };

  const muatMasterData = async () => {
    const [kls, qz, sw] = await Promise.allSettled([
      kelasService.getAll(),
      kuisService.getAll(),
      siswaService.getAll(),
    ]);

    if (kls.status === "fulfilled") {
      const rows = extractList(kls.value);
      setKelasList(rows);
      if (rows[0]?.id) {
        setKelasIdForm(String(rows[0].id));
        setKelasForm(rows[0].nama_kelas || rows[0].nama || "XI IPA 2");
      }
    }
    if (qz.status === "fulfilled") {
      const rows = extractList(qz.value);
      setKuisList(rows);
      if (rows[0]?.id) {
        setKuisIdForm(String(rows[0].id));
      }
    }
    if (sw.status === "fulfilled") {
      const rows = extractList(sw.value);
      setSiswaList(rows);
      if (rows[0]?.id) {
        setSiswaIdJoin(String(rows[0].id));
      }
    }
  };

  const muatPesertaSesi = async (sesiId) => {
    if (!sesiId) return;
    try {
      const res = await pesertaSesiService.getBySesi(sesiId);
      setPesertaList(extractList(res));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal memuat peserta sesi.",
      });
    }
  };

  useEffect(() => {
    muatMasterData();
    muatSesiDariDb();
  }, []);

  // ==========================================
  // 5. LOOKUP & STATISTIK RINGKASAN
  // ==========================================
  const kelasMap = useMemo(() => {
    const map = {};
    kelasList.forEach((k) => {
      map[String(k.id)] = k.nama_kelas || k.nama || `Kelas #${k.id}`;
    });
    return map;
  }, [kelasList]);

  const kuisMap = useMemo(() => {
    const map = {};
    kuisList.forEach((q) => {
      map[String(q.id)] = q.judul || q.nama || `Kuis #${q.id}`;
    });
    return map;
  }, [kuisList]);

  const siswaMap = useMemo(() => {
    const map = {};
    siswaList.forEach((s) => {
      map[String(s.id)] = s.nama || s.nama_siswa || `Siswa #${s.id}`;
    });
    return map;
  }, [siswaList]);

  const counts = useMemo(() => {
    return {
      semua: sesiList.length,
      berlangsung: sesiList.filter((s) => s.status === "berlangsung").length,
      terjadwal: sesiList.filter((s) => s.status === "terjadwal").length,
      selesai: sesiList.filter((s) => s.status === "selesai").length,
      draf: sesiList.filter((s) => s.status === "draf").length,
    };
  }, [sesiList]);

  const filteredSesi = useMemo(() => {
    const mapTab = {
      Semua: null,
      Berlangsung: "berlangsung",
      Terjadwal: "terjadwal",
      Selesai: "selesai",
      Draf: "draf",
    };
    const targetStatus = mapTab[filterTab] ?? null;

    return sesiList.filter((item) => {
      if (targetStatus && item.status !== targetStatus) return false;
      if (roomSearch.trim()) {
        const q = roomSearch.trim().toLowerCase();
        const kode = String(item.kode_room || "").toLowerCase();
        const nama = String(item.nama || "").toLowerCase();
        return kode.includes(q) || nama.includes(q);
      }
      return true;
    });
  }, [sesiList, filterTab, roomSearch]);

  // ==========================================
  // 6. HANDLER FORM & CRUD SESI
  // ==========================================
  const resetForm = () => {
    setEditingId(null);
    setJudulForm("");
    setKelasForm(kelasList[0]?.nama_kelas || kelasList[0]?.nama || "XI IPA 2");
    setKelasIdForm(kelasList[0]?.id ? String(kelasList[0].id) : "1");
    setBabForm("Bab 3 · Barisan dan deret");
    setKuisIdForm(kuisList[0]?.id ? String(kuisList[0].id) : "1");
    setJumlahSoalForm("10");
    setTemplateForm("speed_clash");
    setModeForm("latihan");
    setStatusForm("berlangsung");
    setJadwalForm("");
  };

  const bukaFormBuat = () => {
    resetForm();
    setViewMode("form");
    setFeedback({ type: "", text: "" });
  };

  const bukaFormEdit = (sesi) => {
    setEditingId(sesi.id);
    setJudulForm(sesi.nama || "");
    setKelasIdForm(sesi.kelas_id ? String(sesi.kelas_id) : "1");
    setKelasForm(kelasMap[String(sesi.kelas_id)] || "XI IPA 2");
    setKuisIdForm(sesi.kuis_id ? String(sesi.kuis_id) : "1");
    setTemplateForm(sesi.template || "speed_clash");
    setModeForm(sesi.mode || "latihan");
    setStatusForm(sesi.status || "terjadwal");
    setJadwalForm(sesi.jadwal ? String(sesi.jadwal).slice(0, 16) : "");
    setViewMode("form");
    setFeedback({ type: "", text: "" });
  };

  const handleSimpanDanTampilkan = async (e) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    setFeedback({ type: "", text: "" });

    const nowSql = new Date().toISOString().slice(0, 19).replace("T", " ");
    const labelKelas = kelasMap[String(kelasIdForm)] || kelasForm || "XI IPA 2";
    const namaFinal = judulForm.trim() || `${babForm} · ${labelKelas}`;
    const statusFinal = editingId ? statusForm : "berlangsung";

    const payload = {
      guru_id: Number(guruId || 1),
      kuis_id: Number(kuisIdForm) || 1,
      kelas_id: Number(kelasIdForm) || 1,
      nama: namaFinal,
      template: templateForm === "rebut_sawah" ? "rebut_sawah" : "speed_clash",
      mode: modeForm === "arena" ? "arena" : "latihan",
      status: statusFinal,
      jadwal: jadwalForm ? jadwalForm : null,
      ...(statusFinal === "berlangsung" ? { mulai_at: nowSql } : {}),
    };

    try {
      const res = editingId
        ? await sesiGameService.update(editingId, payload)
        : await sesiGameService.create(payload);

      const saved = extractItem(res);
      const sesiObj = saved?.data || saved;

      setEditingId(null);
      setViewMode("daftar");
      await muatSesiDariDb();

      if (sesiObj && statusFinal === "berlangsung") {
        setSmartboardModal(sesiObj);
        onBukaSmartboard(sesiObj);
      }

      setFeedback({
        type: "success",
        text: editingId
          ? "Perubahan sesi berhasil disimpan ke database."
          : "Sesi baru berhasil disimpan ke database.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal menyimpan sesi ke database.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDuplikat = async (sesi) => {
    if (saving) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await sesiGameService.create({
        guru_id: Number(sesi.guru_id) || Number(guruId || 1),
        kuis_id: Number(sesi.kuis_id) || 1,
        kelas_id: Number(sesi.kelas_id) || 1,
        nama: `${sesi.nama} (Salinan)`,
        template: sesi.template || "speed_clash",
        mode: sesi.mode || "latihan",
        status: "draf",
        jadwal: sesi.jadwal || null,
      });
      setFeedback({ type: "success", text: "Sesi berhasil diduplikasi." });
      await muatSesiDariDb();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal menduplikasi sesi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleHapus = async (id) => {
    if (saving) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await sesiGameService.remove(id);
      if (activeLobbySesi?.id === id) {
        setActiveLobbySesi(null);
        setPesertaList([]);
      }
      if (editingId === id) {
        resetForm();
      }
      setFeedback({ type: "success", text: "Sesi berhasil dihapus." });
      await muatSesiDariDb();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal menghapus sesi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleMulaiSekarang = async (id) => {
    if (saving) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    const nowSql = new Date().toISOString().slice(0, 19).replace("T", " ");
    try {
      const res = await sesiGameService.update(id, {
        status: "berlangsung",
        mulai_at: nowSql,
      });
      const updated = extractItem(res);
      if (activeLobbySesi?.id === id && updated) {
        setActiveLobbySesi(updated);
      }
      setFeedback({ type: "success", text: "Sesi dimulai (Berlangsung)." });
      await muatSesiDariDb();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal memulai sesi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSelesaiSekarang = async (id) => {
    if (saving) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    const nowSql = new Date().toISOString().slice(0, 19).replace("T", " ");
    try {
      const res = await sesiGameService.update(id, {
        status: "selesai",
        selesai_at: nowSql,
      });
      const updated = extractItem(res);
      if (activeLobbySesi?.id === id && updated) {
        setActiveLobbySesi(updated);
      }
      setFeedback({ type: "success", text: "Sesi selesai." });
      await muatSesiDariDb();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal menyelesaikan sesi.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // 7. HANDLER PESERTA SESI (`peserta_sesi`)
  // ==========================================
  const handleBukaLobby = async (sesi) => {
    setActiveLobbySesi(sesi);
    setViewMode("lobby");
    await muatPesertaSesi(sesi.id);
  };

  const handleTambahPeserta = async (e) => {
    e.preventDefault();
    if (!activeLobbySesi?.id || !siswaIdJoin || saving) return;
    setSaving(true);
    try {
      await pesertaSesiService.join({
        sesi_id: Number(activeLobbySesi.id),
        siswa_id: Number(siswaIdJoin),
        tim: timJoin ? timJoin.trim().toUpperCase().slice(0, 1) : null,
        poin: 0,
        tereliminasi: 0,
      });
      setTimJoin("");
      await muatPesertaSesi(activeLobbySesi.id);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal menambahkan peserta.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUbahPoinPeserta = async (peserta, delta = 100) => {
    if (saving) return;
    setSaving(true);
    try {
      await pesertaSesiService.update(peserta.id, { tambah_poin: delta });
      await muatPesertaSesi(activeLobbySesi.id);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal mengubah poin peserta.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEliminasi = async (peserta) => {
    if (saving) return;
    setSaving(true);
    try {
      await pesertaSesiService.update(peserta.id, {
        tereliminasi: Number(peserta.tereliminasi) === 1 ? 0 : 1,
      });
      await muatPesertaSesi(activeLobbySesi.id);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal mengubah status eliminasi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleHapusPeserta = async (pesertaId) => {
    if (saving) return;
    setSaving(true);
    try {
      await pesertaSesiService.remove(pesertaId);
      await muatPesertaSesi(activeLobbySesi.id);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal menghapus peserta.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // 8. RENDER UI
  // ==========================================
  return (
    <div style={{ padding: "24px", ...darkTextStyle }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "28px",
              fontWeight: 700,
              ...darkTextStyle,
            }}
          >
            {viewMode === "form" ? "Buat sesi game" : "Sesi game"}
          </h2>
          <p style={{ margin: "6px 0 0", color: "#475569" }}>
            {viewMode === "form"
              ? "Atur materi, template game, dan mode permainan lalu tampilkan di smartboard."
              : "Sesi = kuis + template game + kelas + jadwal. Buka sesi di smartboard saat pelajaran dimulai."}
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          {viewMode !== "daftar" && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                setViewMode("daftar");
              }}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                cursor: "pointer",
                fontWeight: 600,
                ...darkTextStyle,
              }}
            >
              ← Kembali ke daftar sesi
            </button>
          )}
          {viewMode === "daftar" && (
            <button
              type="button"
              onClick={bukaFormBuat}
              style={{
                padding: "10px 18px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#2563eb",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              + Buat sesi
            </button>
          )}
        </div>
      </div>

      {/* NOTIFIKASI */}
      {feedback.text && (
        <div
          role="alert"
          style={{
            marginBottom: "16px",
            padding: "12px 16px",
            borderRadius: "10px",
            backgroundColor: feedback.type === "error" ? "#fee2e2" : "#dcfce7",
            color: feedback.type === "error" ? "#991b1b" : "#166534",
            fontWeight: 500,
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* KARTU RINGKASAN */}
      {viewMode === "daftar" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "18px 20px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: "#dcfce7",
                color: "#15803d",
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
              }}
            >
              {counts.berlangsung}
            </div>
            <div>
              <div style={{ fontWeight: 700, ...darkTextStyle }}>Berlangsung</div>
              <div style={{ fontSize: "13px", color: "#64748b" }}>
                Sedang dimainkan
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "18px 20px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: "#e0e7ff",
                color: "#3730a3",
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
              }}
            >
              {counts.terjadwal}
            </div>
            <div>
              <div style={{ fontWeight: 700, ...darkTextStyle }}>Terjadwal</div>
              <div style={{ fontSize: "13px", color: "#64748b" }}>
                Minggu ini
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "18px 20px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: "#ffedd5",
                color: "#c2410c",
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
              }}
            >
              {counts.draf}
            </div>
            <div>
              <div style={{ fontWeight: 700, ...darkTextStyle }}>Draf</div>
              <div style={{ fontSize: "13px", color: "#64748b" }}>
                Belum lengkap
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE FORM BUAT / EDIT */}
      {viewMode === "form" && (
        <form
          onSubmit={handleSimpanDanTampilkan}
          style={{ display: "grid", gap: "18px", marginBottom: "24px" }}
        >
          {/* 1. PILIH MATERI */}
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "20px",
            }}
          >
            <h3 style={{ margin: "0 0 14px", textAlign: "center", ...darkTextStyle }}>
              1 · Pilih materi
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    textAlign: "center",
                    ...darkTextStyle,
                  }}
                >
                  Kelas
                </label>
                {kelasList.length > 0 ? (
                  <select
                    value={kelasIdForm}
                    onChange={(e) => {
                      const idVal = e.target.value;
                      setKelasIdForm(idVal);
                      setKelasForm(kelasMap[idVal] || "XI IPA 2");
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      ...darkTextStyle,
                    }}
                  >
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama_kelas || k.nama || `Kelas #${k.id}`}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={kelasForm}
                    onChange={(e) => setKelasForm(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      ...darkTextStyle,
                    }}
                  >
                    <option value="XI IPA 2">XI IPA 2</option>
                    <option value="X IPA 1">X IPA 1</option>
                    <option value="XI IPA 1">XI IPA 1</option>
                  </select>
                )}
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    textAlign: "center",
                    ...darkTextStyle,
                  }}
                >
                  Bab
                </label>
                <select
                  value={babForm}
                  onChange={(e) => setBabForm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    ...darkTextStyle,
                  }}
                >
                  <option value="Bab 3 · Barisan dan deret">
                    Bab 3 · Barisan dan deret
                  </option>
                  <option value="Bab 2 · Fungsi">Bab 2 · Fungsi</option>
                  <option value="Bab 1 · Eksponen dan logaritma">
                    Bab 1 · Eksponen dan logaritma
                  </option>
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    textAlign: "center",
                    ...darkTextStyle,
                  }}
                >
                  Jumlah soal
                </label>
                <input
                  type="number"
                  min={1}
                  value={jumlahSoalForm}
                  onChange={(e) => setJumlahSoalForm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    ...darkTextStyle,
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    ...darkTextStyle,
                  }}
                >
                  Judul Sesi (Opsional)
                </label>
                <input
                  type="text"
                  value={judulForm}
                  onChange={(e) => setJudulForm(e.target.value)}
                  placeholder={`${babForm} · ${kelasMap[String(kelasIdForm)] || kelasForm}`}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    ...darkTextStyle,
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    ...darkTextStyle,
                  }}
                >
                  Kuis
                </label>
                {kuisList.length > 0 ? (
                  <select
                    value={kuisIdForm}
                    onChange={(e) => setKuisIdForm(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      ...darkTextStyle,
                    }}
                  >
                    {kuisList.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.judul || q.nama || `Kuis #${q.id}`}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    min={1}
                    value={kuisIdForm}
                    onChange={(e) => setKuisIdForm(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      ...darkTextStyle,
                    }}
                  />
                )}
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "6px",
                    ...darkTextStyle,
                  }}
                >
                  Jadwal (Opsional)
                </label>
                <input
                  type="datetime-local"
                  value={jadwalForm}
                  onChange={(e) => setJadwalForm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    ...darkTextStyle,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 2. PILIH TEMPLATE GAME */}
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "20px",
            }}
          >
            <h3 style={{ margin: "0 0 14px", textAlign: "center", ...darkTextStyle }}>
              2 · Pilih template game
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "16px",
              }}
            >
              {TEMPLATE_OPTIONS.map((tpl) => {
                const aktif = templateForm === tpl.key;
                return (
                  <button
                    key={tpl.key}
                    type="button"
                    disabled={tpl.disabled}
                    onClick={() => setTemplateForm(tpl.key)}
                    style={{
                      textAlign: "left",
                      padding: "18px",
                      borderRadius: "14px",
                      border: aktif ? "2px solid #2563eb" : "1px solid #e2e8f0",
                      backgroundColor: tpl.disabled ? "#f8fafc" : "#ffffff",
                      opacity: tpl.disabled ? 0.75 : 1,
                      cursor: tpl.disabled ? "not-allowed" : "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px",
                      }}
                    >
                      <strong
                        style={{
                          fontSize: "16px",
                          color: tpl.disabled ? "#94a3b8" : "#0f172a",
                          WebkitTextFillColor: tpl.disabled ? "#94a3b8" : "#0f172a",
                        }}
                      >
                        {tpl.nama}
                      </strong>
                      <span
                        style={{
                          backgroundColor: tpl.badgeBg,
                          color: tpl.badgeColor,
                          WebkitTextFillColor: tpl.badgeColor,
                          padding: "3px 9px",
                          borderRadius: "999px",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      >
                        {tpl.badge}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: "0 0 10px",
                        color: tpl.disabled ? "#94a3b8" : "#475569",
                        fontSize: "14px",
                      }}
                    >
                      {tpl.deskripsi}
                    </p>
                    <small
                      style={{
                        color: tpl.disabled ? "#a5b4fc" : "#4f46e5",
                        fontWeight: 600,
                      }}
                    >
                      {tpl.tag}
                    </small>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. MODE PERMAINAN */}
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "20px",
            }}
          >
            <h3 style={{ margin: "0 0 14px", textAlign: "center", ...darkTextStyle }}>
              3 · Mode permainan
            </h3>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setModeForm("latihan")}
                style={{
                  padding: "12px 18px",
                  borderRadius: "10px",
                  border: modeForm === "latihan" ? "none" : "1px solid #cbd5e1",
                  backgroundColor: modeForm === "latihan" ? "#4f46e5" : "#ffffff",
                  color: modeForm === "latihan" ? "#ffffff" : "#0f172a",
                  WebkitTextFillColor: modeForm === "latihan" ? "#ffffff" : "#0f172a",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Latihan · semua siswa main sampai akhir
              </button>

              <button
                type="button"
                onClick={() => setModeForm("arena")}
                style={{
                  padding: "12px 18px",
                  borderRadius: "10px",
                  border: modeForm === "arena" ? "none" : "1px solid #cbd5e1",
                  backgroundColor: modeForm === "arena" ? "#4f46e5" : "#ffffff",
                  color: modeForm === "arena" ? "#ffffff" : "#0f172a",
                  WebkitTextFillColor: modeForm === "arena" ? "#ffffff" : "#0f172a",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Arena · eliminasi + revival
              </button>
            </div>
          </div>

          {/* BOTTOM BAR */}
          <div
            style={{
              backgroundColor: "#0f172a",
              color: "#ffffff",
              WebkitTextFillColor: "#ffffff",
              borderRadius: "14px",
              padding: "16px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>
              Siap:{" "}
              <strong style={{ color: "#60a5fa", WebkitTextFillColor: "#60a5fa" }}>
                {TEMPLATE_LABEL[templateForm] || "Speed Clash"}
              </strong>{" "}
              · mode{" "}
              <strong style={{ color: "#60a5fa", WebkitTextFillColor: "#60a5fa" }}>
                {MODE_LABEL[modeForm] || "Latihan"}
              </strong>{" "}
              ·{" "}
              <strong style={{ color: "#60a5fa", WebkitTextFillColor: "#60a5fa" }}>
                {jumlahSoalForm || 10} soal
              </strong>{" "}
              {babForm.split(" · ")[0]}
            </div>

            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "10px 18px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#ea580c",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {saving ? "Menyimpan..." : "Tampilkan di smartboard"}
            </button>
          </div>
        </form>
      )}

      {/* MODE LOBBY PESERTA SESI */}
      {viewMode === "lobby" && activeLobbySesi && (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "20px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ marginTop: 0, ...darkTextStyle }}>
            Lobby Sesi: {activeLobbySesi.nama} · Kode Room{" "}
            <strong>{activeLobbySesi.kode_room}</strong>
          </h3>

          <form
            onSubmit={handleTambahPeserta}
            style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "16px" }}
          >
            {siswaList.length > 0 ? (
              <select
                value={siswaIdJoin}
                onChange={(e) => setSiswaIdJoin(e.target.value)}
                required
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  ...darkTextStyle,
                }}
              >
                {siswaList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama || s.nama_siswa || `Siswa #${s.id}`}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min={1}
                value={siswaIdJoin}
                onChange={(e) => setSiswaIdJoin(e.target.value)}
                placeholder="Siswa ID"
                required
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  ...darkTextStyle,
                }}
              />
            )}

            <input
              type="text"
              maxLength={1}
              value={timJoin}
              onChange={(e) => setTimJoin(e.target.value.toUpperCase())}
              placeholder="Tim (A/B)"
              style={{
                width: "90px",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                ...darkTextStyle,
              }}
            />

            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#16a34a",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              + Tambah peserta
            </button>
          </form>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                <th style={{ padding: "10px" }}>Siswa</th>
                <th style={{ padding: "10px" }}>Tim</th>
                <th style={{ padding: "10px" }}>Poin</th>
                <th style={{ padding: "10px" }}>Eliminasi</th>
                <th style={{ padding: "10px" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pesertaList.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "14px", color: "#64748b" }}>
                    Belum ada peserta terdaftar pada sesi ini.
                  </td>
                </tr>
              ) : (
                pesertaList.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "10px", ...darkTextStyle }}>
                      {siswaMap[String(p.siswa_id)] || `Siswa #${p.siswa_id}`}
                    </td>
                    <td style={{ padding: "10px", ...darkTextStyle }}>{p.tim || "-"}</td>
                    <td style={{ padding: "10px", fontWeight: 700, ...darkTextStyle }}>
                      {p.poin ?? 0}
                    </td>
                    <td style={{ padding: "10px", ...darkTextStyle }}>
                      {Number(p.tereliminasi) === 1 ? "Ya" : "Tidak"}
                    </td>
                    <td style={{ padding: "10px", display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleUbahPoinPeserta(p, 100)}
                      >
                        +100
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleToggleEliminasi(p)}
                      >
                        {Number(p.tereliminasi) === 1 ? "Pulihkan" : "Eliminasi"}
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleHapusPeserta(p.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MODE DAFTAR SESI */}
      {viewMode === "daftar" && (
        <>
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
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[
                { label: `Semua (${counts.semua})`, key: "Semua" },
                { label: `Berlangsung (${counts.berlangsung})`, key: "Berlangsung" },
                { label: `Terjadwal (${counts.terjadwal})`, key: "Terjadwal" },
                { label: `Selesai (${counts.selesai})`, key: "Selesai" },
                { label: `Draf (${counts.draf})`, key: "Draf" },
              ].map((t) => {
                const aktif = filterTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setFilterTab(t.key)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "999px",
                      border: aktif ? "none" : "1px solid #cbd5e1",
                      backgroundColor: aktif ? "#0f172a" : "#ffffff",
                      color: aktif ? "#ffffff" : "#334155",
                      WebkitTextFillColor: aktif ? "#ffffff" : "#334155",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
              placeholder="Cari kode room atau nama sesi..."
              style={{
                padding: "8px 12px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                minWidth: "220px",
                backgroundColor: "#ffffff",
                ...darkTextStyle,
              }}
            />
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              overflowX: "auto",
            }}
          >
            {loading ? (
              <div style={{ padding: "24px", color: "#64748b" }}>
                Memuat daftar sesi dari MySQL...
              </div>
            ) : filteredSesi.length === 0 ? (
              <div style={{ padding: "24px", color: "#64748b" }}>
                Belum ada sesi tersimpan di database. Klik <strong>+ Buat sesi</strong>{" "}
                untuk membuat sesi baru.
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid #e2e8f0",
                      textAlign: "left",
                      color: "#64748b",
                      fontSize: "13px",
                    }}
                  >
                    <th style={{ padding: "14px 16px" }}>Sesi</th>
                    <th style={{ padding: "14px 16px" }}>Template</th>
                    <th style={{ padding: "14px 16px" }}>Kelas</th>
                    <th style={{ padding: "14px 16px" }}>Jadwal</th>
                    <th style={{ padding: "14px 16px" }}>Status</th>
                    <th style={{ padding: "14px 16px", textAlign: "right" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSesi.map((sesi) => {
                    const tplStyle = badgeTemplateStyle(sesi.template);
                    const stStyle = badgeStatusStyle(sesi.status);

                    return (
                      <tr key={sesi.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ fontWeight: 700, ...darkTextStyle }}>
                            {sesi.nama}
                          </div>
                          <div style={{ fontSize: "13px", color: "#64748b" }}>
                            Room: <strong>{sesi.kode_room}</strong> ·{" "}
                            {kuisMap[String(sesi.kuis_id)] || `Kuis #${sesi.kuis_id}`} ·
                            mode {MODE_LABEL[sesi.mode] || sesi.mode}
                          </div>
                        </td>

                        <td style={{ padding: "14px 16px" }}>
                          <span
                            style={{
                              ...tplStyle,
                              WebkitTextFillColor: tplStyle.color,
                              padding: "4px 10px",
                              borderRadius: "999px",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            {TEMPLATE_LABEL[sesi.template] || sesi.template}
                          </span>
                        </td>

                        <td style={{ padding: "14px 16px", ...darkTextStyle }}>
                          {kelasMap[String(sesi.kelas_id)] || `Kelas #${sesi.kelas_id}`}
                        </td>

                        <td style={{ padding: "14px 16px", color: "#475569" }}>
                          {sesi.jadwal || "Belum dijadwalkan"}
                        </td>

                        <td style={{ padding: "14px 16px" }}>
                          <span
                            style={{
                              ...stStyle,
                              WebkitTextFillColor: stStyle.color,
                              padding: "4px 10px",
                              borderRadius: "999px",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            {STATUS_LABEL[sesi.status] || sesi.status}
                          </span>
                        </td>

                        <td style={{ padding: "14px 16px", textAlign: "right" }}>
                          <div
                            style={{
                              display: "inline-flex",
                              gap: "6px",
                              flexWrap: "wrap",
                              justifyContent: "flex-end",
                            }}
                          >
                            {sesi.status === "berlangsung" ? (
                              <>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => {
                                    setSmartboardModal(sesi);
                                    onBukaSmartboard(sesi);
                                  }}
                                  style={{
                                    padding: "6px 12px",
                                    borderRadius: "8px",
                                    border: "none",
                                    backgroundColor: "#16a34a",
                                    color: "#ffffff",
                                    WebkitTextFillColor: "#ffffff",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  Buka di smartboard
                                </button>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => handleSelesaiSekarang(sesi.id)}
                                  style={{
                                    padding: "6px 10px",
                                    borderRadius: "8px",
                                    border: "1px solid #cbd5e1",
                                    backgroundColor: "#ffffff",
                                    cursor: "pointer",
                                    ...darkTextStyle,
                                  }}
                                >
                                  Selesai
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleMulaiSekarang(sesi.id)}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: "8px",
                                  border: "1px solid #bfdbfe",
                                  backgroundColor: "#eff6ff",
                                  color: "#1d4ed8",
                                  WebkitTextFillColor: "#1d4ed8",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                Mulai sekarang
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleBukaLobby(sesi)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: "8px",
                                border: "1px solid #cbd5e1",
                                backgroundColor: "#ffffff",
                                cursor: "pointer",
                                ...darkTextStyle,
                              }}
                            >
                              Lobby
                            </button>

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => bukaFormEdit(sesi)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: "8px",
                                border: "1px solid #cbd5e1",
                                backgroundColor: "#ffffff",
                                cursor: "pointer",
                                ...darkTextStyle,
                              }}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleDuplikat(sesi)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: "8px",
                                border: "1px solid #cbd5e1",
                                backgroundColor: "#ffffff",
                                cursor: "pointer",
                                ...darkTextStyle,
                              }}
                            >
                              Duplikat
                            </button>

                            {sesi.status === "selesai" && (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => onLihatLaporan(sesi)}
                                style={{
                                  padding: "6px 10px",
                                  borderRadius: "8px",
                                  border: "1px solid #cbd5e1",
                                  backgroundColor: "#ffffff",
                                  cursor: "pointer",
                                  ...darkTextStyle,
                                }}
                              >
                                Laporan
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleHapus(sesi.id)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: "8px",
                                border: "1px solid #fecaca",
                                backgroundColor: "#fef2f2",
                                color: "#dc2626",
                                WebkitTextFillColor: "#dc2626",
                                cursor: "pointer",
                              }}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* MODAL INFO SMARTBOARD */}
      {smartboardModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "grid",
            placeItems: "center",
            zIndex: 50,
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "20px",
              maxWidth: "420px",
              width: "100%",
              ...darkTextStyle,
            }}
          >
            <h3 style={{ marginTop: 0, ...darkTextStyle }}>
              Smartboard · {smartboardModal.nama}
            </h3>
            <p style={{ margin: "6px 0", ...darkTextStyle }}>
              Kode Room: <strong>{smartboardModal.kode_room}</strong>
            </p>
            <p style={{ margin: "6px 0", color: "#64748b" }}>
              Template:{" "}
              {TEMPLATE_LABEL[smartboardModal.template] || smartboardModal.template} ·
              Mode: {MODE_LABEL[smartboardModal.mode] || smartboardModal.mode}
            </p>
            <div style={{ marginTop: "16px", textAlign: "right" }}>
              <button
                type="button"
                onClick={() => setSmartboardModal(null)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#0f172a",
                  color: "#ffffff",
                  WebkitTextFillColor: "#ffffff",
                  cursor: "pointer",
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}