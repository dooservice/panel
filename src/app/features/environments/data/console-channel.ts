import type { NatsConnection } from '@nats-io/nats-core';
import type { ConsoleChannelHandlers, ConsoleEvent, ConsoleTarget } from '../domain/console.model';
import { ACK_AFTER_MS, ACK_EVERY_BYTES, OFFSET_HEADER_BYTES, PING_EVERY_MS } from '../domain/constants';

type ConsoleSubject = 'in' | 'ctl' | 'out' | 'evt';

/**
 * One console session over NATS: keystrokes go in, output comes back numbered by byte offset.
 * What the terminal drew is acknowledged, and output missed while the socket was down is asked
 * for again from the last drawn offset.
 */
export class ConsoleChannel {
  private connection: NatsConnection | null = null;
  private drawnOffset = 0;
  private paintedOffset = 0;
  private ackedOffset = 0;
  private ackTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private closed = false;
  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();

  constructor(
    private readonly target: ConsoleTarget,
    private creds: string,
    private readonly handlers: ConsoleChannelHandlers,
  ) {}

  renew(creds: string): void {
    this.creds = creds;
  }

  async open(): Promise<void> {
    const { wsconnect, credsAuthenticator } = await import('@nats-io/nats-core');
    const connection = await wsconnect({
      servers: this.target.url,
      authenticator: credsAuthenticator(() => this.encoder.encode(this.creds)),
    });
    if (this.closed) {
      await connection.close();
      return;
    }
    this.connection = connection;
    void this.listen(this.subject('out'), payload => this.receive(payload));
    void this.listen(this.subject('evt'), payload => this.event(payload));
    void this.resumeAfterReconnect(connection);
    void this.watchEnd(connection);
    this.control({ type: 'resume', offset: this.drawnOffset });
    this.pingTimer = setInterval(() => this.control({ type: 'ping' }), PING_EVERY_MS);
  }

  write(text: string): void {
    this.connection?.publish(this.subject('in'), this.encoder.encode(text));
  }

  resize(cols: number, rows: number): void {
    this.control({ type: 'resize', cols, rows });
  }

  /** Ends the session on the server too. */
  async close(): Promise<void> {
    this.control({ type: 'close' });
    await this.detach();
  }

  /** Leaves the session running, to reattach later. */
  async detach(): Promise<void> {
    this.closed = true;
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
    }
    if (this.ackTimer) {
      clearTimeout(this.ackTimer);
    }
    const connection = this.connection;
    this.connection = null;
    await connection?.drain().catch(() => connection.close());
  }

  private subject(kind: ConsoleSubject): string {
    return `console.${this.target.agentId}.${this.target.sessionId}.${kind}`;
  }

  private async listen(subject: string, handle: (payload: Uint8Array) => void): Promise<void> {
    const connection = this.connection;
    if (!connection) {
      return;
    }
    for await (const message of connection.subscribe(subject)) {
      if (this.closed) {
        break;
      }
      handle(message.data);
    }
  }

  /** Core NATS drops what was sent while the socket was down, so ask again from the drawn offset. */
  private async resumeAfterReconnect(connection: NatsConnection): Promise<void> {
    for await (const status of connection.status()) {
      if (this.closed) {
        break;
      }
      if (status.type === 'reconnect') {
        this.control({ type: 'resume', offset: this.drawnOffset });
      }
    }
  }

  private async watchEnd(connection: NatsConnection): Promise<void> {
    await connection.closed();
    if (!this.closed) {
      this.handlers.onLost();
    }
  }

  private receive(payload: Uint8Array): void {
    if (payload.length < OFFSET_HEADER_BYTES) {
      return;
    }
    const header = new DataView(payload.buffer, payload.byteOffset, OFFSET_HEADER_BYTES);
    const offset = header.getUint32(0) * 2 ** 32 + header.getUint32(4);
    const data = payload.subarray(OFFSET_HEADER_BYTES);
    const end = offset + data.length;
    if (end <= this.drawnOffset) {
      return;
    }
    if (offset > this.drawnOffset) {
      this.control({ type: 'resume', offset: this.drawnOffset });
      return;
    }
    const fresh = data.subarray(this.drawnOffset - offset);
    this.drawnOffset = end;
    this.handlers.onOutput(fresh, () => this.drawnUpTo(end));
  }

  private event(payload: Uint8Array): void {
    let event: ConsoleEvent;
    try {
      event = JSON.parse(this.decoder.decode(payload)) as ConsoleEvent;
    } catch {
      return;
    }
    if (event.type === 'reset') {
      this.drawnOffset = event.offset ?? 0;
      this.paintedOffset = this.drawnOffset;
      this.ackedOffset = this.drawnOffset;
    }
    this.handlers.onEvent(event);
  }

  private drawnUpTo(offset: number): void {
    this.paintedOffset = Math.max(this.paintedOffset, offset);
    if (this.paintedOffset - this.ackedOffset >= ACK_EVERY_BYTES) {
      this.acknowledge(this.paintedOffset);
      return;
    }
    if (this.ackTimer) {
      return;
    }
    this.ackTimer = setTimeout(() => {
      this.ackTimer = null;
      this.acknowledge(this.paintedOffset);
    }, ACK_AFTER_MS);
  }

  private acknowledge(offset: number): void {
    if (offset <= this.ackedOffset) {
      return;
    }
    this.ackedOffset = offset;
    this.control({ type: 'ack', offset });
  }

  private control(message: Record<string, unknown>): void {
    this.connection?.publish(this.subject('ctl'), this.encoder.encode(JSON.stringify(message)));
  }
}
