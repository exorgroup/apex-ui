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
