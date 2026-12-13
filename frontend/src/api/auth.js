import { api } from "./client";

export const login = (credentials) => api.post("/api/auth/login", credentials);
export const register = (details) => api.post("/api/auth/register", details);
