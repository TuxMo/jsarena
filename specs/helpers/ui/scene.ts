import Phaser from "phaser";

export type SpecScene = { readonly scene: Phaser.Scene; readonly destroy: () => void };

export async function specScene(): Promise<SpecScene> {
  const parent = document.createElement("div");
  document.body.append(parent);
  const booted = Promise.withResolvers<Phaser.Scene>();
  class BareScene extends Phaser.Scene {
    create(): void {
      booted.resolve(this);
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 200,
    height: 200,
    banner: false,
    audio: { noAudio: true },
    scene: BareScene,
  });
  const scene = await booted.promise;
  return {
    scene,
    destroy: () => {
      game.destroy(true);
      parent.remove();
    },
  };
}
