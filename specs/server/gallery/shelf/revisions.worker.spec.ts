import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { SourceHash } from "@src/core/publish/source-hash";
import { ClaimStatements } from "@src/server/gallery/shelf/claim-statements";
import { NewItem } from "@src/server/gallery/shelf/new-item";
import { RevisionCommit } from "@src/server/gallery/shelf/revision-commit";
import { RevisionWrite } from "@src/server/gallery/shelf/revision-write";
import { Revisions } from "@src/server/gallery/shelf/revisions";
import { SourceClaims } from "@src/server/gallery/shelf/source-claims";
import { DatabaseFailed } from "@src/server/problems/database-failed";
import { drizzle } from "drizzle-orm/d1";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { APPEARANCE, clearAll, NOW, prepareDatabase, seedItem, seedPlayer } from "../support";

const revisions = () => {
  const database = drizzle(env.DB);
  const commit = new RevisionCommit(database, new ClaimStatements(database));
  return new Revisions(commit, new SourceClaims(database));
};

const writeFor = (itemId: string) =>
  new RevisionWrite(
    { ownerId: AccountId.parse("ada"), itemId, number: 1, now: NOW },
    { language: "javascript", source: "return 2;", hash: new SourceHash("fresh"), fork: null },
  );

beforeAll(prepareDatabase);

beforeEach(async () => {
  await clearAll();
  await seedPlayer("ada");
});

describe("Revisions", () => {
  it("rethrows a failed write with the database error as its cause", async () => {
    await seedItem({ id: "taken", ownerId: "ada" });
    const item = new NewItem(
      { id: "taken", ownerId: AccountId.parse("ada") },
      { displayName: "Dup", description: "", appearance: APPEARANCE, now: NOW },
    );
    const failure = await revisions()
      .shelve(item, writeFor("taken"))
      .catch((error) => error);
    expect(failure).toBeInstanceOf(DatabaseFailed);
    expect(failure.cause).toBeInstanceOf(Error);
  });
});
