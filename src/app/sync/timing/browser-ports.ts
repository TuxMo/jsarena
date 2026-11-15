import type { Cancel, Connectivity, Timers } from "./ports";

export class BrowserTimers implements Timers {
  after(delayMilliseconds: number, task: () => void): Cancel {
    const handle = setTimeout(task, delayMilliseconds);
    return () => clearTimeout(handle);
  }

  every(periodMilliseconds: number, task: () => void): Cancel {
    const handle = setInterval(task, periodMilliseconds);
    return () => clearInterval(handle);
  }
}

export class BrowserConnectivity implements Connectivity {
  isOnline(): boolean {
    return navigator.onLine;
  }

  watch(listener: (online: boolean) => void): Cancel {
    const online = () => listener(true);
    const offline = () => listener(false);
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => this.#unwatch(online, offline);
  }

  #unwatch(online: () => void, offline: () => void): void {
    window.removeEventListener("online", online);
    window.removeEventListener("offline", offline);
  }
}
