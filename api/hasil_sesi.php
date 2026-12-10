<?php
// ==========================================
// CRUD API TABEL HASIL SESI
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua hasil, filter ?sesi_id= (diurutkan peringkat/skor), atau 1 hasil (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM hasil_sesi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail hasil sesi ditemukan", $data)
                : sendResponse(false, "Hasil sesi tidak ditemukan", null, 404);
        } elseif (isset($_GET['sesi_id'])) {
            $stmt = $conn->prepare("
                SELECT * FROM hasil_sesi
                WHERE sesi_id = ?
                ORDER BY total_skor DESC, jumlah_benar DESC, id ASC
            ");
            $stmt->execute([$_GET['sesi_id']]);
            sendResponse(true, "Rekap hasil sesi berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt = $conn->query("SELECT * FROM hasil_sesi ORDER BY id DESC");
            sendResponse(true, "Daftar hasil sesi berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Simpan rekap hasil sesi
    case 'POST':
        if (empty($input['sesi_id'])) {
            sendResponse(false, "Field sesi_id wajib diisi", null, 400);
        }

        $peserta_id   = $input['peserta_id'] ?? null;
        $tim          = !empty($input['tim']) ? strtoupper(trim($input['tim'])) : null;
        $total_skor   = isset($input['total_skor']) ? (int)$input['total_skor'] : 0;
        $jumlah_benar = isset($input['jumlah_benar']) ? (int)$input['jumlah_benar'] : 0;
        $jumlah_salah = isset($input['jumlah_salah']) ? (int)$input['jumlah_salah'] : 0;
        $peringkat    = isset($input['peringkat']) ? (int)$input['peringkat'] : null;

        try {
            $stmt = $conn->prepare("
                INSERT INTO hasil_sesi (sesi_id, peserta_id, tim, total_skor, jumlah_benar, jumlah_salah, peringkat)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['sesi_id'],
                $peserta_id,
                $tim,
                $total_skor,
                $jumlah_benar,
                $jumlah_salah,
                $peringkat
            ]);

            sendResponse(true, "Hasil sesi berhasil disimpan", [
                "id" => $conn->lastInsertId()
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menyimpan hasil sesi: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Perbarui rekap hasil sesi by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT * FROM hasil_sesi WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Hasil sesi tidak ditemukan", null, 404);
            }

            $tim          = array_key_exists('tim', $input ?? [])
                ? ($input['tim'] !== null ? strtoupper(trim($input['tim'])) : null)
                : $existing['tim'];
            $total_skor   = isset($input['total_skor']) ? (int)$input['total_skor'] : (int)$existing['total_skor'];
            $jumlah_benar = isset($input['jumlah_benar']) ? (int)$input['jumlah_benar'] : (int)$existing['jumlah_benar'];
            $jumlah_salah = isset($input['jumlah_salah']) ? (int)$input['jumlah_salah'] : (int)$existing['jumlah_salah'];
            $peringkat    = array_key_exists('peringkat', $input ?? []) ? $input['peringkat'] : $existing['peringkat'];

            $stmt = $conn->prepare("
                UPDATE hasil_sesi
                SET tim = ?, total_skor = ?, jumlah_benar = ?, jumlah_salah = ?, peringkat = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $tim,
                $total_skor,
                $jumlah_benar,
                $jumlah_salah,
                $peringkat,
                $_GET['id']
            ]);

            sendResponse(true, "Hasil sesi berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui hasil sesi: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus hasil sesi by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM hasil_sesi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Hasil sesi berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus hasil sesi: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}