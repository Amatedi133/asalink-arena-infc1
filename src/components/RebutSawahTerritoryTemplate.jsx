import React, { useMemo, useState } from "react";

const TIM_INFO = {
  A: { nama: "Tim Komering", badgeBg: "#818cf8", badgeText: "#ffffff" },
  B: { nama: "Tim Ogan", badgeBg: "#fb923c", badgeText: "#ffffff" },
  D: { nama: "Tim Musi", badgeBg: "#e879f9", badgeText: "#ffffff" },
  C: { nama: "Tim Lematang", badgeBg: "#34d399", badgeText: "#052e16" },
};

const INITIAL_GRID = [
  [
    { id: "r0c0", row: 0, col: 0, owner: "A", nilai: 100, tipe: "milik" },
    { id: "r0c1", row: 0, col: 1, owner: "A", nilai: 100, tipe: "milik" },
    { id: "r0c2", row: 0, col: 2, owner: null, nilai: 200, tipe: "tunas" },
    { id: "r0c3", row: 0, col: 3, owner: "B", nilai: 100, tipe: "milik" },
    { id: "r0c4", row: 0, col: 4, owner: "B", nilai: 100, tipe: "milik" },
  ],
  [
    { id: "r1c0", row: 1, col: 0, owner: "A", nilai: 100, tipe: "milik" },
    { id: "r1c1", row: 1, col: 1, owner: null, nilai: 300, tipe: "tunas" },
    { id: "r1c2", row: 1, col: 2, owner: null, nilai: 300, tipe: "netral" },
    { id: "r1c3", row: 1, col: 3, owner: null, nilai: 300, tipe: "netral" },
    { id: "r1c4", row: 1, col: 4, owner: "B", nilai: 100, tipe: "milik" },
  ],
  [
    { id: "r2c0", row: 2, col: 0, owner: null, nilai: 200, tipe: "tunas" },
    { id: "r2c1", row: 2, col: 1, owner: null, nilai: 300, tipe: "netral" },
    { id: "r2c2", row: 2, col: 2, owner: null, nilai: 500, tipe: "lumbung" },
    { id: "r2c3", row: 2, col: 3, owner: null, nilai: 300, tipe: "netral" },
    { id: "r2c4", row: 2, col: 4, owner: null, nilai: 200, tipe: "netral" },
  ],
  [
    { id: "r3c0", row: 3, col: 0, owner: "C", nilai: 100, tipe: "milik" },
    { id: "r3c1", row: 3, col: 1, owner: null, nilai: 300, tipe: "netral" },
    { id: "r3c2", row: 3, col: 2, owner: null, nilai: 300, tipe: "netral" },
    { id: "r3c3", row: 3, col: 3, owner: null, nilai: 300, tipe: "netral" },
    { id: "r3c4", row: 3, col: 4, owner: "D", nilai: 100, tipe: "milik" },
  ],
  [
    { id: "r4c0", row: 4, col: 0, owner: "C", nilai: 100, tipe: "milik" },
    { id: "r4c1", row: 4, col: 1, owner: null, nilai: 100, tipe: "netral" },
    { id: "r4c2", row: 4, col: 2, owner: null, nilai: 200, tipe: "netral" },
    { id: "r4c3", row: 4, col: 3, owner: "D", nilai: 100, tipe: "milik" },
    { id: "r4c4", row: 4, col: 4, owner: "D", nilai: 100, tipe: "milik" },
  ],
];

