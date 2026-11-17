const phantom = {
  name: "Phantom",
  announce: function() {
    return this.name;
  },
  announceLater: function() {
    setTimeout(() => {
      console.log(this.name); // arrow function captures this
    }, 0);
  }
};

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;
  const east = cells[y]?.[x + 1];
  const south = cells[y + 1]?.[x];
  
  if (east === "exit" || east === "floor") {
    return { type: "move", direction: "east" };
  }
  if (south === "exit" || south === "floor") {
    return { type: "move", direction: "south" };
  }
  return { type: "wait" };
}