# Third-party skills

These Claude skills were copied from public GitHub repositories after a manual review (no hidden instructions,
no credential access, network use limited to documentation links). Keep the licences and attribution below.

| Skill(s) | Source | Commit | Licence |
|---|---|---|---|
| web-quality-audit, performance, core-web-vitals, seo, accessibility, best-practices | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | afa8da9 | MIT (Addy Osmani) |
| accessibility-testing | [KreerC/ACCESSIBILITY.md](https://github.com/KreerC/ACCESSIBILITY.md) | 2bf8ddc | MIT (conesible.de) |
| unslop | [heydamir/unslop](https://github.com/heydamir/unslop) | 8091f22 | CC BY 4.0 (Damir Sokolovsky). Its scripts launch a local Chrome/ffmpeg only when you ask for a page snapshot or video. |
| jats-xml-conversion, citation-verification, image-integrity, statistical-review, prisma-compliance, credit-taxonomy | [edithatogo/scholarly-publishing-agents](https://github.com/edithatogo/scholarly-publishing-agents) | ddee062 | MIT (Dylan A. Mordaunt). Frontmatter added for Claude skill format; text unchanged. |
| ui-ux-pro-max, design-system, brand, banner-design, ui-styling | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 7a2be25 | MIT (Next Level Builder). ui-styling bundles open-licensed fonts with their licence files. |
| web-design-guidelines, vercel-composition-patterns, vercel-react-view-transitions, vercel-react-best-practices | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 5a37a63 | MIT (Vercel). Three folders renamed to match their skill names. |
| extract-design-md, taste-design | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | 7a82e1b | Apache-2.0 (Google LLC). Modified: extract-design-md's name changed from `stitch::extract-design-md` to a valid skill name. Google Stitch is optional for both. |
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-react, gsap-frameworks, gsap-performance, gsap-utils | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | aed9cfd | MIT (GreenSock) |
| webapp-testing | [anthropics/skills](https://github.com/anthropics/skills) | c82f95b | Apache-2.0 (Anthropic) |
| brainstorming, writing-plans, test-driven-development, systematic-debugging, verification-before-completion | [obra/superpowers](https://github.com/obra/superpowers) | 22f0b46 | MIT (Jesse Vincent). Some mention other Superpowers skills (executing-plans, subagent-driven-development) that are not installed; skip those steps. |
| frontend-design | [anthropics/skills](https://github.com/anthropics/skills) | c82f95b | Apache-2.0 (Anthropic), LICENSE.txt in folder. Its "aesthetic risk" advice yields to DESIGN.md and CLAUDE.md here. |
| critique-typography, critique-composition | [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills) (visual-critique) | 42241ae | MIT (MC Dean) |
| requesting-code-review, receiving-code-review, finishing-a-development-branch | [obra/superpowers](https://github.com/obra/superpowers) | 22f0b46 | MIT (Jesse Vincent). Push, merge and discard steps run only after the owner confirms. |
| publish-article | This repository | — | Same as repository |

Review date: 10 Dec 2026 for the first ten rows, 11 Dec 2026 for frontend-design, the critique skills and the three code-review/branch skills (patterns scanned: pipe-to-shell installers, obfuscated code, reverse shells, hidden Unicode, prompt-injection phrases).

To update a skill, re-clone its source, review the diff, and replace the folder.
