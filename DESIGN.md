# Growthoton landing page: design notes

## Brief
Marketplace that connects homeowners and project owners with local trade professionals, and sells
digital marketing to those trades. The landing page has two jobs: get homeowners searching, and get
trade businesses listing.

## Concept card
- Idea: Growthoton is the site measure before a project starts. The page borrows the tools of a job
  site: tape measure, blueprint, dimension lines.
- Metaphor: a tape measure and a blueprint sheet.
- Signature: a yellow tape-measure band under the hero that runs continuously with trade names printed
  on it, and speeds up with scroll velocity.
- Emotion: practical, trustworthy, built by people who know the trade.
- Motion verb: slide out like a tape, settle like a level.
- Screenshot: the hero headline over plaster ground with the yellow tape running under it.

## Palette
| Role | Hex |
|---|---|
| Ground (plaster) | `#F6F4EF` |
| Paper | `#FFFFFF` |
| Ink | `#101826` |
| Muted | `#5A6372` |
| Line | `#E3DED3` |
| Blueprint navy | `#0B2140` |
| Brand blue (CTA, matches header) | `#0A58CA` |
| Tape yellow (signature only) | `#F5B82E` |

## Type
- Display: Archivo (Google, variable width), weight 700, width 110, negative tracking per size.
- Body/UI: Inter (existing site font).

## Shape and motion
- Cards 14px radius, buttons fully rounded (matches header pills).
- Reveal: 18px rise + fade, 700ms, `cubic-bezier(.2,.7,.2,1)`, 60ms stagger. Off under reduced motion.
- Idle motion: the tape band. Paused under reduced motion.

## Sections (each a different layout family)
1. Hero: asymmetric split, headline + work-order search left, annotated photo right.
2. Tape band: full-bleed marquee (signature).
3. Trades index: sticky spec sheet left, interactive list right.
4. How it works: navy blueprint sheet, three steps on a dimension line.
5. Two sides: homeowner panel and business panel, full-height photos.
6. Marketing: bento, one large image tile plus four service tiles.
7. Closing CTA: yellow tape block with two actions.
