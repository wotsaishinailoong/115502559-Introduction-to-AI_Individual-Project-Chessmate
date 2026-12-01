# Chessmate UX contract

## Product context and authoritative evidence

README.md and current user instructions own chess practice, local storage, reward caps, ownership by color and API-key privacy. Domain implementations are `lib/game.ts`, `lib/analysis.ts`, `lib/rewards.ts`, `lib/library.ts`, and `lib/tutor-settings-server.ts`. No billing or permission rules are changed by this redesign. UI locale is zh-TW; dates and daily resets use Asia/Taipei. Accessibility baseline is WCAG 2.2 AA; browser checks are not a claim of exhaustive certification.

## Visual contract

DESIGN.md mirrors the canonical CSS variables in app/globals.css. Changes to shared tokens update both files. Board and purchased background colors are intentional domain artwork, not duplicate control tokens.

## Canonical UI Map

| Capability     | Canonical owner                                  | Source of truth                        | Allowed variants                             | Verification                                     |
| -------------- | ------------------------------------------------ | -------------------------------------- | -------------------------------------------- | ------------------------------------------------ |
| Select/Listbox | Native select styled in globals.css              | DESIGN.md and this contract            | native OS popup                              | tests/browser/design.spec.ts and rewards.spec.ts |
| Form           | app/settings/settings.tsx with server validation | tutor-settings-server.ts and README.md | connect and disconnect                       | settings.spec.ts and design.spec.ts              |
| Scrollbar      | app/globals.css                                  | DESIGN.md tokens                       | document and internal move ledger/dialog     | design.spec.ts computed styles                   |
| Toast          | app/rewards-provider.tsx                         | lib/rewards.ts and README.md           | reward or equip acknowledgement              | rewards.spec.ts                                  |
| CRUD           | lib/library.ts and app/library/library-view.tsx  | README.md data lifecycle               | save, import, hard-delete, confirmed restore | library.spec.ts                                  |

## Navigation and responsive behavior

AppHeader is the single shared route map. Every route has one functional h1 and document title `{page}｜棋伴 Chessmate`. Active links use aria-current. Below 480px, mobile navigation shows all six routes in a three-column, two-row grid; intermediate widths permit horizontal overflow. Navigation never owns vertical page scrolling. Filters remain transient in the local-only library as before; no remote query or search is introduced. Reports cap at 20, practice previews at 6 before explicit show-all; coin history caps at 20. Preserve natural document scroll and visible scrollbars.

## Flow ledger

| Operation     | Trigger                       | Pending             | Success                                | Failure recovery                              | Focus                         |
| ------------- | ----------------------------- | ------------------- | -------------------------------------- | --------------------------------------------- | ----------------------------- |
| Play          | select two squares or drag    | AI thinking status  | same board, PGN saved                  | inline retry                                  | user-selected control         |
| Analyze       | 開始分析棋局                  | progress and cancel | same route, saved report               | preserve PGN and retry                        | selected moment               |
| Retry         | make a legal move             | grading status      | same board and recorded attempt        | engine error, retry                           | retry controls                |
| Buy or equip  | explicitly priced buy or 裝備 | disabled action     | same product, provider acknowledgement | inline provider error, no unpersisted success | same action                   |
| Connect key   | 測試連線並暫存                | stable busy button  | confirmed cookie status, clear secret  | preserve input and existing connection        | first invalid field or status |
| Delete report | 刪除                          | app-owned dialog    | current list without report            | keep data and recovery text                   | safe surviving control        |
| Restore       | confirmed valid backup        | app-owned dialog    | same list                              | preserve original bytes                       | safe surviving control        |

## Overlays and feedback

AppDialog uses native dialog's top layer, focus trap, inert background, Escape and trigger restoration. Destructive confirmations focus the safe action and use danger styling for the final permanent delete. Do not use browser alert/confirm/prompt. RewardsProvider owns the fixed polite announcement, 6-second acknowledgement and persistent error. Critical state remains on the daily/store pages; the toast is not its sole copy. Existing library import and analysis notices stay inline at their owning workflow.

## Forms, privacy and resilience

Settings uses noValidate and explicit model/key validation, aria-invalid, help/error association and first-error focus. Inputs stay masked unless explicitly revealed. Never put secrets in URL, storage or notifications. Field errors do not destroy prior working connection. Explicit generation is bounded and cancellable as before; no new automatic paid requests.

Native selects retain OS-owned popups, including keyboard, typeahead and Escape; no appearance-none emulation. PGN uses resize:none with expansion. IME Enter must not submit unfinished composition. The settings form is transient and sensitive: warn before discarding a nonempty key via in-app navigation or page unload; do not save it as a draft.

## Scope and verification

Shared shell, headings, panels, typography, forms and existing dialogs are the migration slice. Do not rewrite domain storage or reward rules. Existing data formats remain compatible. Test empty, loading, error, success, narrow/desktop, native select keyboard, dialog Escape/focus, reduced motion, earned background, and slow/cancel AI states. Commands and evidence are declared in premium-ui.json; strict audit and design token lint supplement the existing unit, TypeScript, build and browser suites.
