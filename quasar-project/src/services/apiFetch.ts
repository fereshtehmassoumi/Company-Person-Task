import { keycloak } from "@/boot/keycloak";

export async function apiFetch(path: string, options: RequestInit = {}) {
  await keycloak.updateToken(30);

  if (!keycloak.token) {
    throw new Error("Authentication required");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${keycloak.token}`);

  return fetch(path, { ...options, headers });
}