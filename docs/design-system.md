# Design System

Reference for the "winning" design system — a dark, navy-blue aesthetic inspired by the DeepSeek V3 visual language. All values map to CSS custom properties consumed by Tailwind via `tailwind.config.ts`.

---

## Colour Tokens

Cool navy palette. No gradients — backgrounds are flat solid colours.

| Token | RGB Triplet | Hex | Usage |
|---|---|---|---|
| `--color-page` | `8 8 20` | `#080814` | Page background |
| `--color-foreground` | `235 235 245` | `#ebebf5` | Primary text, headings |
| `--color-secondary` | `160 163 180` | `#a0a3b4` | Body text, descriptions |
| `--color-muted` | `100 103 120` | `#646778` | Eyebrow labels, captions, placeholders |
| `--color-border` | `28 28 48` | `#1c1c30` | Dividers, card/control borders |
| `--color-surface` | `14 14 28` | `#0e0e1c` | Card/panel backgrounds |
| `--color-surface-alt` | `24 24 42` | `#18182a` | Hover surfaces, alternate rows, accordions |
| `--color-accent` | `75 110 245` | `#4b6ef5` | Primary actions, active indicators, chart bars |
| `--color-accent-foreground` | `255 255 255` | `#ffffff` | Text on accent backgrounds |
| `--color-success` | `52 211 153` | `#34d399` | Positive states |
| `--color-success-foreground` | `240 253 244` | `#f0fdf4` | Text on success backgrounds |
| `--color-danger` | `248 113 113` | `#f87171` | Error states, destructive actions |
| `--color-danger-foreground` | `254 226 226` | `#fee2e2` | Text on danger backgrounds |

### Tailwind class mapping

Use semantic names only — raw hex and Tailwind colour-scale utilities are banned by lint.

```
bg-page  bg-surface  bg-surfaceAlt  bg-accent  bg-danger  bg-success
text-foreground  text-secondary  text-muted  text-accent  text-accentForeground
border-border  border-surfaceAlt
```

---

## Typography

### Font stack

| Role | Family | Weight range | Token |
|---|---|---|---|
| Primary (sans) | `Inter`, `system-ui`, `sans-serif` | 400 – 700 | `font-family` on `:root` |
| Emphasis (serif) | `Playfair Display`, `Georgia`, `serif` | 400 italic | `.font-display` utility |

The design uses **serif italic** for select emphasis words inside headings (e.g. *"Future"*, *"competition"*, *"unstoppable"*, *"innovator"*). The rest of the heading stays in the primary sans-serif.

### Type scale

| Name | Class | Size | Weight | Tracking |
|---|---|---|---|---|
| Display | `text-5xl` / `text-6xl` | 3rem / 3.75rem | 500 | -0.02em |
| Heading 1 | `text-4xl` | 2.25rem | 500 | -0.015em |
| Heading 2 | `text-3xl` | 1.875rem | 500 | -0.01em |
| Heading 3 | `text-2xl` | 1.5rem | 500 | normal |
| Body | `text-base` | 1rem | 400 | normal |
| Small | `text-sm` | 0.875rem | 400 | normal |
| Eyebrow | `text-xs` | 0.75rem | 500 | 0.08em (`tracking-widest`) |

### Eyebrow pattern

Section eyebrows are uppercase, muted, wide-tracked small text enclosed in a decorative marker:

```html
<p class="text-xs font-medium uppercase tracking-widest text-muted">
  : Advantages :
</p>
```

### Emphasis words in headings

Wrap emphasis words in a `<em>` with the serif italic class:

```html
<h2 class="text-4xl font-medium text-foreground">
  Outsmart the <em class="font-display not-italic">competition</em>
</h2>
```

The `font-display` utility should be defined in Tailwind config pointing to the serif family. The words render in serif italic while the rest of the heading stays sans-serif medium.

---

## Spacing

The scale and semantic tokens remain unchanged — they align well with the reference design's generous whitespace.

| Token | Value | Usage |
|---|---|---|
| `--space-2xs` | 0.25rem (4px) | Tight icon gaps |
| `--space-xs` | 0.5rem (8px) | Inline element gaps, eyebrow-to-title |
| `--space-sm` | 0.75rem (12px) | Stack gaps within cards |
| `--space-md` | 1rem (16px) | Default control/content gap |
| `--space-lg` | 1.5rem (24px) | Card internal sections |
| `--space-xl` | 2rem (32px) | Between content groups |
| `--space-2xl` | 2.5rem (40px) | Major section headings to content |
| `--space-page-x` | 1.5rem (24px) | Horizontal page gutter |
| `--space-page-y` | 2.5rem (40px) | Vertical page gutter |
| `--space-section` | 5rem (80px) | Vertical gap between major sections |
| `--space-card` | 1.5rem (24px) | Card internal padding |
| `--space-control-x` | 1rem (16px) | Button/input horizontal padding |
| `--space-control-y` | 0.5rem (8px) | Button/input vertical padding |

**Change from current:** `--space-section` increases from `3rem` to `5rem` to match the design's generous vertical rhythm between sections.

---

## Border Radius

The reference design uses **restrained rounding** — controls and panels are not heavily rounded.

| Token | Value | Usage |
|---|---|---|
| `--radius-control` | 0.5rem (8px) | Buttons, inputs, accordion triggers |
| `--radius-panel` | 0.75rem (12px) | Cards, panels, feature blocks |
| `--radius-dialog` | 1rem (16px) | Modal dialogs |
| `--radius-pill` | 9999px | Search bar, pill badges, tags |

**Change from current:** All radius values decrease for a more subtle, editorial feel. Current system uses much larger values (0.875rem control, 1.5rem panel, 1.75rem dialog).

