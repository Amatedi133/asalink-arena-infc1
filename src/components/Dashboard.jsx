import React from 'react';

const Dashboard = ({ jumlahSoal = 0, onPindahHalaman }) => {
  const jumlahOpsiStandar = jumlahSoal * 4;

  return (
    <section className="card-box">
      <h2 className="section-title">Dashboard Asalink Arena</h2>
      <p className="empty-text" style={{ marginBottom: '16px' }}>
        Ringkasan bank soal dan akses cepat ke halaman pengelolaan soal.
      </p>

      <div className="opsi-grid" style={{ marginBottom: '20px' }}>
        <div className="soal-item">
          <p className="soal-pertanyaan">Total Soal Tersimpan</p>
          <p className="soal-kunci" style={{ fontSize: '1.35rem' }}>
            {jumlahSoal} Soal
          </p>
        </div>

        <div className="soal-item">
          <p className="soal-pertanyaan">Kapasitas Opsi (A - D)</p>
          <p className="soal-pertanyaan" style={{ margin: 0, color: '#2563eb', fontSize: '1.35rem' }}>
            {jumlahOpsiStandar} Pilihan
          </p>
        </div>
      </div>

      <div className="nav-tabs">
        <button
          type="button"
          className="btn-primary"
          onClick={() => onPindahHalaman && onPindahHalaman('tambah-soal')}
        >
          Tambah Soal Baru
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={() => onPindahHalaman && onPindahHalaman('daftar-soal')}
        >
          Lihat Daftar Soal
        </button>
      </div>
    </section>
  );
};

export default Dashboard;