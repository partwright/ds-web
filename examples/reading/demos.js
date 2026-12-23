// The example's one demo: a `.demo` element names it in `data-demo`, and the kit mounts it.

/** @param {HTMLElement} root */
function counter(root) {
  let count = 0;
  const out = document.createElement('span');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ds-tag';
  button.textContent = 'Add one';
  const show = () => {
    out.textContent = `Clicked ${count} times`;
  };
  button.addEventListener('click', () => {
    count += 1;
    show();
  });
  show();
  root.append(button, out);
}

/** @type {Record<string, (root: HTMLElement) => void>} */
export const DEMOS = {
  'counter': counter,
};
