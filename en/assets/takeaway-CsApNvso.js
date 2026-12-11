import{J as e,K as t,L as n,Y as r,d as i,n as a,z as o}from"./index-CH26OG_e.js";/* empty css              */var s={cards:[{id:`t19-doc-tin-ai`,station:19,title:`5 questions to ask when reading AI news`,type:`checklist`,body:`News: [MODEL OR PRODUCT NAME] — source: [LINK TO THE STORY]
1. Who measured it? Did the company score itself, or did outsiders? Which benchmark, under what conditions?
2. Is the demo cherry-picked? Is this the best run out of how many? Have I tried it on my own work?
3. Has the company published a technical document saying plainly where the model is weak and what the risks are? (In English it is called a system card.)
4. Price and limits: who can actually use it, at what cost, how many times a day?
5. What do independent people say? Have researchers, reputable press or real users checked it?`,note:`Use it whenever you see “beats every rival”. If you can’t answer questions 1 and 5, treat it as a company claim.`,source:`editorial`,topic:`Reading news & checking claims`,asOf:`2026-10-15`},{id:`t20-kiem-tuyen-bo-toan`,station:20,title:`When you read “AI solved math problem X”`,type:`checklist`,body:`News: [PROBLEM OR RESULT] — source: [LINK TO THE STORY]
1. Who announced it: the company that built the AI, or independent mathematicians?
2. What exactly was proved: the full problem, or an easier version?
3. Has a machine checked it step by step (Lean and Isabelle are names of such tools)? Who compared the problem written for the machine with the real one?
4. Is it published in a journal where experts review it, or still a self-posted draft?
5. Who gets the credit: the AI, the people using it, or those who laid the groundwork?`,note:`Drawn from the 2026 Navier–Stokes and Jacobian conjecture stories.`,source:`editorial`,topic:`Reading news & checking claims`,asOf:`2026-10-15`},{id:`t21-xem-video-robot`,station:21,title:`3 questions when you watch a robot video`,type:`checklist`,body:`Video: [LINK TO THE ROBOT VIDEO]
1. Is the robot moving on its own, or is a person steering it remotely?
2. Was it filmed in one take, or is this the best shot out of many?
3. Is that the real speed, or has it been sped up?`,note:`Drawn from the Beijing robot half marathon: the robot that finished first was being steered by a person.`,source:`editorial`,topic:`Reading news & checking claims`,asOf:`2026-10-15`},{id:`t24-kiem-chung`,station:24,title:`3 checks when an AI says “done”`,type:`checklist`,body:`1. Ask to see it with your own eyes: the file, the source link, the real run result.
2. Look at what the AI changed — did it also change the thing used to grade it (for code: the tests)?
3. Try a new example the AI hasn’t seen and check the result is still right. Your example: ______.`,note:`Works for code as well as reports and spreadsheets. Drawn from the reward-hacking cases documented in 2025.`,source:`editorial`,topic:`Reading news & checking claims`,asOf:`2026-10-15`},{id:`t27-phan-bien`,station:27,title:`Ask AI to challenge your idea`,type:`prompt`,body:`Critique the idea below the way a serious opponent would. No polite praise.
Idea: [YOUR IDEA]
Context: [RESOURCES, TIME, CONSTRAINTS]
1. Name the 3 biggest weaknesses, most serious first.
2. For each one, give me a question I must be able to answer before I start.
3. What does the worst case look like?
4. What would change your mind and make you back this idea?
Finally: your verdict in 2 sentences, bluntly.`,note:`Works with any chatbot. AI tends to agree with its users (Science, 2026) — so you have to invite pushback. For big decisions, ask real people too.`,source:`editorial`,topic:`Healthy habits`,asOf:`2026-10-15`},{id:`t27-thoi-quen`,station:27,title:`Four healthy habits when talking with AI`,type:`checklist`,body:`☐ Remember it’s a tool: warm words are a writing skill, not friendship.
☐ Ask it to push back: “Show me the weak points of [WHAT I’M THINKING].”
☐ For big things, ask a real person too: [SOMEONE I TRUST].
☐ Step away from the screen: at most [NUMBER OF MINUTES] minutes per chat, then close the laptop.`,note:`Four moments to remember: before you open the app, while you chat, before a big decision, when you close the laptop. Not a substitute for professional advice.`,source:`editorial`,topic:`Healthy habits`,asOf:`2026-10-15`},{id:`t29-ram-mua-may`,station:29,title:`Buying a computer while RAM is dear: how many GB?`,type:`checklist`,body:`Compare both the price and the GB of RAM: some machines keep their price but cut the RAM. Before buying a computer for [WHAT YOU WANT TO DO], budget [YOUR BUDGET]:
☐ 1. Try the cloud version first: does this really need to run on your own machine?
☐ 2. Pick the largest model you want to run, e.g. [BILLIONS OF PARAMETERS] billion parameters (parameters: the “knobs” the model has learned).
☐ 3. Estimate: a 4-bit version (a compressed model) needs about 0.6 GB of RAM per billion parameters, plus 2–4 GB.
☐ 4. Leave another 4–8 GB for the operating system and open apps.
☐ 5. Rough guide: 16 GB runs ~8B models well; 32 GB can try ~20–30B; think about ~70B only from 64 GB.
☐ 6. Macs share RAM with the graphics chip; on a PC with a separate graphics card, also check its VRAM (the graphics card’s own memory).
☐ 7. RAM prices are swinging hard: compare a few sellers and check the official pages before you buy.`,note:`The numbers are rounded estimates that are easy to remember (illustration, not measurements); long contexts need more RAM. Prices and features change often — check the official pages. Try it out at station II·14.`,source:`editorial`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t31-model-card`,station:31,title:`6 lines to read before downloading a model`,type:`checklist`,body:`1. Name & author: the original organization, or someone else’s copy or compressed version? Is there an official page?
2. Parameter count (7B, 14B…): will it fit a machine with [YOUR RAM] GB?
3. License: can you use it for [PURPOSE: PERSONAL / COMMERCIAL]? If it says “other”, open the terms and read them.
4. Format: prefer safetensors or GGUF; avoid pickle files (.bin, .pt, .pkl) from strangers.
5. Downloads & last update: popular doesn’t mean safe.
6. Limits & warnings: where is it weak, what data did it learn from? Saying nothing is a warning sign.`,note:`The model card is the README.md file of a model repository on Hugging Face.`,source:`t31-hf-modelcards`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t31-ask-ai-repo`,station:31,title:`Have AI read a repo for you: paste the link + ask 5 questions`,type:`prompt`,body:`Here is a GitHub repo: [REPO LINK]
I plan to use it to [WHAT YOU PLAN TO DO]. Read the README, LICENSE, Issues and Releases, then briefly answer 5 questions:
1. What does this repo do, and who is it for?
2. What is the license — can I use it for the purpose above?
3. When were the last update and the last reply to an issue — is anyone still looking after it?
4. What does installation need? Is there any step that downloads and runs a script from somewhere else?
5. Are there signs this is a copy or an impersonation? Where is the original repo?
Say which files you relied on. Where you couldn’t read something or aren’t sure, say so plainly.`,note:`AI can read the repo only if your tool can browse the web; if it can’t, paste in the README.`,source:`t31-gh-license`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t31-safe-download`,station:31,title:`Three filters before you download a model or code (and the full checking order)`,type:`checklist`,body:`1. Find the real origin: the author’s official page, following links from that page itself.
2. Read the model card / README: license, limits.
3. Choose the safer format: safetensors or GGUF; avoid pickle files from strangers.
4. Check the security scan results on the file page; if there’s a warning, stop.
5. Download through a familiar app (LM Studio, Ollama) or the official page; never run a “quick install” command pasted from a forum.
6. The first time, test only with non-sensitive data.`,source:`t31-hf-pickle`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t32-ram-table`,station:32,title:`Your RAM → the model size to try`,type:`table`,body:`Computer RAM → model size (4-bit compressed)
8 GB → 1–4B fits · 7–8B tight
16 GB → 7–8B fits · 14B tight
32 GB → 12–14B fits · 27–32B tight
64 GB → 27–32B fits · 70B tight
Rule of thumb: billions of parameters × 4.5 ÷ 8 ≈ file size in GB. Keep the file under about half your RAM.
With a separate graphics card: also look at the card’s memory (VRAM). Apple Silicon Macs: RAM is shared by CPU and GPU.`,note:`AI Zen’s estimate, for learning (illustration), not a measurement. Long contexts and other open apps take more RAM.`,source:`t32-hf-gguf`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t32-lmstudio-start`,station:32,title:`Light the first AI lamp on your own computer`,type:`checklist`,body:`1. Download LM Studio from the official site (lmstudio.ai), the right build for [MAC / WINDOWS / LINUX].
2. Find a small model that fits your RAM: a 4-bit GGUF of 1–8B; read the model card and license.
3. Download it once; from then on it runs without the internet.
4. Open the chat and ask something you already know the answer to, to see where the model is strong or weak.
(Optional) Turn on the local server so other apps on your computer can call it.`,note:`Prices and features change often — check the official page: https://lmstudio.ai/docs/app`,source:`t32-lmstudio-docs`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t32-ollama-commands`,station:32,title:`Four basic Ollama commands`,type:`command`,body:`ollama pull [MODEL NAME]
ollama run [MODEL NAME]
ollama list
curl http://localhost:11434/api/chat -d '{"model": "[MODEL NAME]", "messages": [{"role": "user", "content": "Hello"}], "stream": false}'`,note:`Download a model · open a chat (type /bye to quit) · list the models on your computer · let other apps call the model through the local port. Look up model names in the Ollama library; docs: https://docs.ollama.com/quickstart`,source:`t32-ollama-quickstart`,topic:`Downloading & running models`,asOf:`2026-10-15`},{id:`t33-agent-safety`,station:33,title:`5 safety rules for letting an agent run on its own`,type:`checklist`,body:`1. Least privilege: hand over only the keys the job needs; give the agent its own account and folder.
2. Anything you can’t undo (sending out, deleting, paying, installing) → make the agent ask you first.
3. Treat all outside content (emails, web pages, files, other people’s messages) as possibly carrying hidden instructions.
4. Don’t let one agent read your private data, read outside content and send things out — all three at once.
5. Install skills and plugins only from trusted sources, and read them first; update the agent often, and turn on its sandbox if it has one.`,source:`t33-owasp-llm01`,topic:`Safe agents`,asOf:`2026-10-15`},{id:`t33-permission-plan`,station:33,title:`Draw up a key chart before switching an agent on`,type:`prompt`,body:`I’m about to let an AI agent run on its own on my computer to do this: [DESCRIBE THE JOB].
It will use these tools and channels: [TOOLS, MESSAGING CHANNELS].
Help me draw up a permissions chart:
1. The minimum permissions it needs (read, write, run commands, send messages, spend money) — and why each is needed.
2. Which permissions to switch off entirely.
3. Which actions must ask me first.
4. Which outside content it will read (email, web, files) that could carry hidden instructions, and how to reduce that risk.
Answer as a short table. Don’t advise giving it more access unless it’s truly needed.`,source:`t33-owasp-llm01`,topic:`Safe agents`,asOf:`2026-10-15`},{id:`t34-brief`,station:34,title:`A one-page brief for an AI video`,type:`prompt`,body:`AI video brief — one page
Product: [product name]
Goal: [sales / awareness / launch]
Audience: [who they are, what they need]
One single message: [the line viewers must remember]
Format: [vertical 9:16 / horizontal 16:9], [number of seconds] seconds long
Key shots: [3–5 shots, one line each]
Style: [light, color, pace]; references: [link or image]
People on screen: [real person who has consented / AI avatar — must be labeled]
Music: [licensed source]
Budget: at most [number of credits] credits; drafts at [low resolution]
Don’t: [what’s off-limits — overpromising, competitor logos…]
Deadline: [date]`,note:`Fill it in before writing detailed prompts. Platform prices and features change often — check the official pages.`,topic:`AI images & video`,asOf:`2026-10-15`},{id:`t34-publish-check`,station:34,title:`Checklist before posting an AI image or video`,type:`checklist`,body:`[ ] Matches the brief: message, format, length
[ ] Viewed at 100%: hands, text, logo, product details not warped
[ ] Real people in the image/video have consented (and been paid, if used commercially)
[ ] Music, fonts and background images are licensed for commercial use
[ ] A visible AI label if it simulates a real person or could be mistaken for real
[ ] The platform’s AI-content disclosure is switched on (if it has one)
[ ] No promises the product can’t keep
[ ] Prompt, model and seed of the final version saved at: [WHERE YOU SAVE THEM]`,note:`Not legal advice. Basis: Vietnam’s 2025 Law on Artificial Intelligence (Article 11), the 2015 Civil Code (Article 32), and each platform’s own rules.`,source:`t34-vn-ai-law`,topic:`AI images & video`,asOf:`2026-10-15`},{id:`t35-skill-template`,station:35,title:`A blank SKILL.md template`,type:`prompt`,body:`---
name: [SKILL-NAME]
description: [WHAT IT DOES]. Use when [WHICH SITUATION, WHAT THE USER TENDS TO SAY].
---

# [READABLE NAME]

## When to use
- [SITUATION 1]
- [SITUATION 2]

## Steps
1. [STEP 1]
2. [STEP 2]
3. [STEP 3]

## Rules
- [MUST DO]
- [MUST NOT DO]

## Example
In: [SAMPLE INPUT]
Out: [SAMPLE RESULT]

## Attached files (if any)
- references/[FILE NAME].md — [WHAT IT HOLDS]`,note:`The name uses only lowercase letters, digits and hyphens, and matches its folder’s name. Full specification: agentskills.io/specification.`,source:`t35-agentskills-spec`,topic:`Skills & workflows`,asOf:`2026-10-15`},{id:`t35-skill-checklist`,station:35,title:`Checklist: turning a repeated task into a skill`,type:`checklist`,body:`[ ] This task comes up about [NUMBER OF TIMES] times a month
[ ] You’ve done it well with AI at least once and kept the conversation
[ ] You can describe it in one sentence: what it does + when to use it
[ ] The steps are listed in order, as if briefing a new hire
[ ] 1–2 examples of input → good result
[ ] Clear don’ts: wrong tone, made-up figures, sending before approval
[ ] Long documents go in attached files; the main scroll stays short
[ ] Test it on a new task; fix where the AI misunderstood
[ ] Mark where a person must approve before anything is sent, posted or deleted`,topic:`Skills & workflows`,asOf:`2026-10-15`},{id:`t35-skill-from-win`,station:35,title:`Prompt: have AI write a skill from one successful run`,type:`prompt`,body:`We just finished [THE TASK WE JUST DID] and the result was good. Turn the way we did it into a skill that follows the SKILL.md standard:
1. A YAML header with a name (lowercase, hyphens) and a description saying what it does + when to use it.
2. The steps in the order we actually took, leaving out failed attempts.
3. Rules: the things I corrected or reminded you of in this conversation.
4. One input → result example taken from this run.
5. Mark clearly where I need to approve before you go on.
Keep it under [NUMBER OF LINES] lines. If any step is unclear, ask me before writing.`,source:`t35-agentskills-spec`,topic:`Skills & workflows`,asOf:`2026-10-15`},{id:`xs-tree`,station:35,title:`The anatomy of a skill folder`,type:`command`,body:`[SKILL-NAME]/
├── SKILL.md      ← required: name card + steps
├── references/   ← optional: long docs (tone of voice, price list…)
├── assets/       ← optional: templates, logos, starter files
└── scripts/      ← optional: code for the AI to run`,note:`The folder name matches the name line in SKILL.md: lowercase letters without accents, digits and hyphens.`,source:`t35-agentskills-spec`,topic:`Skills & workflows`,asOf:`2026-12-07`},{id:`xs-desc`,station:35,title:`A formula for the description line`,type:`prompt`,body:`description: [WHAT IT DOES] for [WHO / WHAT IT PRODUCES]. Use when [SITUATION], or when the user says “[COMMON PHRASE 1]”, “[PHRASE 2]”. Do not use for [EASILY CONFUSED JOB].`,note:`Example: Finds TikTok videos by campaign hashtag and writes their URLs to a Google Sheet. Use when collecting or updating creator and affiliate videos. Do not use to post videos or to message creators.`,source:`t35-agentskills-spec`,topic:`Skills & workflows`,asOf:`2026-12-07`},{id:`xs-test`,station:35,title:`Three test prompts for any skill`,type:`checklist`,body:`[ ] Test 1 · Should run (your usual words): “[WHAT YOU USUALLY SAY WHEN YOU NEED THIS]”
[ ] Test 2 · Should run (said differently): “[SAME JOB, DIFFERENT WORDING]”
[ ] Test 3 · Should not run: “[A SIMILAR BUT DIFFERENT JOB]”
After each test, ask the AI: “Which skill did you just use, and which steps did you follow?”`,note:`It passes when tests 1 and 2 open the right skill and test 3 opens none. Fix the description, then run all three again.`,source:`editorial`,topic:`Skills & workflows`,asOf:`2026-12-07`},{id:`xs-safe`,station:35,title:`Before you install someone else’s skill`,type:`checklist`,body:`[ ] Trusted source: you know the author or the organisation
[ ] You have read SKILL.md and every bundled file
[ ] Is there a scripts/ folder? Ask the AI to explain each file before you turn it on
[ ] No command sends data to an unknown address or downloads unknown software
[ ] Sending, deleting and paying each have a step that waits for your approval`,note:`Claude Help Center: install skills only from trusted sources; a skill can contain code and instructions that make the AI connect to outside services.`,source:`xs-claude-help`,topic:`Skills & workflows`,asOf:`2026-12-07`},{id:`xs-real-5`,station:35,title:`5 signs of a skill that works in real life`,type:`checklist`,body:`[ ] The description also says what it does NOT do, and points to the right skill: “Do not use to post videos (use schedule-tiktok-posts)”
[ ] The step table has a “Wait for approval?” column: it stops only where stopping matters and runs the rest on its own
[ ] It names the columns it writes and the ones it never touches, and reads the cells back after writing
[ ] It never does a job twice: it keys on an ID (video ID, folder ID), not a row number, and checks before retrying when a result is unclear
[ ] Precise work goes to a script; lookup tables and long rules live in references/`,note:`Drawn from content-production skills that run every day: video editing, caption writing, post scheduling and Drive folder creation.`,source:`editorial`,topic:`Skills & workflows`,asOf:`2026-12-07`},{id:`t36-spec`,station:36,title:`A one-page game spec template`,type:`prompt`,body:`# [GAME NAME]
Idea (1 sentence): [WHAT THE CHARACTER DOES, WHERE, TO ACHIEVE WHAT]
Rules:
- [HOW YOU SCORE]
- [HOW YOU LOSE A LIFE / GET PENALIZED]
- [WHAT MAKES IT HARDER OVER TIME]
Controls: [TAP / DRAG / KEYS]
Win / lose: [WHEN IT ENDS, WHAT SHOWS]
Style: [COLORS, LINE, FEEL]; references: [IMAGE OR LINK]
Devices: [PORTRAIT PHONE / DESKTOP / BOTH]
Tech: [CANVAS 2D / P5.JS / PHASER / THREE.JS / GODOT]
Not in the first version: [WHAT WAITS FOR LATER]
Done when: [A CHECK YOU CAN TEST, E.G. 60 SECONDS OF PLAY WITH NO ERRORS ON A PHONE]`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t36-scaffold`,station:36,title:`Prompt: build the skeleton`,type:`prompt`,body:`Here is my game spec:
[PASTE SPEC.MD]

The project was created with Vite (vanilla template). Build a skeleton that runs, using [TECH]:
- Only the core: the play area, the main character, the controls. No scoring, sound or effects yet.
- Keep files small and clearly named, with short comments in plain English.
- Don’t add any library other than [TECH].
When you’re done, tell me: the command to run it, what I’ll see on screen, and the next step to take.`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t36-feature`,station:36,title:`Prompt: add one feature`,type:`prompt`,body:`The game runs. Add exactly ONE feature: [FEATURE].
Expected: [WHAT THE PLAYER DOES → WHAT THEY SEE].
Leave everything else as it is. If you have to change files outside this feature, tell me why first.
When you’re done, list the files you changed and how I can check it in 30 seconds.`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t36-bug`,station:36,title:`Prompt: a proper bug report`,type:`prompt`,body:`There’s a bug.
What I did: [STEPS THAT LEAD TO THE BUG]
Expected: [WHAT SHOULD HAVE HAPPENED]
What I saw: [WHAT ACTUALLY HAPPENED]
Console error (F12): [PASTE IT EXACTLY]
Device / browser: [E.G. IPHONE, SAFARI]
Find the root cause before fixing anything, explain it briefly, then make the smallest fix you can.`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t36-mobile`,station:36,title:`Prompt: tune it for phones`,type:`prompt`,body:`Make the game run smoothly on [PHONE MODEL OR 'A MID-RANGE PHONE']:
- The canvas fits the screen and stays sharp (using devicePixelRatio, capped at 2).
- Touch controls (pointer events), touch targets big enough, and the page doesn’t scroll during play.
- Only one requestAnimationFrame loop; pause when the tab is hidden.
- Reuse objects instead of creating new ones every frame.
- Respect the reduced-motion setting (prefers-reduced-motion).
Show me how to measure FPS so I can compare before and after.`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t36-ship`,station:36,title:`Checklist before publishing a game`,type:`checklist`,body:`[ ] Played a full round on a real phone and on a computer
[ ] No red errors left in the Console (F12)
[ ] A one-line how-to-play and a play-again button
[ ] Sound off by default, or a mute button
[ ] No API keys or passwords in the code
[ ] Images, music and fonts are licensed; credits added
[ ] npm run build runs clean; the build tested with npm run preview
[ ] Final milestone committed with git: [VERSION NAME]
[ ] Published to [GITHUB PAGES / VERCEL / NETLIFY]; the link opened on another device to test`,source:`t36-vite-deploy`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t36-pack`,station:36,title:`Prompt set for remaking “Koi Pond: Catch the Moon”`,type:`prompt`,body:`1) Spec: Write spec.md for a game: a koi swims in a night pond; drag or tap so the koi snaps up falling pieces of moon and dodges dry leaves; 3 hearts; 30 seconds of play; the final score appears inside an ensō circle; ink-painting style, indigo background, ivory-gold moon; mainly for portrait phones. Keep asking me until it’s clear, then write it.
2) Skeleton: Based on spec.md, use plain HTML Canvas 2D in a Vite (vanilla) project. Draw the pond surface and one koi that swims toward the finger or mouse in soft curves.
3) Falling moon: Drop pieces of moon at random; when the koi touches one, +1 point and the piece melts away.
4) Dry leaves: Add dry leaves that fall more slowly; touching one costs a heart and the koi flickers briefly.
5) Ending: After 30 seconds or when the hearts run out, stop, paint an ensō with a brush stroke, and show the score and a play-again button.
6) Sound: A soft “plop” when catching the moon, made with Web Audio; off by default, with a button to turn it on.
7) Effects: A ripple on each catch, a few fireflies; switched off when the user prefers reduced motion.
8) Phones: [PASTE THE PHONE TUNING PROMPT]
9) Publish: Walk me through building it and publishing to [GITHUB PAGES / VERCEL / NETLIFY].`,note:`Send one prompt at a time: test it, git commit, then send the next.`,topic:`Coding games & apps`,asOf:`2026-10-15`},{id:`t37-goal-check`,station:37,title:`Giving AI a goal it can’t game`,type:`checklist`,body:`[ ] The real goal: [what i actually want], not just a number
[ ] Not allowed: [what’s off-limits], even if it would reach the goal faster
[ ] Scope: may only touch [files / accounts / folders]
[ ] Ask me before: sending, paying, deleting, posting publicly
[ ] Final report: list exactly what was done and what is still uncertain
[ ] I check the result myself before using it`,note:`Drawn from AI doing what you said but not what you meant (specification gaming).`,source:`t37-specgaming`,topic:`Safe agents`,asOf:`2026-10-15`},{id:`t39-week1`,station:39,title:`Week 1 · Give clear tasks, check for yourself`,type:`prompt`,body:`You are [role, e.g. a marketing editor].
The task: [specific task].
Context: [who will read it, what it’s for, the tone you want].
Output: [format, length].
If information is missing, ask me up to 3 questions before you start.
At the end of your answer, list the facts I should verify myself and the points you’re unsure of.`,note:`Use it on one real task every day, seven times in all. Each time, check at least one detail at its original source and note what you checked.`,topic:`Healthy habits`,asOf:`2026-10-24`},{id:`t39-week2`,station:39,title:`Week 2 · Finish one useful piece of work`,type:`checklist`,body:`[ ] Day 1: pick one output: [a post / a short report / study notes / an image or video]; write down what “done” means
[ ] Days 2–3: draft it with AI; for images or video, make a few light drafts to save credits
[ ] Day 4: pick the best one and write one sentence on why
[ ] Day 5: refine it, fix wrong details and re-check the facts
[ ] Day 6: if you use images or music, or will publish it, check the usage rights and the rules of where you post
[ ] Day 7: compare it with your Day 1 criteria, ask someone to read it if that fits, and note where AI helped most`,note:`For images or video, use it with the cards “A one-page brief for an AI video” and “Checklist before publishing an AI asset” (station II·16).`,topic:`AI images & video`,asOf:`2026-10-24`},{id:`t39-week3`,station:39,title:`Week 3 · Save your method to reuse`,type:`checklist`,body:`[ ] Day 1: pick a task you repeat: [repeated task]
[ ] Day 2: do it with AI until the result is good; keep the conversation
[ ] Day 3: write the steps and how you check them as a prompt template
[ ] Day 4: if your tool supports skills, have AI package it as a SKILL.md
[ ] Days 5–6: try it on three new inputs; fix where the AI misunderstood
[ ] Day 7: note the cases that still need fixing or need to ask the user, then save it in [where you keep it]`,note:`Use with the cards “Prompt: have AI write a skill from one successful run” and “Checklist: turning a repeated task into a skill” (station II·17). The Skill Workshop page in Part 2 has a SKILL.md builder and 8 sample skills to follow step by step.`,topic:`Skills & workflows`,asOf:`2026-10-24`},{id:`t39-week4`,station:39,title:`Week 4 · Improve one real task`,type:`checklist`,body:`[ ] 1. Pick a task from the last three weeks and one step that still takes effort.
[ ] 2. Write down what you want to improve and how you will compare before and after.
[ ] 3. Ask AI to suggest one small change, then try it and check it yourself.
[ ] 4. Save the new method together with the limits you saw.
[ ] Optional: if you want to build a tool and have a suitable device, write a one-page spec for a small app; build it in parts and save milestones.`,note:`For a game or an app, add the card set from station II·18.`,topic:`Coding games & apps`,asOf:`2026-10-24`},{id:`t39-30days`,station:39,title:`A four-week practice frame with AI`,type:`checklist`,body:`[ ] Week 1 · Give clear tasks, check for yourself. Done when you have delegated seven times and noted one thing you checked each time.
[ ] Week 2 · Finish one useful piece of work. Done when you have a usable output, compared with your first criteria, and read by someone if that fits.
[ ] Week 3 · Save your method to reuse. Done when the instructions can be reused and you know which cases still need fixing or asking the user.
[ ] Week 4 · Improve one real task. Done when you have one useful change, compared before and after with the same criteria, and noted what you could not check.`,note:`Each week has its own card in the Toolkit. Going slower is fine; don’t skip the checking.`,topic:`Healthy habits`,asOf:`2026-10-24`}],sources:{"t31-hf-modelcards":{title:`Model Cards`,publisher:`Hugging Face Docs`,url:`https://huggingface.co/docs/hub/model-cards`},"t31-gh-license":{title:`Licensing a repository`,publisher:`GitHub Docs`,url:`https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository`},"t31-hf-pickle":{title:`Pickle Scanning`,publisher:`Hugging Face Docs`,url:`https://huggingface.co/docs/hub/security-pickle`,note:`Explains why loading a pickle file can run arbitrary code; the Hub’s scanner is not a 100% guarantee.`},"t32-hf-gguf":{title:`GGUF`,publisher:`Hugging Face Docs`,url:`https://huggingface.co/docs/hub/gguf`,note:`Table of quantization types: Q4_K ≈ 4.5 bits per weight (16 ÷ 4.5 ≈ 3.5× lighter than 16-bit). Lists llama.cpp, LM Studio, GPT4All and Ollama as tools that use GGUF.`},"t32-lmstudio-docs":{title:`LM Studio Docs — Welcome to LM Studio`,publisher:`LM Studio`,url:`https://lmstudio.ai/docs/app`,note:`“LM Studio can operate entirely offline, just make sure to get some model files first.” Prices and features change often.`},"t32-ollama-quickstart":{title:`Ollama Quickstart`,publisher:`Ollama`,url:`https://docs.ollama.com/quickstart`,note:`Example commands ollama pull/run gemma4:e2b; local API at localhost:11434; cloud models need OLLAMA_API_KEY. Model names change over time.`},"t33-owasp-llm01":{title:`LLM01:2025 Prompt Injection`,publisher:`OWASP GenAI Security Project`,url:`https://genai.owasp.org/llmrisk/llm01-prompt-injection/`,date:`2025`,note:`Separates direct and indirect injection; mitigations: least privilege, human approval for high-risk actions, keeping outside content apart.`},"t34-vn-ai-law":{title:`Viet Nam’s Law on Artificial Intelligence (Law No. 134/2025/QH15), Article 11`,publisher:`Viet Nam Government Portal (English edition)`,url:`https://en.baochinhphu.vn/viet-nams-law-on-artificial-intelligence-111260715113551787.htm`,date:`2025-12-10`,note:`Passed Dec 10, 2025; in force from March 1, 2026. Detailed guidance in Decree 142/2026/ND-CP.`},"t35-agentskills-spec":{title:`Agent Skills — Specification`,publisher:`agentskills.io`,url:`https://agentskills.io/specification`},"t36-vite-deploy":{title:`Deploying a Static Site`,publisher:`Vite`,url:`https://vite.dev/guide/static-deploy`},"t37-specgaming":{title:`Specification gaming: the flip side of AI ingenuity`,publisher:`Google DeepMind (Victoria Krakovna et al.)`,url:`https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/`,date:`2020-04-21`},"xs-claude-help":{title:`Using Skills in Claude`,publisher:`Claude Help Center (Anthropic)`,url:`https://support.claude.com/en/articles/12512180-using-skills-in-claude`}}};o(s.sources);var c=e=>s.cards.find(t=>t.id===e),l=/\[[^\]\n]{1,60}\]/g,u=e=>/\p{L}/u.test(e)&&e===e.toLocaleUpperCase(`vi`);function d(e){let n=[],r=0;for(let i of e.matchAll(l))u(i[0])&&(n.push(e.slice(r,i.index),t(`mark`,{class:`p2k-ph`},i[0])),r=i.index+i[0].length);return n.push(e.slice(r)),n}var f=`M8 8h9.5a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V9.5A1.5 1.5 0 0 1 8 8zM4.5 15.5V5A1.5 1.5 0 0 1 6 3.5h9.5`,p=`M5 12.5l4.5 4.5L19 7.5`,m=t=>e(`svg`,{class:`p2k-ico`,viewBox:`0 0 24 24`,"aria-hidden":`true`},e(`path`,{d:t}));function h(e,o,s,c=`footer`){let l=t(`pre`,{class:`p2k-body`,tabindex:`0`},...d(e.body)),u=l.querySelector(`.p2k-ph`)!=null,h=t(`span`,null,n.copy),g=t(`button`,{class:`btn p2k-copy`,type:`button`},m(f),h),_=t(`span`,{class:`p2k-status`,role:`status`}),v=0,y=0;return s?.(()=>{y++,clearTimeout(v)}),g.addEventListener(`click`,async()=>{let t=++y,r=await i(e.body,l);t===y&&l.isConnected&&(clearTimeout(v),g.classList.toggle(`done`,r===`copied`),g.replaceChildren(m(r===`copied`?p:f),h),h.textContent=r===`copied`?n.copied:n.copy,_.textContent=r===`copied`?n.copied:n.copySelected,_.classList.toggle(`visually-hidden`,r===`copied`),v=window.setTimeout(()=>{g.classList.remove(`done`),g.replaceChildren(m(f),h),h.textContent=n.copy,_.textContent=``},2400))}),t(`article`,{class:`p2k`,"data-type":e.type},t(`span`,{class:`p2k-seal`,"aria-hidden":`true`}),t(`p`,{class:`p2-eyebrow`},`${n.takeaway} · ${n.takeawayTypes[e.type]}`),t(`h3`,{class:`p2k-title`},e.title),c===`below-title`?t(`div`,{class:`tk-copy-row`},g,_):null,l,e.note?t(`p`,{class:`p2k-note`},e.note):null,t(`div`,{class:`p2k-foot`},u?t(`span`,{class:`p2k-hint`},t(`mark`,{class:`p2k-ph`,"aria-hidden":`true`},`[ ]`),n.placeholderHint):null,e.source||e.asOf?t(`span`,{class:`p2k-meta`},e.asOf?`${n.asOf} ${r(e.asOf)}`:null,e.source?a(e.source,e.asOf):null):null,o??null,c===`footer`?g:null,c===`footer`?_:null))}function g(r,i){let a=r.length>1?`${r[0].title} +${r.length-1}`:r[0]?.title??``,o=t(`button`,{class:`p2k-modal-x`,type:`button`,"aria-label":n.close,onClick:()=>p(!1)},`×`),s=t(`div`,{class:`p2k-panel p2k-modal-panel`,role:`dialog`,"aria-modal":`true`,"aria-label":a},t(`div`,{class:`p2k-modal-bar`},t(`span`,{class:`p2-eyebrow p2k-modal-eyebrow`},r.length>1?`${n.takeaway} (${r.length})`:n.takeaway),o),t(`div`,{class:`p2k-modal-cards`},...r.map(e=>h(e,null,i)))),c=t(`div`,{class:`p2k-modal`,hidden:!0},s);c.addEventListener(`click`,e=>{e.target===c&&p(!1)});let l=t(`button`,{class:`p2k-slip`,type:`button`,"aria-expanded":`false`},e(`svg`,{class:`p2k-slip-art`,viewBox:`0 0 44 34`,"aria-hidden":`true`},e(`path`,{class:`p2k-slip-paper`,d:`M4 6.5L35.5 3.5L40 27L8 30.5Z`}),e(`path`,{class:`p2k-slip-fold`,d:`M6.2 18.4L37.6 15.2`}),e(`rect`,{class:`p2k-slip-seal`,x:27,y:19,width:7,height:8.5,rx:.8,transform:`rotate(-6 30.5 23)`})),t(`span`,{class:`p2k-slip-text`},t(`span`,{class:`p2-eyebrow`},n.takeaway),t(`span`,{class:`p2k-slip-title`},a))),u=t(`div`,{class:`p2k-fold`},l),d=!1,f=e=>e.key===`Escape`&&d&&(e.preventDefault(),p(!1));addEventListener(`keydown`,f),i(()=>{removeEventListener(`keydown`,f),c.remove()});function p(e=!d){e!==d&&(d=e,c.hidden=!e,u.classList.toggle(`is-open`,e),l.setAttribute(`aria-expanded`,String(e)),e?(c.isConnected||document.body.append(c),s.querySelector(`.p2k-modal-cards`)?.scrollTo(0,0),s.querySelector(`.p2k-copy`)?.focus({preventScroll:!0})):(c.remove(),l.focus({preventScroll:!0})))}return l.addEventListener(`click`,()=>p()),u}export{h as i,c as n,g as r,s as t};