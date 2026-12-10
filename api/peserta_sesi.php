<?php
// ==========================================
// CRUD API TABEL PESERTA SESI
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    // READ (GET) - Semua peserta, filter ?sesi_id= (diurutkan skor tertinggi), atau 1 peserta (?id=)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM peserta_sesi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Data peserta ditemukan", $data)
                : sendResponse(false, "Peserta tidak ditemukan", null, 404);
        } elseif (isset($_GET['sesi_id'])) {
            $stmt = $conn->prepare("
                SELECT * FROM peserta_sesi
                WHERE sesi_id = ?
                ORDER BY skor DESC, id ASC
            ");
            $stmt->execute([$_GET['sesi_id']]);
            sendResponse(true, "Daftar peserta sesi berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt = $conn->query("SELECT * FROM peserta_sesi ORDER BY id DESC");
            sendResponse(true, "Daftar peserta sesi berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE (POST) - Join / tambah peserta ke sesi game
    case 'POST':
        if (empty($input['sesi_id']) || empty($input['nama_tampil'])) {
            sendResponse(false, "Field sesi_id dan nama_tampil wajib diisi", null, 400);
        }

        $siswa_id = $input['siswa_id'] ?? null;
        $tim      = !empty($input['tim']) ? strtoupper(trim($input['tim'])) : null;
        $skor     = isset($input['skor']) ? (int)$input['skor'] : 0;

        try {
            $stmt = $conn->prepare("
                INSERT INTO peserta_sesi (sesi_id, siswa_id, nama_tampil, tim, skor)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $input['sesi_id'],
                $siswa_id,
                trim($input['nama_tampil']),
                $tim,
                $skor
            ]);

            sendResponse(true, "Peserta berhasil bergabung ke sesi", [
                "id" => $conn->lastInsertId()
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menambah peserta: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT) - Update tim atau skor peserta by id
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT * FROM peserta_sesi WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Peserta tidak ditemukan", null, 404);
            }

            $nama_tampil = !empty($input['nama_tampil']) ? trim($input['nama_tampil']) : $existing['nama_tampil'];
            $tim         = array_key_exists('tim', $input ?? [])
                ? ($input['tim'] !== null ? strtoupper(trim($input['tim'])) : null)
                : $existing['tim'];

            // Bisa kirim `tambah_skor` (akumulasi) atau `skor` (set nilai langsung)
            if (isset($input['tambah_skor'])) {
                $skor = (int)$existing['skor'] + (int)$input['tambah_skor'];
            } elseif (isset($input['skor'])) {
                $skor = (int)$input['skor'];
            } else {
                $skor = (int)$existing['skor'];
            }

            $stmt = $conn->prepare("
                UPDATE peserta_sesi
                SET nama_tampil = ?, tim = ?, skor = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $nama_tampil,
                $tim,
                $skor,
                $_GET['id']
            ]);

            sendResponse(true, "Data peserta sesi berhasil diperbarui", [
                "id"   => (int)$_GET['id'],
                "skor" => $skor
            ]);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui peserta: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE) - Keluarkan / hapus peserta by id
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt = $conn->prepare("DELETE FROM peserta_sesi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            sendResponse(true, "Peserta berhasil dihapus dari sesi");
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus peserta: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}