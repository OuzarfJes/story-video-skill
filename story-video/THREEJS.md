# Making it look good in three.js

Read this when the project uses three.js and Remotion. `threejs-test` beside this file is a small working scene: a person walks in, stops and waves. It shows most of what is written here.

## Start

1. Node.js (LTS) must be installed. Copy `threejs-test` into the user's project. Never work inside the skill folder.
2. Run `npm install`, then `npm run still`. The first picture also downloads a small browser.
3. LOOK at `out/still.png`. If it is black, the graphics driver or the `--gl=angle` option is the first thing to check.
4. Then `npm run draft`. Show the user, and ask what their own character should look like.
5. Replace the test person with the user's own characters, one file each. The test person is an example, not a cast.

Keep the versions in `package.json`. All `remotion` packages must have the same version.

## Every frame stands alone

Remotion draws frames in any order and in several browsers at once.

- Calculate everything from `frame / fps`. No clocks, no `requestAnimationFrame`, no "add a bit to last frame".
- No `Math.random()`. Use random numbers with a fixed seed.
- Something that needs a history (a falling thing, a trail) gets a formula with its own age.
- Create objects once, then only move them. Building new geometry in every frame makes rendering slow and can fill the memory.
- Test: draw frame 100 alone, and again after frame 99. Both pictures must be the same.

## Light: this matters most

| Light | Job | How |
|---|---|---|
| Key | makes the shape and the ONE clear shadow | warm, about 40 degrees beside the camera, above the head |
| Fill | keeps shadows from going black | weak, cool or violet hemisphere light |
| Rim | cuts the person out of the background | from behind, on the other side from the key |
| Environment | gives cloth, eyes and metal something to reflect | a weak environment map |

- Choose the key once per shot, for the middle of that shot. If it follows the camera, the shadows swim.
- Let the shadow area fit the shot closely. A huge area makes blurry, blocky shadows.
- Stripes on surfaces: raise `normalBias` a little. Shadow not touching the foot: lower it.
- Background a bit darker and less colourful than the hero. Squint: is the hero the first thing you see?
- Pale skin and hair burn to white near lamps. Lower the exposure of that shot.
- Use ACES tone mapping, and bloom only for things that really glow. If everything glows, nothing does.

## Characters

- Build each one on **joints**: hips, spine, head, shoulder, elbow, hand, hip, knee, foot. Animations move joints, so they work for every character.
- Avoid plain boxes and balls. Round every edge, and make bodies from turned or bent shapes.
- **Clothes need layers:** collar, cuffs, hem, pocket, sole. Add soft folds, and use a material with sheen so that it looks like cloth and not plastic.
- **Faces:** put eyes, brows and mouth ON the head and make them turn with it. Eyes need a dark pupil and one small bright dot. Move brows and mouth together, because a mouth alone looks fake.
- Give the hero one strong colour, and a shape you can recognise as a black shadow.
- Look at a new character from the front, the side, the back and close up before using it.

## Acting

- **Before a move, a small move the other way.** After it, a small overshoot that settles.
- Eyes and head go first, the body follows. A blink on a big turn looks natural.
- Turn heads over about 0.4 seconds. Never in one frame.
- Tie steps to the distance walked, not to the time, or the feet slide.
- Put the lowest foot on the floor after posing (`plant` in the test scene).
- Hair, ears and cloth move a little later and longer than the body.
- Nobody is frozen: breathing and blinks, also in quiet shots.
- For things that are held: decide where the hand must be, then calculate the arm. Don't guess angles.

## Sets

- Real places are not perfectly even. Change the colour of every board, stone or leaf a little.
- Something close, something in the middle, something far away. Fog helps with far away.
- Put a dark line of shadow where things meet: feet and floor, wall and floor.
- Draw many copies of one thing (grass, windows, crowds) with `InstancedMesh`.

## Effects

- Every effect has a cause we can see, and starts on that exact frame.
- It is a formula of its own age: quick start, slow end, then gone.
- A big hit is a chain: wind-up, near silence, one bright frame, shake, dust, slow settling.
- The shake ends before the next shot begins.
- Quiet scenes get none.
- Don't use the same effect for two big moments.

## Camera

- Real cuts between sizes: wide for the place, medium for the action, close for the feeling.
- Inside a shot the camera moves slowly or not at all. A fast move needs a reason.
- Leave room for captions, and keep them off faces.
- Check what is right before the lens, and that no wall or window bar passes through it.

## Rendering

- Measure 10 frames of the heaviest shot before you promise a time.
- Expensive things: many lights with shadows, very big shadow maps, full-screen effects, large see-through surfaces.
- Half size for drafts (`--scale=0.5`). Render long videos in parts (`--frames=0-299`) and join them.
- Don't change files while they are being rendered.
