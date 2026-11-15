// The hunter attacks the weakest enemy it can see.
// Its attacks keep missing. Find out why.

function decide(state) {
  const weakest = state.enemies.sort((a, b) => a.health - b.health)[0];

  if (weakest) {
    return { type: "attack", target: weakest.id };
  }
  return { type: "wait" };
}
