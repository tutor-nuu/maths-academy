const paths = {
  keyboard: 'M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M9 14h6M18 14h.01',
  fraction: 'M3 12h18M9 4h6M9 20h6',
  square: 'm4 12 7 8m0-8-7 8m10-14a3 3 0 1 1 6 0c0 2-4 4-6 6h6',
  refresh: 'M20 8a8 8 0 1 0 0 8M20 3v5h-5',
  hint: 'M12 4v10M12 19h.01',
  draw: 'm4 16-1 5 5-1L20 8l-4-4Zm9-9 4 4',
  type: 'M5 5h14M12 5v14m-4 0h8M5 5v3m14-3v3',
  expand: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',
  collapse: 'M4 8h4V4m12 4h-4V4M4 16h4v4m12-4h-4v4',
  eraser: 'm4 13 9-9a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3l-9 9H8l-4-4a2 2 0 0 1 0-3Zm4-4 8 8m-5 3h9',
  undo: 'M8 5 3 10l5 5m-5-5h11a6 6 0 0 1 0 12',
  redo: 'm16 5 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
  clear: 'M4 7h16m-10-3h4m-8 3 1 13h10l1-13m-8 4v5m4-5v5',
  left: 'm11 6-6 6 6 6m-6-6h14',
  right: 'm13 6 6 6-6 6m6-6H5',
  backspace: 'm3 12 6-6h11v12H9Zm9-2 4 4m0-4-4 4',
  newline: 'M20 5v8H5m5-5-5 5 5 5',
  space: 'M4 9v6h16V9',
};

export function labelIcon(control, icon, label) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', paths[icon]);
  svg.append(path);
  const tooltip = document.createElement('span');
  tooltip.className = 'icon-tooltip';
  tooltip.setAttribute('aria-hidden', 'true');
  tooltip.textContent = label;
  control.classList.add('icon-button');
  control.setAttribute('aria-label', label);
  control.replaceChildren(svg, tooltip);
}

export function iconButton(icon, label, run) {
  const control = document.createElement('button');
  control.type = 'button';
  labelIcon(control, icon, label);
  control.addEventListener('click', run);
  return control;
}
