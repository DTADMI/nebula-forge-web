# Nebula Forge - Cross-Project Responsive & Mobile-First Patterns

> **Version**: 1.0.0 | **Date**: May 2026
> **Source**: Extracted from QuestHunt Web implementation patterns, cross-project design rules, and all project AGENTS.md
> **Scope**: All Nebula Forge Digital Studio products

---

## 1. Viewport & Metadata

| # | Rule | Source |
|---|------|--------|
| 1.1 | Always export `viewport` from root layout with `width: "device-width"`, `initialScale: 1`, `maximumScale: 5`, `userScalable: true` for accessibility. | QH layout.tsx |
| 1.2 | Export `themeColor` for both light and dark media queries. | QH layout.tsx |
| 1.3 | Export `icons` metadata with favicon variants (light/dark, SVG, apple). | QH layout.tsx |

## 2. Navbar Responsive Patterns

| # | Rule | Source |
|---|------|--------|
| 2.1 | **Cascading breakpoint strategy** for nav links: mobile hamburger (`< md`), compact icons+lbl (`md:flex lg:hidden xl:flex 2xl:hidden`), full text (`hidden lg:flex xl:hidden 2xl:flex`). | QH navbar.tsx |
| 2.2 | Mobile menu: must close on Escape key (`event.key === "Escape"`), outside click (`mousedown` listener on document), and have a visible close button inside the panel. | QH navbar.tsx |
| 2.3 | Mobile menu: must have `max-h-[85vh]` with `overflow-y-auto` to prevent cutoff on small screens. | QH navbar.tsx |
| 2.4 | Hamburger button must have `aria-expanded={isOpen}` and `aria-label="Toggle navigation"`. | QH navbar.tsx |
| 2.5 | Navbar: `fixed top-0` or `sticky top-0` with `z-50`, `bg-background/80 backdrop-blur-md`. | QH navbar.tsx |
| 2.6 | Desktop nav: `hidden md:flex` items with language switcher, theme toggle, and auth/CTA buttons. | QH navbar.tsx |
| 2.7 | Mobile menu: include language selector, theme toggle, and auth buttons inside the panel. | QH navbar.tsx |
| 2.8 | Logo: use actual image with `next/image` (not just icon+text), with responsive sizing via `hidden xl:flex` text, `w-12 h-12` icon always visible. | QH navbar.tsx |

## 3. Footer Responsive Patterns

| # | Rule | Source |
|---|------|--------|
| 3.1 | Use `grid-cols-2 md:grid-cols-4 lg:grid-cols-5` pattern for footer link columns. | QH footer.tsx |
| 3.2 | Brand column: `col-span-2 md:col-span-4 lg:col-span-1` for full width on mobile, side on desktop. | QH footer.tsx |
| 3.3 | Include social links with 44x44px tap targets, brand logo, address, and contact email. | QH footer.tsx |
| 3.4 | Bottom bar: `flex flex-col sm:flex-row` for copyright + made-with line. | QH footer.tsx |
| 3.5 | Use `container mx-auto px-4 py-12 sm:py-16` for consistent footer padding. | QH footer.tsx |

## 4. Hero Section Patterns

| # | Rule | Source |
|---|------|--------|
| 4.1 | Use `min-h-screen` with `pt-16` (navbar offset) and `flex items-center`. | QH hero.tsx |
| 4.2 | Responsive text: `text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-bold`. | QH hero.tsx |
| 4.3 | CTA buttons: `w-full` on mobile, `flex-col sm:flex-row` + `justify-center gap-4` on desktop. | QH hero.tsx |
| 4.4 | Background: radial gradients with brand colors, decorative blobs, no fixed-width constraints. | QH hero.tsx |
| 4.5 | Scroll indicator: `hidden sm:block` at bottom with `animate-bounce` arrow. | QH hero.tsx |
| 4.6 | Stats cards: float around logo on desktop (`hidden sm:block`), grid below hero on mobile (`lg:hidden`). | QH hero.tsx |

## 5. Section Layout Patterns

