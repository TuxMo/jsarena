import { VocabularyTerm } from "../../core/vocabulary/terms";

export class DrawerPane<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly RESULTS = new DrawerPane("results");
  static readonly PROBLEMS = new DrawerPane("problems");
  static readonly HINTS = new DrawerPane("hints");
  static readonly API = new DrawerPane("api");
  static readonly RANKED = new DrawerPane("ranked");
}
