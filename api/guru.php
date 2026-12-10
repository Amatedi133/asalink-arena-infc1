<?php
// ==========================================
// CRUD API TABEL GURU
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT id, nama, email, mapel, sekolah, created_at FROM guru WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Data guru ditemukan", $data)
                : sendResponse(false, "Data guru tidak ditemukan", null, 404);
        } else {
            $stmt = $conn->query("SELECT id, nama, email, mapel, sekolah, created_at FROM guru ORDER BY id DESC");
            sendResponse(true, "Daftar guru berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST)
    case 'POST':
        if (empty($input['nama']) || empty($input['email']) || empty($input['password'])) {
            sendResponse(false, "Field nama, email, dan password wajib diisi", null, 400);
        }

        $passwordHash = password_hash($input['password'], PASSWORD_BCRYPT);

        try {
            $stmt = $conn->prepare("
                INSERT INTO guru (nama, email, password_hash, mapel, sekolah)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                trim($input['nama']),
                trim($input['email']),
                $passwordHash,
                $input['mapel'] ?? null,
                $input['sekolah'] ?? null
            ]);

            sendResponse(true, "Akun guru berhasil dibuat", [
                "id" => $conn->lastInsertId()
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menambah guru: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT)
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }
        if (empty($input['nama']) || empty($input['email'])) {
            sendResponse(false, "Field nama dan email wajib diisi", null, 400);
        }

        try {
            if (!empty($input['password'])) {
                $passwordHash = password_hash($input['password'], PASSWORD_BCRYPT);
                $stmt = $conn->prepare("
                    UPDATE guru
                    SET nama = ?, email = ?, password_hash = ?, mapel = ?, sekolah = ?
                    WHERE id = ?
                ");
                $stmt->execute([
                    trim($input['nama']),
                    trim($input['email']),
                    $passwordHash,
                    $input['mapel'] ?? null,
                    $input['sekolah'] ?? null,
                    $_GET['id']
                ]);
            } else {
                $stmt = $conn->prepare("
                    UPDATE guru
                    SET nama = ?, email = ?, mapel = ?, sekolah = ?
                    WHERE id = ?
                ");
                $stmt->execute([
                    trim($input['nama']),
                    trim($input['email']),
                    $input['mapel'] ?? null,
                    $input['sekolah'] ?? null,
                    $_GET['id']
                ]);
            }

            sendResponse(true, "Data guru berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui guru: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE)
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM guru WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Data guru berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus guru: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}