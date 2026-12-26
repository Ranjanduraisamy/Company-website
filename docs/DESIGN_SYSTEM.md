# GRT Containers: design specification

Implementation-ready spec for rebuilding in Figma. **No Figma file has been created.** The source of truth is `src/styles/global.css`.

## Frames
| Frame | Size | Grid | Side margin | Gutter |
|---|---|---|---|---|
| Desktop | 1440 × 1024 | 12 columns, max 1320 | 72 (32 below 1180) | 24 |
| Tablet | 768 × 1024 | 12 columns, mostly stacked | 32 | 24 |
| Mobile | 390 × 844 | 1 column | 18 | 14 |

## Colour styles
| Name | Value | Use |
|---|---|---|
| bg | #101418 | Page |
| bg2 | #202930 | Secondary bands |
| surface | #29343B | Cards |
| accent | #F36B32 | Primary button, indicators, one headline phrase |
| text | #FFFFFF | Headings, body emphasis |
| muted | #AAB4BA | Body |
| metal | #D5D9D9 | Highlights, circle borders |
| steel | #82949C | Input borders, cool light |

## Type
Headings: Space Grotesk. Body: Inter.
| Style | Size | Weight |
|---|---|---|
| H1 (italic, uppercase) | 40–74 fluid | 700 |
| H2 (uppercase) | 30–50 fluid | 700 |
| H3 | 18 | 600 |
| Body | 16 / 1.65 | 400 |
| Small | 14 | 400–600 |

## Spacing, shape, depth
Spacing steps: 8, 12, 16, 24, 32, 48, 56, 72–128 (section padding).
Radius: 8 controls, 10 cards, 14 navigation, full circle for arrows and hero circles.
Borders: 1px rgba(213,217,217,.14); strong .34.
Shadow: 0 24 60 rgba(0,0,0,.45). Edge light: inset top white 8%, inset left orange 28%.
Blur: 10 (nav at rest, hero circles), 18 with 140% saturation (panels).

## Components and states
| Component | Variants and states |
|---|---|
| Navigation | Rest (34% fill) · Scrolled (80% fill, strong border) · Products menu open · Mobile menu open · Active link with orange underline |
| Button | Primary · Glass · Outline · Small. Hover: lighter fill or orange border, magnetic offset up to 4px. Focus: 3px orange ring |
| Glass panel | Stage panel · Form panel · Industry caption |
| Product card | Rest · Hover (tilt up to 4°, image scale 1.06, orange border) |
| Image panel | Photo · 3D render fallback |
| Section heading | Single · Split (heading left, text and arrows right) |
| Form field | Rest · Focus · Error (message below) · Success status |
| Footer | Desktop 4 columns · Mobile 2 columns |

## Motion
| Moment | Behaviour |
|---|---|
| Hero | 420vh section, pinned. Scroll damped (~110ms). |
| 0–14% | Headline and three-quarter view |
| 14–34% | Turn to the side wall; headline leaves |
| 34–56% | Turn to the rear; doors open and close |
| 56–86% | Continue to the front wall |
| 18–82% | Three circles move from a row into a triangle |
| Manufacturing photo | Parallax ±8% |
| Section headings | Fade and rise 24px, once, 0.5s |
| Page change | Fade, 0.45s |
| Reduced motion | No 3D download; still render and a fixed triangle |

Scroll and parallax use Framer Motion and a small custom loop. GSAP is not used.
