import { sesiGameService } from '../services/edugameService';
import React, { useEffect, useMemo, useState } from "react";

const STORAGE_SESI_KEY = "asalink_arena_sesi_list";

const INITIAL_SESI_DATA = [
  {
    id: "sesi-1",
    judul: "Pemanasan Bab 3",
    bab: "Bab 3 · Barisan dan deret",
    mode: "Latihan",
    template: "Speed Clash",
    kelas: "XI IPA 2",
    jadwal: "Hari ini, 07.30",
    jumlahSoal: 10,
    status: "Berlangsung",
  },
  {
    id: "sesi-2",
    judul: "Turnamen fungsi",
    bab: "Bab 2 · Fungsi",
    mode: "Arena",
    template: "Rebut Sawah",
    kelas: "X IPA 1",
    jadwal: "Kamis 3 Des, 09.00",
    jumlahSoal: 15,
    status: "Terjadwal",
  },
  {
    id: "sesi-3",
    judul: "Remedial Bab 3",
    bab: "Bab 3 · Barisan dan deret",
    mode: "Latihan",
    template: "Speed Clash",
    kelas: "XI IPA 2",
    jadwal: "Jumat 4 Des, 10.15",
    jumlahSoal: 10,
    status: "Terjadwal",
  },
  {
    id: "sesi-4",
    judul: "Kuis gerak manusia",
    bab: "Sistem gerak manusia",
    mode: "Latihan",
    template: "Speed Clash",
    kelas: "XI IPA 1",
    jadwal: "Senin 30 Nov, 08.00",
    jumlahSoal: 12,
    status: "Selesai",
  },
  {
    id: "sesi-5",
    judul: "Rebut Sawah eksponen",
    bab: "Bab 1 · Eksponen dan logaritma",
    mode: "Arena",
    template: "Rebut Sawah",
    kelas: "X IPA 1",
    jadwal: "Belum dijadwalkan",
    jumlahSoal: 10,
    status: "Draf",
  },
];

const TEMPLATE_OPTIONS = [
  {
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

function badgeTemplateStyle(tpl) {
  if (tpl === "Speed Clash") {
    return { backgroundColor: "#ffedd5", color: "#c2410c" };
  }
  return { backgroundColor: "#dcfce7", color: "#15803d" };
}

function badgeStatusStyle(st) {
  if (st === "Berlangsung") {
    return { backgroundColor: "#dcfce7", color: "#15803d" };
  }
  if (st === "Terjadwal") {
    return { backgroundColor: "#e0e7ff", color: "#3730a3" };
  }
  if (st === "Selesai") {
    return { backgroundColor: "#f1f5f9", color: "#f8fafc" };
  }
  return { backgroundColor: "#ffedd5", color: "#c2410c" };
}

export default function SesiGame({
  onBukaSmartboard = () => {},
  onLihatLaporan = () => {},
}) {
  const [sesiList, setSesiList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESI_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].template) {
          return parsed;
        }
      }
    } catch {
      // Gunakan data awal
    }
    return INITIAL_SESI_DATA;
  });

  const [viewMode, setViewMode] = useState("daftar");
  const [editingId, setEditingId] = useState(null);
  const [filterTab, setFilterTab] = useState("Semua");

  const [kelasForm, setKelasForm] = useState("XI IPA 2");
  const [babForm, setBabForm] = useState("Bab 3 · Barisan dan deret");
  const [jumlahSoalForm, setJumlahSoalForm] = useState("10");
  const [templateForm, setTemplateForm] = useState("Speed Clash");
  const [modeForm, setModeForm] = useState("Latihan");
  const [smartboardModal, setSmartboardModal] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_SESI_KEY, JSON.stringify(sesiList));
  }, [sesiList]);

  
  // paksaWarnaSesiGame: pastikan heading Sesi game / Buat sesi game tetap gelap tegas
  React.useEffect(() => {
    document.querySelectorAll("h1, h2, h3").forEach((el) => {
      const t = (el.textContent || "").trim();
      if (t === "Sesi game" || t === "Buat sesi game") {
        el.style.setProperty("color", "#0f172a", "important");
        el.style.setProperty("-webkit-text-fill-color", "#0f172a", "important");
        el.style.setProperty("background", "none", "important");
        el.style.setProperty("background-image", "none", "important");
        el.style.setProperty("opacity", "1", "important");
      }
    });
  });
