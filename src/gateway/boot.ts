import http from "node:http";
import express from "express";
import { createGatewayServer, type GatewayServer } from "./server.js";
import { loadConfig } from "../config/loader.js";
import { logger } from "../infra/logger.js";

export interface BootResult {
  app: express.Express;
  httpServer: http.Server;
  gateway: GatewayServer;
}

/**
 * Bootstrap the Gateway: load config, create the HTTP + WS server,
 * and start listening.
 *
 * Architecture note: The full OpenClaw boot sequence ran a BOOT.md
 * agent pass, loaded channel plugins, started the cron service,
 * and wired up dozens of RPC handlers. This template keeps only
 * config → HTTP server → WebSocket gateway → listen.
 */
export async function boot(): Promise<BootResult> {
  const config = loadConfig();
  const app = express();

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  const httpServer = http.createServer(app);
  const gateway = createGatewayServer(httpServer, config.gateway.token);

  return new Promise((resolve) => {
    httpServer.listen(config.gateway.port, () => {
      logger.info(`Gateway listening on ws://127.0.0.1:${config.gateway.port}/ws`);
      resolve({ app, httpServer, gateway });
    });
  });
}
