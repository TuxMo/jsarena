// The phantom tries to announce its name, but 'this' is lost in the callback.

const phantom = {
  name: "Phantom",
  announce: function() {
    return this.name;
  },
  announceLater: function() {
    setTimeout(function() {
      console.log(this.name); // this is undefined!
    }, 0);
  }
};

function decide(state) {
  // The phantom doesn't move - it just waits
  return { type: "wait" };
}