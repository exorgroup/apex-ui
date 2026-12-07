import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import ApexUI from '../src/index';
import ApexDialog from '../src/components/ApexDialog.vue';

/**
 * A dialog's eyebrow gives its head ApexForm's record look (the icon in a filled tile, a caption
 * over the title), so a plain dialog sits beside a form dialog as the same family. Without one,
 * the head is unchanged.
 */
const wrappers: ReturnType<typeof mount>[] = [];
afterEach(() => { wrappers.splice(0).forEach((w) => w.unmount()); document.body.innerHTML = ''; });

const open = (props: Record<string, unknown>) => {
  const w = mount(ApexDialog as never, { props: { visible: true, ...props } as never, global: { plugins: [[ApexUI, {}]] }, attachTo: document.body });
  wrappers.push(w);
  return w;
};

describe('the dialog header eyebrow', () => {
  it('puts the icon in a tile and the caption above the header', async () => {
    open({ header: 'Delete acme', icon: 'delete', eyebrow: 'Tenant' });
    await new Promise((r) => setTimeout(r));
    expect(document.querySelector('.apex-dlg__head')?.getAttribute('data-eyebrow')).toBe('true');
    expect(document.querySelector('.apex-dlg__badge')).not.toBeNull();
    expect(document.querySelector('.apex-dlg__eyebrow')?.textContent).toBe('Tenant');
    expect(document.querySelector('.apex-dlg__headicon')).toBeNull();
  });

  it('leaves the plain head alone without one', async () => {
    open({ header: 'Notice', icon: 'info' });
    await new Promise((r) => setTimeout(r));
    expect(document.querySelector('.apex-dlg__badge')).toBeNull();
    expect(document.querySelector('.apex-dlg__eyebrow')).toBeNull();
    expect(document.querySelector('.apex-dlg__headicon')).not.toBeNull();
  });
});
