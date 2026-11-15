import { type DecisionResult, DiagnosticKind } from "../../contracts/decision";
import { Fault } from "../fault";
import type { ResultMessage, RunMessage } from "../protocol";
import { WorkerConnection } from "./connection";

export interface WorkerFactory {
  create(): Worker;
}
export type WorkerLinkSettings = {
  readonly workers: WorkerFactory;
  readonly startupMilliseconds: number;
  readonly onResult: (message: ResultMessage) => void;
};

export class WorkerLink {
  readonly #settings: WorkerLinkSettings;
  #connection: WorkerConnection;

  constructor(settings: WorkerLinkSettings) {
    this.#settings = settings;
    this.#connection = this.#connect();
  }

  ready(): Promise<boolean> {
    return this.#connection.ready();
  }

  send(message: RunMessage): void {
    this.#connection.send(message);
  }

  restart(): void {
    this.#connection.terminate();
    this.#connection = this.#connect();
  }

  terminate(): void {
    this.#connection.terminate();
  }

  unavailable(): DecisionResult {
    const detail = String(this.#settings.startupMilliseconds);
    return Fault.of(DiagnosticKind.RUNTIME_UNAVAILABLE.name, detail).toResult();
  }

  #connect(): WorkerConnection {
    const { workers, startupMilliseconds, onResult } = this.#settings;
    return new WorkerConnection(workers.create(), startupMilliseconds, onResult);
  }
}
