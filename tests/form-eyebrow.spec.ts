import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { reactive } from 'vue';
import ApexUI from '../src/index';
import ApexForm from '../src/components/ApexForm.vue';

/**
 * A form's header can carry an eyebrow: a small caption above the title naming the record type
 * ("COUPON" over "New Coupon") — apex-landlord, matching APEX Pando's record dialogs.
 */
const wrappers: ReturnType<typeof mount>[] = [];
afterEach(() => { wrappers.splice(0).forEach((w) => w.unmount()); });

const mountForm = (schema: Record<string, unknown>, ui?: Record<string, string>) => {
  const w = mount(ApexForm as never, {
    props: { schema, form: reactive({ name: '' }), shell: 'page', ui } as never,
    global: { plugins: [[ApexUI, {}]] },
  });
  wrappers.push(w);
  return w;
};

describe('the form header eyebrow', () => {
  it('sits above the title when given, and takes the ui class', () => {
    const w = mountForm({ eyebrow: 'Coupon', title: 'New Coupon', fields: [{ key: 'name', label: 'Name' }] }, { eyebrow: 'my-eyebrow' });
    const eyebrow = w.find('.apex-form__eyebrow');
    expect(eyebrow.text()).toBe('Coupon');
    expect(eyebrow.classes()).toContain('my-eyebrow');
    expect(w.find('.apex-form__titles').element.firstElementChild).toBe(eyebrow.element);
  });

  it('is absent when not given', () => {
    expect(mountForm({ title: 'New Coupon', fields: [{ key: 'name', label: 'Name' }] }).find('.apex-form__eyebrow').exists()).toBe(false);
  });
});
