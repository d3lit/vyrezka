# Cut-out / paper collage animation craft: techniques, motion vocabulary and art direction for a procedural newspaper-cut-out engine

> Research method note: WebSearch worked; WebFetch was blocked by the session network policy for every host tried (bfi.org.uk, animationobsessive.substack.com, openculture.com). Findings therefore come from search-result summaries of the cited pages, not full-text reads. Treat exact numbers as "as reported by the source" and re-verify before quoting publicly. Items marked **[engineering default]** in Inferences are my implementation proposals, not sourced facts.

## 1. Who defines the canon, and what are their signature motion techniques?

### Takeaway

The canon splits into (a) jointed-puppet cut-out (Reiniger, Norstein): articulated flat figures moved a tiny amount per frame on stacked glass planes, chasing smooth, graceful motion and atmospheric depth; and (b) found-image collage (VanDerBeek, Harry Smith, Gilliam, the Mourises): magazine/catalogue/photo scraps, sudden jerky motion, absurd juxtaposition and dense rapid-fire image flow. Contemporary documentary work adds (c) 2.5D photo parallax ("Kid Stays in the Picture" effect) and (d) After Effects "paper collage" explainer style (Vox / Johnny Harris), which digitally imitates (a)/(b) with posterized frame rates, jitter and paper textures.

### Cited Findings

**Lotte Reiniger (1920s–1950s, silhouette)**

