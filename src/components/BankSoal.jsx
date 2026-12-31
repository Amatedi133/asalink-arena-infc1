import { useEffect,  useMemo, useState  } from "react";

const KATEGORI_FILTER = [
  "Semua",
  "Matematika",
  "Biologi",
  "Sejarah",
  "Informatika",
];

const KUIS_AWAL = [
  {
    id: "kuis-b3",
    kode: "B3",
    badgeBg: "#ffedd5",
    badgeColor: "#c2410c",
    judul: "Bab 3 · Barisan dan deret",
    mapel: "Matematika",
    kelas: "Kelas XI",
    status: "Siap",
    c1c2: 45,
    c3: 35,
    hots: 20,
    soalTambahan: [
      {
        id: "b3-1",
        pertanyaan: "Suku ke-5 barisan aritmetika 3, 7, 11, ... adalah?",
        bloom: "C2",
        tipe: "Pilihan ganda",
        durasi: "20 dtk",
      },
      {
        id: "b3-2",
        pertanyaan: "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
        bloom: "C3",
        tipe: "Pilihan ganda",
        durasi: "30 dtk",
      },
      {
        id: "b3-3",
        pertanyaan: "Rasio barisan geometri 5, 15, 45, ... adalah 3.",
        bloom: "C1",
        tipe: "Benar/salah",
        durasi: "15 dtk",
      },
      {
        id: "b3-4",
        pertanyaan:
          "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?",
        bloom: "C4",
        tipe: "Isian singkat",
        durasi: "45 dtk",
      },
    ],
  },
  {
    id: "kuis-b2",
    kode: "B2",
    badgeBg: "#e0e7ff",
    badgeColor: "#3730a3",
    judul: "Bab 2 · Fungsi",
    mapel: "Matematika",
    kelas: "Kelas X",
    status: "Siap",
    c1c2: 50,
    c3: 30,
    hots: 20,
    soalTambahan: [],
  },
  {
    id: "kuis-b1",
    kode: "B1",
    badgeBg: "#ccfbf1",
    badgeColor: "#0f766e",
    judul: "Bab 1 · Eksponen dan logaritma",
    mapel: "Matematika",
    kelas: "Kelas X",
    status: "Draf",
    c1c2: 55,
    c3: 25,
    hots: 20,
    soalTambahan: [],
  },
  {
    id: "kuis-bio",
    kode: "BIO",
    badgeBg: "#fce7f3",
    badgeColor: "#be185d",
    judul: "Sistem gerak manusia",
    mapel: "Biologi",
    kelas: "Kelas XI",
    status: "Siap",
    c1c2: 40,
    c3: 35,
    hots: 25,
    soalTambahan: [],
  },
  {
    id: "kuis-sej",
    kode: "SEJ",
    badgeBg: "#fef3c7",
    badgeColor: "#b45309",
    judul: "Pergerakan nasional",
    mapel: "Sejarah",
    kelas: "Kelas XI",
    status: "Draf",
    c1c2: 50,
    c3: 30,
    hots: 20,
    soalTambahan: [],
  },
];

function getBloomBadge(level) {
  if (level === "C1" || level === "C2") {
    return { backgroundColor: "#ffedd5", color: "#c2410c" };
  }
  if (level === "C3") {
    return { backgroundColor: "#ccfbf1", color: "#0f766e" };
  }
  return { backgroundColor: "#e0e7ff", color: "#3730a3" };
}

