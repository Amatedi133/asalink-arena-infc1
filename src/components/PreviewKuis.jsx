import { useState } from "react";

export default function PreviewKuis({ soalList = [], onKembali }) {
  const [indeksAktif, setIndeksAktif] = useState(0);
  const [jawabanDipilih, setJawabanDipilih] = useState({});
  const [selesai, setSelesai] = useState(false);

  if (!soalList.length) {
    return (
      <section className="card preview-kuis">
        <h2>Preview Kuis Asalink Arena</h2>
        <p>Belum ada soal yang bisa dipratinjau. Tambahkan soal terlebih dahulu.</p>
        <button type="button" className="btn-primary" onClick={onKembali}>
          Kembali ke Dashboard
        </button>
      </section>
    );
  }

  const soalSaatIni = soalList[indeksAktif];
  const opsiKeys = ["A", "B", "C", "D"];

  const pilihJawaban = (opsi) => {
    if (selesai) return;
    setJawabanDipilih((prev) => ({
      ...prev,
      [soalSaatIni.id ?? indeksAktif]: opsi,
    }));
  };

  const hitungSkor = () => {
    let benar = 0;
    soalList.forEach((item, idx) => {
      const key = item.id ?? idx;
      if (jawabanDipilih[key] === item.jawabanBenar) {
        benar += 1;
      }
    });
    return {
      benar,
      total: soalList.length,
      nilai: Math.round((benar / soalList.length) * 100),
    };
  };

  const hasil = hitungSkor();
  const pilihanUser = jawabanDipilih[soalSaatIni.id ?? indeksAktif];

  return (
    <section className="card preview-kuis">
      <div className="preview-header">
        <div>
          <h2>Simulasi & Preview Soal</h2>
          <p>
            Soal {indeksAktif + 1} dari {soalList.length}
          </p>
        </div>
        <span className="badge-skor">
          Terjawab: {Object.keys(jawabanDipilih).length}/{soalList.length}
        </span>
      </div>

      {!selesai ? (
        <>
          <div className="soal-box">
            <h3 className="pertanyaan">{soalSaatIni.pertanyaan}</h3>

            <div className="opsi-list">
              {opsiKeys.map((huruf) => {
                const teksOpsi = soalSaatIni.opsi?.[huruf] ?? `Opsi ${huruf}`;
                const aktif = pilihanUser === huruf;
                return (
                  <button
                    key={huruf}
                    type="button"
                    className={`opsi-item ${aktif ? "selected" : ""}`}
                    onClick={() => pilihJawaban(huruf)}
                  >
                    <strong>{huruf}.</strong> {teksOpsi}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="preview-actions">
            <button
              type="button"
              disabled={indeksAktif === 0}
              onClick={() => setIndeksAktif((prev) => prev - 1)}
            >
              Sebelumnya
            </button>

            {indeksAktif < soalList.length - 1 ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setIndeksAktif((prev) => prev + 1)}
              >
                Soal Berikutnya
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setSelesai(true)}
              >
                Lihat Hasil Kuis
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="hasil-kuis">
          <h3>Hasil Simulasi Asalink Arena</h3>
          <p className="skor-angka">
            Nilai: <strong>{hasil.nilai}</strong> ({hasil.benar} dari {hasil.total} benar)
          </p>
          <div className="preview-actions">
            <button
              type="button"
              onClick={() => {
                setJawabanDipilih({});
                setIndeksAktif(0);
                setSelesai(false);
              }}
            >
              Ulangi Simulasi
            </button>
            <button type="button" className="btn-primary" onClick={onKembali}>
              Kembali ke Dashboard
            </button>
          </div>
        </div>
      )}
    </section>
  );
}