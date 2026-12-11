<?php
// ==========================================
// CRUD API TABEL KUIS
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua kuis atau 1 kuis by id
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM kuis WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail kuis ditemukan", $data)
                : sendResponse(false, "Kuis tidak ditemukan", null, 404);
        } else {
            $stmt = $conn->query("SELECT * FROM kuis ORDER BY id DESC");
            sendResponse(true, "Daftar kuis berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Tambah kuis baru
    case 'POST':
        if (empty($input['guru_id']) || empty($input['judul'])) {
            sendResponse(false, "Field guru_id dan judul wajib diisi", null, 400);
        }

        $status = in_array($input['status'] ?? '', ['draf', 'siap']) ? $input['status'] : 'draf';

        try {
            $stmt = $conn->prepare("
                INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['guru_id'],
                trim($input['judul']),
                $input['mapel'] ?? null,
                $input['bab'] ?? null,
                $input['kelas_sasaran'] ?? null,
                $status
            ]);

            sendResponse(true, "Kuis berhasil ditambahkan", [
                "id" => $conn->lastInsertId()
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menambah kuis: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Edit kuis by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }
        if (empty($input['judul'])) {
            sendResponse(false, "Field judul wajib diisi", null, 400);
        }

        $status = in_array($input['status'] ?? '', ['draf', 'siap']) ? $input['status'] : 'draf';

        try {
            $stmt = $conn->prepare("
                UPDATE kuis
                SET judul = ?, mapel = ?, bab = ?, kelas_sasaran = ?, status = ?
                WHERE id = ?
            ");
            $stmt->execute([
                trim($input['judul']),
                $input['mapel'] ?? null,
                $input['bab'] ?? null,
                $input['kelas_sasaran'] ?? null,
                $status,
                $_GET['id']
            ]);

            sendResponse(true, "Data kuis berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui kuis: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus kuis by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM kuis WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Kuis berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus kuis: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}