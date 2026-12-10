<?php
// ==========================================
// CRUD API TABEL SOAL & OPSI
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua soal, per kuis (?kuis_id=), atau 1 soal (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM soal WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $soal = $stmt->fetch();

            if (!$soal) {
                sendResponse(false, "Soal tidak ditemukan", null, 404);
            }

            $stmtOpsi = $conn->prepare("SELECT * FROM opsi WHERE soal_id = ? ORDER BY huruf ASC, id ASC");
            $stmtOpsi->execute([$soal['id']]);
            $soal['opsi'] = $stmtOpsi->fetchAll();

            sendResponse(true, "Detail soal ditemukan", $soal);
        } elseif (isset($_GET['kuis_id'])) {
            $stmt = $conn->prepare("SELECT * FROM soal WHERE kuis_id = ? ORDER BY id ASC");
            $stmt->execute([$_GET['kuis_id']]);
            $rows = $stmt->fetchAll();

            foreach ($rows as &$row) {
                $stmtOpsi = $conn->prepare("SELECT * FROM opsi WHERE soal_id = ? ORDER BY huruf ASC, id ASC");
                $stmtOpsi->execute([$row['id']]);
                $row['opsi'] = $stmtOpsi->fetchAll();
            }

            sendResponse(true, "Daftar soal per kuis berhasil dimuat", $rows);
        } else {
            $stmt = $conn->query("SELECT * FROM soal ORDER BY id DESC");
            sendResponse(true, "Daftar soal berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Tambah soal baru (+ opsi jika dikirim)
    case 'POST':
        $teksSoal = $input['teks'] ?? ($input['pertanyaan'] ?? '');
        if (empty($input['kuis_id']) || trim((string)$teksSoal) === '') {
            sendResponse(false, "Field kuis_id dan teks wajib diisi", null, 400);
        }

        $tipeRaw = $input['tipe'] ?? 'pg';
        $tipeMap = [
            'pilihan_ganda' => 'pg',
            'benar_salah'   => 'bs',
            'isian_singkat' => 'isian'
        ];
        $tipe = $tipeMap[$tipeRaw] ?? $tipeRaw;
        if (!in_array($tipe, ['pg', 'bs', 'isian'], true)) {
            $tipe = 'pg';
        }

        $bloom = strtoupper(trim((string)($input['bloom'] ?? 'C1')));
        if (!in_array($bloom, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'], true)) {
            $bloom = 'C1';
        }

        $kesulitan = strtolower(trim((string)($input['kesulitan'] ?? 'mudah')));
        if (!in_array($kesulitan, ['mudah', 'sedang', 'sulit'], true)) {
            $kesulitan = 'mudah';
        }

        $durasiDetik = (int)($input['durasi_detik'] ?? ($input['durasi'] ?? 30));
        if ($durasiDetik <= 0) {
            $durasiDetik = 30;
        }

        $pembahasan = $input['pembahasan'] ?? null;

        try {
            $conn->beginTransaction();

            $stmt = $conn->prepare("
                INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['kuis_id'],
                $tipe,
                trim((string)$teksSoal),
                $bloom,
                $kesulitan,
                $durasiDetik,
                $pembahasan
            ]);

            $soalId = $conn->lastInsertId();

            if (!empty($input['opsi']) && is_array($input['opsi'])) {
                $stmtOpsi = $conn->prepare("
                    INSERT INTO opsi (soal_id, huruf, teks, is_kunci)
                    VALUES (?, ?, ?, ?)
                ");
                foreach ($input['opsi'] as $idx => $opt) {
                    $hurufRaw = $opt['huruf'] ?? ($opt['label'] ?? chr(65 + $idx));
                    $huruf    = strtoupper(substr(trim((string)$hurufRaw), 0, 1));
                    $teksOpsi = trim((string)($opt['teks'] ?? ($opt['teks_opsi'] ?? '')));
                    $isKunci  = !empty($opt['is_kunci']) || !empty($opt['is_benar']) ? 1 : 0;

                    $stmtOpsi->execute([
                        $soalId,
                        $huruf !== '' ? $huruf : chr(65 + $idx),
                        $teksOpsi,
                        $isKunci
                    ]);
                }
            }

            $conn->commit();

            sendResponse(true, "Soal berhasil ditambahkan", [
                "id" => $soalId
            ], 201);
        } catch (PDOException $e) {
            $conn->rollBack();
            sendResponse(false, "Gagal menambah soal: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Edit soal by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        $stmtCek = $conn->prepare("SELECT * FROM soal WHERE id = ?");
        $stmtCek->execute([$_GET['id']]);
        $existing = $stmtCek->fetch();

        if (!$existing) {
            sendResponse(false, "Soal tidak ditemukan", null, 404);
        }

        $teksSoal = isset($input['teks']) ? trim((string)$input['teks']) : (isset($input['pertanyaan']) ? trim((string)$input['pertanyaan']) : $existing['teks']);
        if ($teksSoal === '') {
            sendResponse(false, "Field teks wajib diisi", null, 400);
        }

        $tipeRaw = $input['tipe'] ?? $existing['tipe'];
        $tipeMap = [
            'pilihan_ganda' => 'pg',
            'benar_salah'   => 'bs',
            'isian_singkat' => 'isian'
        ];
        $tipe = $tipeMap[$tipeRaw] ?? $tipeRaw;
        if (!in_array($tipe, ['pg', 'bs', 'isian'], true)) {
            $tipe = $existing['tipe'];
        }

        $bloom = isset($input['bloom']) ? strtoupper(trim((string)$input['bloom'])) : $existing['bloom'];
        if (!in_array($bloom, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'], true)) {
            $bloom = $existing['bloom'];
        }

        $kesulitan = isset($input['kesulitan']) ? strtolower(trim((string)$input['kesulitan'])) : $existing['kesulitan'];
        if (!in_array($kesulitan, ['mudah', 'sedang', 'sulit'], true)) {
            $kesulitan = $existing['kesulitan'];
        }

        $durasiDetik = isset($input['durasi_detik']) ? (int)$input['durasi_detik'] : (isset($input['durasi']) ? (int)$input['durasi'] : (int)$existing['durasi_detik']);
        if ($durasiDetik <= 0) {
            $durasiDetik = (int)$existing['durasi_detik'];
        }

        $pembahasan = array_key_exists('pembahasan', $input) ? $input['pembahasan'] : $existing['pembahasan'];

        try {
            $stmt = $conn->prepare("
                UPDATE soal
                SET tipe = ?, teks = ?, bloom = ?, kesulitan = ?, durasi_detik = ?, pembahasan = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $tipe,
                $teksSoal,
                $bloom,
                $kesulitan,
                $durasiDetik,
                $pembahasan,
                $_GET['id']
            ]);

            sendResponse(true, "Data soal berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui soal: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus soal by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM soal WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Soal berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus soal: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}
