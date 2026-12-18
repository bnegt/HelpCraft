# Deep dive 6 · 2D Adaptive

Rough a pocket with controlled side engagement. The example uses the square recess on the 2D test plate, a Ø6 flat end mill and CamCraft v0.30.0 at 125% UI scale.

- [Movie](../../../help/deepdive-adaptive.mp4) · [Recording spec](../../../../tests/deepdive-adaptive.spec.ts)

| Page | Settings and when to use them |
|---|---|
| Top | Choose a flat end mill or bull-nose with room to turn in the pocket and enough reach for its depth. Review coolant, source, setup and status. |
| Geometry | Pick a floor or closed chain. Use containment, offsets, corners and open-edge extensions to shape the cutting area. Add Do not touch items and clearance to protect fixtures or finished features. |
| Heights | Choose the plane if indexing is available. Set Clearance Z above the fixtures, then check Top Z and Bottom Z. Use From and Offset to set references. Review Stepdown and Hop below clearance. |
| Passes | Spiral expands through the pocket. Trochoidal loops along lanes and cleans corners. The Spiral pattern responds to Optimal load as a percentage of tool diameter. Leave radial stock for finishing and review corner handling. |
| Pass starts at | Auto uses the normal adaptive order. Inside or Outside can use Offset rings where the area requires it. Use Auto for Trochoidal. |
| Trochoidal controls | Max engagement and Loop width limit the loops. Return and Microlift height control the recovery move. The optional Return feed is on Feeds. Check the generated clean-up notes. |
| Lead in / Lead out | Select an entry, check any fallback, and set linking heights and levels. Review the helix, descent, entry feeds and pre-drilled entry where applicable. |
| Feeds | Set cutting and plunge rates, direction and RPM. Review tool and workpiece material, flute count and the cutting-data suggestion. |

## Steps shown in the movie

1. Create **2D Adaptive**, select the Ø6 flat end mill and pick the square pocket floor in Faces mode.
2. Set **Bottom Z › From** to **Selection**. Check Z 20 at the top and Z 12 at the floor.
3. Generate with Spiral and 14.64% optimal load. Zoom into the pocket and hide the model to inspect the two levels.
4. Set **Optimal load** to 20% and regenerate. Compare the path at the same floor depth.
5. Review the entry, linking and feed controls. Check the cut in simulation before posting.

## Voiceover

The movie is narrated by Kokoro's British voice `bm_george`, made on this machine (the `kokoro-tts` container, Kokoro-FastAPI on port 8880), one clip per beat. The text is
[`script.json`](../../../../tests/fixtures/voice/deepdive-adaptive/script.json); the spec plays a clip with
`d.say(id)` and waits for it before the next one, so the picture never runs ahead of the voice, and popups stay
up until their clip has ended. The mp4 step mixes the clips in at the times the spec logged.

| Clip | Text |
|---|---|
| `intro` | This is a deep dive into 2D Adaptive in CamCraft: every setting on its page, what it changes, and when you'd reach for it. |
| `scale` | First, I press Control and equals. The interface scales to a hundred and twenty-five percent, so the Properties pane is easier to read. |
| `what` | 2D Adaptive is a roughing operation. Instead of fixed rings, it plans a path that keeps the side load on the tool steady, so the cutter never gets buried in a corner. It picks like a pocket: a floor face, or a closed chain. |
| `top` | The top of the page is the same for every operation: the tool, the coolant, what the operation works from, its setup, and a status line that tells you whether the path is up to date. |
| `tool` | I'll take the six millimetre end mill. The square recess is small, and an adaptive path needs room to turn. |
| `geometry` | The Geometry tab decides what gets cleared. Pick a floor face or a closed chain, and a loop inside it becomes an island that's left standing. Containment and the offsets shape that area, and Do not touch keeps the tool away from clamps and finished faces. |
| `pick` | Click selects Faces, then click the floor of the square recess. The highlight shows the area to clear. |
| `heights` | Heights sets where the cut starts and stops. Clearance Z is the safe travel plane above everything. Top and Bottom Z bound the cut, and Stepdown is the most the tool takes in one level. |
| `bottom` | Down at Bottom Z, I set From to Selection, so the depth comes from the floor I picked: Z twelve, eight millimetres below the top of the part. |
| `passes` | Passes is where the adaptive part lives. Method is Spiral or Trochoidal. Stock to leave keeps material on the walls for a finishing pass. And Optimal load is the side engagement, as a percentage of the tool diameter. |
| `spiral` | Generate with the defaults. Spiral works outward through the pocket, in two levels down to Z twelve. The status line notes that the wall corners are rounded, to keep the load steady. |
| `zoom` | Let's zoom in and hide the model, so both levels are easier to see. |
| `load` | Now I'll raise Optimal load from about fifteen to twenty percent, and generate again. |
| `load-result` | With more load, the passes sit further apart. That's fewer moves, about forty-three hundred instead of six thousand, but more force on the cutter. Choose the load from the tool, the material, and how stiff your machine is. |
| `trochoidal` | If you switch Method to Trochoidal, more settings appear: the maximum engagement, the width of the loops, and how the tool returns between them. |
| `entry` | Lead in and Lead out decide how the tool gets into the material. Plunge goes straight down, Ramp slopes in, and Helix spirals down, which is the gentlest on an end mill. Below that, you set how the tool moves between levels and passes. |
| `approach` | Further down: where rapid travel switches to cutting feed, the entry feeds, and the option to plunge into a hole that an earlier drill operation made. |
| `feeds` | Feeds holds the cutting and plunge rates, climb or conventional milling, and the cutting data. Set the workpiece material, and CamCraft suggests a spindle speed and feed for this tool. |
| `summary` | So, for every adaptive pocket: check the floor, and that the cutter fits. Choose the load, and look at the path it gives you. Spiral clears open areas; Trochoidal gives tight control along narrow lanes. And leave stock on the walls for the finish. |
| `outro` | Next in the series: 2D Offset. Thanks for watching. |

Make the clips first (a clip already there is kept; delete it to make it again), then record:

```sh
docker run -d --name kokoro-tts --restart unless-stopped -p 127.0.0.1:8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest   # once
node scripts/voice-clips.cjs tests/fixtures/voice/deepdive-adaptive
scripts/help-movie.sh v0.30.0 deepdive-adaptive deepdive-adaptive
```
