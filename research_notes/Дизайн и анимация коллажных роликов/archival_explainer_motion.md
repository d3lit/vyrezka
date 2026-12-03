# Motion & Information Design in Archival / History Explainer Video

Research notes for the canvas engine that builds short films (1–5 min) from old newspaper scans, headline crops, photo cut-outs, voice-over and captions.

**Method note:** In this session I could only use web search. Every page fetch failed: schoolofmotion.com, niemanlab.org and premiumbeat.com did not resolve in the sandbox network. Findings below therefore come from search snippets and the summaries they returned, not full readings. Some sources are weak: third-party tutorials, Fiverr and template listings, and "editorduel"-style content-marketing blogs. They are flagged **[weak]**. Official/primary sources are flagged **[primary]**. Every claim has a URL. Points under "Inferences" are my design translations, not sourced facts.

---

## 1. How the strongest channels and docs present archival newspapers, documents and photos

### Takeaway

I found no first-party Vox or Johnny Harris breakdown of how they animate newspapers. What can be documented:

- **Vox / Johnny Harris style:** a paper-collage grammar. Scanned paper and photos sit as layers on a textured ground, a yellow highlighter sweeps across the key line of a document, the camera makes slow push-ins and pans (a digital Ken Burns), and grain, film-burn and paper textures are laid on top.
- **Prestige archival features** ("Apollo 11", "They Shall Not Grow Old") take the opposite approach: little or no graphic overlay, no narrator, and the restored archive "speaks for itself".
- **The spinning newspaper** is a documented 1930s–60s B-movie trope, now widely parodied.

### Cited Findings

