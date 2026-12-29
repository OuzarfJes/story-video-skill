# Story Video Skill

A skill for Claude Code that makes animated story videos in a fixed order, so you don't start from zero every time. For Blender, or for three.js with Remotion.

It uses your own characters and style.

![Three pictures from the three.js test scene](preview.jpg)

*The three.js test scene that comes with it.*

## What it does

- Works in order: idea, script, voices, characters, stills, draft, one final render
- Remembers your style, your characters and your old mistakes
- Checks for things that go through each other before rendering
- Renders each shot separately, so one fix doesn't mean rendering everything again
- Explains how to get good light, faces, clothes, acting and effects in three.js
- Includes a small three.js test scene that you can change

## Install

Copy this and paste it into Claude Code:

```
Install this skill for me: https://github.com/OuzarfJes/story-video-skill
```

Claude downloads it and puts it in the right place. It asks you before it changes anything. Then close Claude Code completely, open it again, and type `/story-video`. If the skill shows up in the list, you're done.

You need [Claude Code](https://claude.com/claude-code) for this. It doesn't work in a normal Claude chat.

### Steps for Claude

1. Download this repository: `git clone`, or without git the ZIP from `https://github.com/OuzarfJes/story-video-skill/archive/refs/heads/main.zip`. Use a temporary folder.
2. Copy the folder `story-video` to `.claude/skills/story-video` in the user's home folder. If it is already there, ask before replacing it.
3. Check that `.claude/skills/story-video/SKILL.md` exists, and tell the user to restart Claude Code.

Nothing has to be run or installed for this. Node.js is only needed later, for three.js.

### By hand

Click **Code**, then **Download ZIP**, and unzip it. Copy the folder `story-video` into:

- Windows: `C:\Users\YOUR NAME\.claude\skills`
- Mac and Linux: `~/.claude/skills`

If there is no folder called `skills`, make it. Then restart Claude Code.

If the skill doesn't show up, check that `SKILL.md` is directly inside `story-video`, not one folder deeper.
## Start

Open the folder with your best video in Claude Code and type:

```
Use the story video skill. Look at my best video in this project and set up my style from it. Ask me what you can't find.
```

To try three.js, open an empty folder and type:

```
Use the story video skill. I want to try three.js. Set up the test scene, show me a picture, then make a draft video.
```

`Guide.pdf` explains everything step by step.

## Good to know

- You need Claude Code, and Blender or Node.js.
- Remotion is free for one person and small companies. Bigger companies need a licence from remotion.dev.
- Use only characters, songs and voices you have the right to use.
- This is not an official product of Anthropic, Blender, Remotion or any game.
