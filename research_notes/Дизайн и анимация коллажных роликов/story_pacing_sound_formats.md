# Story, pacing, sound and formats for short archive / "100 years ago" history videos

Research notes for tuning a generator (newspaper clippings + ElevenLabs TTS + music → short film).
Date of research: 2026-12-03. Network note: bbc.co.uk, netflixstudios/backlothelp.netflix.com and elevenlabs.io could not be fetched directly from this session (host blocked or not resolving); figures from those sources come from search-result snippets and secondary summaries. Verify them against the primary pages before hard-coding them.

Evidence grading used below: **[Platform]** = the platform's own documentation or newsroom; **[Standard]** = a broadcaster or industry style guide; **[Academic]** = peer-reviewed or scholarly; **[Weak]** = vendor or marketing blog, forum, or unsourced figure.

---

## 1. Story structures for short history pieces (cold open, mystery, then-vs-now, micro three-act, Kishōtenketsu, but/therefore, list vs narrative)

### Takeaway

No sources I found test which story structure works best for short archival history videos. The usable evidence comes from platform hook research and from narrative theory. Both point to putting the key message or surprising fact in the first 1–3 seconds, then running a short causal chain. Kishōtenketsu (setup, development, twist, reconciliation) suits "what newspapers wrote 100 years ago" material particularly well, because it needs no conflict. It runs on juxtaposition: here is what they believed, then here is what happened.

### Cited Findings

