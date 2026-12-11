-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 11, 2026 at 02:33 AM
-- Server version: 8.0.30
-- PHP Version: 8.3.7

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_edugame`
--

-- --------------------------------------------------------

--
-- Table structure for table `guru`
--

CREATE TABLE `guru` (
  `id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `mapel` varchar(60) DEFAULT NULL,
  `sekolah` varchar(120) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `guru`
--

INSERT INTO `guru` (`id`, `nama`, `email`, `password_hash`, `mapel`, `sekolah`, `created_at`) VALUES
(1, 'Guru Demo', 'guru.demo.1796872392080@edugame.local', '$2y$10$vqD3nxRGVO/sOFu88183iuWJ7yh9AtGsNRNRa4S98USsXAVWeCtPO', 'Matematika', 'Sekolah Demo', '2026-12-10 10:13:12');

-- --------------------------------------------------------

--
-- Table structure for table `jawaban`
--

CREATE TABLE `jawaban` (
  `id` int NOT NULL,
  `siswa_id` int NOT NULL,
  `soal_id` int NOT NULL,
  `opsi_id` int DEFAULT NULL,
  `sesi_id` int DEFAULT NULL,
  `latihan_id` int DEFAULT NULL,
  `isian` varchar(255) DEFAULT NULL,
  `benar` tinyint(1) DEFAULT '0',
  `waktu_ms` int DEFAULT '0',
  `yakin` enum('ragu','cukup','yakin') DEFAULT 'yakin',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jawaban_peserta`
--

CREATE TABLE `jawaban_peserta` (
  `id` int NOT NULL,
  `sesi_id` int NOT NULL,
  `peserta_id` int NOT NULL,
  `soal_id` int NOT NULL,
  `opsi_id` int DEFAULT NULL,
  `jawaban_teks` varchar(255) DEFAULT NULL,
  `is_benar` tinyint(1) NOT NULL DEFAULT '0',
  `poin_diperoleh` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `jawaban_peserta`
--

INSERT INTO `jawaban_peserta` (`id`, `sesi_id`, `peserta_id`, `soal_id`, `opsi_id`, `jawaban_teks`, `is_benar`, `poin_diperoleh`, `created_at`) VALUES
(1, 2, 1, 2, NULL, 'A. git pull', 0, 0, '2026-12-10 12:37:43'),
(2, 1, 1, 1, NULL, 'B. HighText Machine Language', 0, 0, '2026-12-10 12:38:31'),
(3, 1, 1, 2, NULL, 'D. git status', 0, 0, '2026-12-10 12:38:38');

-- --------------------------------------------------------

--
-- Table structure for table `kelas`
--

CREATE TABLE `kelas` (
  `id` int NOT NULL,
  `guru_id` int NOT NULL,
  `nama` varchar(40) NOT NULL,
  `tahun_ajaran` varchar(20) NOT NULL,
  `kode_gabung` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `kelas`
--

INSERT INTO `kelas` (`id`, `guru_id`, `nama`, `tahun_ajaran`, `kode_gabung`) VALUES
(1, 1, 'XII IPA 1', '2026/2027', 'KLS-XII1');

-- --------------------------------------------------------

--
-- Table structure for table `kuis`
--

CREATE TABLE `kuis` (
  `id` int NOT NULL,
  `guru_id` int NOT NULL,
  `judul` varchar(150) NOT NULL,
  `mapel` varchar(60) DEFAULT NULL,
  `bab` varchar(60) DEFAULT NULL,
  `kelas_sasaran` varchar(10) DEFAULT NULL,
  `status` enum('draf','siap') DEFAULT 'draf'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `kuis`
--

INSERT INTO `kuis` (`id`, `guru_id`, `judul`, `mapel`, `bab`, `kelas_sasaran`, `status`) VALUES
(1, 1, 'Kuis Aljabar Dasar', 'Matematika', 'Persamaan Linear', 'XII IPA 1', 'siap');

-- --------------------------------------------------------

--
-- Table structure for table `latihan`
--

CREATE TABLE `latihan` (
  `id` int NOT NULL,
  `siswa_id` int NOT NULL,
  `kuis_id` int NOT NULL,
  `skor` int DEFAULT '0',
  `mulai_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `selesai_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `opsi`
--

CREATE TABLE `opsi` (
  `id` int NOT NULL,
  `soal_id` int NOT NULL,
  `huruf` char(1) NOT NULL,
  `teks` varchar(255) NOT NULL,
  `is_kunci` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `opsi`
--

INSERT INTO `opsi` (`id`, `soal_id`, `huruf`, `teks`, `is_kunci`) VALUES
(1, 1, 'A', '2', 0),
(2, 1, 'B', '4', 1),
(3, 1, 'C', '6', 0),
(4, 1, 'D', '8', 0),
(5, 2, 'A', '2', 0),
(6, 2, 'B', '4', 1),
(7, 2, 'C', '6', 0),
(8, 2, 'D', '8', 0);

-- --------------------------------------------------------

--
-- Table structure for table `peserta_sesi`
--

CREATE TABLE `peserta_sesi` (
  `id` int NOT NULL,
  `sesi_id` int NOT NULL,
  `siswa_id` int NOT NULL,
  `tim` char(1) DEFAULT NULL,
  `poin` int DEFAULT '0',
  `tereliminasi` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `petak_sawah`
--

CREATE TABLE `petak_sawah` (
  `id` int NOT NULL,
  `sesi_id` int NOT NULL,
  `baris` tinyint NOT NULL,
  `kolom` tinyint NOT NULL,
  `nilai` int DEFAULT '100',
  `tim_pemilik` char(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sesi`
--

CREATE TABLE `sesi` (
  `id` int NOT NULL,
  `guru_id` int NOT NULL,
  `kuis_id` int NOT NULL,
  `kelas_id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `template` enum('speed_clash','rebut_sawah') NOT NULL,
  `mode` enum('latihan','arena') NOT NULL,
  `kode_room` char(6) NOT NULL,
  `status` enum('draf','terjadwal','berlangsung','selesai') DEFAULT 'draf',
  `jadwal` datetime DEFAULT NULL,
  `mulai_at` datetime DEFAULT NULL,
  `selesai_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `siswa`
--

CREATE TABLE `siswa` (
  `id` int NOT NULL,
  `kelas_id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `nis` varchar(20) NOT NULL,
  `tim_default` varchar(30) DEFAULT NULL,
  `login_terakhir` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `siswa`
--

INSERT INTO `siswa` (`id`, `kelas_id`, `nama`, `nis`, `tim_default`, `login_terakhir`) VALUES
(1, 1, 'Rara Anggraini', '20261040', 'KOMERING', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `smartboard`
--

CREATE TABLE `smartboard` (
  `id` int NOT NULL,
  `guru_id` int NOT NULL,
  `nama` varchar(80) NOT NULL,
  `kode_pairing` varchar(10) NOT NULL,
  `terakhir_aktif` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `soal`
--

CREATE TABLE `soal` (
  `id` int NOT NULL,
  `kuis_id` int NOT NULL,
  `tipe` enum('pg','bs','isian') NOT NULL,
  `teks` text NOT NULL,
  `bloom` enum('C1','C2','C3','C4','C5','C6') DEFAULT 'C1',
  `kesulitan` enum('mudah','sedang','sulit') DEFAULT 'mudah',
  `durasi_detik` int DEFAULT '30',
  `pembahasan` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `soal`
--

INSERT INTO `soal` (`id`, `kuis_id`, `tipe`, `teks`, `bloom`, `kesulitan`, `durasi_detik`, `pembahasan`) VALUES
(1, 1, 'pg', 'Berapakah nilai x jika 2x + 4 = 12?', 'C2', 'mudah', 30, '2x = 8 maka x = 4'),
(2, 1, 'pg', 'Berapakah nilai x jika 2x + 4 = 12?', 'C2', 'mudah', 30, '2x = 8 maka x = 4');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `guru`
--
ALTER TABLE `guru`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `jawaban`
--
ALTER TABLE `jawaban`
  ADD PRIMARY KEY (`id`),
  ADD KEY `siswa_id` (`siswa_id`),
  ADD KEY `soal_id` (`soal_id`),
  ADD KEY `opsi_id` (`opsi_id`),
  ADD KEY `sesi_id` (`sesi_id`),
  ADD KEY `latihan_id` (`latihan_id`);

--
-- Indexes for table `jawaban_peserta`
--
ALTER TABLE `jawaban_peserta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_sesi` (`sesi_id`),
  ADD KEY `idx_peserta` (`peserta_id`),
  ADD KEY `idx_soal` (`soal_id`);

--
-- Indexes for table `kelas`
--
ALTER TABLE `kelas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode_gabung` (`kode_gabung`),
  ADD KEY `guru_id` (`guru_id`);

--
-- Indexes for table `kuis`
--
ALTER TABLE `kuis`
  ADD PRIMARY KEY (`id`),
  ADD KEY `guru_id` (`guru_id`);

--
-- Indexes for table `latihan`
--
ALTER TABLE `latihan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `siswa_id` (`siswa_id`),
  ADD KEY `kuis_id` (`kuis_id`);

--
-- Indexes for table `opsi`
--
ALTER TABLE `opsi`
  ADD PRIMARY KEY (`id`),
  ADD KEY `soal_id` (`soal_id`);

--
-- Indexes for table `peserta_sesi`
--
ALTER TABLE `peserta_sesi`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sesi_id` (`sesi_id`),
  ADD KEY `siswa_id` (`siswa_id`);

--
-- Indexes for table `petak_sawah`
--
ALTER TABLE `petak_sawah`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sesi_id` (`sesi_id`);

--
-- Indexes for table `sesi`
--
ALTER TABLE `sesi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode_room` (`kode_room`),
  ADD KEY `guru_id` (`guru_id`),
  ADD KEY `kuis_id` (`kuis_id`),
  ADD KEY `kelas_id` (`kelas_id`);

--
-- Indexes for table `siswa`
--
ALTER TABLE `siswa`
  ADD PRIMARY KEY (`id`),
  ADD KEY `kelas_id` (`kelas_id`);

--
-- Indexes for table `smartboard`
--
ALTER TABLE `smartboard`
  ADD PRIMARY KEY (`id`),
  ADD KEY `guru_id` (`guru_id`);

--
-- Indexes for table `soal`
--
ALTER TABLE `soal`
  ADD PRIMARY KEY (`id`),
  ADD KEY `kuis_id` (`kuis_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `guru`
--
ALTER TABLE `guru`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `jawaban`
--
ALTER TABLE `jawaban`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jawaban_peserta`
--
ALTER TABLE `jawaban_peserta`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `kelas`
--
ALTER TABLE `kelas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `kuis`
--
ALTER TABLE `kuis`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `latihan`
--
ALTER TABLE `latihan`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `opsi`
--
ALTER TABLE `opsi`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `peserta_sesi`
--
ALTER TABLE `peserta_sesi`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `petak_sawah`
--
ALTER TABLE `petak_sawah`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sesi`
--
ALTER TABLE `sesi`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `siswa`
--
ALTER TABLE `siswa`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `smartboard`
--
ALTER TABLE `smartboard`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `soal`
--
ALTER TABLE `soal`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `jawaban`
--
ALTER TABLE `jawaban`
  ADD CONSTRAINT `jawaban_ibfk_1` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jawaban_ibfk_2` FOREIGN KEY (`soal_id`) REFERENCES `soal` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jawaban_ibfk_3` FOREIGN KEY (`opsi_id`) REFERENCES `opsi` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `jawaban_ibfk_4` FOREIGN KEY (`sesi_id`) REFERENCES `sesi` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jawaban_ibfk_5` FOREIGN KEY (`latihan_id`) REFERENCES `latihan` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `kelas`
--
ALTER TABLE `kelas`
  ADD CONSTRAINT `kelas_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `kuis`
--
ALTER TABLE `kuis`
  ADD CONSTRAINT `kuis_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `latihan`
--
ALTER TABLE `latihan`
  ADD CONSTRAINT `latihan_ibfk_1` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `latihan_ibfk_2` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `opsi`
--
ALTER TABLE `opsi`
  ADD CONSTRAINT `opsi_ibfk_1` FOREIGN KEY (`soal_id`) REFERENCES `soal` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `peserta_sesi`
--
ALTER TABLE `peserta_sesi`
  ADD CONSTRAINT `peserta_sesi_ibfk_1` FOREIGN KEY (`sesi_id`) REFERENCES `sesi` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `peserta_sesi_ibfk_2` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `petak_sawah`
--
ALTER TABLE `petak_sawah`
  ADD CONSTRAINT `petak_sawah_ibfk_1` FOREIGN KEY (`sesi_id`) REFERENCES `sesi` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `sesi`
--
ALTER TABLE `sesi`
  ADD CONSTRAINT `sesi_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `sesi_ibfk_2` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `sesi_ibfk_3` FOREIGN KEY (`kelas_id`) REFERENCES `kelas` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `siswa`
--
ALTER TABLE `siswa`
  ADD CONSTRAINT `siswa_ibfk_1` FOREIGN KEY (`kelas_id`) REFERENCES `kelas` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `smartboard`
--
ALTER TABLE `smartboard`
  ADD CONSTRAINT `smartboard_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `soal`
--
ALTER TABLE `soal`
  ADD CONSTRAINT `soal_ibfk_1` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
