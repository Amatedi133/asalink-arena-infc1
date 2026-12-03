import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KELAS_KEY = "asalink_arena_kelas_siswa_v1";

const TIM_LIST = ["Komering", "Ogan", "Lematang", "Musi"];

const INITIAL_KELAS = [
  {
    id: "kls-1",
    nama: "XI IPA 2",
    mapel: "Matematika",
    kode: "KLS-7Q2",
    totalSiswa: 32,
    siswa: [
      { id: "s-1", nama: "Rara Anggraini", nis: "20261040", tim: "Komering", akun: "Aktif" },
      { id: "s-2", nama: "Dimas Saputra", nis: "20261041", tim: "Ogan", akun: "Aktif" },
      { id: "s-3", nama: "Salsabila Putri", nis: "20261042", tim: "Lematang", akun: "Aktif" },
      { id: "s-4", nama: "Fajar Ramadhan", nis: "20261043", tim: "Musi", akun: "Belum login" },
      { id: "s-5", nama: "Nadia Kusuma", nis: "20261044", tim: "Komering", akun: "Aktif" },
      { id: "s-6", nama: "Bagas Pratama", nis: "20261045", tim: "Ogan", akun: "Aktif" },
      { id: "s-7", nama: "Intan Permata", nis: "20261046", tim: "Lematang", akun: "Aktif" },
      { id: "s-8", nama: "Rizky Maulana", nis: "20261047", tim: "Musi", akun: "Aktif" },
    ],
  },
  {
    id: "kls-2",
    nama: "XI IPA 1",
    mapel: "Matematika",
    kode: "KLS-4M8",
    totalSiswa: 30,
    siswa: [
      { id: "s-201", nama: "Aulia Rahma", nis: "20262001", tim: "Komering", akun: "Aktif" },
      { id: "s-202", nama: "Bima Pratama", nis: "20262002", tim: "Ogan", akun: "Aktif" },
      { id: "s-203", nama: "Citra Lestari", nis: "20262003", tim: "Lematang", akun: "Belum login" },
      { id: "s-204", nama: "Daffa Ardiansyah", nis: "20262004", tim: "Musi", akun: "Aktif" },
    ],
  },
  {
    id: "kls-3",
    nama: "X IPA 1",
    mapel: "Matematika",
    kode: "KLS-9T5",
    totalSiswa: 31,
    siswa: [
      { id: "s-301", nama: "Eka Saputri", nis: "20263001", tim: "Komering", akun: "Aktif" },
      { id: "s-302", nama: "Farhan Hakim", nis: "20263002", tim: "Ogan", akun: "Aktif" },
      { id: "s-303", nama: "Gita Maharani", nis: "20263003", tim: "Lematang", akun: "Aktif" },
      { id: "s-304", nama: "Hendra Wijaya", nis: "20263004", tim: "Musi", akun: "Belum login" },
    ],
  },
];

function getTimBadgeStyle(tim) {
  switch (tim) {
    case "Komering":
      return { backgroundColor: "#e0e7ff", color: "#3730a3" };
    case "Ogan":
      return { backgroundColor: "#ffedd5", color: "#c2410c" };
    case "Lematang":
      return { backgroundColor: "#dcfce7", color: "#15803d" };
    default:
      return { backgroundColor: "#fce7f3", color: "#be185d" };
  }
}

