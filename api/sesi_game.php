<?php
// ==========================================
// CRUD API TABEL SESI (di-expose sebagai sesi_game.php)
// ==========================================
require_once __DIR__ . '/config/database.php';

if (!isset($pdo) || !($pdo instanceof PDO)) {
    if (isset($conn) && $conn instanceof PDO) {
        $pdo = $conn;
    } elseif (isset($db) && $db instanceof PDO) {
        $pdo = $db;
    } elseif (function_exists('getPDO')) {
        $pdo = getPDO();
    } elseif (function_exists('getDB')) {
        $pdo = getDB();
    }
}

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function respond($code, $payload) {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody() {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function normalizeTemplate($val) {
    $v = strtolower(trim((string)$val));
    if (in_array($v, ['rebut_sawah', 'territory', 'kisi_wilayah'], true)) {
        return 'rebut_sawah';
    }
    return 'speed_clash';
}

function normalizeMode($val) {
    $v = strtolower(trim((string)$val));
    return $v === 'arena' ? 'arena' : 'latihan';
}

function generateKodeRoom(PDO $pdo) {
    for ($i = 0; $i < 15; $i++) {
        $code = 'A' . random_int(10000, 99999); // tepat 6 char (char(6))
        $stmt = $pdo->prepare('SELECT id FROM sesi WHERE kode_room = ? LIMIT 1');
        $stmt->execute([$code]);
        if (!$stmt->fetch()) return $code;
    }
    return (string)random_int(100000, 999999);
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        if (!empty($_GET['id'])) {
            $stmt = $pdo->prepare('SELECT * FROM sesi WHERE id = ? LIMIT 1');
            $stmt->execute([(int)$_GET['id']]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$row) respond(404, ['success' => false, 'message' => 'Sesi tidak ditemukan.']);
            respond(200, ['success' => true, 'data' => $row]);
        }

        $sql = 'SELECT * FROM sesi';
        $params = [];
        if (!empty($_GET['status'])) {
            $sql .= ' WHERE status = ?';
            $params[] = trim($_GET['status']);
        }
        $sql .= ' ORDER BY id DESC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        respond(200, ['success' => true, 'data' => $rows]);
    }

    if ($method === 'POST') {
        $in = readJsonBody();
        $guruId   = (int)($in['guru_id'] ?? 1);
        $kuisId   = (int)($in['kuis_id'] ?? 1);
        $kelasId  = (int)($in['kelas_id'] ?? 1);
        $nama     = mb_substr(trim((string)($in['nama'] ?? 'Sesi Latihan')), 0, 100);
        $template = normalizeTemplate($in['template'] ?? 'speed_clash');
        $mode     = normalizeMode($in['mode'] ?? 'latihan');
        $status   = trim((string)($in['status'] ?? 'berlangsung'));
        if (!in_array($status, ['draf', 'terjadwal', 'berlangsung', 'selesai'], true)) {
            $status = 'berlangsung';
        }
        $jadwal   = !empty($in['jadwal']) ? $in['jadwal'] : null;
        $mulaiAt  = !empty($in['mulai_at']) ? $in['mulai_at'] : ($status === 'berlangsung' ? date('Y-m-d H:i:s') : null);
        $kodeRoom = !empty($in['kode_room']) ? mb_substr(trim((string)$in['kode_room']), 0, 6) : generateKodeRoom($pdo);

        $stmt = $pdo->prepare(
            'INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal, mulai_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $guruId, $kuisId, $kelasId, $nama,
            $template, $mode, $kodeRoom, $status, $jadwal, $mulaiAt
        ]);

        $id = (int)$pdo->lastInsertId();
        $stmt = $pdo->prepare('SELECT * FROM sesi WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        respond(201, ['success' => true, 'data' => $row]);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $in = readJsonBody();
        $id = (int)($_GET['id'] ?? $in['id'] ?? 0);
        if ($id <= 0) respond(400, ['success' => false, 'message' => 'ID sesi wajib diisi.']);

        $allowed = ['guru_id', 'kuis_id', 'kelas_id', 'nama', 'template', 'mode', 'kode_room', 'status', 'jadwal', 'mulai_at', 'selesai_at'];
        $sets = [];
        $params = [];
        foreach ($allowed as $col) {
            if (array_key_exists($col, $in)) {
                $val = $in[$col];
                if ($col === 'template') $val = normalizeTemplate($val);
                if ($col === 'mode') $val = normalizeMode($val);
                if ($col === 'kode_room') $val = mb_substr(trim((string)$val), 0, 6);
                $sets[] = "$col = ?";
                $params[] = $val;
            }
        }
        if (!$sets) respond(400, ['success' => false, 'message' => 'Tidak ada field untuk diupdate.']);

        $params[] = $id;
        $stmt = $pdo->prepare('UPDATE sesi SET ' . implode(', ', $sets) . ' WHERE id = ?');
        $stmt->execute($params);

        $stmt = $pdo->prepare('SELECT * FROM sesi WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        respond(200, ['success' => true, 'data' => $row]);
    }

    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id <= 0) respond(400, ['success' => false, 'message' => 'ID sesi wajib diisi.']);

        $stmt = $pdo->prepare('DELETE FROM sesi WHERE id = ?');
        $stmt->execute([$id]);
        respond(200, ['success' => true, 'deleted_id' => $id]);
    }

    respond(405, ['success' => false, 'message' => 'Method tidak diizinkan.']);
} catch (Throwable $e) {
    respond(500, ['success' => false, 'message' => $e->getMessage()]);
}