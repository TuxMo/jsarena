# Untrusted player code

- Never evaluate player code in the host context: no `eval`, `new Function`, or Node `vm` as a boundary.
- Run it in QuickJS inside a Web Worker. Cancellation is independent of the guest: terminate and recreate the worker at the hard deadline.
- Bound source size, memory, stack, execution time, result size, and logs.
- Validate the returned action against the exact allowed shape before the engine sees it.
- The engine imports no React, Phaser, browser APIs, or QuickJS.
- Do not weaken the sandbox to pass an example. Fix the API or example.
- Cosmetic randomness uses a separate stream from gameplay randomness.
