const LONG_PRESS_DELAY = 500;
const LONG_PRESS_TOLERANCE = 10;

type PressHandler = (x: number, y: number) => void;

export function contextMenu(node: HTMLElement, open: PressHandler) {
	return attachPress(node, open, true);
}

export function longPress(node: HTMLElement, onLongPress: PressHandler) {
	return attachPress(node, onLongPress, false);
}

function attachPress(node: HTMLElement, handler: PressHandler, withRightClick: boolean) {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let startX = 0;
	let startY = 0;
	let longPressed = false;
	let pointerType = '';

	// iOS fires no contextmenu event on long-press and shows its own link preview instead.
	node.style.setProperty('-webkit-touch-callout', 'none');
	node.classList.add('pointer-coarse:select-none');

	function cancelLongPress(): void {
		clearTimeout(timer);
	}

	function onContextMenu(event: MouseEvent): void {
		if (!withRightClick && pointerType !== 'touch') return;

		event.preventDefault();
		cancelLongPress();
		if (longPressed) return;

		longPressed = pointerType === 'touch';
		handler(event.clientX, event.clientY);
	}

	function onPointerDown(event: PointerEvent): void {
		longPressed = false;
		pointerType = event.pointerType;
		if (event.pointerType !== 'touch') return;

		startX = event.clientX;
		startY = event.clientY;
		timer = setTimeout(() => {
			longPressed = true;
			handler(startX, startY);
		}, LONG_PRESS_DELAY);
	}

	function movedAway(event: PointerEvent): boolean {
		return Math.abs(event.clientX - startX) > LONG_PRESS_TOLERANCE || Math.abs(event.clientY - startY) > LONG_PRESS_TOLERANCE;
	}

	function onPointerMove(event: PointerEvent): void {
		if (movedAway(event)) cancelLongPress();
	}

	function onClick(event: MouseEvent): void {
		if (!longPressed) return;

		event.preventDefault();
		event.stopImmediatePropagation();
		longPressed = false;
	}

	// Touch browsers start a native drag on long-press, which would beat the handler on draggable elements.
	function onDragStart(event: DragEvent): void {
		if (pointerType === 'touch') event.preventDefault();
	}

	node.addEventListener('contextmenu', onContextMenu);
	node.addEventListener('pointerdown', onPointerDown);
	node.addEventListener('pointermove', onPointerMove);
	node.addEventListener('pointerup', cancelLongPress);
	node.addEventListener('pointercancel', cancelLongPress);
	node.addEventListener('click', onClick, true);
	if (!withRightClick) node.addEventListener('dragstart', onDragStart);

	return {
		update(newHandler: PressHandler) {
			handler = newHandler;
		},
		destroy() {
			cancelLongPress();
			node.removeEventListener('contextmenu', onContextMenu);
			node.removeEventListener('pointerdown', onPointerDown);
			node.removeEventListener('pointermove', onPointerMove);
			node.removeEventListener('pointerup', cancelLongPress);
			node.removeEventListener('pointercancel', cancelLongPress);
			node.removeEventListener('click', onClick, true);
			node.removeEventListener('dragstart', onDragStart);
		}
	};
}
