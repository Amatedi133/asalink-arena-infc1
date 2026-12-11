<?php
// ==========================================
// CRUD API TABEL PESERTA SESI
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];$input  = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {$input = [];
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt =$conn->prepare("SELECT * FROM peserta_sesi WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data =$stmt->fetch();

            $data
                ? sendResponse(true, "Data peserta ditemukan", $data)
                : sendResponse(false, "Peserta tidak ditemukan", null, 404);
        } elseif (isset($_GET['sesi_id'])) {
            $stmt =$conn->prepare("
                SELECT * FROM peserta_sesi
                WHERE sesi_id = ?
                ORDER BY poin DESC, id ASC
            ");
            $stmt->execute([$_GET['sesi_id']]);
            sendResponse(true, "Daftar peserta sesi berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt =$conn->query("SELECT * FROM peserta_sesi ORDER BY id DESC");
            sendResponse(true, "Daftar peserta sesi berhasil dimuat", $stmt->fetchAll());
        }
        break;

    case 'POST':
        if (empty($input['sesi_id']) \vert{}\vert{} empty($input['siswa_id'])) {
            sendResponse(false, "Field sesi_id dan siswa_id wajib diisi", null, 400);
        }

        $tim          = !empty($input['tim']) ? strtoupper(substr(trim($input['tim']), 0, 1)) : null;
        $poin         = isset($input['poin']) ? (int)$input['poin'] : 0;
        $tereliminasi = isset($input['tereliminasi']) ? ((int)$input['tereliminasi'] ? 1 : 0) : 0;

        try {
            $stmt =$conn->prepare("
                INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin, tereliminasi)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([$input['sesi_id'],
                $input['siswa_id'],$tim,
                $poin,$tereliminasi
            ]);

            sendResponse(true, "Peserta berhasil bergabung ke sesi", [
                "id" => (int)$conn->lastInsertId() ], 201); } catch (PDOException$e) {
            sendResponse(false, "Gagal menambah peserta: " . $e->getMessage(), null, 500);
        }
        break;

    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek =$conn->prepare("SELECT * FROM peserta_sesi WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing =$stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Peserta tidak ditemukan", null, 404);
            }

            $tim = array_key_exists('tim',$input)
                ? ($input['tim'] !== null && trim($input['tim']) !== '' ? strtoupper(substr(trim($input['tim']), 0, 1)) : null)
                : $existing['tim'];

            if (isset($input['tambah_poin'])) {$poin = (int)$existing['poin'] + (int)$input['tambah_poin'];
            } elseif (isset($input['poin'])) {
                $poin = (int)$input['poin'];
            } else {
                $poin = (int)$existing['poin'];
            }

            $tereliminasi = isset($input['tereliminasi'])
                ? ((int)$input['tereliminasi'] ? 1 : 0) : (int)$existing['tereliminasi'];

            $stmt =$conn->prepare("
                UPDATE peserta_sesi
                SET tim = ?, poin = ?, tereliminasi = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $tim,$poin,
                $tereliminasi,$_GET['id']
            ]);

            sendResponse(true, "Data peserta sesi berhasil diperbarui", [
                "id"           => (int)$_GET['id'],
                "poin"         => $poin,
                "tereliminasi" => $tereliminasi
            ]);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui peserta: " . $e->getMessage(), null, 500);
        }
        break;

    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmt =$conn->prepare("DELETE FROM peserta_sesi WHERE id = ?");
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