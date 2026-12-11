<?php
// ==========================================
// CRUD API TABEL OPSI
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua opsi, filter ?soal_id=, atau 1 opsi (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM opsi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail opsi ditemukan", $data)
                : sendResponse(false, "Opsi tidak ditemukan", null, 404);
        } elseif (isset($_GET['soal_id'])) {
            $stmt = $conn->prepare("SELECT * FROM opsi WHERE soal_id = ? ORDER BY urutan ASC, id ASC");
            $stmt->execute([$_GET['soal_id']]);
            sendResponse(true, "Daftar opsi per soal berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt = $conn->query("SELECT * FROM opsi ORDER BY id DESC");
            sendResponse(true, "Daftar opsi berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Tambah opsi baru
    case 'POST':
        if (empty($input['soal_id']) || !isset($input['teks_opsi'])) {
            sendResponse(false, "Field soal_id dan teks_opsi wajib diisi", null, 400);
        }

        $label    = !empty($input['label']) ? strtoupper(trim($input['label'])) : 'A';
        $is_benar = !empty($input['is_benar']) ? 1 : 0;
        $urutan   = isset($input['urutan']) ? (int)$input['urutan'] : 1;

        try {
            $stmt = $conn->prepare("
                INSERT INTO opsi (soal_id, label, teks_opsi, is_benar, urutan)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['soal_id'],
                $label,
                trim($input['teks_opsi']),
                $is_benar,
                $urutan
            ]);

            sendResponse(true, "Opsi berhasil ditambahkan", [
                "id" => $conn->lastInsertId()
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menambah opsi: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Edit opsi by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT * FROM opsi WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Opsi tidak ditemukan", null, 404);
            }

            $label    = !empty($input['label']) ? strtoupper(trim($input['label'])) : $existing['label'];
            $teks     = isset($input['teks_opsi']) ? trim($input['teks_opsi']) : $existing['teks_opsi'];
            $is_benar = isset($input['is_benar']) ? (!empty($input['is_benar']) ? 1 : 0) : (int)$existing['is_benar'];
            $urutan   = isset($input['urutan']) ? (int)$input['urutan'] : (int)$existing['urutan'];

            $stmt = $conn->prepare("
                UPDATE opsi
                SET label = ?, teks_opsi = ?, is_benar = ?, urutan = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $label,
                $teks,
                $is_benar,
                $urutan,
                $_GET['id']
            ]);

            sendResponse(true, "Opsi berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui opsi: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus opsi by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM opsi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Opsi berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus opsi: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}