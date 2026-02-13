import type http from "node:http";

/**
 * Authenticate an incoming WebSocket upgrade request.
 *
 * Accepts the token via `Authorization: Bearer <token>` header
 * or the `token` query parameter.
 *
 * Architecture note: The full OpenClaw auth system supported token
 * mode, password mode, Tailscale integration, device-key auth with
 * cryptographic signing, and trusted-proxy resolution. This template
 * keeps only bearer-token and query-param auth.
 */
export function authenticate(
  req: http.IncomingMessage,
  expectedToken: string,
): boolean {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7) === expectedToken;
  }

  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const queryToken = url.searchParams.get("token");
  if (queryToken) {
    return queryToken === expectedToken;
  }

  return false;
}