const BANK_SOAL_PETAK = [
  {
    pertanyaan: "Jika f(x) = x² dan g(x) = x + 1, berapakah (f ∘ g)(2)?",
    kunci: "C",
    pembahasan: "g(2) = 2 + 1 = 3, lalu f(3) = 3² = 9.",
    opsi: [
      { kode: "A", nilai: "5", suaraAwal: 0, bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "6", suaraAwal: 1, bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "9", suaraAwal: 3, bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "4", suaraAwal: 0, bg: "#f9a8d4", text: "#500724" },
    ],
  },
  {
    pertanyaan: "Diketahui f(x) = 2x - 3. Berapakah nilai f(5)?",
    kunci: "B",
    pembahasan: "f(5) = 2(5) - 3 = 10 - 3 = 7.",
    opsi: [
      { kode: "A", nilai: "6", suaraAwal: 1, bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "7", suaraAwal: 2, bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "8", suaraAwal: 1, bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "10", suaraAwal: 0, bg: "#f9a8d4", text: "#500724" },
    ],
  },
  {
    pertanyaan: "Jika f(x) = 3x + 2 dan g(x) = 2x, tentukan (g ∘ f)(1)!",
    kunci: "D",
    pembahasan: "f(1) = 3(1) + 2 = 5, lalu g(5) = 2(5) = 10.",
    opsi: [
      { kode: "A", nilai: "5", suaraAwal: 0, bg: "#a5b4fc", text: "#1e1b4b" },
      { kode: "B", nilai: "7", suaraAwal: 1, bg: "#fdba74", text: "#431407" },
      { kode: "C", nilai: "8", suaraAwal: 1, bg: "#6ee7b7", text: "#064e3b" },
      { kode: "D", nilai: "10", suaraAwal: 2, bg: "#f9a8d4", text: "#500724" },
    ],
  },
];

