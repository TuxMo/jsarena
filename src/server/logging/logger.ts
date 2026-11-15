import { pino, stdSerializers } from "pino";
import { Redaction } from "./redaction";
import { type LogSink, SafeWriter } from "./safe-writer";
export class ServerLogger {
  private constructor(private readonly writer: SafeWriter) {}
  static writingTo(sink: LogSink): ServerLogger {
    return new ServerLogger(new SafeWriter(sink, new Redaction()));
  }
  static toWorkerOutput(): ServerLogger {
    const sink: LogSink = (line) => process.stdout.write(`${line}\n`);
    return new ServerLogger(new SafeWriter(sink, new Redaction()));
  }
  logger() {
    return pino({
      serializers: { err: stdSerializers.err },
      browser: { asObject: true, serialize: true, write: (entry) => this.writer.write(entry) },
    });
  }
}
export type Logger = ReturnType<ServerLogger["logger"]>;
