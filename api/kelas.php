<?php
// ==========================================
// CRUD API TABEL KELAS
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua kelas atau 1 kelas by id
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM kelas WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail kelas ditemukan", $data)
                : sendResponse(false, "Kelas tidak ditemukan", null, 404);
        } else {
            $stmt = $conn->query("SELECT * FROM kelas ORDER BY id DESC");
            sendResponse(true, "Daftar kelas berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Tambah kelas baru
    case 'POST':
        if (empty($input['guru_id']) || empty($input['nama']) || empty($input['tahun_ajaran'])) {
            sendResponse(false, "Field guru_id, nama, dan tahun_ajaran wajib diisi", null, 400);
        }

        $kode_gabung = !empty($input['kode_gabung'])
            ? strtoupper(trim($input['kode_gabung']))
            : strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));

        try {
            $stmt = $conn->prepare("
                INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['guru_id'],
                trim($input['nama']),
                trim($input['tahun_ajaran']),
                $kode_gabung
            ]);

            sendResponse(true, "Kelas berhasil ditambahkan", [
                "id"          => $conn->lastInsertId(),
                "kode_gabung" => $kode_gabung
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menambah kelas: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Edit kelas by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }
        if (empty($input['nama']) || empty($input['tahun_ajaran'])) {
            sendResponse(false, "Field nama dan tahun_ajaran wajib diisi", null, 400);
        }

        try {
            $stmt = $conn->prepare("
                UPDATE kelas
                SET nama = ?, tahun_ajaran = ?
                WHERE id = ?
            ");
            $stmt->execute([
                trim($input['nama']),
                trim($input['tahun_ajaran']),
                $_GET['id']
            ]);

            sendResponse(true, "Data kelas berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui kelas: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus kelas by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM kelas WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Kelas berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus kelas: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}