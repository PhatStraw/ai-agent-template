import { WebSocketServer, type WebSocket } from "ws";
import type http from "node:http";
import { authenticate } from "./auth.js";
import { logger } from "../infra/logger.js";

export interface GatewayClient {
  id: string;
  ws: WebSocket;
  connectedAt: Date;
  metadata: Record<string, unknown>;
}

export interface GatewayServer {
  wss: WebSocketServer;
  clients: Map<string, GatewayClient>;
  broadcast: (event: string, data: unknown) => void;
  close: () => Promise<void>;
}

/**
 * Create the Gateway WebSocket server on a given HTTP server.
 *
 * This is the central control plane — all clients, channels, and
 * native apps connect here over WebSocket.
 *
 * Architecture note: The full OpenClaw gateway had dozens of RPC
 * server-methods (config, send, skills, talk, web, wizard, etc.),
 * protocol versioning, device auth, and TLS pinning. This template
 * keeps only the core connection lifecycle and a ping/pong handler.
 */
export function createGatewayServer(
  httpServer: http.Server,
  token: string,
): GatewayServer {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const clients = new Map<string, GatewayClient>();

  wss.on("connection", (ws, req) => {
    if (!authenticate(req, token)) {
      ws.close(4001, "Unauthorized");
      return;
    }

    const id = crypto.randomUUID();
    const client: GatewayClient = { id, ws, connectedAt: new Date(), metadata: {} };
    clients.set(id, client);
    logger.info(`Client connected: ${id}`);

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as { type: string; payload?: unknown };
        handleMessage(client, msg);
      } catch {
        ws.send(JSON.stringify({ error: "Invalid message format" }));
      }
    });

    ws.on("close", () => {
      clients.delete(id);
      logger.info(`Client disconnected: ${id}`);
    });

    ws.on("error", (err) => {
      logger.error(`Client ${id} error: ${err.message}`);
    });

    ws.send(JSON.stringify({ type: "connected", clientId: id }));
  });

  function broadcast(event: string, data: unknown): void {
    const payload = JSON.stringify({ type: event, data });
    for (const client of clients.values()) {
      if (client.ws.readyState === client.ws.OPEN) {
        client.ws.send(payload);
      }
    }
  }

  async function close(): Promise<void> {
    for (const client of clients.values()) {
      client.ws.close(1000, "Server shutting down");
    }
    clients.clear();
    return new Promise((resolve, reject) => {
      wss.close((err) => (err ? reject(err) : resolve()));
    });
  }

  return { wss, clients, broadcast, close };
}

function handleMessage(
  client: GatewayClient,
  message: { type: string; payload?: unknown },
): void {
  switch (message.type) {
    case "ping":
      client.ws.send(JSON.stringify({ type: "pong" }));
      break;
    default:
      logger.debug(`Unhandled message type: ${message.type}`);
      break;
  }
}
