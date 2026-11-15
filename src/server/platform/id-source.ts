export interface IdSource {
  newId(): string;
}
export class SystemIdSource implements IdSource {
  newId(): string {
    return crypto.randomUUID();
  }
}