| # | Rule | Source |
|---|------|--------|
| 5.1 | Section padding: `py-20 sm:py-32` for major sections, `py-16 sm:py-20` for minor. | QH home sections |
| 5.2 | Section header: `text-center max-w-2xl mx-auto mb-12 sm:mb-16` with `text-3xl sm:text-4xl md:text-5xl` heading. | QH features.tsx |
| 5.3 | Feature cards grid: `grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8`. | QH features.tsx |
| 5.4 | Cards: `p-6 sm:p-8 rounded-2xl bg-card border hover:shadow-xl hover:-translate-y-1 transition-all`. | QH features.tsx |
| 5.5 | Values grid: `grid gap-8 sm:grid-cols-2 lg:grid-cols-4`. | QH, NFW |

## 6. CTA Section Patterns

| # | Rule | Source |
|---|------|--------|
| 6.1 | Full-width gradient background (`from-royal-green-dark via-royal-blue to-royal-orange`). | QH cta-section.tsx |
| 6.2 | Overlay blurs and decorative circles for depth. | QH cta-section.tsx |
| 6.3 | White text on gradient, `text-3xl sm:text-4xl md:text-5xl font-bold`. | QH cta-section.tsx |
| 6.4 | Buttons: `flex flex-col sm:flex-row justify-center gap-4`, white bg on gradient for primary. | QH cta-section.tsx |

## 7. Loading & Error States

| # | Rule | Source |
|---|------|--------|
| 7.1 | Every route segment must have a `loading.tsx` with themed spinner/skeleton. | QH pattern (41 files) |
| 7.2 | Every route segment must have an `error.tsx` with retry and home navigation. | QH pattern |
| 7.3 | Global `global-error.tsx` must provide a root fallback for catastrophic failures. | Cross-project |
| 7.4 | Loading spinner: centered, with `animate-spin rounded-full border-2 border-primary border-t-transparent`. | NFW root loading.tsx |
| 7.5 | Error pages: must offer "Go back home" + retry action. Not just retry. | Cross-project rule 9.5 |

## 8. General Spacing & Sizing Rules

| # | Rule | Source |
|---|------|--------|
| 8.1 | Use `container mx-auto px-4` pattern consistently across all sections. | QH convention |
| 8.2 | Max-width containers: `max-w-7xl` for wide pages, `max-w-4xl` for content pages, `max-w-5xl` for medium. | QH convention |
| 8.3 | No fixed pixel widths on containers - always use `max-w-*` or `w-full`. | Cross-project rule 3.2 |
| 8.4 | Tap targets: minimum 44x44px for primary interactions (implicit via `size="icon"` or `p-2` patterns). | Cross-project rule 11.8 |
| 8.5 | Inputs: full-width on mobile, flex-row on desktop. | QH convention |

## 9. Dark Mode Patterns

| # | Rule | Source |
|---|------|--------|
| 9.1 | Default to dark theme (`defaultTheme="dark"`) for immersive feeling consistent with gaming portfolio. | QH layout.tsx |
| 9.2 | Theme toggle: show Sun icon when dark, Moon icon when light, with `suppressHydrationWarning`. | QH navbar.tsx |
| 9.3 | Every custom surface needs explicit `.dark` CSS variable overrides. | Cross-project rule 1.2 |

## 10. use-mobile Hook

```typescript
// From: quest-hunt-web/components/ui/use-mobile.tsx
const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
```

This hook is generalizable to all NF projects. Drop into `components/ui/use-mobile.tsx`.

## 11. Feature Flag Gating Patterns

| # | Rule | Source |
|---|------|--------|
| 11.1 | Nav links must check feature flags before rendering (`!link.flag || check(link.flag)`). | QH navbar.tsx, NFW navbar.tsx |
| 11.2 | Feature flags determine page visibility and nav link presence in sync. | Cross-project |
| 11.3 | Use `useFeatureFlags()` client hook with `loading` state to avoid flash of incorrect content. | NFW use-feature-flags.ts |

## Maintenance

When a new responsive or mobile-first pattern is established in one project:
1. Add it to this document with source reference.
2. Update the section number table at top.
3. Verify against `docs/design/cross-project-design-rules.md`.
