// This patrol tries each direction on its route in order.
// It walks a few steps, then freezes. Find out why.

function decide(state) {
  let index = 0;
  while (index < route.length) {
    const direction = route[index];
    if (canEnter(state, direction)) {
      return { type: "move", direction };
    }
  }
  return { type: "wait" };
}
