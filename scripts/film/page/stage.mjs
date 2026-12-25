// The page that renders. scripts/film/renderer.mjs opens it in a browser without a window and calls `draw`.

import { Tracer } from "./tracer.mjs";

const tracer = await Tracer.create();
let shown;

/** Renders one picture and sends it back to the script as raw pixels. */
window.draw = async ({ model, scene, ...picture }) => {
  if (shown !== model) {
    tracer.setShapes(await (await fetch(`/shapes/${model}`)).json());
    shown = model;
  }
  tracer.setScene(scene);
  await tracer.render(picture);
  await fetch("/picture", { method: "POST", body: await tracer.develop(scene.grade) });
};
