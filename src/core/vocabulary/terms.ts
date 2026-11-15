export class VocabularyTerm<Name extends string = string> {
  protected constructor(readonly name: Name) {}
  equals(other: VocabularyTerm): boolean {
    return this.constructor === other.constructor && this.name === other.name;
  }
}
export class Vocabulary<Term extends VocabularyTerm> {
  private static readonly UNKNOWN_MESSAGE = "No term is named";
  constructor(private readonly terms: readonly Term[]) {}
  names(): Term["name"][] {
    return this.terms.map((term) => term.name);
  }
  termNamed(name: Term["name"]): Term {
    return this.matching(name);
  }
  require(candidate: string): Term["name"] {
    return this.matching(candidate).name;
  }
  private matching(candidate: string): Term {
    const match = this.terms.find((term) => term.name === candidate);
    if (match === undefined) {
      throw new RangeError(`${Vocabulary.UNKNOWN_MESSAGE} ${candidate}`);
    }
    return match;
  }
}
