# SUNSKIM in the browser

[Play a solo shift](https://nearbycoder.github.io/sunskim/play/) · [Game site](https://nearbycoder.github.io/sunskim/) · [Full Windows game](https://github.com/nearbycoder/sunskim/releases/download/v1.0.0/Sunskim-Windows.zip)

The web edition uses Three.js and WebGL 2. It shares the Windows game's meshes, rig pivots, Bloodshot animation, sky, sound recordings, type and icons. The smaller web moon has six sectors, 52,163 cleanable samples, six sun cores, four tools and two vehicles. A shift saves automatically in local storage. The Unreal Engine build has its own save and supports LAN play.

## Play

Start a shift. Hold the left mouse button or Z while moving with WASD. Right-click or press T for continuous sweeping. Click the moon for mouse look or use the arrow keys. Press Esc to release the pointer. A full tank is worth 220 credits at the relay. Press H to recall, E to ship and Q to buy a spin mop. Scan with F and open the travel map with M.

On a standard Xbox controller, move with the left stick, aim with the right and hold RT or toggle LT to sweep. Use B to recall, X to ship and Y to shop. On touch, tap the brush, drag the pad and swipe the other side to look. The in-game handbook covers all actions. Settings include render quality, look sensitivity, audio and a mirrored touch layout.

## Build and test

Run the following inside this directory with Bun 1.4 or newer.

~~~sh
bun install --frozen-lockfile
bun test
bun run build
~~~

The build bundles the game into [game.js](../docs/play/game.js) and copies the [Three.js license](../docs/play/THREE-LICENSE.txt). Everything needed to play is already in [docs](../docs). Use a static HTTPS host or localhost for testing. Opening an HTML file directly can prevent the asset loader from fetching the binary pack.

The tests exercise all chart cells, seam crossings, first shipments at eight different update rates, gamepad navigation, cargo conservation, save recovery and a complete shift through 100% restoration. The input tests use simulated signals. Actual hardware and display latency vary.

## Assets

Normal web builds use the checked-in assets. To regenerate the model pack, textures, fonts, sound files and workshop cutouts, install the [art requirements](../Art/requirements.txt), Brotli and FFmpeg. Run these from the repository root.

~~~sh
python Web/assets.py
python Web/catalog.py
~~~

The pack converts the SKM coordinates to a right-handed basis in metres and preserves the original material codes. The last 800 bytes contain 100 pairs of float32 lift and spin values. The campaign images and gameplay trailer are finished Unreal captures, independent of the browser build.

## Publication

The public repository keeps the website in the main branch under [docs](../docs). The root of the gh-pages branch is a copy of that directory. Commit any source and built changes to main first. To publish an update from the repository root in PowerShell, run the following after reviewing the changes. This creates a normal fast-forward commit on the existing site branch and does not switch the current checkout.

~~~powershell
git fetch origin gh-pages
$tree = git rev-parse HEAD:docs
$parent = git rev-parse origin/gh-pages
$commit = git commit-tree $tree -p $parent -m 'Update SUNSKIM site'
git push origin "$($commit):refs/heads/gh-pages"
~~~

Wait for the GitHub Pages deployment to finish. Check the [homepage](https://nearbycoder.github.io/sunskim/), [game](https://nearbycoder.github.io/sunskim/play/) and Windows download while signed out. Keep the Windows release tag separate from web-only updates.
