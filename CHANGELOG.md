# Changelog

All notable changes to `@exorgroup/apex-ui` and `@exorgroup/apex-form`.
Semantic versioning; the two packages release in lockstep until 1.0.

## [1.1.0] — 2026-12-23

### Added — apex-ui
- ApexPassword warns "Caps Lock is on" while it has focus and Caps Lock is on (`capsLockWarning`, default `true`). A
  browser reports Caps Lock only on a key event, so the field reads it on every keydown / keyup and forgets it on blur —
  back in focus it waits for the next key rather than show a stale answer. The line is the field's warning message
  (`role="status"`), text `apexui.capsLock`, class `ui.caps`, tokens `--apex-pw-caps-fs` / `--apex-pw-caps-fg`. First
  used by TBX's sign-in pages. (`tests/password-caps-lock.spec.ts`.)

## [1.0.0] — 2026-12-19

First stable release, with apex-till 1.0.0 and apex-locale 1.0.0 (Apex Till TL17). From here a released tag is never
moved: a fix is a patch (1.0.1), a feature a minor (1.1.0).

### Fixed — apex-ui
- ApexSelect lifts its floating label over an option whose value is null or `''` — the "All venues" choice shown while
  the model is empty. The label rose only for a model value, so it was drawn across the option (TBX's Till reports:
  Venue, Outlet, Till, Channel, Event). The clear button still shows only for a value; a native select no longer adds
  its empty placeholder option when an option shows. (`tests/select-float-placeholder.spec.ts`.)

## [0.5.4] — 2026-12-10
The label on a hovered primary fill (LexAI: white on its dark hover colour, #79a6e9, is 2.5:1).

### Added — apex-ui
- `--accent-primary-hover-text`, in the light block and both dark blocks of `tokens.css`. It defaults to white, so
  nothing changes until an app sets it.
- `--apex-btn-label-hover`, set by the primary severity from that token; a solid button's hover reads it and falls
  back to `--apex-btn-label`, so the other severities are unchanged. ApexButton `labelColor` sets both, so an explicit
  label colour holds on hover. (`tests/primary-hover-text.spec.ts`.)

## [0.5.3] — 2026-12-09
Text colours apart from fills (LexAI: its dark accent and faint grey fail WCAG AA as text).

### Added — apex-ui
- Two tokens, `--accent-primary-text` and `--fg-help`, in the light block and both dark blocks of `tokens.css`. They
  default to `--accent-primary` and `--fg-subtle`, so nothing changes until an app sets them.
- `--apex-btn-ink` (set by the primary severity) and `--apex-tabs-active-fg`, for the label colour apart from the fill.

### Changed — apex-ui
- Wherever the kit drew the accent as text (links and text buttons, outlined and link buttons, selected options,
  active tabs, segments, breadcrumbs, menus, pickers, calendar and scheduler tones, chips), it now reads
  `--accent-primary-text`. Fills, borders and rings still read `--accent-primary`.
- Help lines, hints and notes (a field's message, the checkbox, radio, popover and button-group help, the file upload
  hint, the keyboard and dialog notes, the confirm and alert footnotes, the form's "validating" line) read `--fg-help`.
  `--apex-msg-fg` is declared on the field root, so an app could only change it field by field before.
- ApexTabs `activeColor` sets the label colour too, as it did before the split. (`tests/text-colour-tokens.spec.ts`.)

## [0.5.2] — 2026-12-08

### Added — apex-ui
- ApexForm `eyebrow`: a small caption above the title naming the record type ("COUPON" over "New Coupon"),
  styled with the accent; `ui.eyebrow` reaches it. (`tests/form-eyebrow.spec.ts`; apex-landlord.)
- ApexDialog `eyebrow`: with it, the head takes ApexForm's record look (the icon in a filled accent
  tile, the caption over a larger title), so a plain dialog and a form dialog read as one family.
  Without it the head is unchanged. (`tests/dialog-eyebrow.spec.ts`.)

## [0.5.1] — 2026-12-07
apex-landlord's kit fixes.

### Fixed — apex-ui
- ApexSelect, ApexMultiselect, ApexCascadeSelect and ApexTreeSelect draw no default "Select…" under a floating label:
  the label floated only for a placeholder the screen passed, so an empty field showed both, one over the other. A
  placeholder the screen gives, and the default without a floating label, are unchanged. (`tests/select-float-placeholder.spec.ts`.)
- The alert sets its own font (`font-family: var(--font-sans)` on `.apex-alert-overlay`), like the kit's other
  components. It is drawn at the end of `<body>`, so an app that sets its font on a layout rather than on `<html>`
  showed the alert in the browser's serif (apex-landlord). (`tests/alert-font.spec.ts`; it now finds the stylesheet
  from the package root, as `__dirname` tripped the fatal-typecheck gate.)
