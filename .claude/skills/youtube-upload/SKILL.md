---
name: youtube-upload
description: Upload HelpCraft's help movies (docs/help/*.mp4) to the YouTube channel, or replace one already uploaded. Use when asked to upload, publish, re-upload, replace or update a help movie on YouTube, to write or change a movie's YouTube title or description, to see which movies are on YouTube, or to tie a video uploaded by hand to its movie.
---

# Upload help movies to YouTube

Everything goes through `scripts/youtube-upload.py`, run with the repo's venv:
`.venv/bin/python scripts/youtube-upload.py <command>`. Its docstring is the reference.

## The help file: one per movie, the record of what is on YouTube

`docs/help/<name>.mp4` is described by `docs/help/<name>.youtube.md`, committed with it:

```
---
title: CamCraft: making a contour toolpath
thumb_title: …          (optional, the thumbnail's heading)
thumb_sub: …            (optional, its line)
playlist: CamCraft help
video_id: …            (the script writes this,
sha256: …               this,
uploaded: 2026-12-13    this
previous: …             and this: earlier ids it replaced)
---
The description, exactly as YouTube shows it.
```

You write `title`, `playlist` and the description. Never edit `video_id`, `sha256`, `uploaded` or `previous` by
hand: the script decides from them whether to upload new, replace, or only update the text.

The title and description are also written into the mp4 itself (its `title` and `description` tags):
`upload` and `link` write them, and `scripts/help-movie-mp4.py` writes them into every new recording of a
movie that has a help file. So a re-recorded movie keeps its text, and an mp4 with tags but no help file
(`status`: `tagged, no help file`) gets its help file made from the tags at `upload`. Change the text in
the help file, never in the tags: `upload` writes the help file's text over them.

## The channel

Everything goes to **CamCraft Tutorials** (https://www.youtube.com/@CamCraftTutorials), whose id is in
`docs/help/youtube-channel.txt`. `upload` and `link` refuse to run when the sign-in is another channel;
the user's Google account also has a personal channel. When `auth` is needed, tell the user to pick
CamCraft Tutorials in Google's account and channel chooser. Never edit youtube-channel.txt to make a refusal go away.

## Steps

1. `status`: each movie is `no help file`, `tagged, no help file`, `new`, `changed` (the mp4 differs from what was uploaded) or
   `up to date`. If it says not signed in or the sign-in expired, ask the user to run
   `! .venv/bin/python scripts/youtube-upload.py auth` (it opens a browser; you cannot do it for them).
2. Movies the user did not name are left alone. For each one they named:
   - **No help file:** write one. Make the title and description from what the movie shows, not from
     memory: the spec's `mv.intro(...)` title and subtitle, its `mv.step(...)` titles and captions,
     and the matching manus in `docs/manus/` if there is one. See "Writing the text" below.
   - **Has one:** keep its text unless the user asks for changes or the movie now shows something different.
3. Show the user the title and description of every help file you wrote or changed, and upload after
   they agree. An upload publishes to their channel (private, see below).
4. `upload docs/help/<name>.mp4` for each. The script uploads a `new` movie, replaces a `changed` one
   (the new video goes into the old one's playlists; the old one is made private), and for an
   `up to date` one only updates the title and description. Add `--delete-old` only when the user asks
   to delete the replaced video: deleting cannot be undone, and the old one keeps its views.
   Replacing a public video: upload with `--privacy public --keep-old`, check the new one is public
   and processed, then make the old one private, so a public version is there throughout.
5. Commit the help files (the script wrote the ids into them). A replaced video has a new URL: search
   the repo for the old `youtu.be/<id>` and update those links; tell the user about links outside it.
6. Report each movie's URL and what happened (uploaded, replaced, text updated).

## Thumbnails

`thumb docs/help/<name>.mp4` makes `docs/help/<name>.thumb.jpg` (1280x720, committed): the logo mid-cut
(`tests/fixtures/camcraft-logo-thumb.png`) on the left, an orange CAMCRAFT tag, the movie's name big, a
PART badge for a part of a series, and a line below. Heading and line come from the title (before and
after its colon, "CamCraft" dropped). Where that reads badly on the thumbnail, set `thumb_title` and
`thumb_sub` in the help file; they change only the thumbnail. Make one for every new movie, look at it
(Read the jpg) before uploading, and remake it when the title changes. `upload` sets it on the video,
also for an unchanged movie (a text update), so after a new thumbnail just run `upload`.

## Videos the user uploaded by hand

`channel` (or `channel --playlist "CamCraft help"`) lists the channel's videos with their length and the
movie each is already linked to. Match each unlinked video to its mp4 by title and length (`ffprobe`
on the mp4; the movies re-recorded with the logo intro run a few seconds longer than older uploads).
Show the user the pairs you found, then `link docs/help/<name>.mp4 <id> --playlist "…"` for each. Give
`--current` only when the upload is the very mp4 in the repo (same length to the second and the user
uploaded it after the mp4's last commit); otherwise it counts as changed and the next upload replaces it.
`link` takes the title and description from YouTube into the help file.

## Writing the text

- Title: at most 100 characters (the script refuses more): the program, then what the movie does,
  e.g. `CamCraft: making a contour toolpath`. The same pattern across a series, e.g.
  `CamCraft: 2D operations, part 1 (Face, Contour, Pocket, Slot, Trace, Adaptive, Offset)`.
- Description: one or two sentences on what the viewer learns. Then the steps or operations as a short
  list, the program version it was recorded on (the spec says, e.g. v0.30.0), and the manus link if
  there is one. No `<` or `>` (YouTube refuses them; the script checks). Plain text, no Markdown.
- Playlist: `CamCraft help` for CamCraft movies; for PCBCraft or SolidCraft use the playlist the user
  names, or ask which one.

## Limits

- Privacy: uploads are private unless `--privacy public` is given. Google may keep uploads from an
  unaudited API project private whatever is asked; on this project `--privacy public` worked
  (2026-12-13). Check `privacyStatus` after an upload.
- Thumbnails: YouTube refuses custom thumbnails on a channel that is not phone-verified. CamCraft
  Tutorials was verified on 2026-12-13. If `upload` prints that a thumbnail was refused, the upload
  itself went through: ask the user to verify at youtube.com/verify (as CamCraft Tutorials), then run
  `upload` again for that movie to set it.
- Quota: about six uploads a day (10,000 units; an upload costs about 1,600). Text updates and `link`
  are cheap. If the quota runs out, say which movies are left and upload them the next day.
- Setup lives in `~/.config/helpcraft/`: `client_secret.json` (the OAuth client) and
  `youtube-token.json` (the sign-in). Never print, copy or commit either.
