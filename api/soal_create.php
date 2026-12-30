<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(204);
  exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  http_response_code(405);
  echo json_encode(["ok" => false, "message" => "Method not allowed"]);
  exit;
}

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!is_array($data) || empty(trim($data["pertanyaan"] ?? ""))) {
  http_response_code(400);
  echo json_encode(["ok" => false, "message" => "Pertanyaan wajib diisi"]);
  exit;
}

try {
  $pdo = new PDO(
    "mysql:host=127.0.0.1;dbname=db_edugame;charset=utf8mb4",
    "root",
    "",
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
  );

  $kodeSoal = $data["id"] ?? ("soal-" . time() . "-" . bin2hex(random_bytes(2)));
  $durasi = (int)($data["durasi"] ?? 30);

  $stmt = $pdo->prepare("
    INSERT INTO soal_bank (
      kode_soal, mapel, bab, tipe_soal, level_bloom, kesulitan, durasi,
      pertanyaan, opsi_a, opsi_b, opsi_c, opsi_d, jawaban_benar, pembahasan
    ) VALUES (
      :kode_soal, :mapel, :bab, :tipe_soal, :level_bloom, :kesulitan, :durasi,
      :pertanyaan, :opsi_a, :opsi_b, :opsi_c, :opsi_d, :jawaban_benar, :pembahasan
    )
  ");

  $stmt->execute([
    ":kode_soal" => $kodeSoal,
    ":mapel" => $data["mapel"] ?? "Matematika",
    ":bab" => $data["bab"] ?? "",
    ":tipe_soal" => $data["tipeSoal"] ?? "Pilihan ganda",
    ":level_bloom" => $data["levelBloom"] ?? null,
    ":kesulitan" => $data["kesulitan"] ?? "Sedang",
    ":durasi" => $durasi > 0 ? $durasi : 30,
    ":pertanyaan" => trim($data["pertanyaan"]),
    ":opsi_a" => $data["opsiA"] ?? null,
    ":opsi_b" => $data["opsiB"] ?? null,
    ":opsi_c" => $data["opsiC"] ?? null,
    ":opsi_d" => $data["opsiD"] ?? null,
    ":jawaban_benar" => $data["jawabanBenar"] ?? null,
    ":pembahasan" => $data["pembahasan"] ?? null,
  ]);

  echo json_encode([
    "ok" => true,
    "insertId" => $pdo->lastInsertId(),
    "kodeSoal" => $kodeSoal,
  ]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(["ok" => false, "message" => $e->getMessage()]);
}