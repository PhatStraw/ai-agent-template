# AI Agent Template

Bare-bones AI agent template — a stripped-down fork of [OpenClaw](https://github.com/openclaw/openclaw).

All channel implementations, native apps, extensions, skills, UI, vendor libraries, and non-essential subsystems have been removed. What remains is the **core architectural skeleton** — ready for you to build on.

## Quick Start

```bash
# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env

# Run in development mode
npm run dev start

# Or build and run
npm run build
npm start
```

## Project Structure

```
ai-agent-template/
├── src/
│   ├── index.ts                    # Main library entry — public API exports
│   ├── entry.ts                    # CLI binary entry point
│   ├── cli/
│   │   └── program.ts             # Commander CLI — start, status, message
│   ├── gateway/
│   │   ├── server.ts              # WebSocket Gateway server (control plane)
│   │   ├── auth.ts                # Gateway authentication (bearer token)
│   │   ├── boot.ts                # Bootstrap sequence (config → HTTP → WS → listen)
│   │   └── client.ts             # Gateway client (for CLI/apps to connect)
│   ├── channels/
│   │   └── plugins/
│   │       ├── types.ts           # ChannelPlugin interface contract
│   │       └── catalog.ts         # Plugin registry
│   ├── agents/
│   │   └── runner.ts              # Agent runtime stub (wire your LLM here)
│   ├── config/
│   │   └── loader.ts             # Config loading with Zod schema
│   ├── routing/
│   │   └── resolve.ts            # Message → session routing
│   ├── sessions/
│   │   └── store.ts              # In-memory session store
│   ├── auto-reply/
│   │   └── pipeline.ts           # Inbound → route → agent → outbound pipeline
│   ├── infra/
│   │   └── logger.ts             # Structured console logger
│   └── plugin-sdk/
│       └── index.ts              # Public SDK for channel plugin authors
├── package.json
├── tsconfig.json
├── tsdown.config.ts               # Build config (Rolldown-based)
├── vitest.config.ts               # Test config
├── .env.example
├── .gitignore
└── LICENSE
```

## Architecture

This template preserves the same layered architecture as the full OpenClaw project, but with every layer reduced to its minimal skeleton.

### Architecture Flow

```
           Inbound Message
                 │
                 ▼
    ┌────────────────────────┐
    │   Channel Plugin       │   ← Implement ChannelPlugin interface
    │   (WhatsApp, Telegram, │     to add any messaging channel
    │    Slack, Discord, ...) │
    └───────────┬────────────┘
                │
                ▼
    ┌────────────────────────┐
    │   Plugin Catalog       │   ← Registry of all active channel plugins
    │   channels/plugins/    │
    └───────────┬────────────┘
                │
                ▼
    ┌────────────────────────┐
    │   Auto-Reply Pipeline  │   ← Receives inbound, produces outbound
    │   auto-reply/          │
    └───────────┬────────────┘
                │
          ┌─────┴─────┐
          ▼           ▼
    ┌───────────┐ ┌──────────┐
    │  Routing  │ │ Sessions │   ← Derives session key from channel+sender
    │  routing/ │ │ sessions/│     Manages conversation history
    └─────┬─────┘ └────┬─────┘
          │             │
          └──────┬──────┘
                 ▼
    ┌────────────────────────┐
    │   Agent Runner         │   ← Stub — wire to Anthropic, OpenAI,
    │   agents/runner.ts     │     or any LLM provider
    └───────────┬────────────┘
                │
                ▼
         Agent Response
                │
                ▼
    ┌────────────────────────┐
    │   Gateway Server       │   ← WebSocket control plane
    │   gateway/server.ts    │     All clients connect here
    └───────────┬────────────┘
          ┌─────┼─────┐
          ▼     ▼     ▼
        CLI   Apps  Channels
```

### Layer Breakdown

#### 1. Gateway (`src/gateway/`)

The **WebSocket control plane**. This is the central hub of the system — every client, channel, and native app connects to the Gateway over WebSocket.

| File | Purpose |
|------|---------|
| `server.ts` | WS server — connection lifecycle, message handling, broadcast |
| `auth.ts` | Bearer-token and query-param authentication |
| `boot.ts` | Bootstrap sequence — config → HTTP server → WS attachment → listen |
| `client.ts` | Client connector for CLI and apps to talk to the Gateway |

**What was removed:** Protocol versioning with JSON Schema validation, RPC server-methods (config, send, skills, talk, web, wizard), device-key cryptographic auth, TLS fingerprint pinning, tick keepalive, Tailscale integration, reconnection with exponential backoff, server-bridge process management.

#### 2. Channel Plugin System (`src/channels/plugins/`)

The **abstraction layer** for messaging channels. Every channel (WhatsApp, Telegram, Slack, etc.) implements the `ChannelPlugin` interface.

| File | Purpose |
|------|---------|
| `types.ts` | `ChannelPlugin`, `InboundMessage`, `OutboundMessage` interfaces |
| `catalog.ts` | Plugin registry — register, lookup, start/stop all |

**What was removed:** 21+ built-in channel implementations, adapter interfaces (auth, config, gateway, outbound), channel-specific action handlers (Discord reactions, Telegram commands, Signal groups), message normalization, onboarding wizards per channel, DM allowlist management, outbound delivery retry, 35 extension packages.

#### 3. Agent Runtime (`src/agents/`)

The **AI brain**. Receives a message, runs it through the LLM, returns a response.

| File | Purpose |
|------|---------|
| `runner.ts` | Agent stub — replace with your actual LLM provider call |

**What was removed:** Pi embedded runner (RPC mode), auth-profile rotation with failover across providers, 50+ tool definitions, skill loading/management, sandboxed execution, context pruning, streaming support, CLI runner, coding agent integration.

#### 4. Auto-Reply Pipeline (`src/auto-reply/`)

The **message processing pipeline**. Takes an inbound message, routes it, runs the agent, and returns the reply.

| File | Purpose |
|------|---------|
| `pipeline.ts` | Linear flow: route → agent → reply |

**What was removed:** Message queue with debouncing, template rendering, delivery retry with backoff, streaming support, tool-call execution loop, silent reply tokens.

#### 5. Routing (`src/routing/`)

Routes inbound messages to the correct agent session.

| File | Purpose |
|------|---------|
| `resolve.ts` | Derives session key from `channel:sender` |

**What was removed:** Channel-to-agent binding resolution, multi-agent routing, per-channel session key customization.

#### 6. Sessions (`src/sessions/`)

Manages conversation state.

| File | Purpose |
|------|---------|
| `store.ts` | In-memory session store with conversation history |

**What was removed:** Disk persistence, session metadata, memory integration, session-scoped config.

#### 7. Config (`src/config/`)

Configuration loading and validation.

| File | Purpose |
|------|---------|
| `loader.ts` | Loads from env vars, validates with Zod |

**What was removed:** JSON file config, config migration, live-reload via chokidar, session-specific config, config-reload gateway events.

#### 8. CLI (`src/cli/`)

Commander-based CLI.

| File | Purpose |
|------|---------|
| `program.ts` | Three commands: `start`, `status`, `message` |

**What was removed:** Subcommand registrations for gateway, channels, agent, cron, daemon, nodes, browser, update, TUI, onboarding wizard, and interactive message input.

#### 9. Infrastructure (`src/infra/`)

Low-level utilities.

| File | Purpose |
|------|---------|
| `logger.ts` | Structured console logger with levels |

**What was removed:** TLS certificate management, network utilities, outbound HTTP delivery, time formatting, device identity, dotenv management, binary management, runtime guards.

### What Was Removed (Full List)

| Component | Description |
|-----------|-------------|
| `apps/` | Native apps — macOS (Swift), iOS (Swift), Android (Kotlin) |
| `extensions/` | 35 plugin packages (channels + features) |
| `skills/` | 50+ skill definitions (SKILL.md + scripts) |
| `ui/` | Lit-based web control interface |
| `vendor/` | Vendored A2UI renderer/specification |
| `packages/` | Legacy compatibility npm packages |
| `Swabble/` | Swift CLI for macOS voice wake/talk |
| `docs/` | Mintlify documentation site |
| `scripts/` | Build, dev, CI, and release scripts |
| `test/` | Test fixtures, helpers, mocks |
| Channel impls | WhatsApp, Telegram, Slack, Discord, Signal, iMessage, LINE, Web, etc. |
| `src/browser/` | Playwright-based browser automation |
| `src/canvas-host/` | Canvas + A2UI integration |
| `src/tts/` | Text-to-speech (ElevenLabs, Edge TTS) |
| `src/tui/` | Terminal UI (components, theme) |
| `src/media/` | Image/audio/video processing (sharp) |
| `src/media-understanding/` | Multi-provider media AI (Anthropic, OpenAI, Google, Deepgram) |
| `src/cron/` | Cron job service |
| `src/daemon/` | Daemon management (launchd/systemd) |
| `src/pairing/` | Device pairing protocol |
| `src/node-host/` | Node mode (device capabilities) |
| `src/memory/` | Memory/context management |
| `src/link-understanding/` | URL content extraction |
| `src/hooks/` | Hook system with bundled hooks |
| `src/wizard/` | Onboarding wizard |
| `src/acp/` | Agent Client Protocol integration |
| Docker/Deploy | Dockerfile, fly.toml, render.yaml, docker-compose |

## Extending

### Add a Channel Plugin

```typescript
import type { ChannelPlugin, InboundMessage, OutboundMessage } from "./channels/plugins/types.js";

export class MyChannel implements ChannelPlugin {
  name = "my-channel";
  displayName = "My Channel";

  private messageHandler?: (msg: InboundMessage) => void;

  async start() {
    // Connect to your messaging service
  }

  async stop() {
    // Disconnect
  }

  async send(message: OutboundMessage) {
    // Deliver the message
  }

  onMessage(handler: (msg: InboundMessage) => void) {
    this.messageHandler = handler;
  }
}
```

### Wire an LLM Provider

Edit `src/agents/runner.ts` and replace the echo stub:

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function runAgent(request: AgentRequest): Promise<AgentResponse> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 1024,
    messages: [{ role: "user", content: request.message }],
  });

  return {
    sessionId: request.sessionId,
    reply: response.content[0].type === "text" ? response.content[0].text : "",
  };
}
```

## License

MIT — see [LICENSE](./LICENSE) for details.

Forked from [OpenClaw](https://github.com/openclaw/openclaw).
