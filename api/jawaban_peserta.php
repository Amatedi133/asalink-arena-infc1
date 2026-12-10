<?php
// ==========================================
// CRUD API TABEL JAWABAN PESERTA
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua jawaban, filter ?sesi_id= / ?peserta_id=, atau 1 jawaban (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM jawaban_peserta WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail jawaban ditemukan", $data)
                : sendResponse(false, "Jawaban tidak ditemukan", null, 404);
        } elseif (isset($_GET['sesi_id'])) {
            $stmt = $conn->prepare("SELECT * FROM jawaban_peserta WHERE sesi_id = ? ORDER BY id DESC");
            $stmt->execute([$_GET['sesi_id']]);
            sendResponse(true, "Daftar jawaban per sesi berhasil dimuat", $stmt->fetchAll());
        } elseif (isset($_GET['peserta_id'])) {
            $stmt = $conn->prepare("SELECT * FROM jawaban_peserta WHERE peserta_id = ? ORDER BY id ASC");
            $stmt->execute([$_GET['peserta_id']]);
            sendResponse(true, "Daftar jawaban per peserta berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt = $conn->query("SELECT * FROM jawaban_peserta ORDER BY id DESC");
            sendResponse(true, "Daftar jawaban peserta berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Simpan jawaban peserta & otomatis cek benar/salah bila opsi_id dikirim
    case 'POST':
        if (empty($input['sesi_id']) || empty($input['peserta_id']) || empty($input['soal_id'])) {
            sendResponse(false, "Field sesi_id, peserta_id, dan soal_id wajib diisi", null, 400);
        }

        $opsi_id      = $input['opsi_id'] ?? null;
        $jawaban_teks = $input['jawaban_teks'] ?? null;
        $is_benar     = isset($input['is_benar']) ? ((int)$input['is_benar'] ? 1 : 0) : 0;
        $poin_diperoleh = isset($input['poin_diperoleh']) ? (int)$input['poin_diperoleh'] : 0;

        try {
            // Jika opsi_id dikirim dan is_benar belum dipaksa set, cek dari tabel opsi + poin dari tabel soal
            if (!empty($opsi_id) && !isset($input['is_benar'])) {
                $stmtOpsi = $conn->prepare("SELECT is_benar FROM opsi WHERE id = ?");
                $stmtOpsi->execute([$opsi_id]);
                $opsiRow = $stmtOpsi->fetch();

                if ($opsiRow && (int)$opsiRow['is_benar'] === 1) {
                    $is_benar = 1;
                    if (!isset($input['poin_diperoleh'])) {
                        $stmtSoal = $conn->prepare("SELECT poin FROM soal WHERE id = ?");
                        $stmtSoal->execute([$input['soal_id']]);
                        $soalRow = $stmtSoal->fetch();
                        $poin_diperoleh = $soalRow ? (int)$soalRow['poin'] : 100;
                    }
                }
            }

            $stmt = $conn->prepare("
                INSERT INTO jawaban_peserta (sesi_id, peserta_id, soal_id, opsi_id, jawaban_teks, is_benar, poin_diperoleh)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['sesi_id'],
                $input['peserta_id'],
                $input['soal_id'],
                $opsi_id,
                $jawaban_teks,
                $is_benar,
                $poin_diperoleh
            ]);

            sendResponse(true, "Jawaban peserta berhasil disimpan", [
                "id"             => $conn->lastInsertId(),
                "is_benar"       => $is_benar,
                "poin_diperoleh" => $poin_diperoleh
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menyimpan jawaban: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Koreksi / update status benar & poin jawaban by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT * FROM jawaban_peserta WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Jawaban tidak ditemukan", null, 404);
            }

            $is_benar       = isset($input['is_benar']) ? ((int)$input['is_benar'] ? 1 : 0) : (int)$existing['is_benar'];
            $poin_diperoleh = isset($input['poin_diperoleh']) ? (int)$input['poin_diperoleh'] : (int)$existing['poin_diperoleh'];
            $jawaban_teks   = array_key_exists('jawaban_teks', $input ?? []) ? $input['jawaban_teks'] : $existing['jawaban_teks'];

            $stmt = $conn->prepare("
                UPDATE jawaban_peserta
                SET jawaban_teks = ?, is_benar = ?, poin_diperoleh = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $jawaban_teks,
                $is_benar,
                $poin_diperoleh,
                $_GET['id']
            ]);

            sendResponse(true, "Jawaban peserta berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui jawaban: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus jawaban by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM jawaban_peserta WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Jawaban berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus jawaban: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}