// The replicant wants to alternate between moving south and moving east.
// Why does it only ever move south, plunging into the trap on row 2?

function decide(state) {
  let step = 1;

  if (step % 2 === 0) {
    step++;
    return { type: "move", direction: "east" };
  }
  step++;
  return { type: "move", direction: "south" };
}
