import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, screen } from '@testing-library/svelte';
import LinkEntry from '$lib/components/libraries/links/LinkEntry.svelte';
import type { LinkLibrary } from '$lib/state/LinkLibrary.svelte';
import type { UiNotifications } from '$lib/state/UiNotifications.svelte';
import { renderWithContext } from './helpers/context';
import { link } from '../unit/helpers/factories';

let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;
let notifications: UiNotifications;

function renderEntry(): HTMLElement {
	renderWithContext(
		LinkEntry,
		{ entry: link({ title: 'Docs', url: 'https://example.com/docs' }), library: {} as LinkLibrary, showCategory: false },
		{ onReady: (stores) => (notifications = stores.uiNotifications as UiNotifications) }
	);
	return screen.getByText('Docs').closest('a')!;
}

function touch(row: HTMLElement, type: string): void {
	const event = new MouseEvent(type, { bubbles: true, clientX: 5, clientY: 5 });
	Object.defineProperty(event, 'pointerType', { value: 'touch' });
	row.dispatchEvent(event);
}

beforeEach(() => {
	vi.useFakeTimers();
	writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue();
	Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});

afterEach(() => vi.useRealTimers());

describe('LinkEntry on touch', () => {
	it('copies the URL on a long-press instead of opening it', async () => {
		const row = renderEntry();
		const success = vi.spyOn(notifications, 'success');

		touch(row, 'pointerdown');
		await vi.advanceTimersByTimeAsync(500);
		touch(row, 'pointerup');
		const click = new MouseEvent('click', { bubbles: true, cancelable: true });
		row.dispatchEvent(click);

		expect(writeText).toHaveBeenCalledWith('https://example.com/docs');
		expect(success).toHaveBeenCalledWith('Copied to clipboard');
		expect(click.defaultPrevented).toBe(true);
	});

	it('still opens the link on a normal tap', async () => {
		const row = renderEntry();

		touch(row, 'pointerdown');
		touch(row, 'pointerup');
		const opened = await fireEvent.click(row);

		expect(opened).toBe(true);
		expect(writeText).not.toHaveBeenCalled();
	});

	it('shows no success message when copying fails', async () => {
		writeText.mockRejectedValue(new Error('denied'));
		const row = renderEntry();
		const success = vi.spyOn(notifications, 'success');

		touch(row, 'pointerdown');
		await vi.advanceTimersByTimeAsync(500);

		expect(success).not.toHaveBeenCalled();
	});
});
