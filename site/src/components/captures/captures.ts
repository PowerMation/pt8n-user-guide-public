// The viewer for screens (a.pt-shot, see frame.mjs): a click opens the whole screen large in the page's dialog, as
// large as the window allows on a desktop, at its size on screen on a phone (to pan and pinch). The dialog is modal:
// Escape, the Close button or a click beside the image close it, and focus goes back to the screen. Without
// JavaScript the screen stays a plain link to the image.

function openScreen(link: HTMLAnchorElement, dialog: HTMLDialogElement) {
  const source = link.querySelector('img');
  const view = dialog.querySelector<HTMLImageElement>('.pt-capview-img');
  const scroller = dialog.querySelector<HTMLElement>('.pt-capview-scroll');
  const title = dialog.querySelector('.pt-capview-title');
  if (!source || !view || !scroller) return false;

  const w = Number(source.getAttribute('width')) || source.naturalWidth;
  const h = Number(source.getAttribute('height')) || source.naturalHeight;
  const alt = source.getAttribute('alt') ?? '';

  dialog.style.setProperty('--cap-w', String(w));
  dialog.style.setProperty('--cap-h', String(h));
  view.width = w;
  view.height = h;
  view.alt = alt;
  view.src = link.href;
  if (title) title.textContent = alt;
  dialog.setAttribute('aria-label', alt ? `Screen: ${alt}` : 'Screen');

  opener = link;
  dialog.showModal();
  scroller.scrollTop = 0;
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
  const link = target.closest<HTMLAnchorElement>('a[data-pt-shot]');
  if (link && openScreen(link, dialog)) event.preventDefault();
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
