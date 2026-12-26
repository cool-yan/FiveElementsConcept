# Sprite Playtest

Open `index.html` in a browser. All required images and scripts are included in this folder. No internet connection is needed.

## Controls

- A / D to move, W / Space to jump
- Shift to dodge, J to attack
- K / L / U / I / O to cast skills 1–5, or click the skill cards
- Use Pause and Reset to control the encounter

The asset inspector shows original images with adjustable backgrounds and crop guides. Check foot alignment, neighboring frames, edge artifacts, and icon readability at small sizes.

The preview assumes a 2×2 character grid and a 3×2 icon grid. Transparent borders are trimmed, so frame position and scale may vary. After replacing images, install Pillow and run `python build_assets.py` from this folder to rebuild crop metadata.

The idle sheet uses a shared crop across all four frames, with faint alpha ignored when calculating bounds. Other sheets still use individual frame crops.

For GitHub Pages, upload the contents of this folder to the publishing repository and select the branch root as the Pages source. The entry page is `index.html`.

The scene and combat values are temporary test settings. Water and earth assets are still missing. Source images remain unchanged.
