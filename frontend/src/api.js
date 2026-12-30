const rawBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:8080")
  .trim()
  .replace(/\/+$/, "");
const BASE_URL = /^https?:\/\//i.test(rawBaseUrl) ? rawBaseUrl : `https://${rawBaseUrl}`;

/**
 * Simple centralized API helper so every component shares
 * the same base URL, JSON parsing, and error handling.
 */
export async function apiRequest(path, options = {}) {
  const config = {
    method: options.method || "GET",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  };

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, config);
  } catch {
    throw new Error("Cannot connect to backend server. Please try again later.");
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (isJson && (data?.message || data?.error)) ||
      (typeof data === "string" && data) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}
