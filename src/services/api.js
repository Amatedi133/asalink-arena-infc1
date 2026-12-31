const API_BASE_URL = "http://localhost/asalink-arena-infc1/api";

export async function apiRequest(endpoint, { method = "GET", body = null } = {}) {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (body !== null && method !== "GET") {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
  const result = await response.json();

  if (!response.ok || result.status === false) {
    throw new Error(result.message || "Terjadi kesalahan pada server API");
  }

  return result;
}