- An alert opened while the previous one was still leaving (a follow-up question straight after a result) was
  open, pending and invisible: the old panel's `@after-leave` set `showing = false` after the new open. It now sets
  `showing = state.open` (apex-landlord: the plan-migration offer). (`tests/alert-reopen.spec.ts`.)

## [0.5.0] — 2026-11-15

TBX TL7's kit work: a switch or checkbox whose help is long.

### Fixed — apex-ui
- Label placement `after` (a switch, a checkbox) is a grid: the control, its label beside it, and the help or
  message UNDER the label. A long help used to widen the control's column and push the label away from it
  (TBX TL7/007, POS Tills' printer switches). (`tests/field-after-layout.spec.ts`.)

## [0.4.0] — 2026-11-13

TBX TL6's kit work: the secure PIN pad the till signs in, approves and unlocks with.

### Added — apex-ui
- `ApexKeyPad` `secure` — a PIN pad that gives nothing away (TBX TL6/001, Till P-D53 / D54): the digits are
  shuffled each time it appears and after every entry (whatever `randomise` / `reshuffle` say), masked; a
  physical keyboard is ignored; a hovered, pressed or focused key looks exactly like a resting one, and a tap
  never moves the focus onto the key; a screen reader hears "PIN key" for every digit and "N digits entered",
  never the digits. (`tests/keypad.spec.ts`.)

## [0.3.0] — 2026-11-09

TBX TL5's kit work: the till's keypad and keyboard, and a stacked button that keeps its height.

### Added — apex-ui
- `ApexKeyPad` — a till's keypad and a PIN pad in one control (TBX TL5/001). `v-model` holds the entry
  as a string. Keys switch on one by one: `operators` (+ − × ÷, or a list), `enter`, `del`, `dot`,
  `clear`, `double-zero`; `function-keys` adds the screen's own, each emitting `function(id, result)`.
  A sum is worked out in standard order (× ÷ first) by its own parser, never `eval`; a result needing
  more places than `decimals`, longer than `max-length`, or dividing by zero shows "Can't work that out"
  and emits nothing — the next key clears it. `randomise` shuffles the digits (secure random) on mount
  and — unless `reshuffle` is off — after each entry; `mask`, `max-length` + `auto-submit` for PINs; `layout` calculator / phone;
  a physical keyboard's keys work while it has focus; keys never below 44px. Without operators and
  dot it enters a code and keeps leading zeros. `keypadEvaluate`, `keypadPress` and `shuffledDigits`
  are exported. (`tests/keypad.spec.ts`.)
- `ApexKeyboard` — an on-screen keyboard for a touch screen with none of its own (TBX TL5/002). `v-model`
  is the text typed; letters in lower case, `shift` adds a Shift key (the next letter in capitals, a
  second tap locks); `extra-letters` adds a row beyond A–Z (Maltese ċ ġ ħ ż); `enter`, `del`, `clear`,
  `space`, `hide`, `digits` switch keys on and off; `max-length`. Pressing a key never takes the focus,
  so the field it types into keeps its caret; a physical keyboard types while it has focus; keys never
  below 44px. Laid out like a desktop keyboard on one key unit (TL5 D35): character keys one unit, ⌫ 3,
  Enter and Shift 2.25, Clear and Hide 2.5, Space 8, staggered letter rows on a 13-unit board centred in
  its space; the unit follows the width up to `--apex-keyboard-key-max` (72px). (`tests/keyboard.spec.ts`.)

### Fixed — apex-ui
- `ApexButton`'s `height` now holds for a button with its icon above or below the label (`icon-pos` top / bottom),
  which sized itself to its content (`block-size: auto`) whatever `height` said. A stacked button with no `height`
  still sizes to its content (TBX TL5/010, `data-fixed-h`; `tests/button-size.spec.ts`).

## [0.2.0] — 2026-11-08

The work TBX had used from the local checkout since 0.1.0, released at last, plus 0.1.1's fix.

### Added — apex-ui
- `ApexForm`: the `head-end` slot receives `update(key, value)`. A header control that
  stands for a field (a Draft / Published switch beside a page title) edits it through the
  field's own path — the form is marked dirty, `field-change` fires, a stale server error
  on it is cleared. Writing the model directly saved the value while the footer went on
  saying nothing was unsaved. A key the schema does not draw still sets and dirties.
  (`tests/form-head-end-update.spec.ts`; TBX AG/013.)

- `ApexField` (every control): `info` — an ⓘ after the label that opens a short explanation of what a
  setting MEANS (Moodle's help icon); click or Enter opens, Escape or a click elsewhere closes. A real
  button inside the label with an accessible name; forwarded through `APEX_FIELD_KEYS`.
  (`tests/field-info.spec.ts`; TBX CB/025.)

- Also, each with its spec in `tests/`: `ApexForm` section slots, rail layout, rail badge at the end,
  nav label, aside / sidebar badge; `ApexColumnFilter` any-of and its shape; footer values on
  `ApexDataTable` and `ApexTreeTable`; filter-row modes; `ApexDatePicker` ISO model; `ApexEditor`
  loading content is not an edit; `ApexInput` keeps the placeholder when floating with no label;
  `ApexOrderList` editable rows; `ApexPaginator` all rows; `ApexTextarea` meter; chart weekly bars.
- The anchored-overlay fix of 0.1.1 (below).

### Fixed — apex-ui
- `ApexDialog` with `enter-class` / `leave-class`: the classes animated the MASK, so the dim
  page slid in and out with the dialog. They now go on the panel alone, as ApexForm's modal
  (AF2-331); the mask stays still, keeps mounted while the panel leaves and loses its colour the
  moment closing starts (`[data-closing="true"]`). The presets (scale / slide / fade) are
  unchanged. (`tests/overlay-transition.spec.ts`; TBX CB, 2026-10-15.)

## [0.1.1] — 2026-11-08

A patch on 0.1.0 alone, cut from `release/0.1.x`; the work below in 0.2.0 was not in it.

### Fixed — apex-ui
- An anchored panel that mounts AFTER its overlay opened is now placed. A server-backed
  `ApexInput` with `:loading` showed nothing on its first search — its list mounted once the
  answer came, hidden, with nothing left to place it — and results on the second. Same
  composable under `ApexSelect`, `ApexMultiselect`, `ApexTags`, `ApexDatePicker`,
  `ApexColumnFilter`. Found in Apex Till (TL3/012); `tests/anchored-late-panel.spec.ts`.

## [0.1.0] — 2026-08-28

First slice. Not yet stable; the API may change before 0.2.

### Added — apex-ui
- Plugin entry `app.use(ApexUI, options)` with configurable component prefix, default
  size, default label placement, fallback strings, icon resolver, validation adapter.
- Controls: `ApexField`, `ApexInput`, `ApexTextarea`, `ApexNumber`, `ApexStepper`,
  `ApexSelect`, `ApexMultiselect`, `ApexSwitch`, `ApexSegmented`, `ApexRadioGroup`,
  `ApexButton`, `ApexErrorSummary`, `ApexIcon`.
- Seven label placements, three sizes, four tones, six icon slots.
- `rules` conditional formatting on the apex-form condition grammar.
- Validation adapters for Zod and Laravel Precognition.
- Dark mode by media query and by class; RTL-safe logical properties throughout.
- Laravel: service provider, publishable config, `@apexUi` / `@apexUiTheme` Blade
  directives, `apex-ui:install` command.
- Vitest + Vue Test Utils setup with condition, transform, tone and a11y tests.

### Added — apex-form
- Package scaffolding and the tightened, typed schema contract (discriminated unions per
  field type). Engine port from `pando-form.js` is in progress.

### Breaking, versus pando-form.js
- Field types are now a discriminated union: unknown `type` values fail typecheck rather
  than falling back to text.
- `visibleIf` / `hiddenIf` / `disabledIf` keep their grammar; the long `{ op, value }`
  form stays supported.
