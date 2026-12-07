import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * The alert sets its own font — apex-landlord found it in Times New Roman.
 *
 * ApexAlert is drawn at the end of <body>, outside any layout. An app that sets its font on a layout (not on
 * <html>) gave it nothing to inherit, so it fell back to the browser's serif while every other component, which
 * sets `font-family: var(--font-sans)` itself, looked right. jsdom computes no styles, so the rule is read from
 * the stylesheet (with fs — Vite stubs a CSS import to an empty string under vitest).
 */
// From the package root (vitest's cwd): `__dirname` is not defined under this module config.
const css = readFileSync(resolve(process.cwd(), 'src/styles/apex-ui.css'), 'utf8');
const rule = (selector: string) => {
    const at = css.indexOf(`${selector}{`);
    expect(at, `no rule for ${selector}`).toBeGreaterThan(-1);
    return css.slice(at + selector.length + 1, css.indexOf('}', at));
};

describe('the alert', () => {
    it('carries the kit font itself, so it never inherits the browser default', () => {
        expect(rule('.apex-alert-overlay')).toContain('font-family:var(--font-sans)');
    });
});
