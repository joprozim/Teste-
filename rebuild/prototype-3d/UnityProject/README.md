# Neon Runner — Unity project

This is the first source project for the Unity WebGL version.

## Open in Unity

1. Install Unity Hub and Unity Editor **2022.3.62f1 (LTS)** with the **WebGL Build Support** module.
2. In Unity Hub, choose **Add > Add project from disk** and select this UnityProject folder.
3. Wait for Unity to import the scripts. The editor setup script creates the starter scene and adds it to Build Settings.
4. Press **Play** in the Editor to run the first procedural 3D prototype.
5. To export: **File > Build Settings > WebGL > Switch Platform > Build**.
6. Set the WebGL output folder to the Build folder beside index.html, and set the product name to **NeonRunner** in Player Settings. The launcher expects the generated files under Build/.

## First playable prototype contents

- Three lanes with lane switching.
- Continuous running world, third-person follow camera and simple city skyline.
- Procedural character with a looping run cycle.
- Jump and slide actions.
- Train and low-barrier obstacles, coin pickups, distance and coin counters.
- Keyboard controls and touch swipe / on-screen controls.

## Controls

- Desktop: A/D or left/right arrows to change lanes, Space/Up to jump, Down to slide.
- Touch: swipe left/right/up/down, or use the four on-screen buttons.

## Honest status

This repository contains Unity source and an Editor setup script, not a compiled WebGL build. Unity Editor must import the project and produce the WebGL files before the browser launcher can start the game. The first pass uses procedural primitive meshes; it is intentionally a functional foundation, not the finished art pass.
