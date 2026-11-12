import { type DecisionResult, DIAGNOSTIC_KINDS } from "../../contracts/decision";
import { faultResult } from "../fault";
import type { ResultMessage, RunMessage } from "../protocol";
import { WorkerConnection } from "./connection";

export type WorkerLinkSettings = {
  readonly createWorker: () => Worker;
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
    return faultResult(DIAGNOSTIC_KINDS.runtimeUnavailable, detail);
  }

  #connect(): WorkerConnection {
    const { createWorker, startupMilliseconds, onResult } = this.#settings;
    return new WorkerConnection(createWorker(), startupMilliseconds, onResult);
  }
}
