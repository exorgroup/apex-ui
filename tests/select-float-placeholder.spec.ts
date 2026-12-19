import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import ApexUI from '../src/index';
import ApexSelect from '../src/components/ApexSelect.vue';
import ApexMultiselect from '../src/components/ApexMultiselect.vue';
import ApexCascadeSelect from '../src/components/ApexCascadeSelect.vue';
import ApexTreeSelect from '../src/components/ApexTreeSelect.vue';

/**
 * A floating label and the default "Select…" no longer sit on top of each other — apex-landlord.
 *
 * The label floated only for a placeholder the screen passed, yet the control drew its default
 * text whatever: an empty select with a floating label and no placeholder showed both, one over
 * the other ("Billing country" across "Select…"). With a floating label the label is the
 * placeholder now, as on ApexInput; without one (or with a placeholder given) nothing changes.
 */
const wrappers: ReturnType<typeof mount>[] = [];
afterEach(() => { wrappers.splice(0).forEach((w) => w.unmount()); });

const CONTROLS = [
  ['ApexSelect', ApexSelect, { options: [{ value: 'mt', label: 'Malta' }] }],
  ['ApexMultiselect', ApexMultiselect, { options: [{ value: 'mt', label: 'Malta' }], modelValue: [] }],
  ['ApexCascadeSelect', ApexCascadeSelect, { options: [{ value: 'mt', label: 'Malta' }] }],
  ['ApexTreeSelect', ApexTreeSelect, { nodes: [{ key: 'mt', label: 'Malta' }] }],
] as const;

function placeholderOf(component: unknown, props: Record<string, unknown>) {
  const w = mount(component as never, { props: props as never, global: { plugins: [[ApexUI, {}]] }, attachTo: document.body });
  wrappers.push(w);
  return w.find('.apex-ctl__ph').exists() ? w.find('.apex-ctl__ph').text() : '';
}

describe.each(CONTROLS)('%s', (_name, component, base) => {
  it('draws no default text under a floating label (the label is the placeholder)', () => {
    expect(placeholderOf(component, { ...base, label: 'Country', labelPlacement: 'float-in' })).toBe('');
  });

  it('still draws a placeholder the screen gives, and the default without a floating label', () => {
    expect(placeholderOf(component, { ...base, label: 'Country', labelPlacement: 'float-in', placeholder: 'Choose one' })).toBe('Choose one');
    expect(placeholderOf(component, { ...base, label: 'Country', labelPlacement: 'top' })).not.toBe('');
  });
});

/**
 * An "All" option — `{ value: null, label: 'All venues' }` — is SHOWN while the model is empty, so the
 * label must rise for it (TL17/009b). The label rose only for a model value, and on the Till reports the
 * label sat down across "All venues", "All outlets", … while a select with a real value ("Group by") was fine.
 */
describe('ApexSelect — an option for the empty value', () => {
  const opts = [{ value: null, label: 'All venues' }, { value: 3, label: 'Hall' }];
  const mountSel = (props: Record<string, unknown>) => {
    const w = mount(ApexSelect as never, {
      props: { label: 'Venue', labelPlacement: 'float-in', options: opts, ...props } as never,
      global: { plugins: [[ApexUI, {}]] }, attachTo: document.body,
    });
    wrappers.push(w);
    return w;
  };
  const floated = (w: ReturnType<typeof mount>) => w.find('[data-float]').attributes('data-float');

  it('lifts the label over the option it shows for null', () => {
    const w = mountSel({ modelValue: null });
    expect(w.find('.apex-ctl__value').text()).toBe('All venues');
    expect(floated(w)).toBe('true');
  });

  it('lifts it for a real value, and leaves it down when nothing is shown', () => {
    expect(floated(mountSel({ modelValue: 3 }))).toBe('true');
    expect(floated(mountSel({ modelValue: null, options: [{ value: 3, label: 'Hall' }] }))).toBe('false');
  });

  it('offers no clear button on the "All" option (nothing to clear)', () => {
    expect(mountSel({ modelValue: null, clearable: true }).find('.apex-ctl__btn').exists()).toBe(false);
  });

  it('native: shows the "All" option, not an empty placeholder, and lifts the label', () => {
    const w = mountSel({ modelValue: null, native: true });
    const sel = w.find('select').element as HTMLSelectElement;
    expect(sel.options[sel.selectedIndex].text).toBe('All venues');
    expect(floated(w)).toBe('true');
  });
});
