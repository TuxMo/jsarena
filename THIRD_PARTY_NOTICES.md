# Third-party notices

JS Arena bundles the following open-source packages in its production build. Each is used under its own license; none is relicensed under Apache-2.0. Versions are pinned in `pnpm-lock.yaml`. The list was produced with `pnpm licenses list --prod` and updated for the redesign typography packages on 2026-11-26.

| Package                             | Version | License                                                           |
| ----------------------------------- | ------- | ----------------------------------------------------------------- |
| @codemirror/autocomplete            | 6.20.4  | MIT                                                               |
| @codemirror/commands                | 6.11.1  | MIT                                                               |
| @codemirror/lang-javascript         | 6.2.5   | MIT                                                               |
| @codemirror/language                | 6.13.1  | MIT                                                               |
| @codemirror/lint                    | 6.9.7   | MIT                                                               |
| @codemirror/state                   | 6.7.6   | MIT                                                               |
| @codemirror/streamparser            | 6.0.0   | MIT                                                               |
| @codemirror/view                    | 6.43.15 | MIT                                                               |
| @fontsource/inter                   | 5.3.0   | OFL-1.1                                                           |
| @fontsource/jetbrains-mono          | 5.3.0   | OFL-1.1                                                           |
| @fontsource/source-serif-4          | 5.3.1   | OFL-1.1                                                           |
| @jitl/quickjs-ffi-types             | 0.32.0  | MIT                                                               |
| @jitl/quickjs-wasmfile-release-sync | 0.32.0  | MIT (includes QuickJS by Fabrice Bellard and Charlie Gordon, MIT) |
| @lezer/common                       | 1.5.5   | MIT                                                               |
| @lezer/highlight                    | 1.2.5   | MIT                                                               |
| @lezer/javascript                   | 1.5.6   | MIT                                                               |
| @lezer/lr                           | 1.4.12  | MIT                                                               |
| @marijn/find-cluster-break          | 1.0.4   | MIT                                                               |
| @remix-run/route-pattern            | 0.22.1  | MIT                                                               |
| cookie-es                           | 3.1.1   | MIT                                                               |
| crelt                               | 1.0.7   | MIT                                                               |
| eventemitter3                       | 5.0.4   | MIT                                                               |
| phaser                              | 4.2.1   | MIT                                                               |
| quickjs-emscripten-core             | 0.32.0  | MIT                                                               |
| react                               | 19.3.1  | MIT                                                               |
| react-dom                           | 19.3.1  | MIT                                                               |
| react-router                        | 8.5.1   | MIT                                                               |
| scheduler                           | 0.28.0  | MIT                                                               |
| style-mod                           | 4.1.4   | MIT                                                               |
| w3c-keyname                         | 2.2.8   | MIT                                                               |

Development tools (TypeScript, Vite, Vitest, Playwright, Biome, fast-check, and axe-core with @axe-core/playwright for accessibility scans) are not shipped in the build. axe-core is licensed under MPL-2.0; it is used unmodified and only during testing.

## Copyright holders

Taken from each package's license file in `node_modules` on 2026-11-11.

| Packages                                                                                    | Copyright                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@codemirror/*`, `style-mod`                                                                | Copyright (C) 2018-2021 by Marijn Haverbeke and others                                                                                                                                                                                                                                                   |
| `@lezer/*`, `w3c-keyname`                                                                   | Copyright (C) 2016-2018 by Marijn Haverbeke and others                                                                                                                                                                                                                                                   |
| `@marijn/find-cluster-break`, `crelt`                                                       | Copyright (C) 2020-2024 by Marijn Haverbeke                                                                                                                                                                                                                                                              |
| `quickjs-emscripten-core`, `@jitl/quickjs-ffi-types`, `@jitl/quickjs-wasmfile-release-sync` | quickjs-emscripten copyright (c) 2019-2024 Jake Teton-Landis                                                                                                                                                                                                                                             |
| QuickJS, inside `@jitl/quickjs-wasmfile-release-sync`                                       | Copyright (c) 2017-2021 Fabrice Bellard; Copyright (c) 2017-2021 Charlie Gordon                                                                                                                                                                                                                          |
| Emscripten runtime and musl libc, compiled into the QuickJS WebAssembly build               | Copyright (c) 2010-2014 Emscripten authors; offered under MIT or the University of Illinois/NCSA license (used here under MIT). The package ships no Emscripten license file, so this is taken from [Emscripten's LICENSE](https://github.com/emscripten-core/emscripten/blob/main/LICENSE). musl is MIT |
| `phaser`                                                                                    | Copyright (c) 2026 Richard Davey, Phaser Studio Inc.                                                                                                                                                                                                                                                     |
| `react`, `react-dom`, `scheduler`                                                           | Copyright (c) Meta Platforms, Inc. and affiliates                                                                                                                                                                                                                                                        |
| `react-router`                                                                              | Copyright (c) React Training LLC 2015-2019; Copyright (c) Remix Software Inc. 2020-2021                                                                                                                                                                                                                  |
| `@remix-run/route-pattern`                                                                  | Copyright (c) 2025 Shopify Inc.                                                                                                                                                                                                                                                                          |
| `cookie-es`                                                                                 | Copyright (c) Pooya Parsa; Copyright (c) 2012-2014 Roman Shtylman                                                                                                                                                                                                                                        |
| `eventemitter3`                                                                             | Copyright (c) 2014 Arnout Kazemier                                                                                                                                                                                                                                                                       |
| `@fontsource/inter`                                                                         | Copyright 2016 The Inter Project Authors                                                                                                                                                                                                                                                                 |
| `@fontsource/jetbrains-mono`                                                                | Copyright 2020 The JetBrains Mono Project Authors                                                                                                                                                                                                                                                        |
| `@fontsource/source-serif-4`                                                                | Copyright Google Inc.                                                                                                                                                                                                                                                                                    |

## MIT License

Every MIT package above is distributed under the following terms, with the copyright line listed for it. The three `@fontsource/*` packages are distributed under SIL Open Font License 1.1 instead. The complete OFL text is included in each package's `LICENSE` file.

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
