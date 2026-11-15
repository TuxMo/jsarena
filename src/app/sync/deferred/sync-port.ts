export interface SyncPort {
  start(accountId: string): Promise<boolean>;
  stop(): void;
  acceptImport(): Promise<void>;
  declineImport(): Promise<void>;
  changed(key: string): Promise<void>;
}
