<?php
// ==========================================
// CRUD API TABEL SISWA
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua siswa, per kelas (?kelas_id=), atau 1 siswa (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM siswa WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail siswa ditemukan", $data)
                : sendResponse(false, "Siswa tidak ditemukan", null, 404);
        } elseif (isset($_GET['kelas_id'])) {
            $stmt = $conn->prepare("SELECT * FROM siswa WHERE kelas_id = ? ORDER BY nama ASC");
            $stmt->execute([$_GET['kelas_id']]);
            sendResponse(true, "Daftar siswa per kelas berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt = $conn->query("SELECT * FROM siswa ORDER BY id DESC");
            sendResponse(true, "Daftar siswa berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Tambah siswa baru
    case 'POST':
        if (empty($input['kelas_id']) || empty($input['nama']) || empty($input['nis'])) {
            sendResponse(false, "Field kelas_id, nama, dan nis wajib diisi", null, 400);
        }

        $tim_default = !empty($input['tim_default']) ? strtoupper(trim($input['tim_default'])) : null;

        try {
            $stmt = $conn->prepare("
                INSERT INTO siswa (kelas_id, nama, nis, tim_default)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['kelas_id'],
                trim($input['nama']),
                trim($input['nis']),
                $tim_default
            ]);

            sendResponse(true, "Data siswa berhasil ditambahkan", [
                "id" => $conn->lastInsertId()
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menambah siswa: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Edit data siswa by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }
        if (empty($input['kelas_id']) || empty($input['nama']) || empty($input['nis'])) {
            sendResponse(false, "Field kelas_id, nama, dan nis wajib diisi", null, 400);
        }

        $tim_default = !empty($input['tim_default']) ? strtoupper(trim($input['tim_default'])) : null;

        try {
            $stmt = $conn->prepare("
                UPDATE siswa
                SET kelas_id = ?, nama = ?, nis = ?, tim_default = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $input['kelas_id'],
                trim($input['nama']),
                trim($input['nis']),
                $tim_default,
                $_GET['id']
            ]);

            sendResponse(true, "Data siswa berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui siswa: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus siswa by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM siswa WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Data siswa berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus siswa: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}