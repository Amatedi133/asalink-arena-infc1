import { apiRequest } from "./api";

// ==========================================
// 1. SERVICE GURU
// ==========================================
export const guruService = {
  getAll: () => apiRequest("guru.php"),
  getById: (id) => apiRequest(`guru.php?id=${id}`),
  create: (data) => apiRequest("guru.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`guru.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`guru.php?id=${id}`, { method: "DELETE" }),
};

// ==========================================
// 2. SERVICE KELAS
// ==========================================
export const kelasService = {
  getAll: () => apiRequest("kelas.php"),
  getById: (id) => apiRequest(`kelas.php?id=${id}`),
  create: (data) => apiRequest("kelas.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`kelas.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`kelas.php?id=${id}`, { method: "DELETE" }),
};

// ==========================================
// 3. SERVICE SISWA
// ==========================================
export const siswaService = {
  getAll: (kelasId = "") =>
    apiRequest(kelasId ? `siswa.php?kelas_id=${kelasId}` : "siswa.php"),
  getById: (id) => apiRequest(`siswa.php?id=${id}`),
  create: (data) => apiRequest("siswa.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`siswa.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`siswa.php?id=${id}`, { method: "DELETE" }),
};

// ==========================================
// 4. SERVICE KUIS, SOAL & OPSI
// ==========================================
export const kuisService = {
  getAll: () => apiRequest("kuis.php"),
  getById: (id) => apiRequest(`kuis.php?id=${id}`),
  create: (data) => apiRequest("kuis.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`kuis.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`kuis.php?id=${id}`, { method: "DELETE" }),
};

export const soalService = {
  getAll: (kuisId = "") =>
    apiRequest(kuisId ? `soal.php?kuis_id=${kuisId}` : "soal.php"),
  getById: (id) => apiRequest(`soal.php?id=${id}`),
  create: (data) => apiRequest("soal.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`soal.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`soal.php?id=${id}`, { method: "DELETE" }),
};

export const opsiService = {
  getBySoal: (soalId) => apiRequest(`opsi.php?soal_id=${soalId}`),
  create: (data) => apiRequest("opsi.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`opsi.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`opsi.php?id=${id}`, { method: "DELETE" }),
};

// ==========================================
// 5. SERVICE SESI GAME, PESERTA, JAWABAN & HASIL
// ==========================================
export const sesiGameService = {
  getAll: () => apiRequest("sesi_game.php"),
  getById: (id) => apiRequest(`sesi_game.php?id=${id}`),
  create: (data) => apiRequest("sesi_game.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`sesi_game.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`sesi_game.php?id=${id}`, { method: "DELETE" }),
};

export const pesertaSesiService = {
  getBySesi: (sesiId) => apiRequest(`peserta_sesi.php?sesi_id=${sesiId}`),
  join: (data) => apiRequest("peserta_sesi.php", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`peserta_sesi.php?id=${id}`, { method: "PUT", body: data }),
  remove: (id) => apiRequest(`peserta_sesi.php?id=${id}`, { method: "DELETE" }),
};

export const jawabanPesertaService = {
  getBySesi: (sesiId) => apiRequest(`jawaban_peserta.php?sesi_id=${sesiId}`),
  submit: (data) => apiRequest("jawaban_peserta.php", { method: "POST", body: data }),
};

export const hasilSesiService = {
  getBySesi: (sesiId) => apiRequest(`hasil_sesi.php?sesi_id=${sesiId}`),
  save: (data) => apiRequest("hasil_sesi.php", { method: "POST", body: data }),
};