- Figures cut from black cardboard and thin lead, each limb cut separately and joined with wire hinges. — [Wikipedia: Lotte Reiniger](https://en.wikipedia.org/wiki/Lotte_Reiniger); [Wikipedia: Silhouette animation](https://en.wikipedia.org/wiki/Silhouette_animation) (says joints were tied with thread or wire, so materials varied)
- A figure needing complex or supple movement could be built from 25 or 50 separate pieces joined with fine lead wire. — [BFI: Scissors make films (Reiniger, 1936)](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations) (via search summary)
- Some parts were cut from thinly rolled lead for strength and connected with small hinges made from fuse wire. — [BFI: Object of the week, Cinderella cut-outs](https://www.bfi.org.uk/inside-the-archive/features/object-week-lotte-reiniger-cut-out-figures-backgrounds-cinderella)
- Joints were hinged by wiring the parts together and hammering the joints flat (a different account of the joint). — [Apollo Magazine](https://apollo-magazine.com/lotte-reiniger-silhouette-films/)
- She placed silhouettes on stacked horizontal planes photographed from above to make flat puppets read as 3D, c. 1923–1926; the Library of Congress credits her with a multiplane setup before Disney's. — [Library of Congress, Inside Adams](https://blogs.loc.gov/inside_adams/2025/04/lotte-reiniger/); Disney/Iwerks version became the 1930s standard per [Wikipedia: Multiplane camera](https://en.wikipedia.org/wiki/Multiplane_camera)

**Yuri Norstein (Hedgehog in the Fog 1975, Tale of Tales 1979)**

- Homemade multiplane: several glass panes a few inches above one another with a tripod-mounted camera on top. — [Animation Obsessive: Magic Paper](https://animationobsessive.substack.com/p/magic-paper)
- Another description: camera at the top looking down through glass planes about a metre deep, one every 25–30 cm (spacing conflicts with "a few inches"; unresolved). — [Ulster blog: Tale of Tales genesis](https://blogs.ulster.ac.uk/b00809304/?p=1882)
- Paper cut-outs on glass, so the camera picks up layered texture; he also uses the glass itself for effects (frosting, warping) to blur vision for a dreamlike look. — [Animation Obsessive: Magic Paper](https://animationobsessive.substack.com/p/magic-paper)
- The house in Tale of Tales is made of about ten layers. — [Animation Obsessive: Magic Paper](https://animationobsessive.substack.com/p/magic-paper)
- Movable glass panes were used to imitate live-action camera movement; Tale of Tales is described as the point where his multiplane method was essentially perfected. — [Samantha Haggart, Animation Studies journal](https://oldjournal.animationstudies.org/?p=855)
- Hedgehog in the Fog fog: a very thin sheet of paper laid on the scene and lifted toward the camera frame-by-frame until everything behind it became blurry and white. — [Wikipedia: Hedgehog in the Fog](https://en.wikipedia.org/wiki/Hedgehog_in_the_Fog); conflicting accounts: "layers of frosted paper" per [New Haven Independent](https://newhavenindependent.org/index.php/article/yuri_norstein); "dusty glasses at different levels" with celluloid figures per [Izvestia](https://en.iz.ru/en/1977150/2025-10-23/hedgehog-fog-50-years-old-what-you-really-need-know-about-cartoon), which suggests the tracing-paper story may come from Norstein's later lectures.
- Shooting was timed with a stopwatch because frame plotting required precision. — [Izvestia](https://en.iz.ru/en/1977150/2025-10-23/hedgehog-fog-50-years-old-what-you-really-need-know-about-cartoon)
- Characters/backgrounds painted on celluloid so pieces could be transparent; four or five layers of glass under the camera. — [New Haven Independent](https://newhavenindependent.org/index.php/article/yuri_norstein)

**Terry Gilliam (Monty Python, 1969–74)**

- Explained his method on Bob Godfrey's BBC1 _Do-It-Yourself Film Animation Show_, episode "Table-Top and Cut-Outs", aired 5 May 1974, about 15 minutes covering source material, planning, photographing and cut-out mechanics. — [IMDb episode](https://www.imdb.com/title/tt2628782/); [Nothing Major](http://nothingmajor.com/journal/661-watch-terry-gilliam-teach-cut-out-stop-motion-animation-in-1974/); [Laughing Squid](https://laughingsquid.com/terry-gilliam-explains-monty-python-cutout-animation/)
- Materials: images cut from magazines, newspapers, illustrations, photographs, postcards; pieces sit on a background, shifted slightly between exposures; a sheet of glass/perspex keeps paper in place. — [Make: How-To Cut-out Animation with Terry Gilliam](https://makezine.com/article/craft/how-to_cut-out_animation_with); [Pixartprinting blog](https://www.pixartprinting.co.uk/blog/terry-gilliams-unusual-animated-collages/)
- He blacked the edges of cut-outs so they stand out from the background; for speech the lower jaw is a separate piece. — [Open Culture 2020](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html) (via search summary)
- Smooth, graceful movement is hard with cut-outs; swift, sudden movements are much simpler. He called it "the quickest, easiest form of animation that I know." — [Open Culture 2020](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html); [Gizmodo](https://gizmodo.com/watch-a-young-terry-gilliam-explain-how-he-makes-monty-1603146449)
- Stan VanDerBeek's _Breathdeath_ (1963) is cited as a major influence on Gilliam. — [Wikipedia: Stan Vanderbeek](https://en.wikipedia.org/wiki/Stan_Vanderbeek)

**Stan VanDerBeek**

- Independent animator known for collage works; _Breathdeath_ (1963, B/W, 14:33) opens with a montage of hypnotic all-seeing eyes set to music. — [Wikipedia](https://en.wikipedia.org/wiki/Stan_Vanderbeek); [Smithsonian American Art Museum](https://americanart.si.edu/node/69082)

**Harry Smith**

- _Heaven and Earth Magic_ (c. 1962), stop-motion cut-out film using figures from 19th-century catalogues and contemporary magazines "put through a series of visual twists and turns". — [Wikipedia](https://en.wikipedia.org/wiki/Heaven_and_Earth_Magic); [In Review Online](https://inreviewonline.com/2024/05/20/heaven-and-earth-magic)

**Frank & Caroline Mouris — Frank Film (1973)**

- Cut-out film built from the "hundreds of thousands of images" Mouris cut from magazines; two simultaneous voice tracks (a linear autobiography plus a second narration that relates to the images or to neither); sound by Tony Schwartz; Oscar for Best Animated Short. — [Annecy archive](https://www.annecyfestival.com/about/archives/2013/programme-2013/index:film_pso-730065); [ACMI](https://www.acmi.net.au/works/67799--frank-film-tefc/)

**Jan Švankmajer — Historia Naturae (Suita), 1967**

- Eight sections, each animal class cut to a different dance (Aquatilia foxtrot, Hexapoda bolero, Pisces blues, Reptilia tarantella, Aves tango, Mammalia minuet, Simiae polka, Homo waltz); mixes drawings, encyclopaedia-type pictures, real animals and skeletons. — [IndieLisboa](https://indielisboa.com/en/film/historia-naturae-suita/); [Filmaffinity](https://www.filmaffinity.com/en/film973502.html)
- Brisk, visceral cutting; sections separated by a recurring image (close-up of a mouth chewing steak). — [Only the Cinema blog](http://seul-le-cinema.blogspot.com/2009/01/jan-svanmajer-shorts-game-with-stones.html)

**The Kid Stays in the Picture (2002, Brett Morgen & Nanette Burstein)**

- After testing scanned stills in After Effects, they found they could tell a dramatic story by creating spatial planes and moving the camera through them. Editor Jun Diaz cut out each element and reassembled it with separation between background and foreground; layers moved "like actors on a set"; they could zoom and rack focus. — [IndieWire interview](https://www.indiewire.com/2002/07/interview-nanette-burstein-and-brett-morgen-on-their-robert-evans-doc-the-kid-stays-in-the-pictur-80275/); [Documentary.org](https://www.documentary.org/feature/kid-stays-picture-robert-evans-world-and-welcome-it)
- Extras: animated cigarette smoke, projector flicker, superimposed newspaper articles. — [Wikipedia](https://en.wikipedia.org/wiki/The_Kid_Stays_in_the_Picture); [Mountain Xpress review](https://mountainx.com/movies/reviews/kidstaysinpicture-php/)
- Burstein: a few shots used 3D, "but most of them are just with this fairly accessible program." — [IndieWire](https://www.indiewire.com/2002/07/interview-nanette-burstein-and-brett-morgen-on-their-robert-evans-doc-the-kid-stays-in-the-pictur-80275/)
- Joe Fellows (Make Productions) applied 2.5D parallax to hundreds of WWF archival photos. — [Vice Creators Project](https://thecreatorsproject.vice.com/blog/joe-fellows-teaches-us-how-to-master-25D-photography)

**Patrick Clair (Elastic / Antibody)**

- His True Detective (2014) titles use photographic double exposure, "photographic distortion effects and lots of optical glitches", not newspaper collage. — [Art of the Title: True Detective](https://www.artofthetitle.com/title/true-detective/); [Motionographer: Understanding Patrick Clair](https://motionographer.com/2018/01/31/understanding-patrick-clair/)

**Nicolas Ménard**

- Printmaking (screen printing) came before animation; he forced himself to use limited colour palettes; _Somewhere_ (2013) has a "strikingly limited color palette paired with a wash of hand-made texture" and a risographed booklet. — [Skwigly](https://www.skwigly.co.uk/nicolas-menard/); [Vice Creators Project](https://thecreatorsproject.vice.com/blog/get-lost-in-somewhere-a-galactic-illustration-based-animation-with-an-8-bit-heart); [It's Nice That](https://www.itsnicethat.com/articles/nicolas-menard-somewhere-elsewhere)

### Inferences

- Two motion philosophies to implement as presets: **"Reiniger/Norstein"** (articulated pivots, slow eased arcs, depth haze, many layers) and **"Gilliam/collage"** (rigid scraps, snaps, pops, hard cuts, absurd scale jumps). A newspaper-cut-out documentary engine likely wants Gilliam-style pops for headlines/props and Norstein-style slow multiplane drift for establishing/atmosphere shots.
- Gilliam's "blacked edges" maps to a canvas rule: draw a 1–2 px dark (or white paper-core) outline around every cut-out so scraps separate from busy newsprint backgrounds. **[engineering default]**
- Reiniger's 25–50-piece puppets imply a hierarchical rig (parent/child transforms with pivot at the hinge); Gilliam's jaw piece is the minimal case: one child sprite rotating 5–15° about a hinge for "talking" heads. **[engineering default for angle]**
- Švankmajer's "one dance per section" and recurring interstitial image suggests a structural device: chapter rhythm keyed to a distinct tempo per chapter plus a repeated transition motif.

### Gaps

- No exact frame rates for Gilliam, Reiniger or Norstein were found in reachable sources (the BFI 1936 Reiniger text and the Gilliam 1974 episode probably contain them but could not be fetched).
- No usable technique detail found for Lorenzo Fonda; nothing specific on VanDerBeek's or Harry Smith's per-frame method.
- No verified Johnny Harris / Vox studio breakdown (only third-party tutorials).

## 2. Concrete motion vocabulary (pops, slides, pivots, replacement, on twos, boil, flutter, tearing, hands, multiplane, focus)

### Takeaway

The sourced, implementable vocabulary is: per-frame small displacement of rigid pieces; hinge rotation (jaw, limbs); sudden moves favoured over smooth; stop-motion cadence at 12 fps ("on twos" in 24 fps) with slight per-frame randomness; hold (stepped) keyframes; paper textures that shift each frame; multiplane camera drift, rack focus and veil-lifting fog. Squash on pop-on, torn reveals and hands entering frame are common in practice but I found no authoritative sourced specs for them.

### Cited Findings

- Stop motion typically runs at 12 fps (shooting "on twos" for a 24 fps timeline); posterizing to 12 fps in a 24 fps comp duplicates each frame. — [Adobe Video World](https://adobevideoworld.com/posterize-time-after-effects/); [paper-animation.com](https://paper-animation.com/blog/creating-stop-motion-look)
- Common AE recipe: `posterizeTime(12); wiggle(2, 4)` on position; real stop motion has tiny imperfections between frames, so a little randomness sells it; ~12 fps for hand-drawn feel, lower for claymation. — [freevisuals.net](https://www.freevisuals.net/post/posterize-time-wiggle-after-effects-expression); [Pixflow](https://pixflow.net/blog/how-to-master-stop-motion-animation-in-after-effects/)
- Counterpoint: animating in a native 12 fps comp (Preserve Frame Rate) is cleaner than Posterize Time. — [Adobe Community thread](https://community.adobe.com/t5/after-effects-discussions/after-effects-why-set-posterize-time-to-12-fps-in-24fps-comp/td-p/14382456)
- For paper looks, use hold keyframes so motion moves jumpily; keep wobble subtle, since real paper doesn't glide smoothly across a desk. — [Paper Toolkit](https://papertoolkit.com/blogs/how-to-make-paper-animation-in-after-effects/)
- Animated paper texture: put texture under footage, set footage to Multiply, scale footage down ~15% to show paper margins; wiggle texture position/rotation so paper seems to shift between frames. — [Creation Effects](https://www.creationeffects.com/post/a-guide-to-creating-mixed-media-animations-in-adobe-after-effects)
- Gilliam: swift, sudden movements are easy and characteristic; smooth movement is hard. — [Open Culture](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html)
- Norstein: movable glass panes imitate live-action camera moves; fog/veil lifted frame by frame toward camera. — [Haggart](https://oldjournal.animationstudies.org/?p=855); [Wikipedia: Hedgehog in the Fog](https://en.wikipedia.org/wiki/Hedgehog_in_the_Fog)
- Kid Stays: zoom and rack focus between separated photo planes. — [Documentary.org](https://www.documentary.org/feature/kid-stays-picture-robert-evans-world-and-welcome-it)
- Torn/ripped paper reveals are a standard Johnny Harris-style AE effect (masked ripped-paper overlays), no settings published. — [indianfunmedia](https://indianfunmedia.com/master-the-johnny-harris-style-newspaper-animation-in-after-effects/)

### Inferences

Proposed motion vocabulary for the engine (all **[engineering default]**, derived from the cited principles above):

- **Global clock**: render at 24/30/60 fps but sample animation time on a 12 fps (or 8 fps for "rougher" archive feel) step: `tAnim = floor(t*12)/12`. Allow per-layer override (background drift at full rate for Norstein smoothness; scraps stepped).
- **Boil/jitter**: per stepped frame, add seeded noise to each scrap: position ±0.5–1.5 px, rotation ±0.2–0.6°, re-seeded every step (not every render frame). Keep amplitude subtle per the "paper doesn't glide" guidance.
- **Pop-on (Gilliam snap)**: appear over 2–3 steps: scale 0 → 1.08 → 1.0 with slight rotation settle (e.g. 4° → -1° → 0). Optionally 1-step "squash" (scaleY 0.92, scaleX 1.06) on landing.
- **Slide-in on paper**: move with ease-out (cubic) in 4–8 steps (0.33–0.67 s at 12 fps), final 1–2 steps overshoot 2–4 px then settle; drop shadow offset grows as piece "lifts" and shrinks as it lands.
- **Hinge pivots**: jaw 0°→12°→0° alternating per step with speech amplitude; heads flapping like Gilliam's lid-open heads: rotate top piece about a hinge 0→90° in 3–4 steps.
- **Replacement**: swap sprite variants (e.g., mouth shapes, alternate crops of a photo) per step instead of interpolating.
- **Paper flutter**: small sinusoidal skew/scaleY on lightweight scraps (newsprint strips) at 1–3 Hz, sampled on twos.
- **Tear/reveal**: mask with a procedurally jagged polyline edge plus a white fibrous paper-core rim 2–4 px wide.
- **Hands entering frame**: not sourced here; if used, keep as a rare punctuation (rigid photo hand sliding in over 6–10 steps, placing a scrap, retreating).
- **Fog/veil (Norstein)**: a semi-opaque blurred paper layer whose opacity/blur rises as it "lifts toward camera".

### Gaps

- No sourced canonical frame counts for pop-ons, overshoot magnitudes, or jitter amplitudes; numbers above are proposals for tuning.
- No sourced specifics on Gilliam's "flapping head" mechanics beyond the separate-jaw tip.

## 3. Depth: drop shadows, multiplane spacing, blur, scale, z-order, 2.5D parallax ratios

### Takeaway

Historical depth comes from physical gaps between glass layers (Reiniger, Norstein: 4–10+ planes; one account gives 25–30 cm spacing) which creates natural parallax, soft focus and light diffusion; 2.5D photo docs reproduce this by cutting a photo into foreground/mid/background planes, filling holes, and moving a virtual camera with zoom and rack focus. Explicit parallax ratios were not found in sources.

### Cited Findings

- Norstein: several glass panes stacked, ~10 layers for the Tale of Tales house; frosting/warping glass blurs vision. — [Animation Obsessive](https://animationobsessive.substack.com/p/magic-paper)
- Glass planes about a metre deep, one every 25–30 cm. — [Ulster blog](https://blogs.ulster.ac.uk/b00809304/?p=1882)
- Disney's multiplane used up to seven layers. — [search summary of Norstein/multiplane sources; see Wikipedia: Multiplane camera](https://en.wikipedia.org/wiki/Multiplane_camera)
- 2.5D workflow: separate foreground, middle-ground, background into layers, fill holes as best you can, arrange layers in AE 3D space, animate a camera through. — [Instructables: How to Animate a Photo – Parallax 2.5D](https://www.instructables.com/How-To-Animate-a-Photo-The-Parallax-25D-Effect); [ProVideo Coalition](https://www.provideocoalition.com/animating-parallax-images-in-after-effects-and-apple-motion/)
- Kid Stays: separation between background and foreground; zoom and rack focus. — [Documentary.org](https://www.documentary.org/feature/kid-stays-picture-robert-evans-world-and-welcome-it)
- Gilliam blacked cut-out edges to separate figure from ground. — [Open Culture](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html)

### Inferences

**[engineering default]** depth model for canvas:

- Assign each scrap a depth `z` in [0 (paper desk) … 1 (near camera)]. Camera pan `dx` moves a layer by `dx * (0.2 + 0.8*z)` (background ~0.2×, midground ~0.5×, foreground 1.0–1.3×). For 2.5D archive photos keep parallax gentle: total relative displacement between nearest and farthest plane ≤ 3–5 % of frame width over a shot, or cut seams/hole-fills become visible.
- Camera push-in on 2.5D photos: scale 1.00 → 1.06–1.12 over 4–8 s with ease-in-out; foreground scales faster than background (multiply zoom delta by `0.5 + z`).
- Drop shadow scales with height above the desk: offset `(2 + 10z, 3 + 12z)` px, blur `2 + 16z` px, opacity `0.35 − 0.15z`; light from top-left. Paper lying flat (z≈0) gets a tight 1–2 px contact shadow.
- Depth of field / "rack focus": blur non-focal planes by `|z − zFocus| * 6–10 px`; animate zFocus over 0.5–1 s. Norstein-style haze: lighten + desaturate far planes 10–25 %.
- Z-order: strict painter's order by z, plus newly popped items on top; tape and red rules always above the scraps they bind.

### Gaps

- No source gives quantitative parallax ratios or shadow parameters; values above need visual tuning.
- Disney "seven layers" figure came from a search summary; not independently verified here.

## 4. Rhythm: hold lengths, sync to music/voice, anticipation/overshoot

### Takeaway

Sourced rhythm evidence is mostly structural: Švankmajer keys each section to a dance tempo; Frank Film layers two simultaneous narrations over a relentless flow of hundreds of thousands of images; VanDerBeek sets montage to music; Norstein times with a stopwatch for precision; Gilliam favours sudden moves. Specific hold durations were not found.

### Cited Findings

- Historia Naturae: each of eight sections set to a different dance (foxtrot, bolero, blues, tarantella, tango, minuet, polka, waltz); brisk cutting; recurring chewing-mouth interstitial. — [IndieLisboa](https://indielisboa.com/en/film/historia-naturae-suita/); [Only the Cinema](http://seul-le-cinema.blogspot.com/2009/01/jan-svanmajer-shorts-game-with-stones.html)
- Frank Film: two overlapping voice tracks; image flow from hundreds of thousands of clippings. — [Annecy](https://www.annecyfestival.com/about/archives/2013/programme-2013/index:film_pso-730065); [ACMI](https://www.acmi.net.au/works/67799--frank-film-tefc/)
- Breathdeath opens with a montage of eyes set to music. — [Wikipedia: Stan Vanderbeek](https://en.wikipedia.org/wiki/Stan_Vanderbeek)
- Hedgehog in the Fog shot with a stopwatch for precise frame plotting. — [Izvestia](https://en.iz.ru/en/1977150/2025-10-23/hedgehog-fog-50-years-old-what-you-really-need-know-about-cartoon)
- Gilliam: sudden moves are the natural idiom of cut-outs. — [Open Culture](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html)

### Inferences

**[engineering default]**

- Snap events (pops, stamps, red-rule draws) quantised to beats or to word onsets from narration timestamps; slow drifts (parallax camera) run continuously underneath so the frame is never fully dead.
- Holds: let a legible headline or archival quote rest at least the time to read it (~0.3 s per word + 1 s), with only boil/jitter and slow camera drift during the hold.
- Anticipation: 1 step (83 ms at 12 fps) of counter-motion (scale 0.96 or a 2–3 px back-shift) before a slide/pop; overshoot 1 step then settle. Big gags (Gilliam stomp) can skip anticipation entirely for shock.
- Vary tempo per chapter (Švankmajer device) and use a recurring transition motif between chapters.

### Gaps

- No sourced numbers on hold durations or beat-sync practice in collage docs; no interview found with Vox/Johnny Harris animators on timing.

## 5. Texture / finishing: grain, halftone, paper fibres, colour treatment, archival legibility

### Takeaway

Sourced practice: paper textures under graphics with Multiply blending and per-frame shifting; desaturated grainy footage with light 16 mm grain (Johnny Harris style); limited palettes and hand-made print texture (Ménard, risograph/screenprint); smoke and projector flicker overlays (Kid Stays). Nothing reliable was found on halftone settings or duotone recipes.

### Cited Findings

- Johnny Harris-style: desaturated, grainy footage, light 16 mm film grain overlay, paper under graphics; maps via GEOlayers 3 / Google Earth Studio. — [Moonshot blog](https://makemoonshot.co/blog/johnny-harris-style-editing) (secondary tutorial source)
- Paper texture under footage, Multiply, 15 % downscale to show margins, wiggle texture between frames. — [Creation Effects](https://www.creationeffects.com/post/a-guide-to-creating-mixed-media-animations-in-adobe-after-effects)
- Ménard: limited palettes from screen printing; "wash of hand-made texture". — [Skwigly](https://www.skwigly.co.uk/nicolas-menard/); [Vice](https://thecreatorsproject.vice.com/blog/get-lost-in-somewhere-a-galactic-illustration-based-animation-with-an-8-bit-heart)
- Kid Stays: animated cigarette smoke, projector flicker, superimposed newspaper articles on still photos. — [Mountain Xpress](https://mountainx.com/movies/reviews/kidstaysinpicture-php/); [Wikipedia](https://en.wikipedia.org/wiki/The_Kid_Stays_in_the_Picture)
- Clair: optical glitches, photographic distortion, double exposure. — [Art of the Title](https://www.artofthetitle.com/title/true-detective/)
- Norstein's paper on glass yields layered texture visible to the camera. — [Animation Obsessive](https://animationobsessive.substack.com/p/magic-paper)

### Inferences

**[engineering default]**

- Base: warm off-white paper (#efe7d6-ish) with a tiled fibre/noise texture, slightly offset each stepped frame (±1–2 px) so the ground "boils" with the scraps.
- Scraps: multiply-blend newsprint into paper; desaturate photos to grayscale or duotone (black + paper), reserve one spot colour (red) for rules, underlines, circles and key words, à la Ménard's limited palette.
- Grain: full-frame monochrome noise at 3–6 % opacity, re-seeded per stepped frame; optional gentle flicker (brightness ±2 %) for archive shots.
- Legibility: never put grain/halftone/jitter above a reading-hold headline at the same strength; keep text scraps' jitter ≤ 0.5 px and their rotation ≤ 3° so they stay readable.
- Edges: rough-cut polygon outline + 1–2 px dark (Gilliam) or white fibre (torn) edge; tape pieces semi-transparent (60–80 % opacity) with jagged ends.

### Gaps

- No sourced halftone dot sizes, duotone curves or grain parameters from professional breakdowns.

## 6. Known tutorials / breakdowns with specifics

### Takeaway

The most useful reachable primary/secondary sources are Reiniger's own 1936 text (BFI), Gilliam's 1974 BBC tutorial (via Open Culture / Make), Animation Obsessive on Norstein, Morgen/Burstein's 2002 IndieWire interview, Haggart's academic paper on Norstein, and AE tutorials on stop-motion/paper looks. School of Motion and Cartoon Brew pages with collage specifics were not surfaced.

### Cited Findings

- Reiniger, "Scissors make films" (Sight & Sound, 1936). — [BFI](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations)
- Gilliam 1974 tutorial write-ups. — [Open Culture](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html); [Make](https://makezine.com/article/craft/how-to_cut-out_animation_with)
- Norstein. — [Animation Obsessive: Magic Paper](https://animationobsessive.substack.com/p/magic-paper); [Animation Obsessive: Guide to Norstein](https://animationobsessive.substack.com/p/a-guide-to-yuri-norstein-hedgehog); [Haggart](https://oldjournal.animationstudies.org/?p=855)
- Kid Stays. — [IndieWire](https://www.indiewire.com/2002/07/interview-nanette-burstein-and-brett-morgen-on-their-robert-evans-doc-the-kid-stays-in-the-pictur-80275/)
- 2.5D parallax: Joe Fellows Skillshare class; Instructables; ProVideo Coalition. — [Skillshare](https://www.skillshare.com/classes/Bringing-a-Photo-to-Life-with-2.5D-Parallax/1716320652); [Instructables](https://www.instructables.com/How-To-Animate-a-Photo-The-Parallax-25D-Effect); [ProVideo Coalition](https://www.provideocoalition.com/animating-parallax-images-in-after-effects-and-apple-motion/)
- Collage AE: Envato Tuts+; Denys Zhylin "Vox & Johnny Harris Style" playlist. — [Tuts+](https://photography.tutsplus.com/articles/collage-animation-in-after-effects--cms-93666); [YouTube playlist](https://www.youtube.com/playlist?list=PLehCVUQOBfW-U8i1WQQ7ARtqd7XHwTDEN)
- Patrick Clair. — [Motionographer](https://motionographer.com/2018/01/31/understanding-patrick-clair/); [Art of the Title](https://www.artofthetitle.com/designer/patrick-clair/titles/)

### Inferences

- The developer should watch the Gilliam 1974 episode and Norstein's Tale of Tales directly for timing reference; these are the two poles of the motion presets.

### Gaps

- Could not read full texts (network block on WebFetch). Lorenzo Fonda, School of Motion collage tutorials, Cartoon Brew/AWN collage breakdowns: not found within the search budget.