export default function BankSoal({
  soalList = [],
  onHapusSoal = () => {},
  onTambahSoalClick = () => {},
  onPreviewClick = () => {},
}) {
  const [kuisList, setKuisList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("asalink_kuis_list") || "null");
      return Array.isArray(saved) && saved.length > 0 ? saved : KUIS_AWAL;
    } catch {
      return KUIS_AWAL;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("asalink_kuis_list", JSON.stringify(kuisList));
    } catch {}
  }, [kuisList]);
  const [search, setSearch] = useState("");
  const [selectedMapel, setSelectedMapel] = useState("Semua");
  const [deletedButirIds, setDeletedButirIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("asalink_deleted_butir_ids") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("asalink_deleted_butir_ids", JSON.stringify(deletedButirIds));
    } catch {}
  }, [deletedButirIds]);
  const [selectedKuisId, setSelectedKuisId] = useState("kuis-b3");
  const [editingId, setEditingId] = useState(null);
  const [draftTeks, setDraftTeks] = useState("");

  const soalDariApp = useMemo(() => {
    return soalList.map((item, i) => ({
      id: `app-${item.id ?? i}`,
      rawId: item.id,
      fromApp: true,
      pertanyaan: item.pertanyaan || item.soal || "Pertanyaan tanpa judul",
      bloom: i % 2 === 0 ? "C2" : "C3",
      tipe: "Pilihan ganda",
      durasi: "25 dtk",
    }));
  }, [soalList]);

  const kuisTersaring = useMemo(() => {
    return kuisList.filter((k) => {
      const cocokMapel = selectedMapel === "Semua" || k.mapel === selectedMapel;
      const q = search.trim().toLowerCase();
      const cocokCari =
        !q ||
        k.judul.toLowerCase().includes(q) ||
        k.mapel.toLowerCase().includes(q) ||
        k.kelas.toLowerCase().includes(q);
      return cocokMapel && cocokCari;
    });
  }, [kuisList, search, selectedMapel]);

  const kuisAktif = kuisList.find((k) => k.id === selectedKuisId) || kuisList[0];

  const daftarButirSoal = useMemo(() => {
    if (!kuisAktif) return [];
    if (kuisAktif.id === "kuis-b3") {
      return ([...soalDariApp, ...kuisAktif.soalTambahan]).filter((b) => !deletedButirIds.includes(String(b.id)));
    }
    return kuisAktif.soalTambahan;
  }, [kuisAktif, soalDariApp]);

  const tambahKuisBaru = () => {
    const no = kuisList.length + 1;
    const baru = {
      id: `kuis-${Date.now()}`,
      kode: `K${no}`,
      badgeBg: "#eff6ff",
      badgeColor: "#1d4ed8",
      judul: `Bab ${no} · Kuis Latihan`,
      mapel: selectedMapel === "Semua" ? "Informatika" : selectedMapel,
      kelas: "Kelas XI",
      status: "Draf",
      c1c2: 45,
      c3: 35,
      hots: 20,
      soalTambahan: [],
    };
    setKuisList((prev) => [baru, ...prev]);
    setSelectedKuisId(baru.id);
  };

  const hapusKuis = (id, e) => {
    e.stopPropagation();
    if (kuisList.length <= 1) return;
    const sisa = kuisList.filter((k) => k.id !== id);
    setKuisList(sisa);
    if (selectedKuisId === id) setSelectedKuisId(sisa[0].id);
  };

  const simpanEdit = (item) => {
    if (!draftTeks.trim()) return;
    if (!item.fromApp && kuisAktif) {
      setKuisList((prev) =>
        prev.map((k) =>
          k.id === kuisAktif.id
            ? {
                ...k,
                soalTambahan: k.soalTambahan.map((s) =>
                  s.id === item.id ? { ...s, pertanyaan: draftTeks.trim() } : s
                ),
              }
            : k
        )
      );
    }
    setEditingId(null);
    setDraftTeks("");
  };

  const hapusButir = (item) => {
    setDeletedButirIds((prev) => (prev.includes(String(item.id)) ? prev : [...prev, String(item.id)]));
    if (item.fromApp && item.rawId !== undefined) {
      onHapusSoal(item.rawId);
      return;
    }
    if (!kuisAktif) return;
    setKuisList((prev) =>
      prev.map((k) =>
        k.id === kuisAktif.id
          ? {
              ...k,
              soalTambahan: k.soalTambahan.filter((s) => s.id !== item.id),
            }
          : k
      )
    );
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        color: "#0f172a",
      }}
    >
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
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "26px", fontWeight: 700 }}>
              Bank soal
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#0f172a"}}>
              Kuis adalah kumpulan soal per bab. Satu kuis bisa dipakai di banyak
              sesi game.
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={onTambahSoalClick}
              style={{
                backgroundColor: "#ffffff",
                color: "#0f172a",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                padding: "8px 14px",
                fontWeight: 600,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              + Tambah soal
            </button>
            <button
              type="button"
              onClick={tambahKuisBaru}
              style={{
                backgroundColor: "#2563eb",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "8px 14px",
                fontWeight: 600,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              + Kuis baru
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          <input
            type="text"
            placeholder="Cari kuis atau bab..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: "1 1 240px",
              maxWidth: "360px",
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              backgroundColor: "#ffffff",
              color: "#0f172a",
              fontSize: "13px",
            }}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {KATEGORI_FILTER.map((kat) => {
              const aktif = selectedMapel === kat;
              return (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setSelectedMapel(kat)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "999px",
                    border: aktif ? "none" : "1px solid #e2e8f0",
                    backgroundColor: aktif ? "#0f172a" : "#ffffff",
                    color: "#0f172a",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {kat}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(265px, 1fr))",
            gap: "14px",
          }}
        >
          {kuisTersaring.map((kuis) => {
            const aktif = kuisAktif && kuisAktif.id === kuis.id;
            const jumlah =
              kuis.id === "kuis-b3"
                ? soalDariApp.length + kuis.soalTambahan.length
                : kuis.soalTambahan.length || 12;

            return (
              <div
                key={kuis.id}
                onClick={() => setSelectedKuisId(kuis.id)}
                style={{
                  backgroundColor: "#ffffff",
                  border: aktif ? "2px solid #2563eb" : "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "16px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      backgroundColor: kuis.badgeBg,
                      color: "#0f172a",
                      fontWeight: 800,
                      fontSize: "12px",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {kuis.kode}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "14px" }}>
                      {kuis.judul}
                    </div>
                    <div style={{ fontSize: "12px", color: "#0f172a"}}>
                      {kuis.mapel} · {kuis.kelas}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ fontWeight: 600, color: "#0f172a"}}>
                    {jumlah} soal
                  </span>
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: "999px",
                      fontSize: "11px",
                      fontWeight: 700,
                      backgroundColor:
                        kuis.status === "Siap" ? "#dcfce7" : "#f1f5f9",
                      color: "#0f172a",
                    }}
                  >
                    {kuis.status}
                  </span>
                </div>

                <div
                  style={{
                    height: "6px",
                    borderRadius: "999px",
                    overflow: "hidden",
                    display: "flex",
                    backgroundColor: "#f1f5f9",
                  }}
                >
                  <div
                    style={{ width: `${kuis.c1c2}%`, backgroundColor: "#fb923c" }}
                  />
                  <div
                    style={{ width: `${kuis.c3}%`, backgroundColor: "#2dd4bf" }}
                  />
                  <div
                    style={{ width: `${kuis.hots}%`, backgroundColor: "#818cf8" }}
                  />
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedKuisId(kuis.id);
                    }}
                    style={{
                      flex: 1,
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: aktif ? "#dbeafe" : "#f1f5f9",
                      color: "#0f172a",
                      fontWeight: 600,
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Lihat soal
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedKuisId(kuis.id);
                      if (daftarButirSoal[0]) {
                        setEditingId(daftarButirSoal[0].id);
                        setDraftTeks(daftarButirSoal[0].pertanyaan);
                      }
                    }}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      backgroundColor: "#ffffff",
                      color: "#f8fafc",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => hapusKuis(kuis.id, e)}
                    style={{
                      padding: "6px 9px",
                      borderRadius: "8px",
                      border: "1px solid #fecaca",
                      backgroundColor: "#fef2f2",
                      color: "#dc2626",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    🗑
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            gap: "14px",
            marginTop: "14px",
            fontSize: "11px",
            color: "#0f172a",
          }}
        >
          <span>● C1–C2</span>
          <span>● C3</span>
          <span>● C4–C6 (HOTS)</span>
        </div>
      </section>

      {kuisAktif && (
        <section
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "20px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
                Soal dalam kuis: {kuisAktif.judul}
              </h3>
              <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#0f172a"}}>
                {kuisAktif.mapel} · {kuisAktif.kelas} · {daftarButirSoal.length} soal
                ditampilkan
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={onPreviewClick}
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
                Pakai di sesi
              </button>
              <button
                type="button"
                onClick={onTambahSoalClick}
                style={{
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                + Tambah soal ke kuis
              </button>
            </div>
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
                  <th style={{ padding: "8px" }}>No</th>
                  <th style={{ padding: "8px" }}>Soal</th>
                  <th style={{ padding: "8px" }}>Bloom</th>
                  <th style={{ padding: "8px" }}>Tipe</th>
                  <th style={{ padding: "8px" }}>Durasi</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftarButirSoal.map((item, idx) => {
                  const sedangEdit = editingId === item.id;
                  const badge = getBloomBadge(item.bloom);

                  return (
                    <tr key={item.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "10px 8px", fontWeight: 600 }}>
                        {idx + 1}
                      </td>
                      <td style={{ padding: "10px 8px" }}>
                        {sedangEdit ? (
                          <input
                            type="text"
                            value={draftTeks}
                            onChange={(e) => setDraftTeks(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "6px 8px",
                              borderRadius: "6px",
                              border: "1px solid #93c5fd",
                              backgroundColor: "#ffffff",
                              color: "#0f172a",
                            }}
                          />
                        ) : (
                          item.pertanyaan
                        )}
                      </td>
                      <td style={{ padding: "10px 8px" }}>
                        <span
                          style={{
                            ...badge,
                            padding: "2px 8px",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: 700,
                          }}
                        >
                          {item.bloom}
                        </span>
                      </td>
                      <td style={{ padding: "10px 8px", color: "#0f172a"}}>
                        {item.tipe}
                      </td>
                      <td style={{ padding: "10px 8px", color: "#0f172a"}}>
                        {item.durasi}
                      </td>
                      <td
                        style={{
                          padding: "10px 8px",
                          textAlign: "right",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {sedangEdit ? (
                          <button
                            type="button"
                            onClick={() => simpanEdit(item)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#0f172a",
                              fontWeight: 700,
                              cursor: "pointer",
                              marginRight: "8px",
                            }}
                          >
                            Simpan
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setDraftTeks(item.pertanyaan);
                            }}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#2563eb",
                              fontWeight: 600,
                              cursor: "pointer",
                              marginRight: "8px",
                            }}
                          >
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => hapusButir(item)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#dc2626",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}