const counts = useMemo(() => {
    return {
      Semua: sesiList.length,
      Berlangsung: sesiList.filter((s) => s.status === "Berlangsung").length,
      Terjadwal: sesiList.filter((s) => s.status === "Terjadwal").length,
      Selesai: sesiList.filter((s) => s.status === "Selesai").length,
      Draf: sesiList.filter((s) => s.status === "Draf").length,
    };
  }, [sesiList]);

  const filteredSesi = useMemo(() => {
    if (filterTab === "Semua") return sesiList;
    return sesiList.filter((s) => s.status === filterTab);
  }, [sesiList, filterTab]);

  const bukaFormBuat = () => {
    setEditingId(null);
    setKelasForm("XI IPA 2");
    setBabForm("Bab 3 · Barisan dan deret");
    setJumlahSoalForm("10");
    setTemplateForm("Speed Clash");
    setModeForm("Latihan");
    setViewMode("form");
  };

  const bukaFormEdit = (sesi) => {
    setEditingId(sesi.id);
    setKelasForm(sesi.kelas);
    setBabForm(sesi.bab);
    setJumlahSoalForm(String(sesi.jumlahSoal || 10));
    setTemplateForm(
      sesi.template === "Rebut Sawah" ? "Territory Grid" : sesi.template
    );
    setModeForm(sesi.mode || "Latihan");
    setViewMode("form");
  };

  const handleSimpanDanTampilkan = (e) => {
    e.preventDefault();
    const namaBabPendek = babForm.split("·")[0].trim();
    const judulBaru = `${
      modeForm === "Arena" ? "Turnamen" : "Latihan"
    } ${namaBabPendek}`;

    const itemData = {
      id: editingId || `sesi-${Date.now()}`,
      judul: judulBaru,
      bab: babForm,
      mode: modeForm,
      template: templateForm,
      kelas: kelasForm,
      jadwal: "Hari ini, Sekarang",
      jumlahSoal: Number(jumlahSoalForm) > 0 ? Number(jumlahSoalForm) : 10,
      status: "Berlangsung",
    };

    if (editingId) {
      setSesiList((prev) =>
        prev.map((item) => (item.id === editingId ? itemData : item))
      );
    } else {
      setSesiList((prev) => [itemData, ...prev]);
    }

    setSmartboardModal(itemData);
    setViewMode("daftar");
  };

  const handleDuplikat = (sesi, idx = -1) => {
    if (!sesi) return;
    const salinan = {
      ...sesi,
      id: `sesi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      judul: `${sesi.judul} (Salinan)`,
      jadwal: "Belum dijadwalkan",
      status: "Draf",
    };
    setSesiList((prev) => {
      const pos = prev.findIndex((item, i) =>
        sesi.id !== undefined && item?.id !== undefined
          ? String(item.id) === String(sesi.id)
          : i === idx
      );
      if (pos === -1) return [...prev, salinan];
      const next = [...prev];
      next.splice(pos + 1, 0, salinan);
      return next;
    });
  };

  const handleHapus = (id) => {
    setSesiList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMulaiSekarang = (id) => {
    setSesiList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: "Berlangsung", jadwal: "Hari ini, Sekarang" }
          : item
      )
    );
  };

  if (viewMode === "form") {
    const ringkasBab = babForm.split("·")[0].trim();
    return (
      <div style={{ maxWidth: "900px", margin: "0 auto", color: "#0f172a"}}>
        <div style={{ marginBottom: "10px" }}>
          <button
            type="button"
            onClick={() => setViewMode("daftar")}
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
            ← Kembali ke daftar sesi
          </button>
        </div>

        <h2
          style={{
            margin: "0 0 18px",
            fontSize: "26px",
            fontWeight: 700,
            color: "#0f172a",
          }}
        >
          {editingId ? "Edit sesi game" : "Buat sesi game"}
        </h2>

        <form
          onSubmit={handleSimpanDanTampilkan}
          style={{ display: "flex", flexDirection: "column", gap: "18px" }}
        >
          <section
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "20px 24px",
            }}
          >
            <h3
              style={{
                margin: "0 0 14px",
                fontSize: "15px",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              1 · Pilih materi
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Kelas
                </label>
                <select
                  value={kelasForm}
                  onChange={(e) => setKelasForm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#f8fafc",
                    fontSize: "13px",
                  }}
                >
                  <option value="XI IPA 2">XI IPA 2</option>
                  <option value="XI IPA 1">XI IPA 1</option>
                  <option value="X IPA 1">X IPA 1</option>
                  <option value="X IPA 2">X IPA 2</option>
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Bab
                </label>
                <select
                  value={babForm}
                  onChange={(e) => setBabForm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#f8fafc",
                    fontSize: "13px",
                  }}
                >
                  <option value="Bab 3 · Barisan dan deret">
                    Bab 3 · Barisan dan deret
                  </option>
                  <option value="Bab 2 · Fungsi">Bab 2 · Fungsi</option>
                  <option value="Bab 1 · Eksponen dan logaritma">
                    Bab 1 · Eksponen dan logaritma
                  </option>
                  <option value="Sistem gerak manusia">
                    Sistem gerak manusia
                  </option>
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#0f172a",
                    marginBottom: "6px",
                  }}
                >
                  Jumlah soal
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={jumlahSoalForm}
                  onChange={(e) => setJumlahSoalForm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#f8fafc",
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
            }}
          >
            <h3
              style={{
                margin: "0 0 14px",
                fontSize: "15px",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              2 · Pilih template game
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                gap: "14px",
              }}
            >
              {TEMPLATE_OPTIONS.map((tpl) => {
                const terpilih = templateForm === tpl.nama;
                return (
                  <div
                    key={tpl.nama}
                    onClick={() => {
                      if (!tpl.disabled) setTemplateForm(tpl.nama);
                    }}
                    style={{
                      backgroundColor: tpl.disabled ? "#f8fafc" : "#ffffff",
                      border: terpilih
                        ? "2px solid #4f46e5"
                        : "1px solid #e2e8f0",
                      borderRadius: "12px",
                      padding: "16px",
                      cursor: tpl.disabled ? "not-allowed" : "pointer",
                      opacity: tpl.disabled ? 0.65 : 1,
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
                          gap: "8px",
                          marginBottom: "8px",
                        }}
                      >
                        <strong style={{ fontSize: "15px", color: "#0f172a"}}>
                          {tpl.nama}
                        </strong>
                        <span
                          style={{
                            backgroundColor: tpl.badgeBg,
                            color: tpl.badgeColor,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 700,
                          }}
                        >
                          {tpl.badge}
                        </span>
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12px",
                          color: "#0f172a",
                          lineHeight: 1.5,
                        }}
                      >
                        {tpl.deskripsi}
                      </p>
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: "#4f46e5",
                      }}
                    >
                      {tpl.tag}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "20px 24px",
            }}
          >
            <h3
              style={{
                margin: "0 0 14px",
                fontSize: "15px",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              3 · Mode permainan
            </h3>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {[
                {
                  id: "Latihan",
                  label: "Latihan · semua siswa main sampai akhir",
                },
                {
                  id: "Arena",
                  label: "Arena · eliminasi + revival",
                },
              ].map((m) => {
                const aktif = modeForm === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModeForm(m.id)}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "10px",
                      border: aktif ? "none" : "1px solid #cbd5e1",
                      backgroundColor: aktif ? "#4f46e5" : "#ffffff",
                      color: "#0f172a",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </section>

          <div
            style={{
              backgroundColor: "#0f172a",
              color: "#0f172a",
              borderRadius: "14px",
              padding: "16px 20px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 600 }}>
              Siap:{" "}
              <span style={{ color: "#0f172a"}}>
                {templateForm} · mode {modeForm} · {jumlahSoalForm || 10} soal{" "}
                {ringkasBab}
              </span>
            </div>

            <button
              type="submit"
              style={{
                backgroundColor: "#f97316",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                padding: "10px 18px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Tampilkan di smartboard
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", color: "#0f172a"}}>
      {smartboardModal && (
        <div
          style={{
            backgroundColor: "#0f172a",
            color: "#0f172a",
            borderRadius: "16px",
            padding: "20px 24px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", color: "#0f172a", fontWeight: 700 }}>
              SMARTBOARD AKTIF · KODE ROOM: #ASL-842
            </div>
            <div style={{ fontSize: "18px", fontWeight: 700, marginTop: "4px" }}>
              {smartboardModal.judul} ({smartboardModal.template} · {smartboardModal.kelas})
            </div>
            <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "2px" }}>
              {smartboardModal.jumlahSoal} soal siap dimainkan · Mode {smartboardModal.mode}
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => {
                onBukaSmartboard(smartboardModal);
                setSmartboardModal(null);
              }}
              style={{
                backgroundColor: "#10b981",
                color: "#0f172a",
                border: "none",
                borderRadius: "8px",
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Lanjut ke Preview Kuis
            </button>
            <button
              type="button"
              onClick={() => setSmartboardModal(null)}
              style={{
                backgroundColor: "#1e293b",
                color: "#e2e8f0",
                border: "1px solid #334155",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      <section
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "24px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "26px", fontWeight: 700 }}>
              Sesi game
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#0f172a"}}>
              Sesi = kuis + template game + kelas + jadwal. Buka sesi di
              smartboard saat pelajaran dimulai.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaFormBuat}
            style={{
              backgroundColor: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              padding: "9px 16px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            + Buat sesi
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                backgroundColor: "#ccfbf1",
                color: "#0f172a",
                fontWeight: 800,
                display: "grid",
                placeItems: "center",
              }}
            >
              {counts.Berlangsung}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>Berlangsung</div>
              <div style={{ fontSize: "12px", color: "#0f172a"}}>
                Sedang dimainkan
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                backgroundColor: "#e0e7ff",
                color: "#0f172a",
                fontWeight: 800,
                display: "grid",
                placeItems: "center",
              }}
            >
              {counts.Terjadwal}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>Terjadwal</div>
              <div style={{ fontSize: "12px", color: "#0f172a"}}>
                Minggu ini
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                backgroundColor: "#ffedd5",
                color: "#0f172a",
                fontWeight: 800,
                display: "grid",
                placeItems: "center",
              }}
            >
              {counts.Draf}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>Draf</div>
              <div style={{ fontSize: "12px", color: "#0f172a"}}>
                Belum lengkap
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "18px",
          }}
        >
          {["Semua", "Berlangsung", "Terjadwal", "Selesai", "Draf"].map(
            (tab) => {
              const aktif = filterTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterTab(tab)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: "999px",
                    border: aktif ? "none" : "1px solid #e2e8f0",
                    backgroundColor: aktif ? "#0f172a" : "#ffffff",
                    color: "#0f172a",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            }
          )}
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px",
            }}
          >
            <thead>
              <tr
                style={{
                  textAlign: "left",
                  borderBottom: "1px solid #e2e8f0",
                  color: "#0f172a",
                  fontSize: "12px",
                }}
              >
                <th style={{ padding: "10px 8px" }}>Sesi</th>
                <th style={{ padding: "10px 8px" }}>Template</th>
                <th style={{ padding: "10px 8px" }}>Kelas</th>
                <th style={{ padding: "10px 8px" }}>Jadwal</th>
                <th style={{ padding: "10px 8px" }}>Status</th>
                <th style={{ padding: "10px 8px", textAlign: "right" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredSesi.map((sesi) => {
                const tplStyle = badgeTemplateStyle(sesi.template);
                const stStyle = badgeStatusStyle(sesi.status);

                return (
                  <tr
                    key={sesi.id}
                    style={{ borderBottom: "1px solid #f1f5f9" }}
                  >
                    <td style={{ padding: "12px 8px" }}>
                      <div style={{ fontWeight: 700, color: "#0f172a"}}>
                        {sesi.judul}
                      </div>
                      <div style={{ fontSize: "11px", color: "#0f172a"}}>
                        {sesi.bab} · mode {sesi.mode}
                      </div>
                    </td>
                    <td style={{ padding: "12px 8px" }}>
                      <span
                        style={{
                          ...tplStyle,
                          padding: "3px 10px",
                          borderRadius: "999px",
                          fontSize: "11px",
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {sesi.template}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "12px 8px",
                        fontWeight: 600,
                        color: "#0f172a",
                      }}
                    >
                      {sesi.kelas}
                    </td>
                    <td style={{ padding: "12px 8px", color: "#0f172a"}}>
                      {sesi.jadwal}
                    </td>
                    <td style={{ padding: "12px 8px" }}>
                      <span
                        style={{
                          ...stStyle,
                          padding: "3px 10px",
                          borderRadius: "999px",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                      >
                        {sesi.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "12px 8px",
                        textAlign: "right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        {sesi.status === "Berlangsung" && (
                          <button
                            type="button"
                            onClick={() => setSmartboardModal(sesi)}
                            style={{
                              backgroundColor: "#10b981",
                              color: "#0f172a",
                              border: "none",
                              borderRadius: "6px",
                              padding: "5px 10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Buka di smartboard
                          </button>
                        )}
                        {sesi.status === "Terjadwal" && (
                          <button
                            type="button"
                            onClick={() => handleMulaiSekarang(sesi.id)}
                            style={{
                              backgroundColor: "#eff6ff",
                              color: "#2563eb",
                              border: "1px solid #bfdbfe",
                              borderRadius: "6px",
                              padding: "5px 10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Mulai sekarang
                          </button>
                        )}
                        {sesi.status === "Selesai" && (
                          <button
                            type="button"
                            onClick={onLihatLaporan}
                            style={{
                              backgroundColor: "#eff6ff",
                              color: "#0f172a",
                              border: "1px solid #bfdbfe",
                              borderRadius: "6px",
                              padding: "5px 10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Lihat laporan
                          </button>
                        )}
                        {sesi.status === "Draf" && (
                          <button
                            type="button"
                            onClick={() => bukaFormEdit(sesi)}
                            style={{
                              backgroundColor: "#eff6ff",
                              color: "#2563eb",
                              border: "1px solid #bfdbfe",
                              borderRadius: "6px",
                              padding: "5px 10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Lanjutkan
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => bukaFormEdit(sesi)}
                          style={{
                            backgroundColor: "#ffffff",
                            color: "#0f172a",
                            border: "1px solid #e2e8f0",
                            borderRadius: "6px",
                            padding: "5px 8px",
                            fontSize: "11px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplikat(sesi)}
                          style={{
                            backgroundColor: "#ffffff",
                            color: "#0f172a",
                            border: "1px solid #e2e8f0",
                            borderRadius: "6px",
                            padding: "5px 8px",
                            fontSize: "11px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Duplikat
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHapus(sesi.id)}
                          style={{
                            backgroundColor: "#fef2f2",
                            color: "#dc2626",
                            border: "1px solid #fecaca",
                            borderRadius: "6px",
                            padding: "5px 8px",
                            fontSize: "11px",
                            fontWeight: 600,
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
        </div>
      </section>
    </div>
  );
}




