import { HalfFloatType, Mesh, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderTarget, type Material, type Texture, type WebGLRenderer } from "three";
import { createRoom } from "./room";

/**
 * Soft reflections for every model: the lit room as a surface sees it, from polished to rough.
 *
 * On a first visit nearly all of the time goes into compiling shaders. The generator of three.js makes three
 * of them in the middle of its work, and the page would have to wait for each one. So the generator works
 * twice. The first time it only shows what it draws with. That is compiled in the background, while the page
 * can answer. The second time it draws.
 */
export async function createReflections(renderer: WebGLRenderer): Promise<Texture> {
  const room = createRoom();
  const used = new Map<Material, Mesh>();
  let rehearsal = true;
  /** The renderer, except that it draws nothing in the rehearsal and takes notes instead. */
  const stand = new Proxy(renderer, {
    get(target, name) {
      if (rehearsal && name === "setRenderTarget") return () => {};
      if (rehearsal && name === "render") {
        return (scene: Scene | Mesh) =>
          scene.traverse((object) => {
            if (object instanceof Mesh) used.set(object.material, new Mesh(object.geometry, object.material));
          });
      }
      const value: unknown = Reflect.get(target, name);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  const generator = new PMREMGenerator(stand);
  const work = () => generator.fromScene(room.scene, 0.04);

  work().dispose();
  rehearsal = false;

  // three.js compiles for the kind of target it draws to. The generator draws to one like this.
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  renderer.setRenderTarget(target);
  const compiled = renderer.compileAsync(new Scene().add(...used.values()), new PerspectiveCamera());
  renderer.setRenderTarget(null);
  await compiled;

  const { texture } = work();
  target.dispose();
  room.dispose();
  generator.dispose();
  return texture;
}
