import { loadSession } from "../auth/session";

const BASE_URL = import.meta.env.VITE_API_URL ?? "";

/** An error that carries the HTTP status and the backend's { error } message. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let onUnauthorized = () => {};
/** Lets the auth layer log the user out when the server rejects their token. */
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

export async function request(path, { method = "GET", body } = {}) {
  const token = loadSession()?.token;
  const hasBody = body !== undefined;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(hasBody && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: hasBody ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection.");
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // A 401 while holding a token means it expired; without one it is just a failed login.
    if (response.status === 401 && token) onUnauthorized();
    throw new ApiError(response.status, data?.error ?? "Something went wrong");
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
