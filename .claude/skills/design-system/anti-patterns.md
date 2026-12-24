# Anti-patterns: what makes this site look generated

Check every page against this list before calling it done. The console style uses a dark palette, fine lines and 3D models on purpose; the items below are the ways that style turns into a template.

## Layout and components

- Panels with different radii, shadows or border colors. One panel style: `--color-panel`, 1px `--color-line-strong`, 3px radius.
- Drop shadows, glassmorphism or blur anywhere except the sticky nav.
- Glowing borders or neon outlines. The only glow is the review ring in the sieve.
- A bento grid of feature tiles, or sections that all repeat "heading, paragraph, three cards".
- A "tech stack" wall of logo icons, or icon packs (Lucide, Heroicons). The only icons are the inline moon and sun on the theme toggle.
- Pill-shaped buttons or chips (radius stays 3px).
- Skill bars, language meters or percentages that are not in `content/claims.json`.
- Parts of the two layouts mixed on one page (see the table in `SKILL.md`).
- A border around text that cannot be clicked. It looks like one more button.
- Text that starts at a third or fourth place from the left. A case study has two: labels, and what they belong to.
- A row of numbers larger than the title they belong to, or a number that already stands in the model above it.

## 3D and charts

- 3D with nothing behind it: floating shapes, particles, globes, blobs, a turning logo, a device mockup. Every object in a model is a thing in the data.
- 3D where people compare values: bars, pies or axes in perspective. Those are flat charts.
- A model that loops, turns by itself, follows the scroll position or takes over scrolling.
- Glass, chrome, neon edges or bloom. Surfaces are matt.
- Text or numbers drawn into a picture. Labels are HTML.
- A chart whose values cannot be read without its colors, or a mark without a number or name beside it.
- Bars over time on a line of their own, or far from their dates: they read as skill bars. The dates stand in text, and the months right under them (`Timeline`).
- A part of a model that stands out for no reason the page gives.
- Parts of a model that step back so far that their names cannot be read.

## Type and copy chrome

- Monospace for paragraphs. On a rebuilt page, monospace for anything but IDs and code.
- Capitals typed into the source. Tags are uppercased by CSS; the text stays sentence case.
- A gradient, italic or third color on part of a headline.
- Middle dots as separators ("2026 · n8n · Clay"), spaced long dashes, "→" appended to links or buttons, emoji.
- Typewriter effects, rotating job titles, "Hi, I'm Mohamed".
- Words: passionate, seamless, cutting-edge, leverage, unlock, empower, journey, innovative, robust (unless it is a measured claim), "I'm a ... who loves ...".

## Color

- A third accent (purple, pink, blue buttons). Cyan is data and links, amber is status and the human step.
- Amber used as decoration, or cyan used for status.
- Gradients on buttons, text or panels. The ambient light behind the page is the only gradient.
- Light-palette accents copied from the reference page without the contrast adjustment (see `tokens.md`).

## Motion

- Motion beyond the list in `tokens.md`: parallax, cursor followers, magnetic buttons, marquees, count-up animations, text that appears on scroll.
- A page that is empty until a script runs, or that fades in on the first visit (the headline paints first).
- Anything that keeps moving under `prefers-reduced-motion: reduce`.

## Content

- Numbers without a claim ID, rounded or inflated numbers ("90%+", "thousands").
- Testimonials that are not real and attributed.
- Screenshots containing other companies' data or names of real prospects.

## Self-check questions

1. If I swap the name and the content, would this page work for any developer? If yes, the content is not doing the work. Make the numbers, decisions and failure stories carry the page.
2. Where is the one bold thing on this screen? On the home page it is the run in the hero, in a project it is that project's model. If something else competes with it, quiet it.
3. Is every amber element a status or a human decision?
4. Can I say what every object in the picture stands for, and where its number comes from? If not, it is decoration.
