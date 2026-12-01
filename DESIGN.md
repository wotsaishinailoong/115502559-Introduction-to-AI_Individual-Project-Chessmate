---
version: alpha
name: Chessmate study desk
description: A quiet, board-first chess practice workspace in Traditional Chinese.
colors:
  primary: "#24584c"
  ink: "#203a32"
  muted: "#596d62"
  background: "#eef2ef"
  surface: "#ffffff"
  soft: "#e5ede6"
  border: "#d5dfd7"
  accent: "#805d25"
  danger: "#a13d34"
  focus: "#276f88"
typography:
  body:
    fontFamily: '"PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif'
    fontSize: "14px"
    lineHeight: "1.7"
  display:
    fontFamily: '"Iowan Old Style", "Noto Serif TC", "PMingLiU", serif'
  mono:
    fontFamily: '"SFMono-Regular", Consolas, monospace'
rounded:
  DEFAULT: "10px"
  control: "8px"
  panel: "14px"
spacing:
  page-max: "1120px"
  page-gap: "24px"
  panel-pad: "20px"
components:
  navigation:
    height: "68px"
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  button:
    height: "42px"
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
  dialog:
    width: "460px"
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  secondary:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.muted}"
  separator:
    height: "1px"
    backgroundColor: "{colors.border}"
  reward:
    textColor: "{colors.accent}"
  destructive:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
  focus:
    backgroundColor: "{colors.focus}"
---

# Chessmate design system

## Overview

A chess study desk, for a beginner who wants to play, revisit mistakes and practise. This is a product interface, not a promotional landing page. The board and the score sheet carry the identity: mineral green, crisp paper surfaces and restrained brass reward accents. The user explicitly requested less decorative copy and better layout on 2026-12-01.

Traditional Chinese (`zh-TW`), with `Asia/Taipei` daily rewards and displayed times. No Japanese market assumptions. Existing product rules are documented in README.md; this change does not change coins, ownership, engine grading, secrets, or storage.

The signature is the board-led split workspace and its quiet, monospaced move ledger. No repeated English eyebrows, slogan heroes, gradient statistics or decorative numbered cards. Keep real position numbers and move notation.

Runtime CSS in `app/globals.css` is canonical (token mapping model B). This document mirrors it. No generated theme package or external font dependency.

## Colors

`colors.primary` → `--green`; ink → `--ink`; muted → `--muted`; background → `--paper`; surface → `--surface`; soft → `--soft`; border → `--line`; accent → `--accent`; danger → `--danger`; focus → `--focus`. Shared controls and panels consume these properties, not copied local palettes.

Forest and night remain earned backgrounds; readable paper panels preserve the same semantic contrast over them. Board squares and purchased SVG pieces retain their existing colors. Accent identifies coins, not errors. Danger identifies permanent deletion. Focus has a visible outline independent of hover.

## Typography

Body: locally available Traditional Chinese sans, 14px / 1.7. Display serif is restricted to the small brand wordmark; functional page titles use the body family, 24px, weight 700. Section titles are 16px; labels 13px; secondary instructions 12px minimum. Chess notation and coin balances use mono with tabular numbers. No remote font swap.

## Layout

Single shared `AppHeader` on all six routes: brand, route navigation, coin balance. Desktop header is 68px; narrow screens use one compact brand row; below 480px, all six routes remain visible in a three-column, two-row grid. Intermediate widths retain a scrollable strip when needed. No duplicate reward navigation above it. Main content is at most 1120px with 24px side gutters; board workspace is a flexible board column and a 340px utility column, stacked below 760px. Document owns vertical scrolling; move ledger and dialogs alone have bounded internal scroll.

One concise h1 per page. The play page header contains no marketing subtitle. Support pages use a single actionable sentence at most. Keep task instructions, irreversible-action explanations and key privacy text. Use consistent 20px panel padding and 24px gaps; narrow gutters are 16px.

## Elevation & Depth

Static panels use a thin border. The board has a restrained dark rim and small shadow. Elevation belongs to the native top-layer dialog and fixed reward notification. Toasts never move the board and must not capture pointer events except their close control.

## Shapes

14px panel radius, 8px controls, 10px default. Avoid nested rounded boxes for every paragraph. Selected items use a consistent outline and an explicit text state.

## Components

### Foundational visual states

Enabled controls have hover and active treatment; all keyboard targets have a 3px focus outline. Disabled means native disabled with readable labels. Busy controls retain minimum geometry and a visible label. Errors stay inline; reward acknowledgements use the existing shared provider. Empty states name the next action.

### Navigation and data display

`app/app-header.tsx` owns navigation, current-route indication and balance; route page metadata owns document titles. `/review?current=1` remains the play-to-review shortcut. The header offers a skip link to main content. Move history is monospaced; the evaluation chart retains white-perspective scores, never claims a win probability.

### Forms and overlays

Native selects intentionally retain OS popup ownership and keyboard behavior. CSS styles the closed field only. Settings validation belongs to the settings form and server; use noValidate, localized errors, field associations and first-error focus. The PGN textarea has resize disabled and an explicit expansion affordance.

`app/app-dialog.tsx` owns modal focus, inert background, Escape and focus restoration through native dialog. Confirmation starts on the safe action. Rewards remain browser-local and free of cash transactions; clear priced purchase buttons retain the existing single-step business behavior.

### Iconography and motion

Lucide line icons, 16–18px, with text in navigation. The knight wordmark is the sole illustrative brand device. Limit transitions to color/outline and existing chess movement. Respect reduced motion. Global scrollbars use semantic tokens, standards properties and engine fallback; forced colors return to system colors.

## Do's and Don'ts

- Do keep the board visible earlier and preserve the click alternative to dragging.
- Do keep all six destinations and the same action labels on every route.
- Do expose ownership, price and equip state without relying on color.
- Don't remove legal, storage or privacy meaning while shortening copy.
- Don't alter reward rules or expose keys as part of a visual refresh.