function GridSawah({ grid, selectedPetakId, onSelectPetak, compact = false }) {
  return (
    <div
      style={{
        backgroundColor: "#b48a5a",
        border: "3px solid #785028",
        borderRadius: compact ? "14px" : "18px",
        padding: compact ? "8px" : "12px",
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: compact ? "5px" : "8px",
        boxShadow: "inset 0 2px 6px rgba(0,0,0,0.22)",
        pointerEvents: "auto",
      }}
    >
      {grid.flat().map((cell) => {
        const isSelected = selectedPetakId === cell.id;
        const ownerInfo = cell.owner ? TIM_INFO[cell.owner] : null;

        let bgCell = "#5f7d76";
        let borderCell = isSelected ? "2.5px solid #fef08a" : "1.5px solid #48635d";
        let textCell = "#e2e8f0";

        if (cell.tipe === "lumbung") {
          bgCell = "#eab308";
          borderCell = isSelected ? "2.5px solid #ffffff" : "2px solid #ca8a04";
          textCell = "#1e293b";
        } else if (cell.tipe === "tunas") {
          bgCell = "#47786d";
          borderCell = isSelected ? "2.5px solid #fef08a" : "2px dashed #bbf7d0";
          textCell = "#ecfdf5";
        } else if (ownerInfo) {
          bgCell = "#355e58";
          borderCell = isSelected ? "2.5px solid #ffffff" : "1.5px solid #23423e";
          textCell = "#f8fafc";
        }

        const clickable = cell.owner !== "A";

        return (
          <button
            key={cell.id}
            type="button"
            onClick={() => {
              if (clickable && typeof onSelectPetak === "function") {
                onSelectPetak(cell);
              }
            }}
            style={{
              aspectRatio: "1 / 1",
              backgroundColor: bgCell,
              border: borderCell,
              borderRadius: compact ? "8px" : "10px",
              color: "#0f172a",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: compact ? "1px" : "3px",
              cursor: clickable ? "pointer" : "default",
              padding: "2px",
              pointerEvents: "auto",
            }}
          >
            {ownerInfo && (
              <span
                style={{
                  width: compact ? "14px" : "20px",
                  height: compact ? "14px" : "20px",
                  borderRadius: "999px",
                  backgroundColor: ownerInfo.badgeBg,
                  color: "#0f172a",
                  fontSize: compact ? "8.5px" : "11px",
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                {cell.owner}
              </span>
            )}

            {cell.tipe === "tunas" && !ownerInfo && (
              <span style={{ fontSize: compact ? "11px" : "14px", lineHeight: 1, pointerEvents: "none" }}>
                🌱
              </span>
            )}

            {cell.tipe === "lumbung" && !ownerInfo && (
              <span style={{ fontSize: compact ? "11px" : "15px", lineHeight: 1, pointerEvents: "none" }}>
                🏠
              </span>
            )}

            <span
              style={{
                fontSize: compact ? "8px" : "10px",
                fontWeight: 800,
                lineHeight: 1.1,
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              {cell.tipe === "lumbung" && !ownerInfo
                ? compact
                  ? "500"
                  : "Lumbung 500"
                : cell.nilai}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function RebutSawahTerritoryTemplate({ onKembali }) {
  const [viewMode, setViewMode] = useState("all");
  const [grid, setGrid] = useState(INITIAL_GRID);
  const [selectedPetak, setSelectedPetak] = useState(null);
  const [soalAktif, setSoalAktif] = useState(BANK_SOAL_PETAK[0]);
  const [modalSoalTerbuka, setModalSoalTerbuka] = useState(false);
  const [suaraOpsi, setSuaraOpsi] = useState(() =>
    BANK_SOAL_PETAK[0].opsi.reduce((acc, item) => ({ ...acc, [item.kode]: item.suaraAwal }), {})
  );
  const [opsiDipilihKapten, setOpsiDipilihKapten] = useState(BANK_SOAL_PETAK[0].kunci);
  const [hasilKirimTim, setHasilKirimTim] = useState(null);

  const hasilPanenSementara = useMemo(() => {
    const stats = {
      A: { kode: "A", nama: "Tim Komering", petak: 0, poin: 0 },
      B: { kode: "B", nama: "Tim Ogan", petak: 0, poin: 0 },
      D: { kode: "D", nama: "Tim Musi", petak: 0, poin: 0 },
      C: { kode: "C", nama: "Tim Lematang", petak: 0, poin: 0 },
    };

    grid.flat().forEach((cell) => {
      if (cell.owner && stats[cell.owner]) {
        stats[cell.owner].petak += 1;
        stats[cell.owner].poin += cell.nilai;
      }
    });

    return Object.values(stats).sort((a, b) => b.poin - a.poin || b.petak - a.petak);
  }, [grid]);

  const bukaSoalUntukPetak = (cell) => {
    const idxSoal = (cell.row * 5 + cell.col) % BANK_SOAL_PETAK.length;
    const soalDipilih = BANK_SOAL_PETAK[idxSoal];
    setSelectedPetak(cell);
    setSoalAktif(soalDipilih);
    setSuaraOpsi(
      soalDipilih.opsi.reduce((acc, item) => ({ ...acc, [item.kode]: item.suaraAwal }), {})
    );
    setOpsiDipilihKapten(soalDipilih.opsi[0]?.kode || "A");
    setHasilKirimTim(null);
    setModalSoalTerbuka(true);
  };

  const handleVoteOpsi = (kode) => {
    setOpsiDipilihKapten(kode);
    setSuaraOpsi((prev) => ({
      ...prev,
      [kode]: (prev[kode] || 0) + 1,
    }));
    setHasilKirimTim(null);
  };

  const handleKirimJawabanKapten = () => {
    const benar = opsiDipilihKapten === soalAktif.kunci;
    if (benar && selectedPetak) {
      setGrid((prev) =>
        prev.map((row) =>
          row.map((cell) =>
            cell.id === selectedPetak.id ? { ...cell, owner: "A", tipe: "milik" } : cell
          )
        )
      );
    }
    const opsiObj = soalAktif.opsi.find((o) => o.kode === opsiDipilihKapten);
    setHasilKirimTim({
      benar,
      kode: opsiDipilihKapten,
      pesan: benar
        ? `Jawaban ${opsiDipilihKapten} (${opsiObj?.nilai ?? ""}) tepat! Petak direbut Tim Komering. ${soalAktif.pembahasan}`
        : `Jawaban ${opsiDipilihKapten} (${opsiObj?.nilai ?? ""}) belum tepat. ${soalAktif.pembahasan}`,
    });
  };

  const handleBackToLobby = () => {
    if (typeof onKembali === "function") {
      onKembali();
    } else {
      window.location.hash = "lobby";
    }
  };

  return (
    <div
      className="rebut-sawah-panel"
      style={{
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        position: "relative",
        zIndex: 1,
        pointerEvents: "auto",
      }}
    >
      {/* Top Bar Switcher */}
      <div
        className="rebut-sawah-topbar"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          padding: "10px 14px",
          borderRadius: "12px",
          position: "relative",
          zIndex: 5,
          pointerEvents: "auto",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {[
            { id: "all", label: "Semua Tampilan" },
            { id: "smartboard", label: "Web II · Territory Grid" },
            { id: "mobile_petak", label: "Mobile · Pilih Petak" },
            { id: "mobile_soal", label: "Mobile · Soal & Suara Tim" },
          ].map((tab) => {
            const aktif = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: 700,
                  backgroundColor: aktif ? "#f97316" : "#e2e8f0",
                  color: aktif ? "#ffffff" : "#0f172a",
                  pointerEvents: "auto",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleBackToLobby}
          style={{
            padding: "6px 12px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            backgroundColor: "#ffffff",
            color: "#0f172a",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
            pointerEvents: "auto",
          }}
        >
          ← Kembali ke Lobby
        </button>
      </div>

      {/* Konten Utama */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            viewMode === "all"
              ? "minmax(460px, 1.45fr) minmax(240px, 0.72fr) minmax(250px, 0.75fr)"
              : "1fr",
          gap: "16px",
          alignItems: "start",
        }}
      >
        {(viewMode === "all" || viewMode === "smartboard") && (
          <div
            className="rebut-sawah-smartboard"
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {/* Header Smartboard */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "17px", fontWeight: 800, color: "#0f172a"}}>Rebut Sawah</span>
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: "999px",
                    backgroundColor: "#14532d",
                    color: "#86efac",
                    fontSize: "10.5px",
                    fontWeight: 700,
                  }}
                >
                  Territory Grid
                </span>
                <span style={{ fontSize: "11px", color: "#475569" }}>
                  Matematika · Bab 2 Fungsi · mode Arena
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", color: "#475569" }}>Musim tanam 4 / 12</span>
                {selectedPetak && (
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: "8px",
                      backgroundColor: "#14532d",
                      border: "1px solid #4ade80",
                      fontSize: "10.5px",
                      fontWeight: 800,
                      color: "#fef08a",
                    }}
                  >
                    Petak {selectedPetak.row + 1}-{selectedPetak.col + 1} ({selectedPetak.nilai} poin)
                  </span>
                )}
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: "8px",
                    backgroundColor: "#f1f5f9",
                    border: "1px solid #cbd5e1",
                    fontSize: "11px",
                    fontWeight: 800,
                    color: "#0f172a",
                  }}
                >
                  Kode room <span style={{ color: "#0f172a", fontSize: "13px" }}>615 207</span>
                </span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "14px", alignItems: "start" }}>
              <GridSawah
                grid={grid}
                selectedPetakId={selectedPetak?.id}
                onSelectPetak={bukaSoalUntukPetak}
                compact={false}
              />

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div
                  style={{
                    backgroundColor: "#c7d2fe",
                    color: "#0f172a",
                    borderRadius: "12px",
                    padding: "12px",
                  }}
                >
                  <div style={{ fontSize: "10.5px", fontWeight: 700, color: "#0f172a"}}>Giliran menanam</div>
                  <div style={{ fontSize: "19px", fontWeight: 900, marginTop: "2px" }}>Tim Komering</div>
                  <div style={{ fontSize: "11px", color: "#0f172a", marginTop: "2px" }}>
                    Klik petak di grid untuk langsung membuka soal perebutan petak.
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    borderRadius: "12px",
                    padding: "10px 12px",
                    fontSize: "11px",
                    color: "#0f172a",
                    lineHeight: 1.45,
                  }}
                >
                  Ketuk petak mana pun pada sawah untuk membuka soal. Petak tengah adalah{" "}
                  <strong style={{ color: "#fde047" }}>lumbung padi (500)</strong>: soal tersulit, panen terbesar.
                </div>

                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <div style={{ fontSize: "11.5px", fontWeight: 800, color: "#0f172a" }}>Hasil panen sementara</div>
                  {hasilPanenSementara.map((tim) => {
                    const info = TIM_INFO[tim.kode];
                    return (
                      <div
                        key={tim.kode}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: "11.5px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span
                            style={{
                              width: "20px",
                              height: "20px",
                              borderRadius: "999px",
                              backgroundColor: info.badgeBg,
                              color: info.badgeText,
                              fontSize: "10.5px",
                              fontWeight: 800,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {tim.kode}
                          </span>
                          <span style={{ fontWeight: 700, color: "#0f172a"}}>{tim.nama}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <span style={{ fontSize: "10.5px", color: "#475569" }}>{tim.petak} petak</span>
                          <strong style={{ color: "#0f172a"}}>{tim.poin}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {(viewMode === "all" || viewMode === "mobile_petak") && (
          <div
            className="rebut-sawah-mobile-petak"
            style={{
              backgroundColor: "#ffffff",
              border: "4px solid #cbd5e1",
              borderRadius: "24px",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: "540px",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div
                style={{
                  backgroundColor: "#c7d2fe",
                  color: "#0f172a",
                  borderRadius: "12px",
                  padding: "10px",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "6px",
                }}
              >
                <div>
                  <div style={{ fontSize: "9.5px", fontWeight: 700, color: "#0f172a"}}>Giliran menanam</div>
                  <div style={{ fontSize: "14px", fontWeight: 900 }}>Tim Komering</div>
                </div>
                <span
                  style={{
                    padding: "2px 7px",
                    borderRadius: "999px",
                    backgroundColor: "#a5b4fc",
                    color: "#1e1b4b",
                    fontSize: "9px",
                    fontWeight: 800,
                  }}
                >
                  Kapten
                </span>
              </div>

              <div style={{ fontSize: "10px", color: "#475569", lineHeight: 1.4 }}>
                Ketuk satu petak sawah untuk langsung membuka soal.
              </div>

              <GridSawah
                grid={grid}
                selectedPetakId={selectedPetak?.id}
                onSelectPetak={bukaSoalUntukPetak}
                compact={true}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                if (selectedPetak) {
                  setModalSoalTerbuka(true);
                } else {
                  setViewMode("mobile_soal");
                }
              }}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#16a34a",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              {selectedPetak ? `Buka Soal Petak (${selectedPetak.nilai} poin)` : "Buka Soal Petak"}
            </button>
          </div>
        )}

        {(viewMode === "all" || viewMode === "mobile_soal") && (
          <div
            className="rebut-sawah-mobile-soal"
            style={{
              backgroundColor: "#ffffff",
              border: "4px solid #cbd5e1",
              borderRadius: "24px",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: "540px",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "9.5px" }}>
                <span style={{ color: "#475569" }}>
                  Tim Komering · petak {selectedPetak ? `${selectedPetak.row + 1}-${selectedPetak.col + 1}` : "1-3"} ·{" "}
                  {selectedPetak ? `${selectedPetak.nilai} poin` : "200 poin"}
                </span>
                <strong style={{ color: "#fbbf24" }}>38 dtk</strong>
              </div>

              <div
                style={{
                  backgroundColor: "#f1f5f9",
                  border: "1px solid #cbd5e1",
                  borderRadius: "12px",
                  padding: "11px",
                  fontSize: "12px",
                  fontWeight: 800,
                  lineHeight: 1.4,
                  color: "#0f172a",
                }}
              >
                {soalAktif.pertanyaan}
              </div>

              <div style={{ fontSize: "9.5px", color: "#475569" }}>
                Pilih jawabanmu. Suara tim terlihat oleh semua anggota.
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                {soalAktif.opsi.map((opt) => {
                  const isKaptenPick = opsiDipilihKapten === opt.kode;
                  const jumlahSuara = suaraOpsi[opt.kode] ?? opt.suaraAwal;
                  return (
                    <button
                      key={opt.kode}
                      type="button"
                      onClick={() => handleVoteOpsi(opt.kode)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "9px 10px",
                        borderRadius: "10px",
                        border: isKaptenPick ? "2px solid #ffffff" : "none",
                        backgroundColor: opt.bg,
                        color: "#0f172a",
                        cursor: "pointer",
                        fontWeight: 800,
                        fontSize: "11.5px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span
                          style={{
                            width: "20px",
                            height: "20px",
                            borderRadius: "6px",
                            backgroundColor: "rgba(15, 23, 42, 0.14)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "10.5px",
                          }}
                        >
                          {opt.kode}
                        </span>
                        <span>{opt.nilai}</span>
                      </div>
                      <span style={{ fontSize: "9.5px", fontWeight: 700 }}>{jumlahSuara} suara</span>
                    </button>
                  );
                })}
              </div>

              {hasilKirimTim && (
                <div
                  style={{
                    backgroundColor: hasilKirimTim.benar ? "#dcfce7" : "#fee2e2",
                    color: hasilKirimTim.benar ? "#14532d" : "#7f1d1d",
                    borderRadius: "10px",
                    padding: "8px 10px",
                    fontSize: "10px",
                    fontWeight: 700,
                    lineHeight: 1.35,
                  }}
                >
                  {hasilKirimTim.pesan}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
              <div style={{ fontSize: "9px", color: "#475569", textAlign: "center", lineHeight: 1.35 }}>
                Kapten mengirim jawaban akhir tim. Jawaban dengan suara terbanyak ditandai sebagai saran.
              </div>
              <button
                type="button"
                onClick={handleKirimJawabanKapten}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#f97316",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: "11px",
                  cursor: "pointer",
                }}
              >
                Kirim jawaban tim (kapten)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Soal Saat Petak Diklik */}
      {modalSoalTerbuka && selectedPetak && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(2, 10, 8, 0.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 50,
          }}
        >
          <div
            className="rebut-sawah-modal"
            style={{
              width: "100%",
              maxWidth: "460px",
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "18px",
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              color: "#0f172a",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
              <div>
                <div style={{ fontSize: "11px", color: "#0f172a", fontWeight: 700 }}>
                  Soal Petak {selectedPetak.row + 1}-{selectedPetak.col + 1} · {selectedPetak.nilai} poin
                </div>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a", marginTop: "2px" }}>
                  Perebutan Sawah — Tim Komering
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalSoalTerbuka(false)}
                style={{
                  padding: "5px 10px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#f1f5f9",
                  color: "#0f172a",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Tutup
              </button>
            </div>

            <div
              style={{
                backgroundColor: "#f1f5f9",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "12px",
                fontSize: "13px",
                fontWeight: 800,
                lineHeight: 1.45,
              }}
            >
              {soalAktif.pertanyaan}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {soalAktif.opsi.map((opt) => {
                const isPick = opsiDipilihKapten === opt.kode;
                const suara = suaraOpsi[opt.kode] ?? opt.suaraAwal;
                return (
                  <button
                    key={opt.kode}
                    type="button"
                    onClick={() => handleVoteOpsi(opt.kode)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: isPick ? "2px solid #ffffff" : "none",
                      backgroundColor: opt.bg,
                      color: "#0f172a",
                      fontWeight: 800,
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span
                        style={{
                          width: "22px",
                          height: "22px",
                          borderRadius: "6px",
                          backgroundColor: "rgba(15, 23, 42, 0.16)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {opt.kode}
                      </span>
                      <span>{opt.nilai}</span>
                    </div>
                    <span style={{ fontSize: "10.5px" }}>{suara} suara</span>
                  </button>
                );
              })}
            </div>

            {hasilKirimTim && (
              <div
                style={{
                  backgroundColor: hasilKirimTim.benar ? "#dcfce7" : "#fee2e2",
                  color: hasilKirimTim.benar ? "#14532d" : "#7f1d1d",
                  borderRadius: "10px",
                  padding: "10px 12px",
                  fontSize: "11px",
                  fontWeight: 700,
                  lineHeight: 1.4,
                }}
              >
                {hasilKirimTim.pesan}
              </div>
            )}

            <button
              type="button"
              onClick={handleKirimJawabanKapten}
              style={{
                width: "100%",
                padding: "11px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#f97316",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Kirim jawaban tim (kapten)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
