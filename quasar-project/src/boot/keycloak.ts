import { defineBoot } from "#q-app";
import Keycloak from "keycloak-js";

export const keycloak = new Keycloak({
  url: "http://localhost:8080",
  realm: "final-project",
  clientId: "final-project-frontend",
});

export default defineBoot(async ({ router }) => {
  try {
    const authenticated = await keycloak.init({
      onLoad: "login-required",
      pkceMethod: "S256",
      responseMode: "query",
      checkLoginIframe: false,
    });
    router.beforeEach((to) => {
  const roles = to.meta.roles as string[] | undefined;
  if (!roles?.length) return true;

  return keycloak.authenticated === true &&
    roles.some((role) => keycloak.hasRealmRole(role));
});
    const restoredPath = window.location.hash.slice(1);

    if (
      authenticated &&
      restoredPath &&
      restoredPath !== router.options.history.location
    ) {
      router.options.history.replace(restoredPath);
    }
    const query = new URLSearchParams(window.location.search);
    console.log("Boot:", window.location.hash, {
      keycloakCallback: query.has("code") && query.has("state"),
    });

    console.log("After Keycloak init:", authenticated);
    console.log("Hash after Keycloak:", window.location.hash);
    console.log("Token exists:", !!keycloak.token);
  } catch (error) {
    console.error("Keycloak init error:", error);
  }
});
