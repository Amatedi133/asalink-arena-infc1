<?php
// ==========================================
// CRUD API TABEL SESI GAME
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua sesi, filter ?kode_room=, atau 1 sesi (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM sesi_game WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail sesi game ditemukan", $data)
                : sendResponse(false, "Sesi game tidak ditemukan", null, 404);
        } elseif (isset($_GET['kode_room'])) {
            $kode = strtoupper(trim($_GET['kode_room']));
            $stmt = $conn->prepare("SELECT * FROM sesi_game WHERE kode_room = ?");
            $stmt->execute([$kode]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Room ditemukan", $data)
                : sendResponse(false, "Kode room tidak ditemukan", null, 404);
        } else {
            $stmt = $conn->query("SELECT * FROM sesi_game ORDER BY id DESC");
            sendResponse(true, "Daftar sesi game berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Buat sesi game / room baru
    case 'POST':
        if (empty($input['kuis_id'])) {
            sendResponse(false, "Field kuis_id wajib diisi", null, 400);
        }

        $kode_room = !empty($input['kode_room'])
            ? strtoupper(trim($input['kode_room']))
            : strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));

        $mode_game = $input['mode_game'] ?? 'tim';
        $status    = in_array($input['status'] ?? '', ['menunggu', 'berlangsung', 'selesai'])
            ? $input['status']
            : 'menunggu';

        try {
            $stmt = $conn->prepare("
                INSERT INTO sesi_game (kuis_id, kelas_id, kode_room, mode_game, status, soal_aktif_id)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['kuis_id'],
                $input['kelas_id'] ?? null,
                $kode_room,
                $mode_game,
                $status,
                $input['soal_aktif_id'] ?? null
            ]);

            sendResponse(true, "Sesi game berhasil dibuat", [
                "id"        => $conn->lastInsertId(),
                "kode_room" => $kode_room
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal membuat sesi game: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Update status atau soal_aktif_id sesi by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT * FROM sesi_game WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Sesi game tidak ditemukan", null, 404);
            }

            $status        = $input['status'] ?? $existing['status'];
            $soal_aktif_id = array_key_exists('soal_aktif_id', $input ?? [])
                ? $input['soal_aktif_id']
                : $existing['soal_aktif_id'];
            $mode_game     = $input['mode_game'] ?? $existing['mode_game'];

            $stmt = $conn->prepare("
                UPDATE sesi_game
                SET mode_game = ?, status = ?, soal_aktif_id = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $mode_game,
                $status,
                $soal_aktif_id,
                $_GET['id']
            ]);

            sendResponse(true, "Sesi game berhasil diperbarui");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui sesi game: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Hapus sesi game by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM sesi_game WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Sesi game berhasil dihapus");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus sesi game: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}