- TikTok's auction-ads creative guidance reportedly says that over 63% of the highest-CTR videos show their key message or product in the first 3 seconds. I could only find this secondhand (Influencer Marketing Hub summary), and it concerns ads, not organic content. **[Platform, secondhand]** — [Influencer Marketing Hub](https://influencermarketinghub.com/viral-tiktok-hooks-examples/); primary TikTok document family: [TikTok Creative Codes PDF](https://ads.tiktok.com/business/library/Creative_Codes_ENG.pdf)
- A 2023 TikTok Marketing Science / MetrixLab study treated the first 6 seconds of an ad as "the hook" and reported a lift in purchase intent tied to it (a 43% figure appears in summaries). It measures purchase intent, not retention. **[Platform-commissioned, secondhand]** — [Marketing Brew](https://www.marketingbrew.com/stories/2023/12/18/pay-attention-to-me-report-shares-brand-tips-for-catching-users-interest-on-tiktok); [VidMob TikTok hook analysis](https://vidmob.com/resource/tiktok-hook-analysis)
- Claims such as "71% of users decide within 3 seconds" or "outcome-first in 2 seconds outperforms setup-first" come from vendor blogs and could not be traced to a named study. **[Weak]** — [Teleprompter.com](https://teleprompter.com/blog/tiktok-3-second-rule); [Stackmatix](https://stackmatix.com/blog/tiktok-creative-best-practices-2026); [Opus Clip](https://www.opus.pro/blog/tiktok-hook-formulas)
- Kishōtenketsu (起承転結): introduction (ki), development (shō), twist (ten), conclusion (ketsu). It is the classic structure of Chinese, Korean and Japanese narrative, and it can tell a story without conflict, unlike Freytag's pyramid. — [Wikipedia: Kishōtenketsu](https://en.wikipedia.org/wiki/Kish%C5%8Dtenketsu); [Poets & Writers, "The Joy of Holding Back"](https://www.pw.org/content/the_joy_of_holding_back_the_east_asian_fouract_structure)
- The defining feature of the twist (ten) is that it withholds a main element and introduces it after the halfway point. — [Poets & Writers](https://www.pw.org/content/the_joy_of_holding_back_the_east_asian_fouract_structure)
- The "but / therefore" rule (connect beats with "but" or "therefore," never "and then") is widely attributed to South Park creators Trey Parker and Matt Stone. My search did not find a primary source for it, so treat the attribution as unverified. — (no source found; see Gaps)
- Precedent for archive video on platforms: British Pathé launched its YouTube channel on 7 Feb 2009 and uploaded its full archive of about 85,000 films in April 2014, with MCN Mediakraft managing it and producing new edits from the material. — [Advanced Television](https://www.advanced-television.com/2014/04/22/british-pathe-releases-85000-films-on-youtube/); [Open Culture](https://www.openculture.com/2014/04/free-british-pathe-puts-over-85000-historical-films-on-youtube.html). The channel figure of 1.3 billion views and 3.09 million subscribers (2024) is marked "citation needed" on Wikipedia. **[Weak]** — [Wikipedia: Pathé News](https://en.wikipedia.com/wiki/Pathe_News)
- «Прожито» (Prozhito) is a diary archive run by Mikhail Melnichenko's Center for the Study of Ego-Documents at the European University at St Petersburg. More than 6,000 authors are annotated and diaries from about 2,000 are uploaded, transcribed by crowds of volunteers. The model is "what an ordinary person wrote on this day," a close analogue to "what newspapers wrote 100 years ago." — [Public History Weekly](https://public-history-weekly.degruyter.com/9-2021-10/zdravstvyjte-prozhito/); [openDemocracy](https://opendemocracy.net/od-russia/mikhail-kaluzhsky/rabochiy-instrument-prozhito)
- «Арзамас» (Arzamas), a nonprofit humanities education project founded in 2015, publishes short voiced videos on YouTube (project announcements) and runs news-style posts on social networks, according to a 2025 media-systems study. — [DOAJ: Динамика медиасистем (2025)](https://doaj.org/article/608846cafa9b450596d4157c52690f85); [The Earth Project (Weproject) on Arzamas](https://weproject.media/articles/detail/arzamas-academy-o-besplatnykh-kursakh-po-literature-istorii-i-iskusstvu/)

### Inferences

- **Recommended default for a single clipping (30–60 s), Kishōtenketsu mapped to clippings:**
  1. _Ki / cold open (0–3 s):_ the most surprising quoted line or headline from the clipping, shown as large on-screen text and spoken. No logo, no "Today we'll look at…".
  2. _Shō / context (3–20 s):_ date, newspaper name, who, where. One or two supporting clippings.
  3. _Ten / twist (around the 55–70% mark):_ what actually happened next, or the "now" counterpart (then-vs-now). Withhold it until after the midpoint.
  4. _Ketsu / landing (last 3–6 s):_ one-line reflection, plus a loopable final frame that echoes the opening image (this supports rewatch and loop on Shorts).
- **For 2–5 minute pieces:** a micro three-act structure, with beats linked by "but / therefore" connectors in the script (e.g. "Newspapers called it safe. _But_ three weeks later… _Therefore_…"). The generator can enforce this by requiring each script paragraph to begin with a causal or contrastive connector instead of "also / and then".
- **"On this day" roundups (lists):** make a list feel like a story by (a) ordering items in rising surprise or stakes rather than chronologically, (b) giving every item the same mini-template (headline, one detail, a "so what"), (c) running a through-line question across items ("Which of these predictions came true?") and answering it at the end, and (d) cutting to 3 items in a 30–45 s Short or 5–7 items in a 2–3 minute video. This is inferred from the hook and retention logic above, not from a tested study.
- Mystery framing ("In January 1926 a Moscow newspaper printed an ad nobody could explain…") is a cold-open variant that fits the 63% "key message early" finding only if the _hook object_ (the clipping) is on screen immediately, even when the answer is withheld.

### Gaps

- No primary source found for Parker and Stone's "but/therefore" quote (it is commonly cited from a 2011 NYU / mtvU appearance; not verified here).
- No independent study compares story structures for short history videos on retention.
- NYT "Looking Back", Library of Congress social video and specific British Pathé Shorts strategy were not covered by any source I could retrieve. No performance data was found for "100 years ago" accounts.
- No source was found linking Prozhito or Arzamas to specific short-video formats or performance metrics.

---

## 2. Pacing: shot length, narration WPM, TTS speed, caption timing, retention and optimal length

### Takeaway

Average shot length in English-language feature films has fallen from about 12 s (1930) to about 2.5 s (modern). For archival collage, where the viewer must also read text, beats of about 2–4 s, and longer holds of 4–7 s on clippings the viewer must read, are a reasonable target. Narration for documentaries is typically planned at 125–150 wpm, while YouTube voiceovers run faster (median about 166 wpm in one sample). Subtitle standards cap reading speed at about 160–180 wpm (BBC) or 17–20 characters per second (Netflix, varies by language), with events lasting 5/6 s to 7 s. YouTube Shorts now run up to 3 minutes.

### Cited Findings

**Shot length**

- Cutting, DeLong and Nothelfer (2010, _Psychological Science_) analyzed about 150–160 popular English-language films from 1935–2010 and found that shot lengths have grown shorter, and that shot-length patterns have converged toward 1/f (fractal) structure. **[Academic]** — [PMC: Cutting et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803); [PMC: later study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5849648)
- Cutting has cited Barry Salt's data (more than 15,000 films, 1910–2010) to say that the average shot length fell from about 12 s in 1930 to about 2.5 s today. Bordwell describes Golden Age Hollywood as having an ASL of 8–11 s, with some 1990s films at about 2.7 s. **[Academic / scholarly, secondhand summary]** — [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803); [Cinemetrics](https://cinemetrics.uchicago.edu/article/590235ff-85aa-4714-9553-71d4c44fd61c)
- A study of 9,400 English-language and 1,550 non-English films (1912–2013) found a linear decline in shot length on a log scale. **[Academic]** — [Sage / Perception (i-Perception)](https://journals.sagepub.com/doi/abs/10.1068/i0441aap)

**Narration speed**

- Documentary narration is commonly quoted at 135–150 wpm, and long-form documentary at about 140 wpm. 125–150 wpm is described as a production convention, not a research-verified optimum. **[Weak / practitioner]** — [Typecast: documentary narration](https://typecast.ai/learn/?p=15246); [Typecast: WPM](https://typecast.ai/learn/?p=15068); [Videomaker](https://www.videomaker.com/article/f8/1798-narration-writing/)
- 150 wpm is the voice-over industry's estimating figure, but a real read must account for pauses and performance. One sample of 53 long-form YouTube voiceovers had a median of 166.5 wpm. An informal estimate puts NOVA at 90–100 wpm because the narration leaves room for pictures. **[Weak]** — [Typecast](https://typecast.ai/learn/?p=15068); [MetaFilter](https://ask.metafilter.com/346262/About-how-many-spoken-words-are-there-in-a-typical-2-hour-documentary)
- ElevenLabs `speed` defaults to 1.0 (no change). Values below 1.0 slow the voice, down to a minimum of 0.7. The upper bound was not visible in the retrieved text, though the commonly cited maximum is 1.2 (unverified). **[Platform]** — [ElevenLabs controls docs](https://elevenlabs.io/docs/best-practices/prompting/controls)

**Caption timing**

- BBC: for a general audience, subtitles should run at 160–180 wpm (about 0.33–0.375 s per word). Line width is about 68% of a 16:9 frame. The 37-character line figure comes from Teletext and is not clearly a current BBC online rule. **[Standard, via secondary summaries]** — [Clevercast summary of BBC guidelines](https://clevercast.com/bbc-subtitling-guidelines); primary: bbc.github.io/subtitle-guidelines (not fetched)
- Netflix: 42 characters per line for most Latin-alphabet languages, a maximum of 2 lines, a minimum event duration of 5/6 s (20 frames at 24 fps) and a maximum of 7 s. Reading speed: 20 cps adult / 17 cps children is cited by 3Play Media, but per-language guides vary (Dutch 17 cps adult, Hindi 22 cps). **[Standard, partly secondhand]** — [Netflix Timed Text General Requirements](https://backlothelp.netflix.com/hc/en-us/articles/215758617); [Netflix timing guidelines](https://backlothelp.netflix.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines); [3Play Media summary](https://www.3playmedia.com/blog/captioning-specs-ott-providers/)
- A Russian-language Netflix guide was not retrieved. Netflix publishes per-language guides (for example [Slovak](https://backlothelp.netflix.com/hc/en-us/articles/115002812588-Slovak-Timed-Text-Style-Guide), and [Catalan](https://backlothelp.netflix.com/hc/en-us/articles/5519503237779-Catalan-Timed-Text-Style-Guide) also at 42 characters).

**Retention and length**

- YouTube's "Intro" retention metric is the share of viewers still watching after the first 30 s. A high value means the opening matched the title and thumbnail. It is aimed at long-form video. **[Platform]** — [YouTube Help: key moments for audience retention](https://support.google.com/youtube/answer/9314415)
- Shorts analytics report "Viewed vs. Swiped away" ("Stayed to watch") as the Shorts hook metric. Guides advise "viewed" > "swiped" and a channel-specific benchmark, not a universal target. Average view duration covers only viewers who stayed past the opening. **[Weak / third-party]** — [Social Media Examiner](https://www.socialmediaexaminer.com/how-to-analyze-your-youtube-shorts/); [Socialinsider](https://www.socialinsider.io/blog/youtube-shorts-analytics-guide/); [ContentStudio](https://contentstudio.io/blog/youtube-shorts-analytics-guide)
- Claims that swipe-away rate drives Shorts distribution are third-party interpretations, not YouTube documentation. **[Weak]** — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/)
- YouTube Shorts may run up to 3 minutes for square or vertical videos (from 15 Oct 2024). Shorts over 1 minute with an active Content ID claim are blocked globally. The help page now says that square or vertical uploads of up to 3 minutes made on or after 8 Dec 2025 are categorized as Shorts. **[Platform]** — [YouTube Help: three-minute Shorts](https://support.google.com/youtube/answer/15424877?hl=en); [YouTube blog](https://blog.youtube/news-and-events/tall-updates-coming-to-shorts/); [TechCrunch](https://techcrunch.com/2024/10/03/youtube-takes-on-tiktok-with-longer-shorts-templates-trends-and-more)

### Inferences (implementable defaults)

- **Narration:** target 140–155 wpm for English history narration (≈ 2.3–2.6 words/s). Russian runs fewer words per minute because words are longer, so control by **characters per second (≈ 13–15 cps of spoken text)** rather than wpm; this is an estimate to be calibrated on real TTS output. Set ElevenLabs speed to 0.95–1.0 for a gravitas tone. Do not exceed 1.1, because faster settings tend to blur dates and numbers.
- **Measure, don't assume:** generate TTS first, read the word or character timestamps, and fit the visuals to the audio, not the other way round. This follows the practitioners' advice to "time the actual read".
- **Beat length:** a camera move or cut every 2–4 s keeps the eye busy. Hold any clipping whose text must be read for at least `max(2.5 s, chars_to_read / 15 cps)`, capped at about 7 s (the Netflix maximum event duration is a useful ceiling), then cut or push in to a detail.
- **Captions:** at most 2 lines, about 32–42 characters per line (shorter in 9:16, where width is narrow; see section 4), at most 17 cps (conservative Netflix and BBC adult range, safe for Cyrillic), at least 0.83 s per event, at most 7 s. For "kinetic" word-by-word captions, display chunks of 1–4 words synced to TTS word timestamps.
- **Length:** 30–60 s for single-clipping Shorts and Reels. Use 60–180 s only when there is a genuine twist in the second half; note the copyright-block rule for Shorts over 1 minute if using claimed music. 3–5 min goes to horizontal YouTube.
- **Opening 3 s:** the clipping and the hook line must both be visible and audible by second 1. Avoid title cards or logos up front.

### Gaps

- No independent, peer-reviewed retention-curve data for Shorts, Reels or TikTok was found; the platforms do not publish average curves.
- No ASL data specific to archival or history micro-documentaries was found.
- No authoritative Russian-language subtitle reading-speed standard was retrieved (the Netflix Russian guide was not fetched).
- The exact ElevenLabs maximum speed was not confirmed (likely 1.2).

---

## 3. Sound: music choice, ducking, LUFS targets, SFX, silence

### Takeaway

Export at about -14 LUFS integrated with a -1 dBTP true-peak ceiling as a safe default for YouTube, Instagram and TikTok. None of these platforms publishes an official target, and YouTube's -14 is a long-standing empirical figure. Duck music by about 12–18 dB under narration, or deeper (up to -24 dB) for dense speech. I found no hard evidence on paper/collage SFX or "silence before the reveal"; those remain craft recommendations.

### Cited Findings

- YouTube's normalization reference is commonly measured at about -14 LUFS integrated (some guidance gives -13 to -15). TikTok and Instagram publish no official targets. Estimates range from about -14 down to -10/-12 LUFS (vendor claim), and one source describes adaptive rather than fixed normalization. **[Weak / measured by third parties]** — [Sweetwater](https://www.sweetwater.com/insync/?p=232741); [Forasoft LUFS targets 2026](https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026); [Opus Clip (vendor; -10 to -12 claim)](https://opus.pro/blog/best-loudness-normalizers); [Production Advice](https://productionadvice.co.uk/how-loud/)
- -14 LUFS with safe peak headroom is "a working target, not a universal platform guarantee"; a true-peak ceiling of about -1 dBTP is suggested. **[Weak]** — [Mubert glossary](https://mubert.com/tools/fuse/glossary/loudness-normalization); [Forasoft](https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026)
- Ian Shepherd (mastering engineer) argues that there are no single "correct" LUFS targets, and that it is better to master for good dynamics, since platforms turn loud content down. **[Practitioner]** — [Production Advice: no LUFS targets](https://productionadvice.co.uk/no-lufs-targets/)
- Ducking depth: Premiere auto-duck around -18 dB is "a good start," with a range of -15 to -24 dB. One guide calls -12 dB subtle and -18 dB noticeable. Typical absolute levels in the editor are dialogue -12 to -6 dB and music -18 to -24 dB. Audacity's auto-duck default is 12 dB. Over-ducking until the music is near-silent is also distracting. **[Weak / tutorial]** — [Storyblocks: balance audio](https://www.storyblocks.com/resources/tutorials/how-to-balance-audio-premiere-pro); [Storyblocks: music behind voice](https://www.storyblocks.com/resources/tutorials/how-to-adjust-music-behind-a-voice-track-in-premiere-pro); [Freepik blog](https://www.freepik.com/blog/how-to-use-auto-ducking-in-premiere-pro-for-clean-professional-audio); [Adobe: auto ducking](https://helpx.adobe.com/lv/premiere-pro/how-to/automatic-audio-ducking.html)
- Many feed viewers watch with sound off. The often-quoted "85% of Facebook video is watched without sound" (2016) comes from publisher and agency self-reports (LittleThings, Mic, MEC; PopSugar reported 50–80%), not from a Meta-audited metric. It is also old and Facebook-specific; TikTok is a sound-on platform. **[Weak, dated]** — [Digiday (2016)](https://digiday.com/media/silent-world-facebook-video/); [TechCrunch (2016)](https://techcrunch.com/2016/06/14/facebook-content-and-brand-strategies-that-win-in-a-silent-auto-play-world/)
- Copyright: on YouTube, Shorts over 1 minute with an active copyright claim are blocked globally. This matters when choosing music: public domain or licensed, never claimable commercial tracks. **[Platform]** — [YouTube Help](https://support.google.com/youtube/answer/15424877?hl=en)

### Inferences (implementable defaults)

- **Mix chain:** voice normalized to about -16 to -18 LUFS short-term while speaking. Music bed sits about 15–18 dB below voice during speech (sidechain duck, attack about 50–150 ms, release about 300–600 ms), and comes back to about 6–8 dB below voice in gaps without narration. Run a final master limiter to -14 LUFS integrated and -1 dBTP.
- **Music choice:** for 1920s material, prefer public-domain period recordings (shellac jazz, ragtime, salon orchestra, early Soviet marches; check rights per country and the specific recording, not just the composition). Alternatively use a sparse modern underscore (piano, strings, low drones). Avoid lyrics under narration. Choose music from license-safe libraries, because of the claim-block rule for Shorts over 1 minute.
- **SFX (craft, not evidence-based):** keep SFX about 6–10 dB below voice and short (100–400 ms). Typical cues: paper rustle on clipping entrance; a scissors snip on a cut-out; a rubber stamp or typewriter clack on a date or headline reveal; a projector whirr bed at about -30 dB under the opening. Use at most one SFX per beat, so they don't become clutter.
- **Silence before the reveal:** drop the music bed (or filter it with a high-cut) for 0.4–1.0 s right before the twist line, then bring the music back on the reveal. Sync cuts and clipping "slaps" to music downbeats where possible. The generator can detect beats (e.g. librosa) and snap beat boundaries to within ±80 ms.
- **Design for sound-off too:** always burn in captions, since a meaningful share of Reels and Facebook viewers watch muted (exact current share unknown).

### Gaps

- No official LUFS spec found for TikTok or Instagram, nor an official YouTube document stating -14 LUFS.
- No studies found on SFX use, or on silence before reveals, in short-form retention.
- No current (2022+) independent sound-off viewing rate for Reels, TikTok or Shorts.

---

## 4. Format: 9:16 vs 16:9 vs 1:1, safe zones, caption placement, minimum text size

### Takeaway

Design natively at 1080×1920 (9:16) for Shorts, Reels and TikTok. Keep text and faces inside a central area of about 900×1492 px: roughly 108 px top, 320 px bottom, 60 px left and 120 px right margins on TikTok. Reels needs a more conservative area of about 996×1400 centered. All figures are third-party measurements, not official specs, and the platform UI changes.

### Cited Findings

- TikTok 1080×1920: margins of about 108 px top, 320 px bottom, 60 px left, 120 px right, leaving a central safe area of about 900×1492 px. Paid ads need about 900×1442. A multi-line caption with hashtags can take 250 px or more at the bottom. A stricter variant leaves 240 px top, 660 px bottom and 120 px on each side. **[Weak / third-party measurements]** — [Ignite Social Media](https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/); [Zeely](https://zeely.ai/blog/tiktok-safe-zones/); [Socialync](https://www.socialync.io/tools/safe-zones/tiktok); [Reap](https://reap.video/blog/short-form-video-safe-zones)
- Reels: a conservative 996×1400 central area is suggested for Reels that appear in both feed and Explore. Don't reuse a TikTok template unchanged. **[Weak]** — [AdaptlyPost safe zones 2026](https://adaptlypost.com/en/blog/social-media-safe-zones-2026-complete-guide); [Reap](https://reap.video/blog/short-form-video-safe-zones)
- Safe zones are "a production guide, not a permanent platform promise," and vary by app version, device and placement. Remotion offers a social safe-zone overlay component for previews. — [Reap](https://reap.video/blog/short-form-video-safe-zones); [Remotion: social safe zones](https://www.remotion.dev/elements/overlays/social-safe-zones/)
- YouTube Shorts classification requires a square or vertical aspect ratio and a length of up to 3 minutes. **[Platform]** — [YouTube Help](https://support.google.com/youtube/answer/15424877?hl=en)
- BBC subtitle width guidance: lines about 68% of the 16:9 frame width (90% for 4:3). **[Standard, via secondary source]** — [Clevercast](https://clevercast.com/bbc-subtitling-guidelines)

### Inferences (implementable defaults)

- **9:16 layout for a clipping:** the clipping sits in the upper-middle band (y ≈ 250–1100 px). Captions sit at y ≈ 1150–1450 px: above the bottom UI band (bottom 320+ px) and clear of the right-side action rail (right 120 px). The hook headline goes at y ≈ 200–500 px.
- **Text size (estimate, no source found):** caption font cap-height of at least about 48–60 px at 1080 width (about 4.5–5.5% of width), bold sans with stroke or shadow, about 20–28 characters per line in 9:16 (narrower than the 42-character broadcast line), 2 lines max.
- **16:9 (YouTube long-form, 3–5 min):** a classic documentary layout with lower-third captions within about 68% of the width, slower beats (3–6 s), and more room for full-page newspaper wides before cutting to details.
- **1:1:** use only for feed posts (Telegram/VK/Facebook feeds). In the generator, treat it as a crop of the 9:16 master with the clipping centered.
- **Master strategy:** compose a 9:16 master with "title-safe" content inside about 900×1400. For 16:9, re-lay out rather than letterbox: put the clipping on one side and text or a detail on the other.

### Gaps

- No official TikTok, Instagram or YouTube safe-zone pixel specs were retrieved; all are third-party.
- No source was found for a minimum legible text size on mobile video.
- No platform data compares 9:16 and 16:9 retention for history content.

---

## 5. AI voice-over with TTS: pauses, Russian stress, ElevenLabs tags, speed, and disclosure norms

### Takeaway

On ElevenLabs, SSML `<break time="x.xs"/>` (max 3 s) works on most models but **not** on Eleven v3/v4, which use audio tags instead. Phoneme tags work only on Flash v2 and Turbo v2, and effectively only for English. For v3/v4, IPA in slashes with stress marks gives about 80–90% consistency, so generate several takes. For Russian stress, the practical options are therefore IPA on v3, respelling, or regeneration, rather than SSML. Disclosure: YouTube and TikTok require labels only for _realistic_ synthetic content. A neutral, non-impersonating AI narrator over real archival clippings is arguably not covered, but labeling is cheap and does not reduce reach on YouTube.

### Cited Findings

- All ElevenLabs models except Eleven v4 and Eleven v3 support SSML break tags, for pauses up to 3 s. **[Platform]** — [ElevenLabs: pauses](https://elevenlabs.io/docs/product/prompting/pauses); [ElevenLabs help: pauses and phoneme tags via API](https://elevenlabs.io/docs/help-center/technical/do-pauses-and-ssml-phoneme-tags-work-with-the-api.md)
- SSML phoneme tags are supported on Eleven Flash v2 and Turbo v2. An ElevenLabs blog states that they are limited to English. **[Platform]** — [ElevenLabs: pronunciation](https://elevenlabs.io/docs/best-practices/prompting/pronunciation); [ElevenLabs blog: SSML tags explained](https://elevenlabs.io/blog/ssml-tags-explained)
- For v3/v4, IPA goes inside forward slashes in the text. ElevenLabs reports 80–90% pronunciation consistency and recommends stress markers (ˈ primary, ˌ secondary) on multi-syllable words, generating several takes and choosing the best. **[Platform]** — [ElevenLabs: Eleven v3 prompting](https://elevenlabs.io/docs/best-practices/prompting/eleven-v3)
- ElevenLabs speed: default 1.0, minimum 0.7. **[Platform]** — [ElevenLabs controls](https://elevenlabs.io/docs/best-practices/prompting/controls)
- ElevenLabs also documents text normalization (numbers, dates and so on) as a best-practice area. Writing numbers and dates out as words is the usual recommendation. **[Platform, page title only — content not retrieved]** — [ElevenLabs: normalization](https://elevenlabs.io/docs/best-practices/prompting/normalization)
- YouTube requires disclosure of _realistic_ altered or synthetic content, including audio, through the "Altered content" setting at upload. Unrealistic content and minor edits are exempt. Disclosure "won't limit a video's audience or impact its eligibility to earn money." YouTube may auto-label content carrying C2PA metadata or content it detects as AI, and people can request removal of AI content that simulates their identifiable face or voice. **[Platform]** — [YouTube Help: disclosing altered or synthetic content](https://support.google.com/youtube/answer/14328491); [YouTube blog (Mar 2024)](https://blog.youtube/news-and-events/disclosing-ai-generated-content)
- TikTok requires creators to label AI-generated content containing realistic images, audio or video. It may auto-label content identified as AI-generated (including via Content Credentials). Some AI content is banned even when labeled (e.g. deepfakes of people). In November 2025 TikTok said it was testing invisible watermarking. **[Platform]** — [TikTok Support: AI-generated content](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content); [TikTok Newsroom (Nov 2025)](https://newsroom.tiktok.com/more-ways-to-spot-shape-and-understand-ai-generated-content?lang=en-GB); [TikTok Newsroom (Sep 2023)](https://newsroom.tiktok.com/new-labels-for-disclosing-ai-generated-content?lang=en)
- TikTok does not penalize unlabeled AI content that falls outside its synthetic-media policy. **[Press report]** — [TechCrunch (2023)](https://techcrunch.com/2023/09/19/tiktok-debuts-new-tools-and-technology-to-label-ai-content/)

### Inferences (implementable defaults)

- **Model choice:** use Multilingual v2 (or Turbo/Flash) when precise `<break>` control is needed. Use v3 for expressive delivery, controlling pacing with punctuation, ellipses and paragraph breaks or audio tags instead of SSML.
- **Pauses:** 0.3–0.5 s between sentences. Use 0.7–1.0 s before a twist or reveal line (this pairs with the music drop in section 3). Use 1.5–2.0 s at chapter boundaries. Never go past 3 s, which is the platform limit.
- **Russian stress (ударения):** (1) keep a pronunciation dictionary of names, toponyms and archaic words. (2) On v3, insert IPA with ˈ for ambiguous words (e.g. /ˈzamək/ vs /zɐˈmok/). (3) Otherwise, respell the word or restructure the sentence. (4) Automatically regenerate and pick a take, using ASR to check the output against the script. Inserting the Unicode combining acute accent (U+0301) after the stressed vowel is a common community trick, but its effect on ElevenLabs was **not verified** here.
- **Write numbers and dates as words in the script** ("двадцать шестого января тысяча девятьсот двадцать шестого года"), so the case endings are right. Russian date declension is a known weak spot for TTS normalization.
- **Disclosure policy for the generator:** do not clone the voices of real historical figures, and do not make the narrator "read as" a real person. Add an on-screen or description credit ("Озвучено ИИ / AI voice") and set YouTube's "Altered content" flag only if the content is realistic enough to be mistaken for a real recording of a person. Keep C2PA/Content Credentials metadata if the pipeline produces it.

### Gaps

- No ElevenLabs documentation specific to Russian stress was found, and the effect of U+0301 accent marks was not verified.
- Current v3 audio-tag list and maximum speed were not retrieved (elevenlabs.io was blocked for direct fetch).
- Instagram/Meta "AI info" label rules were not retrieved.
- No Russian-platform (VK, Rutube, Telegram) disclosure norms were researched.
