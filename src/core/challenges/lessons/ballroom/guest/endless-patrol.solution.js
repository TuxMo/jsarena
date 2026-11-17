function decide(state) {
  let index = 0;
  while (index < route.length) {
    const direction = route[index];
    if (canEnter(state, direction)) {
      return { type: "move", direction };
    }
    index += 1;
  }
  return { type: "wait" };
}
