<?php
// ==========================================
// CRUD API TABEL JAWABAN PESERTA + SINKRON POIN
// ==========================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);

function sinkronPoinPeserta(PDO $conn, int $sesiId, int $pesertaId): int {
    $stmtSum = $conn->prepare("
        SELECT COALESCE(SUM(poin_diperoleh), 0) AS total_poin
        FROM jawaban_peserta
        WHERE sesi_id = ? AND peserta_id = ?
    ");
    $stmtSum->execute([$sesiId, $pesertaId]);
    $totalPoin = (int)($stmtSum->fetch()['total_poin'] ?? 0);

    $stmtUpd = $conn->prepare("
        UPDATE peserta_sesi
        SET poin = ?
        WHERE id = ? AND sesi_id = ?
    ");
    $stmtUpd->execute([$totalPoin, $pesertaId, $sesiId]);

    return $totalPoin;
}

switch ($method) {
    // READ (GET)
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM jawaban_peserta WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $data = $stmt->fetch();

            $data
                ? sendResponse(true, "Detail jawaban ditemukan", $data)
                : sendResponse(false, "Jawaban tidak ditemukan", null, 404);
        } elseif (isset($_GET['sesi_id']) && isset($_GET['peserta_id'])) {
            $stmt = $conn->prepare("
                SELECT * FROM jawaban_peserta
                WHERE sesi_id = ? AND peserta_id = ?
                ORDER BY soal_id ASC, id DESC
            ");
            $stmt->execute([$_GET['sesi_id'], $_GET['peserta_id']]);
            sendResponse(true, "Daftar jawaban peserta berhasil dimuat", $stmt->fetchAll());
        } elseif (isset($_GET['sesi_id'])) {
            $stmt = $conn->prepare("SELECT * FROM jawaban_peserta WHERE sesi_id = ? ORDER BY id DESC");
            $stmt->execute([$_GET['sesi_id']]);
            sendResponse(true, "Daftar jawaban per sesi berhasil dimuat", $stmt->fetchAll());
        } elseif (isset($_GET['peserta_id'])) {
            $stmt = $conn->prepare("SELECT * FROM jawaban_peserta WHERE peserta_id = ? ORDER BY id ASC");
            $stmt->execute([$_GET['peserta_id']]);
            sendResponse(true, "Daftar jawaban per peserta berhasil dimuat", $stmt->fetchAll());
        } else {
            $stmt = $conn->query("SELECT * FROM jawaban_peserta ORDER BY id DESC");
            sendResponse(true, "Daftar jawaban peserta berhasil dimuat", $stmt->fetchAll());
        }
        break;

    // CREATE / UPSERT (POST)
    case 'POST':
        if (empty($input['sesi_id']) || empty($input['peserta_id']) || empty($input['soal_id'])) {
            sendResponse(false, "Field sesi_id, peserta_id, dan soal_id wajib diisi", null, 400);
        }

        $sesi_id        = (int)$input['sesi_id'];
        $peserta_id     = (int)$input['peserta_id'];
        $soal_id        = (int)$input['soal_id'];
        $opsi_id        = $input['opsi_id'] ?? null;
        $jawaban_teks   = $input['jawaban_teks'] ?? null;
        $is_benar       = isset($input['is_benar']) ? ((int)$input['is_benar'] ? 1 : 0) : 0;
        $poin_diperoleh = isset($input['poin_diperoleh']) ? (int)$input['poin_diperoleh'] : 0;

        try {
            if (!empty($opsi_id) && !isset($input['is_benar'])) {
                $stmtOpsi = $conn->prepare("SELECT is_benar FROM opsi WHERE id = ?");
                $stmtOpsi->execute([$opsi_id]);
                $opsiRow = $stmtOpsi->fetch();

                if ($opsiRow && (int)$opsiRow['is_benar'] === 1) {
                    $is_benar = 1;
                    if (!isset($input['poin_diperoleh'])) {
                        $stmtSoal = $conn->prepare("SELECT poin FROM soal WHERE id = ?");
                        $stmtSoal->execute([$soal_id]);
                        $soalRow = $stmtSoal->fetch();
                        $poin_diperoleh = $soalRow ? (int)$soalRow['poin'] : 100;
                    }
                }
            }

            // Auto-grading jika is_benar tidak dikirim eksplisit
            if (!isset($input['is_benar'])) {
                $matched = false;

                if (!empty($opsi_id)) {
                    $stmtOpsi = $conn->prepare("SELECT is_benar FROM opsi WHERE id = ?");
                    $stmtOpsi->execute([$opsi_id]);
                    $opsiRow = $stmtOpsi->fetch();
                    if ($opsiRow && (int)$opsiRow['is_benar'] === 1) {
                        $matched = true;
                    }
                }

                if (!$matched && $jawaban_teks !== null && trim((string)$jawaban_teks) !== '') {
                    $normJawab = strtoupper(trim((string)$jawaban_teks));
                    $hurufJawab = preg_match('/^([A-D])\b/i', $normJawab, $m) ? strtoupper($m[1]) : '';

                    foreach (['soal_bank', 'bank_soal', 'soal'] as $tblSoal) {
                        try {
                            $stmtS = $conn->prepare("SELECT * FROM {$tblSoal} WHERE id = ? LIMIT 1");
                            $stmtS->execute([$soal_id]);
                            $sRow = $stmtS->fetch();
                            if (!$sRow) continue;

                            $kunciRaw = $sRow['jawabanBenar'] ?? $sRow['jawaban_benar'] ?? $sRow['kunci'] ?? '';
                            $kunci = strtoupper(trim((string)$kunciRaw));
                            $hurufKunci = preg_match('/^([A-D])\b/i', $kunci, $mk) ? strtoupper($mk[1]) : $kunci;

                            $teksKunci = '';
                            if (in_array($hurufKunci, ['A', 'B', 'C', 'D'], true)) {
                                $teksKunci = strtoupper(trim((string)($sRow['opsi' . $hurufKunci] ?? $sRow['opsi_' . strtolower($hurufKunci)] ?? '')));
                            }

                            if (
                                ($kunci !== '' && $normJawab === $kunci) ||
                                ($hurufKunci !== '' && $hurufJawab !== '' && $hurufJawab === $hurufKunci) ||
                                ($teksKunci !== '' && ($normJawab === $teksKunci || str_ends_with($normJawab, '. ' . $teksKunci)))
                            ) {
                                $matched = true;
                                $poinSoal = isset($sRow['poin']) && (int)$sRow['poin'] > 0 ? (int)$sRow['poin'] : 100;
                                if (!isset($input['poin_diperoleh'])) {
                                    $poin_diperoleh = $poinSoal;
                                }
                                break;
                            }
                        } catch (Throwable $ignoreTbl) {
                            // Coba kandidat tabel berikutnya
                        }
                    }
                }

                $is_benar = $matched ? 1 : 0;
                if (!$matched && !isset($input['poin_diperoleh'])) {
                    $poin_diperoleh = 0;
                }
            }

                        // Cek jika peserta sudah menjawab soal yang sama pada sesi ini -> update agar tidak dobel
            $stmtCek = $conn->prepare("
                SELECT id FROM jawaban_peserta
                WHERE sesi_id = ? AND peserta_id = ? AND soal_id = ?
                ORDER BY id DESC LIMIT 1
            ");
            $stmtCek->execute([$sesi_id, $peserta_id, $soal_id]);
            $existing = $stmtCek->fetch();

            if ($existing) {
                $stmtUpd = $conn->prepare("
                    UPDATE jawaban_peserta
                    SET opsi_id = ?, jawaban_teks = ?, is_benar = ?, poin_diperoleh = ?
                    WHERE id = ?
                ");
                $stmtUpd->execute([$opsi_id, $jawaban_teks, $is_benar, $poin_diperoleh, $existing['id']]);
                $savedId = (int)$existing['id'];
            } else {
                $stmtIns = $conn->prepare("
                    INSERT INTO jawaban_peserta (sesi_id, peserta_id, soal_id, opsi_id, jawaban_teks, is_benar, poin_diperoleh)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ");
                $stmtIns->execute([$sesi_id, $peserta_id, $soal_id, $opsi_id, $jawaban_teks, $is_benar, $poin_diperoleh]);
                $savedId = (int)$conn->lastInsertId();
            }

            $totalPoin = sinkronPoinPeserta($conn, $sesi_id, $peserta_id);

            sendResponse(true, "Jawaban peserta berhasil disimpan", [
                "id"             => $savedId,
                "is_benar"       => $is_benar,
                "poin_diperoleh" => $poin_diperoleh,
                "total_poin"     => $totalPoin
            ], 201);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menyimpan jawaban: " . $e->getMessage(), null, 500);
        }
        break;

    // UPDATE (PUT)
    case 'PUT':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT * FROM jawaban_peserta WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            if (!$existing) {
                sendResponse(false, "Jawaban tidak ditemukan", null, 404);
            }

            $is_benar       = isset($input['is_benar']) ? ((int)$input['is_benar'] ? 1 : 0) : (int)$existing['is_benar'];
            $poin_diperoleh = isset($input['poin_diperoleh']) ? (int)$input['poin_diperoleh'] : (int)$existing['poin_diperoleh'];
            $jawaban_teks   = array_key_exists('jawaban_teks', $input ?? []) ? $input['jawaban_teks'] : $existing['jawaban_teks'];

            $stmt = $conn->prepare("
                UPDATE jawaban_peserta
                SET jawaban_teks = ?, is_benar = ?, poin_diperoleh = ?
                WHERE id = ?
            ");
            $stmt->execute([$jawaban_teks, $is_benar, $poin_diperoleh, $_GET['id']]);

            $totalPoin = sinkronPoinPeserta($conn, (int)$existing['sesi_id'], (int)$existing['peserta_id']);

            sendResponse(true, "Jawaban peserta berhasil diperbarui", [
                "total_poin" => $totalPoin
            ]);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal memperbarui jawaban: " . $e->getMessage(), null, 500);
        }
        break;

    // DELETE (DELETE)
    case 'DELETE':
        if (empty($_GET['id'])) {
            sendResponse(false, "Parameter ?id= wajib disertakan", null, 400);
        }

        try {
            $stmtCek = $conn->prepare("SELECT sesi_id, peserta_id FROM jawaban_peserta WHERE id = ?");
            $stmtCek->execute([$_GET['id']]);
            $existing = $stmtCek->fetch();

            $stmt = $conn->prepare("DELETE FROM jawaban_peserta WHERE id = ?");
            $stmt->execute([$_GET['id']]);

            $totalPoin = 0;
            if ($existing) {
                $totalPoin = sinkronPoinPeserta($conn, (int)$existing['sesi_id'], (int)$existing['peserta_id']);
            }

            sendResponse(true, "Jawaban berhasil dihapus", [
                "total_poin" => $totalPoin
            ]);
        } catch (PDOException $e) {
            sendResponse(false, "Gagal menghapus jawaban: " . $e->getMessage(), null, 500);
        }
        break;

    default:
        sendResponse(false, "Method tidak diizinkan", null, 405);
        break;
}
