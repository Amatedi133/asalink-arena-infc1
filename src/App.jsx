import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import TambahSoal from './components/TambahSoal';
import './App.css';

function App() {
  const [halaman, setHalaman] = useState('dashboard');
  const [daftarSoal, setDaftarSoal] = useState([
    {
      id: 1,
      pertanyaan: 'Apa kepanjangan dari HTML?',
      opsi: {
        A: 'Hyper Text Markup Language',
        B: 'High Tech Modern Language',
        C: 'Hyperlink and Text Management Language',
        D: 'Home Tool Markup Language',
      },
      jawabanBenar: 'A',
    },
    {
      id: 2,
      pertanyaan: 'Perintah Git untuk mengunggah commit lokal ke remote adalah...',
      opsi: {
        A: 'git pull',
        B: 'git clone',
        C: 'git push',
        D: 'git fetch',
      },
      jawabanBenar: 'C',
    },
  ]);

  const handleTambahSoal = (soalBaru) => {
    setDaftarSoal((prev) => [...prev, soalBaru]);
  };

  return (
    <div className="app-wrapper">
      <div className="app-container">
        <header className="app-header">
          <h1 className="app-title">Asalink Arena - Manajemen Soal</h1>
          <nav className="nav-tabs">
            <button
              type="button"
              onClick={() => setHalaman('dashboard')}
              className={`nav-btn ${halaman === 'dashboard' ? 'active' : ''}`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setHalaman('tambah-soal')}
              className={`nav-btn ${halaman === 'tambah-soal' ? 'active' : ''}`}
            >
              Tambah Soal
            </button>
            <button
              type="button"
              onClick={() => setHalaman('daftar-soal')}
              className={`nav-btn ${halaman === 'daftar-soal' ? 'active' : ''}`}
            >
              Daftar Soal ({daftarSoal.length})
            </button>
          </nav>
        </header>

        {halaman === 'dashboard' && (
          <Dashboard
            jumlahSoal={daftarSoal.length}
            onPindahHalaman={setHalaman}
          />
        )}

        {halaman === 'tambah-soal' && (
          <TambahSoal onTambahSoal={handleTambahSoal} />
        )}

        {halaman === 'daftar-soal' && (
          <section className="card-box">
            <h2 className="section-title">Daftar Soal Tersimpan</h2>
            {daftarSoal.length === 0 ? (
              <p className="empty-text">Belum ada soal yang ditambahkan.</p>
            ) : (
              <div className="soal-list">
                {daftarSoal.map((item, index) => (
                  <article key={item.id} className="soal-item">
                    <p className="soal-pertanyaan">
                      {index + 1}. {item.pertanyaan}
                    </p>
                    <ul className="soal-opsi">
                      <li>A: {item.opsi.A}</li>
                      <li>B: {item.opsi.B}</li>
                      {item.opsi.C && <li>C: {item.opsi.C}</li>}
                      {item.opsi.D && <li>D: {item.opsi.D}</li>}
                    </ul>
                    <p className="soal-kunci">Kunci Jawaban: {item.jawabanBenar}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default App;