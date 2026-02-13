import { Command } from "commander";

/**
 * Build the root CLI program with all commands registered.
 *
 * Architecture note: In the full OpenClaw codebase this file contained
 * dozens of subcommand registrations (gateway, channels, agent, cron,
 * daemon, nodes, browser, update, etc.). This template keeps only the
 * essential three: start, status, and message.
 */
export function createProgram(): Command {
  const program = new Command();

  program
    .name("ai-agent")
    .description("Bare-bones AI agent — self-hosted personal assistant")
    .version("0.1.0");

  // ── start ──────────────────────────────────────────────
  program
    .command("start")
    .description("Boot the Gateway server")
    .action(async () => {
      const { boot } = await import("../gateway/boot.js");
      await boot();
    });

  // ── status ─────────────────────────────────────────────
  program
    .command("status")
    .description("Show Gateway health")
    .action(async () => {
      const { loadConfig } = await import("../config/loader.js");
      const config = loadConfig();
      const url = `http://127.0.0.1:${config.gateway.port}/health`;
      try {
        const res = await fetch(url);
        const data = (await res.json()) as Record<string, unknown>;
        console.log("Gateway status:", data);
      } catch {
        console.log("Gateway is not running.");
      }
    });

  // ── message ────────────────────────────────────────────
  program
    .command("message <text>")
    .description("Send a message to the agent via the Gateway")
    .action(async (text: string) => {
      const { loadConfig } = await import("../config/loader.js");
      const { connectToGateway } = await import("../gateway/client.js");
      const config = loadConfig();
      const conn = await connectToGateway(
        `ws://127.0.0.1:${config.gateway.port}/ws`,
        config.gateway.token,
      );
      conn.send("message", { text });
      conn.onMessage((msg) => {
        console.log("Response:", msg);
        conn.close();
      });
    });

  return program;
}
