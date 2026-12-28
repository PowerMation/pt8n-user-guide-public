// "Show full capture": opens a framed capture (a.pt-cap, see frame.mjs) in the page's viewer dialog, at its real size,
// scrolled to the part the frame showed. The dialog is modal: Escape, the Close button or a click beside the image close
// it, and focus goes back to the frame. Without JavaScript the frame stays a plain link to the image.

function openCapture(link: HTMLAnchorElement, dialog: HTMLDialogElement) {
  const source = link.querySelector('img');
  const view = dialog.querySelector<HTMLImageElement>('.pt-capview-img');
  const scroller = dialog.querySelector<HTMLElement>('.pt-capview-scroll');
  const title = dialog.querySelector('.pt-capview-title');
  if (!source || !view || !scroller) return false;

  const w = Number(source.getAttribute('width')) || source.naturalWidth;
  const h = Number(source.getAttribute('height')) || source.naturalHeight;
  const y = Number(link.style.getPropertyValue('--cap-y')) || 0;
  const alt = source.getAttribute('alt') ?? '';

  dialog.style.setProperty('--cap-w', String(w));
  view.width = w;
  view.height = h;
  view.alt = alt;
  view.src = link.href;
  if (title) title.textContent = alt;
  dialog.setAttribute('aria-label', alt ? `Full capture: ${alt}` : 'Full capture');

  opener = link;
  dialog.showModal();
  // Start where the frame was: the same part of the capture at the top of the viewer.
  scroller.scrollTop = Math.max(0, y * (view.clientWidth / w) - 16);
  scroller.scrollLeft = 0;
  scroller.focus({ preventScroll: true });
  return true;
}

let opener: HTMLElement | null = null;

document.addEventListener('click', (event) => {
  const target = event.target as Element | null;
  const dialog = document.querySelector<HTMLDialogElement>('dialog.pt-capview');
  if (!target || !dialog) return;

  if (dialog.open) {
    // the Close button, or the empty space beside the image
    if (target.closest('[data-pt-capview-close]') || target.classList.contains('pt-capview-scroll')) dialog.close();
    return;
  }

  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = target.closest<HTMLAnchorElement>('a[data-pt-cap]');
  if (link && openCapture(link, dialog)) event.preventDefault();
});

document.addEventListener(
  'close',
  (event) => {
    const dialog = event.target as Element;
    if (!dialog.classList?.contains('pt-capview')) return;
    dialog.querySelector<HTMLImageElement>('.pt-capview-img')?.removeAttribute('src');
    opener?.focus({ preventScroll: true });
    opener = null;
  },
  true,
);
