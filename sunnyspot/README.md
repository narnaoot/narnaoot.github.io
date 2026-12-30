# Sunny Spot

A gentle ADHD companion for Nabil's friends, hosted by a sleepy cat. It's a small web app at **n4bil.com/sunnyspot/** that people add to their phone's Home Screen.

It isn't linked from the rest of the site, and search engines are asked not to list it. This repo is public, though, so keep friends' names and anything private out of this file.

**Contents:** [What it should feel like](#what-it-should-feel-like) · [What it does](#what-it-does) · [Changing things](#changing-things) · [Before sharing the link](#before-sharing-the-link) · [Ideas](#ideas-for-improvements) · [Free resources](#free-resources-we-could-use)

## What it should feel like

- No streaks, levels, points or guilt. Nothing is ever overdue.
- Small steps, few choices, and it's fine to stop at any time.
- The cat is adorable, sleepy and never judges.
- What people write is private. There are no accounts and no server.
- It's self-help. It doesn't diagnose ADHD or replace treatment.
- Friends mostly use iPhones, so design for those first. Laptop is a bonus.

## What it does

- **Quiz:** 40 questions with ADHD facts in between, which decide the order of the lessons.
- **Lessons:** seven missions of three short CBT-inspired lessons. A new mission opens the day after the last one is finished, or right away if asked.
- **Just pick for me** (Today and Reset): one question, then a tool starts. "Try something else" swaps it.
- **Reset tools:** sighing breath, five senses, name the feeling, brain dump, shake it out, sit with me, purrs and noise. Timers chime at the end (this can be turned off) and keep the screen on.
- **Check in:** mood and energy, with charts over time and by time of day.
- **Journal and Library:** writing prompts, four worksheets (editable after saving), three guides, kept ideas and trusted links.
- **Low-battery day:** shrinks Today to one small thing, or nothing.
- **Your data:** saved in the person's own browser. Settings can save or add a backup file, which is also how to move to another device. A reminder appears on Today only when there are eight or more entries not backed up, the oldest over two weeks old.
- **Home Screen steps:** pop up when an iPhone opens the link in the browser, until someone taps "Don't show this again". They stay in Settings.

## Changing things

| To change | Go to |
|---|---|
| Any words: quiz, lessons, prompts, facts, what the cat says | `content.js` |
| Which tools "Just pick for me" starts, and in what order | `PICKS` in `content.js` |
| The cat's default name | `CAT` in `content.js` |
| The app's name | `APP` in `content.js`, twice in `index.html`, and `manifest.webmanifest` |
| Cat pictures | `cat/` (awake, smile, happy, proud, asleep) |
| Which pose shows, and the small mood faces | `cat.js`, plus the Today view in `app.js` |
| Colors and layout | `style.css` |
| How things behave | `app.js` |
| Offline copy | `sw.js` |

Things that are easy to break:

- **Keep the ids** in `content.js`. People's saved progress points at them. Keep worksheet titles and field labels too, because editing a saved worksheet looks them up.
- **Cat pictures** share one 760×828 canvas with the paws on the bottom edge, so poses swap without jumping. Nabil made them with another AI, and the backgrounds were cut out afterward.
- **New files** must be added to `FILES` in `sw.js`, with `CACHE` bumped, or they won't work offline.
- **Nothing may contact another site.** A security rule in `index.html` enforces this, and it's what keeps entries private.
- **Name and icon:** iPhones generally keep the old ones until someone removes and re-adds the app.
- **Saved data** is in localStorage under `sunny:` keys.

There's no build step. To try it, run a local web server from the top of the repo and open `/sunnyspot/`:

```bash
python3 -m http.server 8000
```

## Before sharing the link

- [ ] It's published and opens at n4bil.com/sunnyspot/
- [ ] On a real iPhone: adding it to the Home Screen works, and so does opening it offline
- [ ] On a real iPhone: saving a backup and adding it back both work
- [ ] On a real iPhone: the purr and the timer chime play with the phone on silent (check whether they pause music)
- [ ] On a real iPhone: the screen stays on during a timer
- [ ] On a real iPhone: find out whether the purr stops when the screen locks, which matters at bedtime
- [ ] If the icon should show Nabil's own cats, swap them in first

## Ideas for improvements

Ranked by how much each would help friends for the effort it takes. Effort is small, medium or big. None of these are promises.

### Next

1. **Nabil's three cats** (medium). Replace Smudge with them, using their names. Needs photos and image prompts, then cut-outs in the same poses. Keep cat names out of the app's name.
2. **Bring things back when they're needed** (medium). Show the "Bad week note" on a bad day, saved ideas on Today, and something from a saved "Good-stuff menu" when someone feels flat. Ask "did you try it?" the next day, where "forgot" and "not for me" are fine answers.
3. **New missions** (big). New lessons run out after about a week. Start with sleep, work and money, which have free material below. Later: relationships, late diagnosis, clutter, hyperfocus, home admin, medication-day routines.
4. **Something after the last mission** (medium). Right now it just says everything is done.
5. **Fuller lessons** (medium). They take about a minute to read. The original idea was two to four minutes.
6. **Shorter quiz to start** (medium). About 12 questions, with the rest later for anyone who wants a better plan. The original idea was 40, so this is Nabil's call.
7. **American wording** (small). Some of it is British, such as "rubbish", "tablets" and "put the kettle on".
8. **Clinician review, and a source for each lesson** (medium). The lessons are a first draft, and the app says so. Someone needs to find the clinician. Add a "last checked" date to facts.
9. **A concerned cat, and mood faces that match the cat art** (medium). Needs new images. The mood faces are simple drawings today.
10. **Gentle reminders** (small or big). A calendar reminder is small. Real notifications need a server, and on iPhones they only work from the Home Screen version.

### Nice to have

11. **Listen to lessons** instead of reading them.
12. **Weekly look-back,** including links between mood and things like sleep, meals or meds.
13. **One-page summary** to bring to a doctor or therapist.
14. **New reset tools:** "write it, don't send it", winding down for bed, and working out when to leave the house.
15. **Better "Sit with me":** a place to park distracting thoughts without stopping.
16. **More sounds, and a sleep timer** that fades them out.
17. **Calmer color option and larger text.**
18. **Accessibility check** with VoiceOver on a real iPhone.
19. **A cat that moves more:** blinking, stretching, purring.
20. **Pictures or small animations in lessons.**
21. **Tricks from friends,** with their permission, once they've used it.
22. **Retake the quiz and compare,** without making it a score.
23. **Search and favorites in Library.**
24. **Help lines and assessment advice by country.**
25. **Better laptop layout.** The heading and the content below it don't line up, and there's a lot of unused space.
26. **Seasonal or time-of-day scenes** behind the cat.
27. **A proper launch screen** when it opens from the Home Screen.

### Only if friends ask

28. **Password on backup files, and a lock on the journal.**
29. **A room that fills up over time and never empties.** It mustn't turn into a streak.
30. **Cat postcards** to send to a friend.
31. **Feedback button.** Friends can just text Nabil.
32. **Automatic phone and laptop sync** (the biggest job). It needs a server holding private entries, so they should be encrypted before they leave the phone.

### Done

- Home Screen steps as a popup
- Sound with the phone on silent, timer chime, screen stays on (still to be confirmed on a real iPhone)
- First two quiz answers now shape the plan
- Honest lesson length, and tabs hidden during lessons, the quiz and timers
- Editable worksheets
- Backup reminder
- Many more things for the cat to say
- "Just pick for me"

## Free resources we could use

Sunny Spot is non-commercial and would always give credit. These terms were read from search summaries on December 30, 2026, **so open each page and recheck its terms before copying anything.**

| Resource | Good for | Conditions |
|---|---|---|
| [NIMH](https://www.nimh.nih.gov/health/publications/attention-deficit-hyperactivity-disorder-what-you-need-to-know) | Sleep, routines, breaking up tasks | [Public domain text](https://www.nimh.nih.gov/site-info/policies), credit appreciated, no images |
| [NHS](https://www.nhs.uk/conditions/attention-deficit-hyperactivity-disorder-adhd/living-with/) | Everyday tips | [Open Government Licence](https://www.nhs.uk/our-policies/terms-and-conditions/) with credit. Adapted text can't name the NHS as its source |
| [Job Accommodation Network](https://askjan.org/disabilities/Attention-Deficit-Hyperactivity-Disorder-AD-HD.cfm) | ADHD at work | Credit, not for profit, keep the tone and meaning |
| [US consumer bureau (CFPB)](https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/toolkit/) | Money and bill worksheets | [Public domain](https://www.consumerfinance.gov/privacy/website-privacy-policy/), credit appreciated |
| [WHO: Doing What Matters in Times of Stress](https://www.who.int/publications/i/item/9789240003927) | Calming exercises with audio | CC BY-NC-SA 3.0 IGO: credit, non-commercial, same license if adapted, no WHO logo |
| [UCLA guided meditations](https://www.uclahealth.org/uclamindful/guided-meditations) | Audio for Reset | CC BY-NC-ND 4.0: credit, non-commercial, unedited |
| [Canela et al., 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5617155) | Strategies that 32 adults with ADHD use | CC BY: credit |
| [Open University: Understanding ADHD](https://www.open.edu/openlearn/health-sports-psychology/understanding-adhd/content-section---acknowledgements) | Background for lessons | CC BY-NC-SA 4.0, except some figures |
| [CDC: ADHD in adults](https://www.cdc.gov/adhd/about/adhd-in-adults.html) | Facts and numbers | [Mostly public domain](https://www.cdc.gov/other/agencymaterials.html): credit, a no-endorsement note, and say it's free on their site |
| [NIH wellness toolkits](https://newsinhealth.nih.gov/2026/10/your-healthiest-self-wellness-toolkits) | General well-being | Credit and a copy requested, no photos |

**Link to these, but don't copy them:**

- Western Australia's [procrastination workbook](https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself/Procrastination). Copying needs [their permission](https://www.cci.health.wa.gov.au/Utilities/Copyright-and-Disclaimer)
- Ireland's free [ADHD in Adults app](https://apps.apple.com/app/adhd-in-adults/id6443794958)
- Australia's [ADHD guideline](https://adhdguideline.aadpa.com.au/)
- US Veterans Affairs' [Insomnia Coach](https://www.ptsd.va.gov/appvid/mobile/insomnia_coach.asp), [Mindfulness Coach](https://www.ptsd.va.gov/appvid/mobile/mindfulcoach_app.asp) and [Moving Forward](https://www.veterantraining.va.gov/movingforward/) problem-solving course, all open to everyone
