// The mimic checks its preferred path and an alternate reversed path.
// Why does it step south into the trap even when trying to use path[0]?

function decide(state) {
  const path = ["east", "south"];
  const reversed = path.reverse();

  // Try preferred path[0] first (intended to be east)
  return { type: "move", direction: path[0] };
}