---

## Shadows

The design is largely flat — elevation is communicated through border contrast and background differences rather than heavy drop shadows.

| Token | Value | Usage |
|---|---|---|
| `--shadow-surface` | `0 1px 2px rgb(0 0 0 / 0.2), 0 4px 16px rgb(0 0 0 / 0.15)` | Cards, panels |
| `--shadow-overlay` | `0 8px 32px rgb(0 0 0 / 0.4)` | Modals, dropdowns, popovers |

**Change from current:** Significantly reduced shadow intensity. The design communicates depth through colour (surface vs page) not box-shadow.

---

## Components

All components use CVA for variants, `cn()` for class merging, Radix primitives for behaviour, and Phosphor Icons for iconography.

### Button

Three variants, two sizes. Matches existing `button.tsx` architecture.

| Variant | Background | Text | Border | Hover |
|---|---|---|---|---|
| `primary` | `bg-accent` | `text-accentForeground` | none | `bg-accent/85` |
| `secondary` | `bg-transparent` | `text-foreground` | `border-border` | `border-secondary/40` |
| `ghost` | `bg-transparent` | `text-secondary` | none | `text-foreground bg-surface` |

- Arrow suffix pattern: The reference design uses `"Label →"` text on link-style buttons. Use the `ghost` variant with a trailing `ArrowRight` Phosphor icon.
- Focus ring: `ring-2 ring-accent/40 ring-offset-2 ring-offset-page`

```tsx
// Filled CTA
<Button variant="primary">Start now</Button>

// Outlined action
<Button variant="secondary">
  Try out <ArrowRight size={16} className="ml-space-xs" />
</Button>

// Text link with arrow
<Button variant="ghost">
  Get API access <ArrowRight size={16} className="ml-space-xs" />
</Button>
```

### Panel

Card container. Matches existing `panel.tsx` architecture.

```
rounded-panel border border-border bg-surface p-space-card shadow-surface
```

- **Eyebrow:** `text-xs font-medium uppercase tracking-widest text-muted`
- **Title:** `text-2xl font-medium text-foreground` with optional serif-italic emphasis words
- **Body slot:** `text-secondary` default colour

### Dialog

Modal overlay. Matches existing `dialog.tsx` architecture.

- **Overlay:** `bg-page/80 backdrop-blur-sm`
- **Content:** `rounded-dialog border border-border bg-surface p-space-card shadow-overlay`
- **Close button:** `rounded-control border border-border` with Phosphor `X` icon

### Accordion (new pattern)

Visible in the "Advantages" section — expandable items with `+` toggle.

```
Container: border-t border-border (top border as separator)
Trigger row: py-space-lg flex items-center justify-between text-foreground font-medium
Icon: Plus/Minus from @phosphor-icons/react, size 20, text-secondary
Content: pb-space-lg text-secondary
```

- Each item is separated by a top border, no background change
- Open state swaps `Plus` to `Minus`
- Use `@radix-ui/react-accordion` for behaviour

### Feature Grid (layout pattern)

The "What makes V3 unstoppable" section uses a 4-column grid of feature cards.

```
Grid: grid grid-cols-1 gap-space-lg sm:grid-cols-2 lg:grid-cols-4
Card: (no Panel wrapper — lighter treatment)
  Title: text-base font-medium text-foreground
  Body: text-sm text-secondary mt-space-xs
```

### Section (layout pattern)

Every major content section follows this structure:

```html
<section class="py-space-section">
  <p class="text-xs font-medium uppercase tracking-widest text-muted">
    : Eyebrow :
  </p>
  <h2 class="mt-space-sm text-4xl font-medium text-foreground">
    Heading with <em class="font-display not-italic">emphasis</em>
  </h2>
  <p class="mt-space-md max-w-2xl text-secondary">
    Description paragraph.
  </p>
  <div class="mt-space-2xl">
    <!-- Section content -->
  </div>
</section>
```

### Nav (new pattern)

Minimal top navigation bar.

```
Container: fixed top-0 inset-x-0 z-50 border-b border-border bg-page/80 backdrop-blur-sm
Inner: mx-auto max-w-6xl flex items-center justify-between px-space-page-x h-16
Logo: left-aligned icon/wordmark
Links: gap-space-xl text-sm text-secondary hover:text-foreground transition
Actions: right-aligned, icon buttons or avatar
```

### Footer (new pattern)

Multi-column link footer.

```
Container: border-t border-border pt-space-section pb-space-page-y
Grid: grid grid-cols-2 gap-space-xl sm:grid-cols-4
Column heading: text-sm font-medium text-foreground mb-space-md
Column links: text-sm text-secondary hover:text-foreground transition, gap-space-sm between items
Bottom bar: mt-space-section flex items-center justify-between text-xs text-muted
```

---

## Summary of Changes from Current System

| Area | Current | Proposed |
|---|---|---|
| Colour palette | Warm stone/amber | Cool navy/blue |
| Accent | Amber `251 191 36` | Blue `75 110 245` |
| Page background | Warm black `12 10 9` | Navy `8 8 20` |
| Surfaces | Warm grays | Navy-tinted darks |
| Border radius (control) | 0.875rem | 0.5rem |
| Border radius (panel) | 1.5rem | 0.75rem |
| Border radius (dialog) | 1.75rem | 1rem |
| Section spacing | 3rem | 5rem |
| Shadows | Heavy | Subtle |
| Font | Space Grotesk | Inter + Playfair Display |
| Body background | Radial gradient | Flat solid |
| New patterns | — | Accordion, Nav, Footer, Section, Feature Grid |
