# DIMENSION

Rotate an object through six planes, slice it with a three-dimensional space, then enter a chamber sealed on all six sides.

## Run locally

Download and extract [main](https://github.com/Maitham16/DIMENSION/archive/refs/heads/main.zip). Open index.html in a WebGL 2 browser. The drawing library ships with the source. No network connection or package installation is required. The [starter](https://github.com/Maitham16/DIMENSION/archive/refs/tags/starter.zip) contains the interface and library for the coding film.

With Node.js, run these checks from the extracted full source folder.

```sh
node --test tests.cjs
node check.js 0
node check.js 1
node check.js 2
```

## Shape lab

- Drag to orbit the projected geometry. Scroll to zoom. Recenter restores the camera.
- Use XY, XZ, YZ, XW, YW and ZW for rotations in that order. Projection multiplies XYZ by d / (d − W). Points can overlap, so the counts describe the complete wireframe.
- Select Cross section and Tilt in 4D. For the tesseract try W values 0, 1, 1.3 and 2. Intersections use the polygon faces and merge coincident points to seven decimal places. The faces count is for the original object.

## Maze

The map is a discrete 5 × 3 × 5 × 3 grid with twelve wall cells removed. Each layer starts as a randomly connected maze with a few extra loops. Four fixed gates connect neighboring W layers. Two of those gates link the central chambers. The seals and the need for W are designed into the puzzle. A breadth-first search measures what is reachable and finds a shortest route for that layout.

Choose the maximum W, then move with the buttons or the X, Y, Z and W keys. Hold Shift to go in the opposite direction. Backspace undoes a move. Try Hint or Auto if you lose the path. Switching the camera preserves the trail. All spreads the layers out from left to right. The positions in this diagram are for display. Only rooms sharing a rail are neighbors. Export trail saves a CSV.

In maze 17 the three ranges yield 68, 136 and 213 reachable rooms. Only the last reaches the exit, in 30 moves. Try maze 18 for a different walk.

## Source

- space.js builds the solids, slices, maze and search.
- lens.js draws the shapes, chamber, route and three layers.
- studio.js handles the controls and export.
- check.js and tests.cjs run independently of the browser.

MIT. See assets for the Three.js license.
