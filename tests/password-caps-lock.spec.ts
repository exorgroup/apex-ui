import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import ApexPassword from '../src/components/ApexPassword.vue';
import { APEX_UI_OPTIONS } from '../src/core/symbols';

/**
 * ApexPassword warns while it has focus and Caps Lock is on (1.1.0).
 *
 * A browser reports Caps Lock only on a key event, through getModifierState('CapsLock'), so the field reads it on
 * every keydown / keyup and forgets it on blur. jsdom does not model it, so the test sets the
 * event's own answer.
 */

const key = (input: any, type: 'keydown' | 'keyup', caps: boolean) => {
  const e = new KeyboardEvent(type, { key: 'a', bubbles: true });
  Object.defineProperty(e, 'getModifierState', { value: (k: string) => k === 'CapsLock' && caps });
  input.element.dispatchEvent(e);
};

describe('ApexPassword — Caps Lock warning', () => {
  it('shows while focused with Caps Lock on, and goes when it is off or the field blurs', async () => {
    const w = mount(ApexPassword, { props: { label: 'Password', meter: false, checklist: false } });
    const input = w.find('input');
    await input.trigger('focus');
    key(input, 'keydown', true); await w.vm.$nextTick();
    const caps = w.find('.apex-pw__caps');
    expect(caps.exists()).toBe(true);
    expect(caps.text()).toContain('Caps Lock is on');
    expect(caps.find('.apex-icon').attributes('aria-hidden')).toBe('true');
    expect(caps.attributes('role')).toBe('status');

    key(input, 'keyup', false); await w.vm.$nextTick();
    expect(w.find('.apex-pw__caps').exists()).toBe(false);

    key(input, 'keydown', true); await w.vm.$nextTick();
    await input.trigger('blur');
    expect(w.find('.apex-pw__caps').exists()).toBe(false);

    // Caps Lock may change while the field is away; back in focus it waits for the next key, never a stale answer.
    await input.trigger('focus');
    expect(w.find('.apex-pw__caps').exists()).toBe(false);
  });

  it('says nothing without focus, and nothing when switched off', async () => {
    const w = mount(ApexPassword, { props: { label: 'Password' } });
    key(w.find('input'), 'keydown', true); await w.vm.$nextTick();
    expect(w.find('.apex-pw__caps').exists()).toBe(false);

    const off = mount(ApexPassword, { props: { label: 'Password', capsLockWarning: false } });
    await off.find('input').trigger('focus');
    key(off.find('input'), 'keydown', true); await off.vm.$nextTick();
    expect(off.find('.apex-pw__caps').exists()).toBe(false);
  });

  it('takes the app\'s text and class', async () => {
    const w = mount(ApexPassword, {
      props: { label: 'Password', ui: { caps: 'my-caps' } },
      global: { provide: { [APEX_UI_OPTIONS as symbol]: { messages: { 'apexui.capsLock': 'Majuskoli mixgħula' } } } },
    });
    await w.find('input').trigger('focus');
    key(w.find('input'), 'keydown', true); await w.vm.$nextTick();
    expect(w.find('.apex-pw__caps').classes()).toContain('my-caps');
    expect(w.find('.apex-pw__caps').text()).toContain('Majuskoli mixgħula');
  });
});

describe('ApexPassword — Caps Lock warning style', () => {
  /* The line sits OUTSIDE ApexInput's .apex-field, where the field's message tokens are not set. Wearing the field's
     .apex-field__msg[data-tone] rule there resolved its colour to nothing and the text took the page's colour (seen
     in the gallery: near-white on dark). So the line carries its own complete rule. Read from disk: under vitest a
     stylesheet import is an empty string. */
  const CSS = fs.readFileSync(path.resolve(process.cwd(), 'src', 'styles', 'apex-ui.css'), 'utf8');
  it('has its own colour and size, never the field-scoped message rule', async () => {
    expect(CSS).toContain('.apex-pw__caps{margin:6px 0 0;display:flex;align-items:flex-start;gap:5px;line-height:1.45;font-size:var(--apex-pw-caps-fs,12.5px);color:var(--apex-pw-caps-fg,var(--accent-warning))}');
    const w = mount(ApexPassword, { props: { label: 'Password' } });
    await w.find('input').trigger('focus');
    key(w.find('input'), 'keydown', true); await w.vm.$nextTick();
    expect(w.find('.apex-pw__caps').classes()).not.toContain('apex-field__msg');
  });
});
