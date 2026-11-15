import type { Entitlements } from "./entitlement";
import type { ItemFacts, Requester } from "./facts";
import { ItemStanding } from "./standing";

type WithSource = { readonly source: string };

export type ItemView<Item extends WithSource> = Omit<Item, "source"> & { readonly source?: string };

export class Access {
  static readonly FULL = new Access(true);
  static readonly REDACTED = new Access(false);

  private constructor(private readonly showsSource: boolean) {}

  isFull(): boolean {
    return this.showsSource;
  }

  view<Item extends WithSource>(item: Item): ItemView<Item> {
    const { source, ...withoutSource } = item;
    void source;
    return this.showsSource ? item : withoutSource;
  }
}

export class SourceAccess {
  constructor(
    private readonly item: ItemFacts,
    private readonly entitlements: Entitlements,
  ) {}

  by(requester: Requester): Access {
    return this.maySee(requester) ? Access.FULL : Access.REDACTED;
  }

  private maySee(requester: Requester): boolean {
    const standing = new ItemStanding(this.item);
    const own = standing.isPublic() || standing.isOwnedBy(requester.accountId);
    return own || this.entitlements.canViewSource(requester, this.item);
  }
}
