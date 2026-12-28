# Anti-patterns: what makes this site look generated

Check every page against this list before calling it done. The look uses a black page, glass and light on purpose; the items below are the ways that turns into a template.

## Layout and components

- Panels with different corners, shadows or border colors. One panel style: `--color-panel`, 1px `--color-line-strong`, 12px corners.
- Drop shadows, glass panels or blur in CSS. The glass is in the pictures.
- Glowing borders, neon outlines, or any glow in CSS. The soft edge behind a label on a model, or around a table of marks, has the color of the ground, so it is no glow.
- A second pattern on the ground, or a stronger one: dots, crosses, grid paper, noise. The empty plates (ADR P-25) are the only one, and most of a page stays plain. Dots and crosses were tried, and they read as marks of the tool table and the timeline.
- The pattern of the ground in a table or a chart of marks. A faint plate reads as one more mark, so those stand on the plain color.
- A bento grid of feature tiles, or sections that all repeat "heading, paragraph, three cards".
- A "tech stack" wall of logo icons, or icon packs (Lucide, Heroicons). The only icons are the moon and the sun on the toggle, and the pause and play signs beside the words of the film button.
- Skill bars, language meters or percentages that are not in `content/claims.json`.
- Parts of the two layouts mixed on one page (see the table in `SKILL.md`).
- A border around text that cannot be clicked. It looks like one more button. A status such as "Superseded" is a word, not a tag.
- Two things filled with the color of the text on one screen. That is the look of the main button. A chosen filter has a grey ground and a line.
- Text that starts at a third or fourth place from the left. A case study has two: labels, and what they belong to.
- A row of numbers larger than the title they belong to. The rebuilt case studies are the exception: there the row is the picture of its part.
- A number that already stands in the picture above it. The chart under the fall is the exception, because it is the version for everybody who skips the scene or sees only the still.
- A cover that does not say what its picture is made of.

## Pictures, 3D and charts

- A picture with nothing behind it: floating shapes, particles, globes, blobs, a turning logo, a device mockup, stock video. Every object is a thing in the data.
- Light on something that did not pass, or something that passed left dark. Light means yes, so count the lit parts against the data.
- Text or numbers drawn into a picture. Labels are HTML.
- Text on a picture without a check of its contrast on the worst spot, also while the clip runs.
- More than one clip on a page, a clip that cannot be paused, or one that starts under reduced motion or with Save-Data.
- 3D where people compare values: bars, pies or axes in perspective. Those are flat charts.
- A live model that loops, turns by itself or takes over scrolling. On the home page the scroll position turns it by a few degrees, no more (ADR P-24). One scene on the whole site is moved by scrolling, the fall in the GTM Engine case study.
- A second scene that follows the scroll position, one without a link past it, or one that changes the speed of the page.
- A still that names a number which is not lit in it. At rest the fall says 23, not 377.
- A picture that covers the title on its way from one page to the next.
- A chart whose values cannot be read without its colors, or a mark without a number or name beside it.
- Bars over time on a line of their own, or far from their dates: they read as skill bars. The dates stand in text, and the months right under them (`Timeline`).
- A part of a model that stands out for no reason the page gives.
- Parts of a model that step back so far that their names cannot be read.

## Type and copy chrome

- Monospace for anything but IDs and code.
- Capitals, typed or made by CSS. Labels are sentence case.
- Bold. Titles are large and light, labels are 500.
- A gradient, italic or third color on part of a headline.
- Middle dots as separators ("2026 · n8n · Clay"), spaced long dashes, "→" appended to links or buttons, emoji.
- Typewriter effects, rotating job titles, "Hi, I'm Mohamed".
- Words: passionate, seamless, cutting-edge, leverage, unlock, empower, journey, innovative, robust (unless it is a measured claim), "I'm a ... who loves ...".

## Color

- A third accent (purple, pink, blue buttons).
- Green for something that passed no check: a link, a heading, a tool, a month, a row under the pointer. The main button under the pointer is the one exception.
- Amber for anything but the person: a status, my availability, decoration.
- Gradients on buttons, text or panels. The only ones in CSS are fades in the color of the ground: under text and the header where they stand on a picture, at the edge of a picture, and where the pattern of the ground begins.

## Motion

- Anything outside the rules (ADR P-23 and P-24): parallax, cursor followers, magnetic buttons, marquees, count-up animations, things that lift under the pointer.
- Text that is hidden, moved or blurred until the reader scrolls to it. On the home page text is lit from the quiet color, which can be read, and that is all.
- A title or a mark that can rest half lit. A gray square in a table reads as "partly".
- A page that is empty until a script runs, or that fades in on the first visit (the headline paints first).
- Anything that keeps moving under `prefers-reduced-motion: reduce`.

## Content

- Numbers without a claim ID, rounded or inflated numbers ("90%+", "thousands").
- Testimonials that are not real and attributed.
- Screenshots containing other companies' data or names of real prospects.
- A sentence that names a color or a place ("the green one", "on the left") after the picture has changed.

## Self-check questions

1. If I swap the name and the content, would this page work for any developer? If yes, the content is not doing the work. Make the numbers, decisions and failure stories carry the page.
2. Where is the one bold thing on this screen? On the home page it is the run, in a project it is that project's picture. If something else competes with it, quiet it.
3. Is everything green something that passed, and everything amber the person?
4. Can I say what every object in the picture stands for, and where its number comes from? If not, it is decoration.
