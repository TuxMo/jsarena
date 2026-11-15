import { Duration } from "../../../core/limits/duration";
import type {
  GoogleCodeGrant,
  GoogleProfile,
  GoogleProviderPort,
  GoogleTokenGrant,
  GoogleTokens,
} from "./provider-port";

export class ProviderUnavailableError extends Error {}

export class DeadlinePort implements GoogleProviderPort {
  private static readonly DEFAULT = Duration.milliseconds(9_000);

  constructor(
    private readonly port: GoogleProviderPort,
    private readonly deadline: Duration,
  ) {}

  static standard(port: GoogleProviderPort): DeadlinePort {
    return new DeadlinePort(port, DeadlinePort.DEFAULT);
  }

  get authorizationUrl(): string {
    return this.port.authorizationUrl;
  }

  exchangeCode(grant: GoogleCodeGrant): Promise<GoogleTokens> {
    return this.within(this.port.exchangeCode(grant));
  }

  fetchProfile(tokens: GoogleTokenGrant): Promise<GoogleProfile | null> {
    return this.within(this.port.fetchProfile(tokens));
  }

  private async within<Result>(work: Promise<Result>): Promise<Result> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const expiry = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new ProviderUnavailableError()),
        this.deadline.milliseconds(),
      );
    });
    try {
      return await Promise.race([work, expiry]);
    } finally {
      clearTimeout(timer);
    }
  }
}
