const BLOCKED_HOST_SUFFIXES = ["google.com", "googleapis.com", "cloudflare.com", "workers.dev"];

function hostOf(input: RequestInfo | URL): string {
  const address = input instanceof Request ? input.url : String(input);
  return new URL(address).hostname;
}

function isBlocked(host: string): boolean {
  return BLOCKED_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}

export function installNetworkGuard(): void {
  const realFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (input, init) => {
    const host = hostOf(input);
    if (isBlocked(host)) {
      return Promise.reject(new Error(`Blocked host in worker spec: ${host}`));
    }
    return realFetch(input, init);
  };
}
