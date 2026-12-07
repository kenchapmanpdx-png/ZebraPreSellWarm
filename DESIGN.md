# DESIGN.md - ZebraThrive (wellnessforzebras.com)

Million-Dollar Website Playbook v10.1. Branch `design/playbook-elevation-2026-12-06`. Scope: global system (tokens, type, buttons, header, footer, floating CTA, motion flag) + homepage sections. Other pages inherit the global system only.

## Seed

```
seed:
  project_type:   Regulated (dietary supplement, health-adjacent audience) with brand storytelling. Motion row: Minimal (file 01 §29)
  tone:           organic / warm editorial, conservative
  display_font:   Playfair Display Variable (inherited, see exceptions)
  body_font:      Montserrat Variable (inherited)
  mono_accent:    none
  dominant_hex:   #0F2A22 forest (authority: header-on-scroll ink, footer, dark band)
  accent_hex:     #A4613A copper (primary CTA fill only)
  neutral_base:   warm greige, 5 tones: #F2F0EA / #EBE8E1 / #DED9D0 / #5D5752 / #3D3733
  grid_system:    editorial asymmetry, 12 col, split hero
  motion_easing:  --ease-decelerate cubic-bezier(0, 0, 0.2, 1)
  motion_moment:  hero load sequence: headline lines, sub and form rise in (opacity from 0.1, never 0), photo opens inside its frame; <=1.3s, CSS only
  texture:        grain 4% multiply, fixed, over fixed chrome (z 390), pointer-events none
  color_strategy: restrained (copper <=10% of surface)
  variance:       5
  motion_level:   7 (owner request 2026-12-06: more motion; all of it behind the footer switch and tier C)
  density:        4
  motion_exempt_zones:
    - hero form, its error and benefit list
    - all ingredient, dose, interaction and safety copy (CollagenScience pathway cards, FAQ answers, ProductGrid rows)
    - "By the numbers" ledger (trust figures: no count-up, D29)
    - Exclusions list
    - footer DSHEA disclaimer
    - hero H1 and product image (LCP candidates)
  device_tier_floor: C
  stage:          staging (Vercel preview)
  eyebrow:        off. One kicker kept as a brand device: none on homepage sections
  signature_scroll:
    - ViciousCycle pinned scrub (existing, kept; desktop only; 300% peak pin)
    - Zebra statement word reveal (41.3.2 adapted: CSS view-timeline, unpinned, opacity only)
  supporting_scroll:
    - founder photo clip reveal + in-frame drift (41.3.14 wipe + drift; ±7% at scale 1.16, guide F-14)
    - founder quote card floats at its own scroll speed (desktop)
    - hero photo drifts + zooms as the hero scrolls away (after LCP)
  reveals:          [data-reveal] scroll reveals site-wide on the homepage (useReveal): hidden only by JS, only below the fold; no stagger on phones
  extras:           magnetic hero CTA (fine pointer), card hover lift, count-up on the numbers ledger (owner call; exception to D29)
  device_tiers:     motion-pref.js sets data-tier a/b/c from cores + memory; tier c = static page
```

## Inherited (§19.8)

```
inherited:
  source:        live site wellnessforzebras.com + repo main @ ed6f4ca, sampled 2026-12-06
  keep:          Z mark + two-tone wordmark (Zebra ink / Thrive copper) ·
                 #0F2A22 forest -> authority surfaces, header ink ·
                 #A4613A copper -> primary CTA fill (white label 4.83:1) ·
                 #B36B4D clay -> display italic accent, large text only (3.35:1 on #EBE8E1, large-text pass) ·
                 #8F5238 deep clay -> small accent text and links (5.00:1) ·
                 #EBE8E1 / #F2F0EA greige -> page / alternate surface ·
                 italic second line in headings (brand device) ·
                 headline "Daily Nutrients, Built for Sensitive Systems" · rotating "Wellness for the ..." line ·
                 Ken + Ava photo, bottle photo (no regrade)
  substitute:    none (fonts are self-hosted @fontsource, OFL)
  exceptions:
    - Playfair Display: reflex-reject list (§19.5) -> inherited brand face
    - #EBE8E1 / #F2F0EA: in cream band (OKLCH L 0.931 / 0.955, C 0.010 / 0.008, H 88 / 92) -> brand-derived, recorded
    - italic serif display line (#17) -> inherited brand device
    - hero sub = 43-word BLUF (SEO/GEO handbook: brand + what it is in first 60 words) vs §1 sub <=20 words
  replace_asked: none
```

## Tokens (client/src/index.css :root)

| Token | Value | Job |
|---|---|---|
| --zt-bg | #EBE8E1 | page |
| --zt-bg-2 | #F2F0EA | alternate section |
| --zt-surface | #FBF9F5 | raised surface (no pure #fff) |
| --zt-ink | #3D3733 | headings |
| --zt-ink-2 | #5D5752 | body (5.82:1) |
| --zt-ink-muted | #6B655F | secondary text (4.70:1) |
| --zt-clay | #B36B4D | large accent text only |
| --zt-clay-text | #8F5238 | small accent text, links |
| --zt-cta / -hover / -active | #A4613A / #8E5433 / #744428 | primary CTA |
| --zt-forest | #0F2A22 | dark surfaces |
| --zt-line / -2 / -control | ink at 0.12 / 0.20 / 0.55 | hairline / divider / control edge |
| --zt-shadow-sm/md/lg | 2-3 layers, ink-hue tinted | elevation |
| --zt-shadow-cta / -hover | 3 layers, copper tinted | primary button |
| --ease | cubic-bezier(0, 0, 0.2, 1) | all time-based motion |
| --dur-fast / -base / -slow | 200 / 300 / 700ms | hover / state / entrance |
| --radius-sm / card / media / pill | 8 / 16 / 24 / 9999px | shape scale |
| --z-raised / nav / toast / grain | 10 / 100 / 300 / 390 | stacking (grain over chrome, seed option §36.1, 4% multiply) |

Type: --zt-h1 clamp(2.5rem, 3.2vw + 1.25rem, 5rem), below 700px clamp(1.875rem, 7.7vw, 2.5rem) · --zt-h2 clamp(2rem, 2.4vw + 1.1rem, 3.5rem) · --zt-h3 clamp(1.25rem, 0.8vw + 1rem, 1.625rem). Tracking -0.03 / -0.025 / -0.015em. `text-wrap: balance` on h1-h3, `pretty` on p. Body 16px min on phones.

## Buttons

- `.btn-primary`: copper fill, white label, pill, min-height 48px, 3-layer copper shadow, hover darker + translateY(-1px) (fine pointer only), active scale .98, disabled = surface fill + muted label.
- `.btn-secondary`: forest outline, forest label; hover forest fill + cream label.
- Size modifier `.btn-sm` (nav only, min-height 44px).

## Motion flag

- `client/public/js/motion-pref.js` (sync, head) sets `<html data-motion="full|reduce">` from localStorage `zt-motion` else OS setting, before first paint.
- CSS motion only under `html[data-motion="full"]`. No JS = no attribute = static page.
- Footer control: Follow system / Reduce / Full (aria-pressed), fires `motion-pref-change`.
- React: `useMotionOK()` drives framer `MotionConfig` and the GSAP gate in ViciousCycle.

## Audience note

POTS / hEDS / MCAS visitors report dizziness and motion sensitivity at higher rates than average (SPECULATIVE as a population figure; no source checked here). Owner chose more motion (2026-12-06). Kept: no 3D tilt, no infinite loops, a site-level motion switch (Follow system / Reduce / Full).
