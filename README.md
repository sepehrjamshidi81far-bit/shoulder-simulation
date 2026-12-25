# Shoulder Incident — interactive muscle-up reconstruction

An interactive, anatomically grounded 3D reconstruction of a right-shoulder injury that happened during a muscle-up endurance set. It shows the movement, the fatigue, the final failed rep at the bottom, the deep structures most likely involved, and a safer way to train.

> **This is an educational biomechanical reconstruction, not a diagnosis or medical advice.** The load curves, pain signal and exact joint angles are illustrative, built from the description in the brief. If you have shoulder pain with weakness, numbness, deformity, severe swelling, fever, chest pain or breathlessness, seek urgent care.

## What is in this workspace

| Path | What it is |
|---|---|
| `app/` | The interactive 3D simulation (Three.js + Vite). |
| `app/dist/` | Production build of the simulation and its narrated-film page. |
| `video/shoulder-incident-film.mp4` | 1:57 narrated reconstruction (1080p, 24 fps), built from 27 rendered plates of the simulation plus the live interface, chart, dip-to-black transitions and voiceover. |
| `video/poster.jpg` | Poster frame from the film. |
| `video/audio/master_mix.m4a` | Final narration and subtle sound design. |
| `video/stills_final/` | The 27 rendered 3D plates used by the film. |
| `tools/` | Capture, TTS, film and benchmark scripts used to build the deliverables. |
| `assets/` | Downloaded source model and reference viewer source (see Credits). |

## Open the interactive simulation

From this folder:

```bash
npm run dev
# then open http://127.0.0.1:5173/
```

Or serve the production build:

```bash
npm run build
npm run preview
# then open http://127.0.0.1:4173/
```

### Controls

- **Play / pause** with the round button or `Space`.
- **Scrub** by dragging the timeline rail, or click a chapter segment. Beat dots inside the left narrative panel jump to that beat.
- **Speed** cycles `1×`, `0.5×`, `0.25×`.
- **Anatomy** jumps to the deep-view anatomy chapter.
- **Clinical read** opens a side sheet with the likely mechanisms, red flags, what to do now and return-to-training guidance.
- **Auto camera / Free orbit**: drag the 3D view to orbit freely; the Auto camera button snaps back to the directed camera. Zoom with the wheel. Arrow keys step the timeline.
- **About & credits** opens licence and methodology notes.

## The reconstruction

Eight chapters, 1:57 at normal speed:

1. **The incident** — dead hang after repeated muscle-ups; the next rep fails at the bottom.
2. **Load** — a muscle-up is a high-force, high-skill movement; cuff and scapular stabilisers fatigue first while the lats and biceps keep pulling.
3. **The bottom of the next rep** — at the bottom of the next attempt, the humeral head rides up and forward; the subacromial space narrows and the long-head biceps tendon is pulled taut.
4. **The failure point** — slow-motion deep specimen view. Subacromial compression of the supraspinatus tendon and bursa; traction of the long-head biceps tendon and shear at its superior-labral anchor.
5. **The warning you trained through** — pull-ups, parallel dips and push-ups kept loading the irritated tissues.
6. **What is hurt, and why** — deep-view anatomy of the acromion, supraspinatus tendon, subacromial bursa, long-head biceps tendon, bicipital groove and superior labrum. The camera moves from lateral → posterior-superior → anterior → lateral so each structure is seen from the angle where it is clearest.
7. **The protected rep** — the corrected pattern: blade set, false grip, elbows driving down and back, chest to bar before the transition, controlled transition, no kipping, low fresh repetitions.
8. **What to do now** — unload, get assessed, red flags.

### 3D anatomy and motion

- Base meshes: **human-muscle-rig 1.1.1** (male), built from BodyParts3D, with 261 structures, 76 joints and real muscle/bone/connective layers. See Credits.
- The muscle-up motion is built from the project's fitted muscle-up key poses, with a second "fault/fatigue" variant used for the failed rep and endurance chapter. The hand placement on the bar is solved from the false-grip anchor points.
- Added anatomical geometry: glenoid labrum, coracoacromial arch, subacromial bursa, biceps pulley ring, supraspinatus tendon and long-head biceps tendon path, placed on the real bones and skinned to follow the pose.
- Deep specimen view: only the scapula, humerus and clavicle remain opaque; the cuff and biceps muscles are shown as ghosted silhouettes so the joint, tendons, labrum and bursa read clearly.
- The deep shoulder view is a legibility cutaway, not a surgical dissection. Some structures are schematic.

### Load model

The 0–100 values in the panel, the glow intensity and the session chart are an **illustrative model**, not EMG, force-plate, imaging or clinical data. The model combines relative load indices for:

- supraspinatus compression / subacromial load,
- long-head biceps tendon load,
- labral shear at the biceps anchor,
- rotator-cuff fatigue,
- a pain/symptom signal.

The curves are driven by the chapter timeline; the peak of the plotted session is the failed rep (around 0:41). The numbers are meant to explain a mechanism, not to estimate an injury grade.

## Clinical summary (short)

The pattern described — deep anterior-superior pain that began when initiating a muscle-up from a dead hang under fatigue, severe enough to stop the rep, then persisting through pull-ups, dips and push-ups — most plausibly fits overload of the **long-head biceps tendon and/or its superior-labral anchor**, with **subacromial compression of the supraspinatus tendon and bursa** as the linked mechanism. Possible alternatives a clinician would consider include pectoralis major strain, AC joint injury, rotator-cuff tear, biceps pulley instability and anterior instability.

**What likely went wrong:** high-volume muscle-ups into fatigue; attempting another rep from a dead hang with tired stabilisers; continuing through pain with more pulling, dips and push-ups. A shrugged, internally rotated or kipping initiation adds shear, but the exact form is unknown — the simulation uses a common high-risk pattern, not a recording.

**What to do now:** unload overhead pulling, dips and pressing that reproduce the pain; keep gentle pain-free motion; arrange an assessment with a sports physiotherapist or shoulder specialist; seek urgent care for red flags. Full guidance is in the app's **Clinical read** panel.

## Credits and licences

- **human-muscle-rig** © 2026 Robin Neubauer. Assets (models, metadata, clips, palette, renders) licensed under **CC BY 4.0**; code under MIT. Adapted from **BodyParts3D**, © The Database Center for Life Science, licensed under **CC Attribution 4.0 International**.
  - https://github.com/robin38n/human-muscle-rig
  - https://creativecommons.org/licenses/by/4.0/
  - https://dbarchive.biosciencedbc.jp/en/bodyparts3d/
- The muscle-up key poses come from the project's `tests/data/muscle_up.yaml` fixture and associated poses. The failed-rep, fatigue and protected variants, custom tendon/labrum/bursa geometry, annotations, load model, interface, film, voiceover and narrative were created for this project.
- Fonts: Space Grotesk, Inter and JetBrains Mono (SIL Open Font License) via Fontsource.
- 3D rendering: three.js (MIT).
- Voiceover: neural text-to-speech generated with `edge-tts`; sound design synthesised locally.

No affiliation with or endorsement by the human-muscle-rig or BodyParts3D authors is implied.
