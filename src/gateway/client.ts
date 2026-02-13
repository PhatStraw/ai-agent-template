import WebSocket from "ws";
import { logger } from "../infra/logger.js";

export interface GatewayClientConnection {
  ws: WebSocket;
  send: (type: string, payload?: unknown) => void;
  onMessage: (handler: (msg: { type: string; payload?: unknown }) => void) => void;
  close: () => void;
}

/**
 * Connect to a running Gateway as a client.
 *
 * Used by the CLI and native apps to communicate with the server.
 *
 * Architecture note: The full OpenClaw GatewayClient class handled
 * reconnection with exponential backoff, protocol version negotiation,
 * device-key cryptographic auth, TLS fingerprint pinning, tick
 * keepalive, and pending RPC request tracking. This template keeps
 * only a simple one-shot connection.
 */
export function connectToGateway(
  url: string,
  token: string,
): Promise<GatewayClientConnection> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${url}?token=${encodeURIComponent(token)}`);

    ws.on("open", () => {
      logger.info("Connected to Gateway");

      const conn: GatewayClientConnection = {
        ws,
        send(type, payload) {
          ws.send(JSON.stringify({ type, payload }));
        },
        onMessage(handler) {
          ws.on("message", (raw) => {
            try {
              handler(JSON.parse(raw.toString()));
            } catch {
              logger.error("Failed to parse gateway message");
            }
          });
        },
        close() {
          ws.close();
        },
      };

      resolve(conn);
    });

    ws.on("error", (err) => {
      reject(new Error(`Gateway connection failed: ${err.message}`));
    });
  });
}
