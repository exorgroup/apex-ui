import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import ApexTabs from '../src/components/ApexTabs.vue';

/**
 * Text colours apart from fills: `--accent-primary-text` and `--fg-help`.
 *
 * A palette can carry an accent that fills a button well but is too deep to read as text on a dark surface
 * (LexAI's dark navy, #3766aa on #111921, is 3.1:1), and a "faint" grey meant for placeholders that is too light
 * for a help line (#878d93 on #fcfdff, 3.3:1). The kit drew both kinds of text straight from those tokens, and the
 * text-colour variables it offered (`--apex-msg-fg`) are declared on each control's own root, so an app could only
 * fix them field by field. Now the kit reads two tokens that default to the old colours, and an app sets them once.
 *
 * Read from disk (from the package root: `__dirname` trips the fatal-typecheck gate) rather than imported: under
 * vitest a stylesheet import is stubbed to an empty string, and a guard
 * that finds nothing passes.
 */

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), 'src', 'styles', file), 'utf8');
const CSS = read('apex-ui.css');
const TOKENS = read('tokens.css');

/** Every `property: value` in the stylesheet, comments removed. */
function declarations(css: string): [string, string][] {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...clean.matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)].map((m) => [m[1].trim(), m[2].trim()]);
}

describe('text colour tokens', () => {
  it('default to the old colours in light and in both dark blocks', () => {
    const blocks = TOKENS.split(/\n(?=@media|\.dark)/);
    const withBoth = blocks.filter((b) => b.includes('--accent-primary-text:var(--accent-primary)')
      && b.includes('--fg-help:var(--fg-subtle)'));
    expect(withBoth.length).toBeGreaterThanOrEqual(3);
  });

  it('never paints text with the accent fill directly', () => {
    const offenders = declarations(CSS).filter(([prop, value]) =>
      (prop === 'color' || /^--[\w-]*(fg|ink)(-[\w]+)*$/.test(prop)) && /var\(--accent-primary\)/.test(value));
    expect(offenders).toEqual([]);
  });

  it('gives text buttons, breadcrumbs, menus and tabs the text colour', () => {
    expect(CSS).toContain('.apex-btn[data-severity="primary"]{--apex-btn-color:var(--accent-primary);--apex-btn-ink:var(--accent-primary-text);');
    for (const variant of ['outlined', 'text', 'link']) {
      const rule = CSS.match(new RegExp(`\\.apex-btn\\[data-variant="${variant}"\\]\\{[^}]*`))?.[0] ?? '';
      expect(rule, variant).toContain('color:var(--apex-btn-ink,var(--apex-btn-color))');
    }
    expect(CSS).toContain('--bc-hover:var(--accent-primary-text)');
    expect(CSS).toContain('--mega-active:var(--accent-primary-text)');
    expect(CSS).toContain('.apex-tabs__tab[data-on="true"]{color:var(--apex-tabs-active-fg,var(--apex-tabs-active))');
  });

  it('writes help lines, hints and notes in --fg-help', () => {
    expect(CSS).toContain('--apex-msg-fg:var(--fg-help)');
    for (const help of ['pop__help', 'radio__help', 'cb__help', 'btngroup__help', 'fu__hint', 'kb__note', 'cfm__footnote']) {
      const rule = CSS.match(new RegExp(`\\.apex-${help}[^{]*\\{[^}]*`))?.[0] ?? '';
      expect(rule, help).toContain('var(--fg-help)');
      expect(rule, help).not.toMatch(/color:(var\(--[\w-]+,)?var\(--fg-subtle\)/);
    }
  });

  it('lets an explicit tab colour still paint the label', () => {
    const tabs = mount(ApexTabs, { props: { tabs: [{ value: 'a', label: 'A' }], activeColor: 'red' } });
    const style = tabs.find('.apex-tabs').attributes('style') ?? '';
    expect(style).toContain('--apex-tabs-active: red');
    expect(style).toContain('--apex-tabs-active-fg: red');
  });
});
