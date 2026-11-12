import { createServices, type Services } from "@src/app/services";

const created = new Set<Services>();

export async function specServices(): Promise<Services> {
  const services = await createServices({ storeName: `jsarena-spec-${crypto.randomUUID()}` });
  created.add(services);
  return services;
}

export function disposeServices(): void {
  for (const services of created) {
    services.runtimes.dispose();
  }
  created.clear();
}
