// The wraith should inherit power from its ancestor, but the prototype chain is broken.

const ancestor = {
  power: "ancient",
  getPower() {
    return this.power;
  }
};

const wraith = {
  name: "Wraith"
  // prototype chain is broken!
};

function decide(state) {
  // The wraith doesn't move - it just waits
  return { type: "wait" };
}