function generateKodeKelas() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let part = "";
  for (let i = 0; i < 3; i += 1) {
    part += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KLS-${part}`;
}

export default function KelasSiswa() {
  const [kelasList, setKelasList] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KELAS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Gunakan data awal
    }
    return INITIAL_KELAS;
  });

  const [selectedKelasId, setSelectedKelasId] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KELAS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].id;
      }
    } catch {
      // Abaikan
    }
    return INITIAL_KELAS[0].id;
  });

  const [showKelasModal, setShowKelasModal] = useState(false);
  const [editingKelasId, setEditingKelasId] = useState(null);
  const [namaKelasInput, setNamaKelasInput] = useState("");
  const [mapelKelasInput, setMapelKelasInput] = useState("Matematika");
  const [totalSiswaInput, setTotalSiswaInput] = useState("30");

  const [showSiswaModal, setShowSiswaModal] = useState(false);
  const [editingSiswaId, setEditingSiswaId] = useState(null);
  const [namaSiswaInput, setNamaSiswaInput] = useState("");
  const [nisSiswaInput, setNisSiswaInput] = useState("");
  const [timSiswaInput, setTimSiswaInput] = useState("Komering");
  const [akunSiswaInput, setAkunSiswaInput] = useState("Aktif");

  const [showCsvBox, setShowCsvBox] = useState(false);
  const [csvText, setCsvText] = useState("Nama Lengkap,20261099,Komering,Aktif");
  const [infoBanner, setInfoBanner] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KELAS_KEY, JSON.stringify(kelasList));
  }, [kelasList]);

  const activeKelas = useMemo(() => {
    return (
      kelasList.find((k) => k.id === selectedKelasId) || kelasList[0] || null
    );
  }, [kelasList, selectedKelasId]);

  const bukaModalTambahKelas = () => {
    setEditingKelasId(null);
    setNamaKelasInput("");
    setMapelKelasInput("Matematika");
    setTotalSiswaInput("30");
    setShowKelasModal(true);
  };

  const bukaModalEditKelas = () => {
    if (!activeKelas) return;
    setEditingKelasId(activeKelas.id);
    setNamaKelasInput(activeKelas.nama);
    setMapelKelasInput(activeKelas.mapel || "Matematika");
    setTotalSiswaInput(
      String(Math.max(activeKelas.totalSiswa || 0, activeKelas.siswa.length))
    );
    setShowKelasModal(true);
  };

  const handleSimpanKelas = (e) => {
    e.preventDefault();
    const namaTrim = namaKelasInput.trim();
    if (!namaTrim) return;

    const kuota = Math.max(1, Number(totalSiswaInput) || 30);

    if (editingKelasId) {
      setKelasList((prev) =>
        prev.map((k) => {
          if (k.id !== editingKelasId) return k;
          return {
            ...k,
            nama: namaTrim,
            mapel: mapelKelasInput.trim() || "Matematika",
            totalSiswa: Math.max(kuota, k.siswa.length),
          };
        })
      );
      setInfoBanner(`Data kelas "${namaTrim}" diperbarui.`);
    } else {
      const baru = {
        id: `kls-${Date.now()}`,
        nama: namaTrim,
        mapel: mapelKelasInput.trim() || "Matematika",
        kode: generateKodeKelas(),
        totalSiswa: kuota,
        siswa: [],
      };
      setKelasList((prev) => [...prev, baru]);
      setSelectedKelasId(baru.id);
      setInfoBanner(`Kelas "${namaTrim}" ditambahkan dengan kode ${baru.kode}.`);
    }

    setShowKelasModal(false);
  };

  const bukaModalTambahSiswa = () => {
    setEditingSiswaId(null);
    setNamaSiswaInput("");
    setNisSiswaInput("");
    setTimSiswaInput("Komering");
    setAkunSiswaInput("Aktif");
    setShowSiswaModal(true);
  };

  const bukaModalEditSiswa = (s) => {
    setEditingSiswaId(s.id);
    setNamaSiswaInput(s.nama);
    setNisSiswaInput(s.nis);
    setTimSiswaInput(s.tim || "Komering");
    setAkunSiswaInput(s.akun || "Aktif");
    setShowSiswaModal(true);
  };

  const handleSimpanSiswa = (e) => {
    e.preventDefault();
    if (!activeKelas) return;
    const namaTrim = namaSiswaInput.trim();
    const nisTrim = nisSiswaInput.trim();
    if (!namaTrim || !nisTrim) return;

    setKelasList((prev) =>
      prev.map((k) => {
        if (k.id !== activeKelas.id) return k;

        if (editingSiswaId) {
          const updatedSiswa = k.siswa.map((item) =>
            item.id === editingSiswaId
              ? {
                  ...item,
                  nama: namaTrim,
                  nis: nisTrim,
                  tim: timSiswaInput,
                  akun: akunSiswaInput,
                }
              : item
          );
          return { ...k, siswa: updatedSiswa };
        }

        const siswaBaru = {
          id: `s-${Date.now()}`,
          nama: namaTrim,
          nis: nisTrim,
          tim: timSiswaInput,
          akun: akunSiswaInput,
        };
        const nextSiswa = [...k.siswa, siswaBaru];
        return {
          ...k,
          siswa: nextSiswa,
          totalSiswa: Math.max(k.totalSiswa || 0, nextSiswa.length),
        };
      })
    );

    setShowSiswaModal(false);
    setInfoBanner(
      editingSiswaId
        ? `Data siswa "${namaTrim}" diperbarui.`
        : `Siswa "${namaTrim}" ditambahkan ke ${activeKelas.nama}.`
    );
  };

  const handleHapusSiswa = (siswaId) => {
    if (!activeKelas) return;
    setKelasList((prev) =>
      prev.map((k) => {
        if (k.id !== activeKelas.id) return k;
        const nextSiswa = k.siswa.filter((s) => s.id !== siswaId);
        return {
          ...k,
          siswa: nextSiswa,
          totalSiswa: Math.max(0, (k.totalSiswa || nextSiswa.length + 1) - 1),
        };
      })
    );
  };

  const handleBagiTimAcak = () => {
    if (!activeKelas || activeKelas.siswa.length === 0) return;

    const shuffled = [...activeKelas.siswa].sort(() => Math.random() - 0.5);
    const assigned = shuffled.map((s, idx) => ({
      ...s,
      tim: TIM_LIST[idx % TIM_LIST.length],
    }));

    // Kembalikan urutan awal berdasarkan id/nis agar rapi
    const orderMap = new Map(activeKelas.siswa.map((s, i) => [s.id, i]));
    assigned.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));

    setKelasList((prev) =>
      prev.map((k) => (k.id === activeKelas.id ? { ...k, siswa: assigned } : k))
    );
    setInfoBanner(`Tim default di ${activeKelas.nama} berhasil diacak ulang.`);
  };

  const handleImportCsv = (e) => {
    e.preventDefault();
    if (!activeKelas) return;

    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsedItems = lines
      .map((line, idx) => {
        const parts = line.split(",").map((p) => p.trim());
        const nama = parts[0];
        if (!nama) return null;
        const nis = parts[1] || `2026${String(Date.now()).slice(-4)}${idx}`;
        const timRaw = parts[2];
        const tim = TIM_LIST.includes(timRaw)
          ? timRaw
          : TIM_LIST[idx % TIM_LIST.length];
        const akun = parts[3] === "Belum login" ? "Belum login" : "Aktif";
        return {
          id: `s-csv-${Date.now()}-${idx}`,
          nama,
          nis,
          tim,
          akun,
        };
      })
      .filter(Boolean);

    if (parsedItems.length === 0) return;

    setKelasList((prev) =>
      prev.map((k) => {
        if (k.id !== activeKelas.id) return k;
        const nextSiswa = [...k.siswa, ...parsedItems];
        return {
          ...k,
          siswa: nextSiswa,
          totalSiswa: Math.max(k.totalSiswa || 0, nextSiswa.length),
        };
      })
    );

    setShowCsvBox(false);
    setInfoBanner(`${parsedItems.length} siswa diimpor ke ${activeKelas.nama}.`);
  };

  const jumlahAnggotaKelas = activeKelas
    ? Math.max(activeKelas.totalSiswa || 0, activeKelas.siswa.length)
    : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", color: "#0f172a" }}>
      <section
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "20px",
          padding: "28px",
        }}
      >
        <div style={{ marginBottom: "22px" }}>
          <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 700, color: "#0f172a" }}>
            Kelas &amp; siswa
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#64748b" }}>
            Siswa bergabung ke kelas dengan kode kelas. Tim default dipakai otomatis di Rebut Sawah.
          </p>
        </div>

        {infoBanner && (
          <div
            style={{
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
              color: "#1e40af",
              borderRadius: "10px",
              padding: "10px 14px",
              fontSize: "12px",
              fontWeight: 600,
              marginBottom: "18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{infoBanner}</span>
            <button
              type="button"
              onClick={() => setInfoBanner("")}
              style={{
                background: "none",
                border: "none",
                color: "#1e40af",
                fontWeight: 700,
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              Tutup
            </button>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(250px, 300px) minmax(0, 1fr)",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* Kolom Kiri: Kelas saya */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>
                Kelas saya
              </h3>
              <button
                type="button"
                onClick={bukaModalTambahKelas}
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "7px 12px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                + Kelas
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {kelasList.map((kls) => {
                const isSelected = activeKelas && kls.id === activeKelas.id;
                const countDisplay = Math.max(kls.totalSiswa || 0, kls.siswa.length);

                return (
                  <button
                    key={kls.id}
                    type="button"
                    onClick={() => {
                      setSelectedKelasId(kls.id);
                      setShowCsvBox(false);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      backgroundColor: "#ffffff",
                      border: isSelected ? "2px solid #2563eb" : "1px solid #e2e8f0",
                      borderRadius: "12px",
                      padding: "14px 16px",
                      cursor: "pointer",
                      transition: "border-color 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "8px",
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                        {kls.nama}
                      </span>
                      <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 500 }}>
                        {countDisplay} siswa
                      </span>
                    </div>
                    <div style={{ marginTop: "6px", fontSize: "11px", color: "#64748b" }}>
                      Kode bergabung:{" "}
                      <strong style={{ color: "#0f172a", fontWeight: 700 }}>{kls.kode}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kolom Kanan: Detail Kelas & Daftar Siswa */}
          {activeKelas && (
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "16px",
                padding: "22px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
                  marginBottom: "18px",
                }}
              >
                <div>
                  <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#0f172a" }}>
                    {activeKelas.nama}
                  </h3>
                  <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>
                    {activeKelas.mapel || "Matematika"} · {jumlahAnggotaKelas} siswa · kode bergabung{" "}
                    <strong style={{ color: "#0f172a" }}>{activeKelas.kode}</strong> (ditampilkan{" "}
                    {activeKelas.siswa.length} siswa)
                  </p>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={bukaModalEditKelas}
                    style={{
                      backgroundColor: "#ffffff",
                      color: "#334155",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      padding: "7px 12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Edit kelas
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCsvBox((prev) => !prev)}
                    style={{
                      backgroundColor: "#ffffff",
                      color: "#334155",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      padding: "7px 12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Impor CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleBagiTimAcak}
                    style={{
                      backgroundColor: "#ffffff",
                      color: "#334155",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      padding: "7px 12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Bagi tim acak
                  </button>
                  <button
                    type="button"
                    onClick={bukaModalTambahSiswa}
                    style={{
                      backgroundColor: "#2563eb",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "8px",
                      padding: "7px 14px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    + Tambah siswa
                  </button>
                </div>
              </div>

              {showCsvBox && (
                <form
                  onSubmit={handleImportCsv}
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "14px",
                    marginBottom: "16px",
                  }}
                >
                  <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
                    Impor Siswa via CSV (Format: Nama, NIS, Tim, Status Akun per baris)
                  </div>
                  <textarea
                    rows={3}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    style={{
                      width: "100%",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      padding: "8px 10px",
                      fontSize: "12px",
                      fontFamily: "inherit",
                      marginBottom: "8px",
                    }}
                  />
                  <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      onClick={() => setShowCsvBox(false)}
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        padding: "6px 10px",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      style={{
                        backgroundColor: "#2563eb",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        padding: "6px 12px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Simpan Impor
                    </button>
                  </div>
                </form>
              )}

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
                        color: "#64748b",
                        fontSize: "12px",
                      }}
                    >
                      <th style={{ padding: "10px 8px", width: "44px" }}>No</th>
                      <th style={{ padding: "10px 8px" }}>Nama</th>
                      <th style={{ padding: "10px 8px" }}>NIS</th>
                      <th style={{ padding: "10px 8px" }}>Tim default</th>
                      <th style={{ padding: "10px 8px" }}>Akun</th>
                      <th style={{ padding: "10px 8px", textAlign: "right" }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeKelas.siswa.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          style={{
                            padding: "24px 8px",
                            textAlign: "center",
                            color: "#64748b",
                            fontSize: "13px",
                          }}
                        >
                          Belum ada data siswa di kelas ini. Klik <strong>+ Tambah siswa</strong> atau{" "}
                          <strong>Impor CSV</strong>.
                        </td>
                      </tr>
                    ) : (
                      activeKelas.siswa.map((s, idx) => {
                        const timStyle = getTimBadgeStyle(s.tim);
                        const isAktif = s.akun === "Aktif";

                        return (
                          <tr
                            key={s.id}
                            style={{
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <td style={{ padding: "12px 8px", color: "#64748b" }}>{idx + 1}</td>
                            <td style={{ padding: "12px 8px", fontWeight: 700, color: "#0f172a" }}>
                              {s.nama}
                            </td>
                            <td style={{ padding: "12px 8px", color: "#475569" }}>{s.nis}</td>
                            <td style={{ padding: "12px 8px" }}>
                              <span
                                style={{
                                  ...timStyle,
                                  padding: "3px 10px",
                                  borderRadius: "999px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  display: "inline-block",
                                }}
                              >
                                {s.tim}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "12px 8px",
                                fontSize: "12px",
                                fontWeight: 600,
                                color: isAktif ? "#15803d" : "#c2410c",
                              }}
                            >
                              {s.akun}
                            </td>
                            <td
                              style={{
                                padding: "12px 8px",
                                textAlign: "right",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <div style={{ display: "inline-flex", gap: "6px" }}>
                                <button
                                  type="button"
                                  onClick={() => bukaModalEditSiswa(s)}
                                  style={{
                                    backgroundColor: "#ffffff",
                                    color: "#334155",
                                    border: "1px solid #cbd5e1",
                                    borderRadius: "6px",
                                    padding: "4px 10px",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleHapusSiswa(s.id)}
                                  style={{
                                    backgroundColor: "#fef2f2",
                                    color: "#dc2626",
                                    border: "1px solid #fecaca",
                                    borderRadius: "6px",
                                    padding: "4px 10px",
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
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Modal Tambah / Edit Kelas */}
      {showKelasModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "grid",
            placeItems: "center",
            padding: "16px",
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleSimpanKelas}
            style={{
              width: "100%",
              maxWidth: "420px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "22px",
              border: "1px solid #e2e8f0",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              {editingKelasId ? "Edit kelas" : "Tambah kelas baru"}
            </h3>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Nama Kelas
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: XI IPA 3"
                value={namaKelasInput}
                onChange={(e) => setNamaKelasInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Mata Pelajaran
              </label>
              <input
                type="text"
                value={mapelKelasInput}
                onChange={(e) => setMapelKelasInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Jumlah Siswa Kelas
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={totalSiswaInput}
                onChange={(e) => setTotalSiswaInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" }}>
              <button
                type="button"
                onClick={() => setShowKelasModal(false)}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 16px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Tambah / Edit Siswa */}
      {showSiswaModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "grid",
            placeItems: "center",
            padding: "16px",
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleSimpanSiswa}
            style={{
              width: "100%",
              maxWidth: "420px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "22px",
              border: "1px solid #e2e8f0",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
              {editingSiswaId ? "Edit data siswa" : "Tambah siswa"}
            </h3>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                placeholder="Nama siswa"
                value={namaSiswaInput}
                onChange={(e) => setNamaSiswaInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                NIS
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 20261048"
                value={nisSiswaInput}
                onChange={(e) => setNisSiswaInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Tim Default
              </label>
              <select
                value={timSiswaInput}
                onChange={(e) => setTimSiswaInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                  backgroundColor: "#ffffff",
                }}
              >
                {TIM_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Status Akun
              </label>
              <select
                value={akunSiswaInput}
                onChange={(e) => setAkunSiswaInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                  backgroundColor: "#ffffff",
                }}
              >
                <option value="Aktif">Aktif</option>
                <option value="Belum login">Belum login</option>
              </select>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" }}>
              <button
                type="button"
                onClick={() => setShowSiswaModal(false)}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 16px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