- **Highlighter technique (Vox).** A School of Motion article reproduces Vox's yellow highlight. A path is drawn over the target text and revealed with Trim Paths; the article cites Vox's highway-font explainer as the example. — [School of Motion, "Why Motion Graphics are Better for Storytelling"](https://schoolofmotion.com/blog/why-motion-graphics-are-better-for-storytelling) (summary via search)
- **Alternative highlight build [weak].** A solid rectangle with its anchor at the left edge, horizontal scale animated 0→100% over **6–8 frames**, then the text revealed. The same tutorial says a scanned torn-paper edge used as a track matte beats clean vector edges. — [vox.style tutorial](https://vox.style/blog/vox-style-animation-tutorial)
- **Collage method [weak].** "Build each collage from photographs and scanned paper, animate the layers, add type and narration." Premiere for the edit; After Effects for animated documents, maps and highlight sweeps. Vox has not published its toolset. — [vox.style](https://vox.style/blog/vox-style-animation); [videotto](https://www.videotto.com/blog/how-to-make-a-vox-style-explainer)
- **Vox motion rhythm.** PremiumBeat's breakdown says "it's the smaller motion design elements that give the video its rhythm." It also discusses animating at **12 fps** (stepped, on-twos) for a handmade feel. — [PremiumBeat, "Replicating a Vox motion graphic"](https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/) (summary via search; the page itself could not be fetched)
- **Johnny Harris texture [weak].** Most of his graphics and photos carry textured overlays, film burns, light leaks, and noise and grain. — [Motion Array](https://motionarray.com/learn/premiere-pro/edit-documentary-in-premiere-pro/). His own site describes the style as blending "motion graphics with cinematic videography." — [johnnyharris.squarespace.com/about](https://johnnyharris.squarespace.com/about)
- **Harris art direction and maps.**
  - Motion designer Valentin Macke led a new art direction for Johnny Harris from mid-2022. He built a map animation system in **Mapbox + GEOlayers**, with templates and guidance for the in-house animators. — [vmacke.com/johnny-harris](https://vmacke.com/johnny-harris)
  - Harris's map workflow: Google Earth Studio camera moves, then borders and labels in After Effects with GEOlayers 3. — [aescripts "How Johnny Harris makes maps"](https://aescripts.com/learn/how-johnny-harris-makes-maps); [ProVideo Coalition roundup, June 2021](https://www.provideocoalition.com/aep-roundup-june2021/)
- **Harris team and process [secondary].** The team includes editors, animators and researchers. Each project gets its own art direction, planned around the archival material, and a visual producer builds mood boards. — [videohighlight.com summary of Harris interview](https://videohighlight.com/v/zq4b96m1AvM)
- **Ken Burns effect: origin and meaning.**
  - Pan and zoom across stills goes back to animation-stand moves in the NFB film _City of Gold_ (1957), which Burns cites as an influence. — [Wikipedia: Ken Burns effect](https://en.wikipedia.org/wiki/Ken_Burns_effect)
  - Where a move starts and ends directs attention and so changes meaning. — [Poynter, "Meaning in Motion"](https://www.poynter.org/news/meaning-motion-ken-burns-and-his-effect)
- **"Apollo 11" (2019).**
  - The film uses only archival footage, including previously unreleased 65/70 mm NASA film and audio drawn from over 18,000 hours of tapes. It has no narration, interviews or recreations; the only voiceover is Walter Cronkite's. Miller wanted "to let the footage speak for itself." — [Wikiwand: Apollo 11 (2019 film)](<https://www.wikiwand.com/en/articles/Apollo_11_(2019_film)>); [Little White Lies](https://lwlies.com/article/apollo-11-nasa-archive-65mm-footage-todd-douglas-miller); [NPR](https://www.npr.org/2019/02/28/698656874/documentary-apollo-11-retells-history-with-wide-eyes-and-a-wider-perspective)
  - The film is also known for split-screen sequences and minimal diagram graphics such as trajectory animations. I could not source this in this session; see Gaps.
- **"They Shall Not Grow Old" (2018).**
  - Jackson's team restored roughly 100 hours drawn from 600+ hours of IWM footage and used a BBC audio archive.
  - The pipeline was retiming (the colorist entered the frame rate Jackson chose, e.g. 15 fps), colourisation (Stereo D) and 3D conversion.
  - The focus was faces: "you can really see the humanity."
  - Producer Clare Olssen argued that black-and-white makes viewers emotionally detached.
  - Sources: [Studio Daily](https://www.studiodaily.com/2019/05/real-war-peter-jacksons-shall-not-grow-old-breathed-life-100-year-old-archival-footage); [UCLA Film & TV Archive blog](https://cinema.ucla.edu/blog/peter-jacksons-they-shall-not-grow-old-2018); [The Week](https://theweek.com/97017/first-world-war-in-colour-peter-jackson-brings-old-footage-to-life)
  - The film opens in black-and-white at the original frame rate and switches to restored colour when the soldiers reach the front. This is widely reported, but my sources here do not state it explicitly; verify before citing.
- **Spinning newspaper: why it is cliché.**
  - A spinning paper stops to reveal a headline that bridges offscreen plot. It was standard in 1930s–60s B-movies, especially crime films.
  - It has been parodied in _Airplane!_, _The Simpsons_ and _Robot Chicken_. Its stock headlines ("New Petitions Against Tax") became running jokes.
  - Sources: [Wikipedia: Spinning newspaper](https://en.wikipedia.org/wiki/Spinning_newspaper); [TV Tropes: Spinning Paper](https://tvtropes.org/pmwiki/pmwiki.php/Main/SpinningPaper)
  - _Singin' in the Rain_ used it deliberately for nostalgia. — [Tropedia](https://tropedia.fandom.com/wiki/Spinning_Paper)
- **Red-string or evidence board.**
  - It is a staple prop of police procedurals and conspiracy thrillers: a corkboard of clippings and Polaroids joined by red string. — [Decoder Ring (Slate) "The Red String Board Conspiracy"](https://playpodcasts.com/podcasts/decoder-ring/the-red-string-board-conspiracy)
  - Stock template packs sell corkboard, push-pins, typewriter text, "APPROVED" stamps and red lines drawn between items. — [autoae template listing](https://autoae.online/hooks/conspiracy-wall-reveal-8-placeholders-to-link-your-story-l2fyiema) **[weak]**
  - Critique: board visuals and quick cuts between faces and documents "suggest… relationships the footage doesn't actually establish." — [Hangar1 Publishing](https://hangar1publishing.com/blogs/ufos-uaps-and-aliens/conspiracy-documentaries) **[weak]**

### Inferences

**Recommended newspaper grammar for the engine:**

1. Establish the whole page or clipping as a physical object: a slight drop shadow, real paper edge, a small rotation (±1–3°), resting on a textured ground.
2. Slow push-in, a Ken Burns move with ease-in-out over 3–6 s.
3. Isolate the headline or key sentence: dim or blur the rest, or cut to a tight crop.
4. Highlighter sweep on the spoken phrase.
5. Hold, then move on.

This mirrors the Vox approach: a physical document, attention steered by the camera move and the highlight.

**Other recommendations:**

- **Spinning paper:** avoid it, or use it only knowingly as an ironic or period wink. It reads as B-movie shorthand and parody. Prefer a "drop onto desk" or a slide-in with a slight overshoot. Better still, a cut to the scan already in place with a slow push.
- **Red-string boards:** use them only when the connections are documented. The trope signals conspiracy and can imply links that aren't there.
- **Stepped animation:** animating overlays at 12 fps while the camera moves at 24/30 fps is a cheap way to get the handmade Vox feel.
- **Restraint as a style:** let the archive carry the film and keep graphic overlays sparse. This is a valid "premium" mode the engine should offer.
- **Faces:** pushing in on faces in group photos is a proven emotional lever (Jackson).

### Gaps

- **No first-party Vox source** on the newspaper or document workflow could be fetched. The School of Motion interview with Estelle Caswell ([schoolofmotion.com/podcast/estelle-caswell-vox-interview](https://www.schoolofmotion.com/podcast/estelle-caswell-vox-interview)) was blocked; it is about 70 minutes on Earworm and covers process.
- **Vox Darkroom, Missing Chapter and Phil Edwards:** searches returned nothing relevant. The series exist, but I could not source their specific techniques.
- **NYT Op-Docs, The Economist films, Polyphonic, Nerdwriter:** I found no design-specific sources. The Nerdwriter results only described video-essay conventions generally ([Macalester DLA](https://www.macalester.edu/dla/video-essays-101/)).
- **Apollo 11:** split-screen and diagram graphics are not sourced here.

---

## 2. Annotation styles: circles, highlighter swipes, arrows, callouts, labels; timing, colour, stroke

### Takeaway

The documented core is a single-colour (yellow) highlighter, drawn on progressively with Trim Paths or a left-anchored scale over about 6–8 frames, with rough or torn mattes instead of perfect vectors. I found no published specs for stroke widths or sync rules. The rules below are inferences.

### Cited Findings

- **Yellow highlight:**
  - Trim Paths draw-on along a hand-drawn path. — [School of Motion](https://schoolofmotion.com/blog/why-motion-graphics-are-better-for-storytelling)
  - Left-anchored rectangle, scale 0→100% in 6–8 frames. — [vox.style tutorial](https://vox.style/blog/vox-style-animation-tutorial) **[weak]**
- **Rough edges:** a scanned torn-paper track matte looks better than clean cut-out edges. — [vox.style tutorial](https://vox.style/blog/vox-style-animation-tutorial) **[weak]**
- **Vox brand palette (unofficial reconstruction):** "hazard yellow" #fff200, typefaces Balto, Harriet and Roboto Mono. — [shadcn.io Vox design spec](https://www.shadcn.io/design/vox) **[weak]**; Balto, Harriet and Alright Sans are confirmed for the Vox website. — [Fonts In Use](https://fontsinuse.com/uses/6828/vox-website)
- **Brush highlights, typewriter text and stamps** are standard ingredients of commercial "investigation board" template packs. This shows they are common, but they are also generic. — [autoae listing](https://autoae.online/hooks/2-media-1-text-vintage-investigation-board-showcase-29xak5io) **[weak]**

### Inferences

These are proposed defaults, not sourced specs.

**Colour:**

- One accent colour for all annotations, e.g. highlighter yellow ~#FFE600 with multiply blend so newsprint ink shows through.
- An optional second colour (red) only for "contradiction / error" moments.

**Timing:**

- The annotation starts on the stressed word of the VO, or about 2–4 frames before it.
- The draw-on takes 6–10 frames for a highlight and 12–20 frames for a hand-drawn circle.
- Hold until the sentence ends, then fade or keep it as the scene exits.
- Never more than one new annotation per ~1.5 s.

**Strokes and marks:**

- At 1080p, a hand-drawn circle or underline is 6–10 px, with round caps, a slightly irregular path and an unclosed overshoot.
- The highlight band height is about 1.1× the x-height plus ascenders of the target line.
- Arrows: draw the shaft on, then pop the head (scale 0→110→100%).

**Labels on faces:** a small tag (name plus a year or role) attached by a thin leader line. Keep it off the face and inside a safe area.

### Gaps

- No primary source on Vox's or Harris's stroke widths, sync rules or accent-colour policy.
- No eye-tracking or attention study on highlighter annotations in video was found.

---

## 3. Number and data presentation in historical pieces

### Takeaway

I found no usable sources on big-number callouts, counters, unit visualisation or inflation comparisons in history explainers within this budget. The only sourced item is mapping: Harris's map system uses Mapbox/Google Earth Studio plus GEOlayers.

### Cited Findings

- **Map pipeline:** Mapbox + GEOlayers system with templates. — [vmacke.com](https://vmacke.com/johnny-harris). Google Earth Studio camera plus GEOlayers 3 borders and labels in AE. — [aescripts](https://aescripts.com/learn/how-johnny-harris-makes-maps)
- **"Paper texture on maps"** is a hallmark of the Harris look according to third-party guides. — [makemoonshot.co](https://makemoonshot.co/blog/johnny-harris-style-editing) **[weak]**

### Inferences

**Big numbers:**

- One number per screen, set large in a contrasting sans or figure style.
- Count up over 0.6–1.2 s with an ease-out, landing on the spoken number.
- Put the unit and the "as of" year in small type underneath.

**Then-vs-now money:**

- Show the original figure from the scan (highlighted in the crop), then an animated arrow to an adjusted-value card.
- The card always states the base year and the source (e.g. "≈ $X in 2025 dollars, BLS CPI").

**Unit visualisation:** for counts under ~100, use dot or icon grids that fill in sequence. For larger counts, use one icon equal to N units, with the legend on screen.

**Timeline "you are here":** a horizontal axis with the current scene's date marker sliding into place on each date jump. This also works as a chapter navigator.

**Maps:** tint the base map and add paper texture. Draw routes with draw-on lines (Trim Paths equivalent) and place labels in the same type system as captions.

### Gaps

- No sourced guidance on counters, inflation comparisons or unit charts in history explainers was found. A dedicated search (e.g. Vox data-viz team talks, The Economist films graphics, Our World in Data video) is needed.

---

## 4. Typography systems: typefaces, caption bars, lower thirds, datelines, chapter cards; on-screen time

### Takeaway

- **Vox brand type:** Balto (headline sans), Harriet (serif) and Alright Sans; video typography reportedly differs from the web brand. Official video style guide not public.
- **Reading time:** the best quantified guidance is subtitle standards. Netflix allows a minimum of 5/6 s and a maximum of 7 s per event, at 17 characters per second for adult content (13 for children). Research shows comprehension falls as speed rises from 12 to 28 CPS.

### Cited Findings

- **Vox type:** Harriet, Balto and Alright Sans on the Vox website. — [Fonts In Use](https://fontsinuse.com/uses/6828/vox-website)
- **Unofficial spec:** Balto headlines, Harriet body, Roboto Mono eyebrows, #fff200. — [shadcn.io](https://www.shadcn.io/design/vox) **[weak]**
- **Video type differs from web [anecdotal]:** Vox "usually doesn't employ its own typography (minus titles and animation) for its videos." — [Ulster Univ. student blog](https://blogs.ulster.ac.uk/cormacmccann/2022/03/03/ixd304-art-direction-inspiration/) **[weak]**
- **A Vox style guide exists internally** (referenced in a job posting) but is not public. — [Vox Media job posting](https://job-boards.greenhouse.io/voxmedia/jobs/7777981)
- **Netflix timed-text rules:**
  - Minimum duration 5/6 s; maximum 7 s. — [Netflix General Requirements](https://backlothelp.netflix.com/hc/en-us/articles/215758617)
  - Out-time may extend up to 12 frames (0.5 s) for reading speed. — [Netflix Supplementals guide](https://backlothelp.netflix.com/hc/en-us/articles/115000239632-Timed-Text-Style-Guide-Supplementals-Marketing-Assets)
  - 17 CPS adult, 13 CPS children (Portuguese guide). — [Netflix Portuguese TTSG](https://backlothelp.netflix.com/hc/en-us/articles/216787938-Portuguese-Timed-Text-Style-Guide)
  - Netflix has a separate rule for docs and unscripted, forced-narrative-heavy content. — [Netflix help: reading speed threshold for docs/unscripted](https://backlothelp.netflix.com/hc/en-us/articles/115001349591-What-about-the-reading-speed-threshold-for-dialogue-or-forced-narrative-heavy-content-docs-unscripted)
  - A blog claim of 20 CPS conflicts with Netflix's own 17 CPS; use 17.
- **Speed and comprehension:** studies testing 12, 16, 20 and 28 CPS found comprehension declines with speed. — [Szarkowska et al. (UEA)](https://ueaeprints.uea.ac.uk/id/eprint/100082/1/6_Szarkowska_et_al.pdf); [Cambridge, "Why subtitle speed matters"](https://cambridge.org/core/services/aop-cambridge-core/content/view/A7DB0CBF5910353143738CF9C1721317/S0142716421000503a.pdf/div-class-title-why-subtitle-speed-matters-evidence-from-word-skipping-and-rereading-div.pdf). Country norms run from about 9–10 CPS (Norway) to 12–16 (Finland), with 15 CPS a common default. — [Szarkowska slides](https://fr.slideshare.net/agnieszkaszarkowska/subtitle-presentation-times-and-line-breaks-in-interlingual-subtitling)
- **BBC figures** (160–180 wpm, ~0.3 s per word) come only from secondary sites and were not verified against the BBC guidelines. — [subtitle-toolset guide](https://subtitle-toolset.pages.dev/guides/subtitle-reading-speed/) **[weak]**

### Inferences

**On-screen duration for any text card** (headline crop, quote, dateline, label):

`duration = max(1.0 s, chars / 15 + 0.5 s)`, capped at about 7 s for captions. Longer quotes should be split, or read aloud by the VO while they are on screen.

When VO reads the same text, sync to the VO instead; reading and listening at once eases the load.

**Suggested type system for the engine:**

- **Archival voice.** The scans themselves are the "serif/newsprint" voice. Never re-typeset a headline as if it were the original (see section 6).
- **Engine voice.** One modern grotesk or neo-grotesk for labels, datelines and numbers, plus one mono or typewriter face for dates and stamps. Avoid a third family.
- **Dateline / location tag.** Small caps or mono, e.g. "CHICAGO · 14 FEB 1929", top-left or bottom-left in the safe area. Animate it with a type-on or slide at 8–12 frames, hold 2–3 s, then exit.
- **Chapter card.** Number plus title, full-frame over a darkened or blurred scan, 1.5–2.5 s, with a music hit or silence on entry.
- **Caption bar.** Only if burned-in subtitles are needed: bottom third, with a translucent bar or text stroke, at most 2 lines and about 42 characters per line (Netflix's typical Latin-script limit; not verified in this session).

### Gaps

- Typefaces actually used in Vox and Harris videos (as opposed to the web brand) are unconfirmed.
- No sourced lower-third or chapter-card specs from these channels.

---

## 5. Engagement and pacing: hooks, question-driven structure, chapters, shot length, pattern interrupts, music

### Takeaway

- **YouTube's own measure:** retention at 30 s (the "Intro" metric) is the key early signal, and YouTube advises iterating on the first 30 s.
- **Harris structure (secondary analyses):** a question or mystery hook, then a cycle of "question → report → new question", with the visual evidence put first. Background music is kept neutral and "thinky" for explanatory sections.
- **Shot length:** no reliable data for long-form explainers. Short-form advice is a new visual beat every 5–7 s.

### Cited Findings

- **YouTube intro metric:** the share of viewers still watching at 30 s; YouTube suggests modifying the first 30 s to improve it. — [YouTube Help: Key moments for audience retention](https://support.google.com/youtube/answer/9314415) **[primary]**
- **Retention benchmarks** (vendor figures, unsourced): above 60% at 30 s is good and above 65% strong; about 30% average viewed is realistic for 6–9 min education videos. — [vidIQ](https://vidiq.com/fr/blog/post/increase-audience-retention-youtube/) **[weak]**
- **Harris structure [secondary/weak]:**
  - "Murder mystery" structure: the hook is a provocative question or contradiction that does not resolve right away.
  - A "question → report" cycle where each answer raises a new question.
  - Visual evidence first, then context.
  - Sources: [editorduel – detective formula](https://blog.editorduel.com/blog/johnny-harris-detective-story-formula-explainer-videos); [editorduel – high retention](https://blog.editorduel.com/blog/johnny-harris-high-retention-documentary-content); [Athens blog – Harris writing advice (visual anchors, curiosity)](https://tryathens.com/blog/johnny-harris-writing-advice)
- **Writing source:** Harris describes his own script-writing process in an interview, summarised at [videohighlight.com](https://videohighlight.com/v/zq4b96m1AvM). This is closer to primary but is a third-party summary.
- **Music:** "thinky" music, not too emotional, neutral or serious, suits history and explainer sections. — [Course guide PDF (Harris-related visual storytelling course)](https://downloads.ctfassets.net/bhsr3r63z25m/63ngEHICdN0e6axVZU2W4d/9c0efff36556fd55d43af63b366d2c97/Visual_Storytelling_Course_Guide.pdf) **[secondary]**
- **Short-form pacing:** a new visual or story beat every 5–7 s. — [Opus Pro](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention) **[weak; Shorts only]**

### Inferences

Proposed skeleton for a 1–5 min piece:

| Section        | Timing               | What happens                                                                                                                                                         |
| -------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cold open      | 0–8 s                | The single most striking artefact (headline or photo) plus one line of VO that states a contradiction or question. No title card first.                              |
| Promise        | 8–20 s               | What we'll find out; title or logo sting optional.                                                                                                                   |
| Body           |                      | 2–4 chapters, each opened by a date jump (timeline marker) or chapter card. Each chapter is one question resolved with evidence: scan, then highlight, then context. |
| Turn or reveal | about 70–80% through | Pattern interrupt: silence, freeze, or a full-bleed photo with no annotation.                                                                                        |
| Out            | 5–10 s               | The answer, plus a "then vs now" or "what happened next" card. Short end.                                                                                            |

**Shot rhythm:** a new visual event every 3–6 s on average, where an event is a cut, a camera-move phase change or a new annotation. Hold longer (6–10 s) on emotionally important photos; this follows Jackson's emphasis on faces.

**Music:** neutral underscore under explanation. Hits on chapter cards and reveals. A drop to silence just before the key headline gives the strongest emphasis.

### Gaps

- No primary statistics on average shot length for Vox or Harris videos.
- No primary interviews on their music editing.
- The editorduel claims (e.g. "sub-second cuts") are unverified.

---

## 6. Ethics and clarity of archival use

### Takeaway

The Archival Producers Alliance (APA) Best Practices for Generative AI in Documentaries (launched September 2024, Camden International Film Festival) apply directly to the engine:

- Prefer primary sources.
- Keep an internal cue sheet of every synthetic or altered element.
- Watermark synthetic material during the edit.
- Disclose to audiences **on screen at the point of use**, through a lower third, bug, frame, aspect-ratio or colour change. End-credit notices alone are not enough, because clips get excerpted.
- The core worry is synthetic "archive" leaking into the historical record.

### Cited Findings

- **Launch and endorsement:** launched September 2024 at Camden IFF, after members encountered synthetic archival-style images. Endorsed by the IDA, the Documentary Producers Alliance and the Alliance of Documentary Editors, among others. — [Nieman Lab](https://www.niemanlab.org/2024/09/documentary-filmmaker-alliance-sets-ai-ethics-guidelines-a-lesson-for-news-broadcasters/); [Hollywood Reporter](https://www.hollywoodreporter.com/movies/movie-news/how-should-generative-ai-documentaries-1236000876/)
- **Principles:** editorial independence, accuracy, transparency and inclusiveness. Prefer primary sources, mind algorithmic bias, and go beyond legal consent when altering a likeness. — [PBS Standards](https://www.pbs.org/standards/blogs/standards-articles/archival-producers-alliance-develops-guidelines-for-ai-use-in-documentaries); [Ethics and Journalism Initiative](https://ethicsandjournalism.org/2024/10/11/archival-producers-alliance-best-practices-for-use-of-generative-ai-in-documentaries/)
- **Internal transparency:**
  - A GenAI cue sheet records the prompts, software and version, date, references and their copyright status, and where each element appears (timecodes).
  - A temporary watermark goes on synthetic elements right away so they can't be mistaken for archive during the edit.
  - Sources: [APA Toolkit – Transparency](https://www.archivalproducersalliance.com/tool-kit-for-documentaries/transparency) **[primary]**; [APA Toolkit – Workflow](https://www.archivalproducersalliance.com/tool-kit-for-documentaries/workflow) **[primary]**; [IndieWire](https://www.indiewire.com/features/craft/ai-documentary-guidelines-ethical-use-1235048254/)
- **External transparency:**
  - Mark synthetic material with lower thirds, bugs or watermarks, or give it a distinct visual style: a unique frame, a change of aspect ratio, colourisation.
  - Disclose on screen, not only in credits, because films get excerpted.
  - Sources: [APA Toolkit – Transparency](https://www.archivalproducersalliance.com/tool-kit-for-documentaries/transparency); [Yahoo/Hollywood Reporter](https://www.yahoo.com/tech/ai-created-photorealistic-images-proliferate-172059464.html)
- **Risk:** synthetic material indistinguishable from primary sources can spread online, into education and into other films, and distort the historical record. — [APA Toolkit – Transparency](https://www.archivalproducersalliance.com/tool-kit-for-documentaries/transparency); [MIT Open Doc Lab event page](https://opendoclab.mit.edu/presents/archival-producers-alliance-apa-best-practices-use-generative-ai-documentaries/)
- **Later toolkit:** a follow-up APA guide, "Working with Archival Producers", was published later. — [Documentary Magazine](https://documentary.org/index%2ephp/node/40666)
- **Ongoing debate (2025):** NYT coverage, "Can You Believe the Documentary You're Watching?" — [dnyuz mirror of NYT, Nov 2025](https://dnyuz.com/2025/11/18/can-you-believe-the-documentary-youre-watching/)
- **Fake headlines in fiction film:** movie prop newspapers are a whole collecting genre, which shows how easily invented headlines pass as "period". — [AV Club](https://avclub.com/someone-is-collecting-fake-newspaper-headlines-from-mov-1801953085)

### Inferences

These are engine rules derived from the APA guidance.

**Never synthesise or re-typeset an "original" newspaper headline.** Any reconstructed text must look like the engine's own type system, not newsprint. Engine typography means "our words"; scans mean "their words".

**Provenance chip:** every scan carries metadata (paper, date, page, archive or URL). Show it as a small source line ("The Chicago Tribune, 15 Feb 1929, p.1 · via Library of Congress") on first appearance, for 2–3 s.

**Treatment of manipulated archive:**

- Colourised, upscaled, cleaned or cut-out photo silhouettes are transformations.
- Flag colourisation and AI upscaling with an on-screen bug, e.g. "colourised".
- Cut-out silhouettes on a collage ground are a recognised illustrative convention, but never composite people into scenes they weren't in without a label such as "illustration".

**Internal cue sheet:** log every crop, transform and generated element with its source, operation and timecode. This mirrors the APA cue sheet and allows a credits or export manifest.

**Red-string and connection graphics:** draw only connections the script can source.

### Gaps

- The full APA PDF text could not be fetched; the specifics above come from the APA toolkit pages and press summaries.
- I found no APA-specific guidance on non-AI manipulations such as cropping, collage cut-outs or re-ordering clippings.

---

## Source-quality summary

- **Strong / primary:** APA toolkit pages, YouTube Help, Netflix Timed Text Style Guides, Studio Daily / UCLA (They Shall Not Grow Old), NPR / LWLies (Apollo 11), Valentin Macke portfolio (first-hand), Fonts In Use, subtitle-speed academic papers.
- **Medium:** School of Motion (practitioner), PremiumBeat (practitioner; seen via snippet only), Poynter, Wikipedia / TV Tropes (trope history).
- **Weak:** vox.style, videotto, makemoonshot, Motion Array tutorials, editorduel analyses, vidIQ benchmarks, Opus Pro, template marketplaces (autoae, videobolt), shadcn "Vox spec", student blog.
- **Network limitation:** schoolofmotion.com, niemanlab.org and premiumbeat.com could not be fetched in this sandbox. A follow-up with network access should read the Caswell School of Motion interview and the PremiumBeat Vox breakdown in full.
