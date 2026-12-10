import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import ApexButton from '../src/components/ApexButton.vue';

/**
 * The label on a hovered primary fill: `--accent-primary-hover-text`.
 *
 * A palette's dark hover colour can be too light for white text (LexAI's #79a6e9 under a white label is 2.5:1), and
 * the label colour was `--apex-btn-label`, declared on the button's own root, so an app could only change it button by
 * button. The primary severity now reads a token for its hover label that defaults to white, and an app sets it once.
 *
 * Read from disk rather than imported: under vitest a stylesheet import is stubbed to an empty string.
 */

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), 'src', 'styles', file), 'utf8');
const CSS = read('apex-ui.css');
const TOKENS = read('tokens.css');

describe('primary hover text', () => {
  it('defaults to white in light and in both dark blocks', () => {
    expect(TOKENS.match(/--accent-primary-hover-text:#fff;/g)?.length).toBe(3);
  });

  it('is the hovered solid label for the primary severity only, falling back to the label elsewhere', () => {
    expect(CSS).toContain('.apex-btn[data-severity="primary"]{--apex-btn-color:var(--accent-primary);--apex-btn-ink:var(--accent-primary-text);--apex-btn-hover:var(--accent-primary-hover);--apex-btn-label:#fff;--apex-btn-label-hover:var(--accent-primary-hover-text);');
    expect(CSS).toContain('.apex-btn[data-variant="solid"]:hover:not(:disabled){background:var(--apex-btn-hover);border-color:var(--apex-btn-hover);color:var(--apex-btn-label-hover,var(--apex-btn-label))}');
    for (const severity of ['secondary', 'success', 'info', 'warning', 'help', 'danger', 'contrast']) {
      const rule = CSS.match(new RegExp(`\\.apex-btn\\[data-severity="${severity}"\\]\\{[^}]*`))?.[0] ?? '';
      expect(rule, severity).not.toContain('--apex-btn-label-hover');
    }
  });

  it('keeps an explicit label colour on hover', () => {
    const button = mount(ApexButton, { props: { label: 'Go', labelColor: 'red' } });
    const style = button.find('.apex-btn').attributes('style') ?? '';
    expect(style).toContain('--apex-btn-label: red');
    expect(style).toContain('--apex-btn-label-hover: red');
  });
});
