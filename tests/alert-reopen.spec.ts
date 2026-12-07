import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import ApexUI from '../src/index';
import ApexAlert from '../src/components/ApexAlert.vue';
import { useApexAlert } from '../src/core/alert';

/**
 * An alert opened while the last one is still leaving stays visible — apex-landlord.
 *
 * A screen saved (a result alert), and the moment it closed asked a follow-up question. The
 * question was open and pending, and nothing was drawn: the OLD panel's leave ended after the
 * new open and its @after-leave set `showing = false`, taking the overlay — and the new panel
 * inside it — away. Real transitions here (not test-utils' stub), so the leave actually ends.
 */
const alert = useApexAlert();
let wrapper: ReturnType<typeof mount> | undefined;
afterEach(() => { alert.close(); wrapper?.unmount(); document.body.innerHTML = ''; });

const frames = (n = 6) => new Promise((r) => setTimeout(r, n * 20));

describe('an alert opened during the previous one\'s exit', () => {
  it('is shown, and answerable', async () => {
    wrapper = mount(ApexAlert, { global: { plugins: [[ApexUI, {}]], stubs: { transition: false } }, attachTo: document.body });

    const done = alert.notify({ title: 'Plan saved' });
    await frames();
    alert.close();                                  // the report goes…
    await done;
    const asked = alert.confirm({ title: 'Migrate the subscribers?', confirmText: 'Yes', cancelText: 'No' });   // …and the question follows at once
    await frames(10);                               // past the old panel's leave

    expect(document.querySelector('.apex-alert-overlay'), 'the overlay is still there').toBeTruthy();
    expect(document.body.textContent).toContain('Migrate the subscribers?');

    const yes = [...document.querySelectorAll('.apex-alert-actions button')].find((b) => b.textContent?.trim() === 'Yes') as HTMLElement;
    yes.click();
    expect(await asked).toBe(true);
  });
});
