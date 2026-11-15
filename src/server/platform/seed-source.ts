export interface SeedSource {
  newSeed(): number;
}
export class SystemSeedSource implements SeedSource {
  private static readonly SEED_WORDS = 1;
  newSeed(): number {
    return crypto.getRandomValues(new Uint32Array(SystemSeedSource.SEED_WORDS)).at(0) as number;
  }
}
