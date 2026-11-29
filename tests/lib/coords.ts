// Screen coordinates (CSS px, 1440x900 viewport) for CamCraft's egui UI.
// egui paints everything on one <canvas>, so these are the only handles we have.
// Found by hand with the Playwright MCP against out/main (CamCraft 763a1db);
// the tool library re-found against v0.28.0 (2c0413a) and main (32850549e).
// When the layout moves, re-find them with the MCP and change them here only.
// They are in the v0.28.0 layout. Builds with the menu bar above the ribbon (main after
// 0.28) draw the ribbon and the docked panes 24 px lower: open() measures that from the
// Browser pane tab and at()/shift() in camcraft.ts add it, so don't add it here. Floating
// windows and the bottom of a pane keep their place (`fixedOnScreen`); the 3D scene moves by
// half (`inViewport`).
export type XY = { x: number; y: number };

export const ribbon = {
  model: { x: 74, y: 44 },
  post: { x: 258, y: 44 },
  stock: { x: 352, y: 44 },
  tools: { x: 443, y: 44 },
  twoD: { x: 491, y: 44 },
  frame: { x: 868, y: 44 },
};

// 2D drop-down under ribbon.twoD
export const twoDMenu = { contour: { x: 534, y: 90 } };

// Properties pane with Stock selected
export const stock = { fitToModels: { x: 1342, y: 641 } };

// Tool library window (0.28 layout: Document / My library / Catalog and the filter in one row)
export const toolLibrary = {
  close: { x: 1085, y: 152 },
  newTool: { x: 749, y: 182 }, // main after 0.28 (v0.28.0 has it at x 915: no "Convert to components..." button)
  documentTab: { x: 52, y: 182 },
  catalogTab: { x: 191, y: 182 },
  nameFilter: { x: 547, y: 182 },
  firstRowAdd: { x: 874, y: 255 }, // Catalog, filtered to one tool
  firstRowEdit: { x: 360, y: 261 }, // Document, filtered to one tool: a row click opens the editor
  // tool editor
  fluteLength: { x: 695, y: 325 },
  apply: { x: 1068, y: 749 },
};

// Properties pane: "New tool" form (opened by toolLibrary.newTool), scrolled to the top
export const newTool = {
  type: { x: 1376, y: 202 },
  typeList: { x: 1340, y: 380 }, // inside the open Type list, to scroll it
  typeBallNose: { x: 1309, y: 248 }, // second entry, list not scrolled
  typeDovetailAtBottom: { x: 1324, y: 367 }, // with the list scrolled to its end
  paneScroll: { x: 1200, y: 500 }, // inside the pane, to scroll it
  // label and value columns of the first six Geometry rows
  rowY: [223, 244, 265, 286, 307, 328],
  labelRows: [223, 244, 265, 286, 307, 328].map((y) => ({ x: 1140, y: y - 9, width: 150, height: 18 })),
  valueRows: [223, 244, 265, 286, 307, 328].map((y) => ({ x: 1330, y: y - 9, width: 94, height: 18 })),
  valueX: 1375,
  drawingAtBottom: { x: 1126, y: 564, width: 260, height: 260 }, // with the pane scrolled to its end
};

// Dovetail form fields in the PR #4009 layout (Diameter, Flank angle, Corner radius, Flute, Shank).
// dovetail.spec.ts finds the Corner radius row itself; these are for the other fields.
export const dovetail = {
  diameter: { x: 1375, y: 223 },
  flankAngle: { x: 1375, y: 244 },
  cornerRadius: { x: 1375, y: 265 },
  fluteLength: { x: 1375, y: 286 },
  shankDiameter: { x: 1375, y: 307 },
  shankLength: { x: 1375, y: 328 },
};

// Properties pane with a 2D Contour selected
export const contour = {
  clickSelectsEdges: { x: 1360, y: 384 },
  sideAfterLoop: { x: 1362, y: 609 }, // the Side combo, once a 4-edge loop is listed
  sideOutside: { x: 1348, y: 676 },
  generate: { x: 1156, y: 768 },
};

// Viewport after ribbon.frame with first-part.obj loaded and the stock fitted:
// the middle of the part's bottom front (+X side) edge.
export const firstPart = { bottomFrontEdge: { x: 722, y: 537 } };

// "Post refused" window
export const postDialog = { close: { x: 458, y: 33 } };

// Screenshot region below the ribbon (the ribbon shows the build's version and date).
// 786 tall so it still fits the 900 px viewport when a build's menu bar shifts it down 24.
export const shotClip = { x: 0, y: 90, width: 1440, height: 786 };

// Points a menu bar doesn't move (see shift() in camcraft.ts): those inside floating windows,
// and those held to the bottom of a pane, whose bottom edge stays where it was.
export const fixedOnScreen: ReadonlySet<object> = new Set<object>([
  ...Object.values(toolLibrary),
  ...Object.values(postDialog),
  contour.generate, // the operation's button row sits at the pane's bottom
  newTool.drawingAtBottom, // read with the pane scrolled to its end
]);
// Points on the 3D scene. The viewport loses the menu bar's height and the camera keeps the
// scene centred in it, so these move down by half the offset (main: +12, measured at the edge).
export const inViewport: ReadonlySet<object> = new Set<object>(Object.values(firstPart));
