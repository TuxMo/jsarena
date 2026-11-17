// The slime checks whether east or south is open, then converts the direction to an action.
// Why does it only ever slide west into the wall?

function directionToAction(dir) {
  let action = { type: "wait" };
  switch (dir) {
    case "north":
      action = { type: "move", direction: "north" };
    case "east":
      action = { type: "move", direction: "east" };
    case "south":
      action = { type: "move", direction: "south" };
    case "west":
      action = { type: "move", direction: "west" };
  }
  return action;
}

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;

  const east = cells[y]?.[x + 1];
  if (east === "floor" || east === "exit") {
    return directionToAction("east");
  }

  const south = cells[y + 1]?.[x];
  if (south === "floor" || south === "exit") {
    return directionToAction("south");
  }

  return { type: "wait" };
}
