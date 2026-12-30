<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: http://localhost:5173");

try {
  $pdo = new PDO(
    "mysql:host=127.0.0.1;dbname=db_edugame;charset=utf8mb4",
    "root",
    "",
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
  );

  $stmt = $pdo->query("
    SELECT
      id,
      kode_soal AS kodeSoal,
      mapel,
      bab,
      tipe_soal AS tipeSoal,
      level_bloom AS levelBloom,
      kesulitan,
      durasi,
      pertanyaan,
      opsi_a AS opsiA,
      opsi_b AS opsiB,
      opsi_c AS opsiC,
      opsi_d AS opsiD,
      jawaban_benar AS jawabanBenar,
      pembahasan,
      created_at
    FROM soal_bank
    ORDER BY id DESC
  ");

  echo json_encode(["ok" => true, "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(["ok" => false, "message" => $e->getMessage()]);
}