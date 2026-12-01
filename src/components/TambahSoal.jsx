import React, { useState } from 'react';

const TambahSoal = ({ onTambahSoal }) => {
  const [pertanyaan, setPertanyaan] = useState('');
  const [opsiA, setOpsiA] = useState('');
  const [opsiB, setOpsiB] = useState('');
  const [opsiC, setOpsiC] = useState('');
  const [opsiD, setOpsiD] = useState('');
  const [jawabanBenar, setJawabanBenar] = useState('A');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!pertanyaan.trim() || !opsiA.trim() || !opsiB.trim()) {
      alert('Pertanyaan serta minimal Opsi A dan Opsi B wajib diisi.');
      return;
    }

    const soalBaru = {
      id: Date.now(),
      pertanyaan: pertanyaan.trim(),
      opsi: {
        A: opsiA.trim(),
        B: opsiB.trim(),
        C: opsiC.trim(),
        D: opsiD.trim(),
      },
      jawabanBenar,
    };

    if (onTambahSoal) {
      onTambahSoal(soalBaru);
    }

    alert('Soal berhasil ditambahkan.');
    setPertanyaan('');
    setOpsiA('');
    setOpsiB('');
    setOpsiC('');
    setOpsiD('');
    setJawabanBenar('A');
  };

  return (
    <section className="card-box">
      <h2 className="section-title">Tambah Soal Baru</h2>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="pertanyaan" className="form-label">
            Pertanyaan
          </label>
          <textarea
            id="pertanyaan"
            rows="3"
            className="form-input"
            placeholder="Tulis pertanyaan di sini..."
            value={pertanyaan}
            onChange={(e) => setPertanyaan(e.target.value)}
            required
          />
        </div>

        <div className="opsi-grid">
          <div className="form-group">
            <label htmlFor="opsi-a" className="form-label">
              Opsi A
            </label>
            <input
              id="opsi-a"
              type="text"
              className="form-input"
              placeholder="Masukkan pilihan A"
              value={opsiA}
              onChange={(e) => setOpsiA(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="opsi-b" className="form-label">
              Opsi B
            </label>
            <input
              id="opsi-b"
              type="text"
              className="form-input"
              placeholder="Masukkan pilihan B"
              value={opsiB}
              onChange={(e) => setOpsiB(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="opsi-c" className="form-label">
              Opsi C
            </label>
            <input
              id="opsi-c"
              type="text"
              className="form-input"
              placeholder="Masukkan pilihan C (opsional)"
              value={opsiC}
              onChange={(e) => setOpsiC(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="opsi-d" className="form-label">
              Opsi D
            </label>
            <input
              id="opsi-d"
              type="text"
              className="form-input"
              placeholder="Masukkan pilihan D (opsional)"
              value={opsiD}
              onChange={(e) => setOpsiD(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="kunci-jawaban" className="form-label">
            Kunci Jawaban
          </label>
          <select
            id="kunci-jawaban"
            className="form-input"
            value={jawabanBenar}
            onChange={(e) => setJawabanBenar(e.target.value)}
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </div>

        <button type="submit" className="btn-primary">
          Simpan Soal
        </button>
      </form>
    </section>
  );
};

export default TambahSoal;