/**
 * Session store — manages active conversation sessions.
 *
 * Architecture note: The full OpenClaw session system persisted
 * sessions to disk, supported session metadata, memory integration,
 * and session-scoped config. This template keeps an in-memory Map.
 */

export interface Session {
  id: string;
  createdAt: Date;
  lastActiveAt: Date;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  metadata: Record<string, unknown>;
}

export class SessionStore {
  private sessions = new Map<string, Session>();

  getOrCreate(sessionId: string): Session {
    let session = this.sessions.get(sessionId);
    if (!session) {
      session = {
        id: sessionId,
        createdAt: new Date(),
        lastActiveAt: new Date(),
        history: [],
        metadata: {},
      };
      this.sessions.set(sessionId, session);
    }
    return session;
  }

  get(sessionId: string): Session | undefined {
    return this.sessions.get(sessionId);
  }

  addMessage(sessionId: string, role: "user" | "assistant", content: string): void {
    const session = this.getOrCreate(sessionId);
    session.history.push({ role, content });
    session.lastActiveAt = new Date();
  }

  clear(sessionId: string): void {
    this.sessions.delete(sessionId);
  }
}
