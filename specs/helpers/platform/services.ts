import { ServiceComposer } from "@src/app/services/composer";
import type { Services } from "@src/app/services/services";

const created = new Set<Services>();

export async function specServices(): Promise<Services> {
  const services = await new ServiceComposer({
    storeName: `jsarena-spec-${crypto.randomUUID()}`,
  }).compose();
  created.add(services);
  return services;
}

export function disposeServices(): void {
  for (const services of created) {
    services.runtimes.dispose();
  }
  created.clear();
}
