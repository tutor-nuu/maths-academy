const companions = {
  otter: {
    name: 'Otter',
    rest: new URL('../assets/companion-otter-rest.webp', import.meta.url),
    hop: new URL('../assets/companion-otter.webp', import.meta.url),
    concern: new URL('../assets/companion-otter-low.webp', import.meta.url),
  },
  gecko: {
    name: 'Gecko',
    rest: new URL('../assets/companion-gecko-rest.webp', import.meta.url),
    hop: new URL('../assets/companion-gecko.webp', import.meta.url),
    concern: new URL('../assets/companion-gecko-low.webp', import.meta.url),
  },
};

const idlePoses = ['rest', 'wave', 'stretch', 'curl', 'look'];

export function createCompanionRotation(random = Math.random) {
  let activePage;
  let visible = new Map();
  const remaining = new Map();
  const previous = new Map();

  return page => {
    if (activePage !== page) {
      activePage = page;
      visible = new Map();
    }
    return character => {
      if (visible.has(character)) return visible.get(character);
      if (!remaining.get(character)?.size) remaining.set(character, new Set(idlePoses));
      const bag = remaining.get(character);
      const choices = [...bag].filter(pose => pose !== previous.get(character));
      const pose = choices[Math.floor(random() * choices.length)];
      bag.delete(pose);
      previous.set(character, pose);
      visible.set(character, pose);
      return pose;
    };
  };
}

export function createCompanion(node, initialCharacter, saveCharacter, idleForPage) {
  let character = initialCharacter;
  let reaction;
  const figure = node('div', '', 'page-companion');
  const peek = node('button', '', 'companion-peek');
  peek.type = 'button';
  peek.setAttribute('aria-label', 'Choose companion');
  peek.setAttribute('aria-haspopup', 'dialog');
  peek.title = 'Choose companion';
  const picture = node('img');
  picture.alt = '';
  peek.append(picture);
  figure.append(peek);

  const picker = node('dialog', '', 'card companion-picker');
  const title = node('h2', 'Choose your companion');
  title.id = 'companion-picker-title';
  picker.setAttribute('aria-labelledby', title.id);
  const options = node('div', '', 'companion-options');
  const choices = Object.entries(companions).map(([id, details]) => {
    const choice = node('button', '', 'companion-option');
    choice.type = 'button';
    const preview = node('img');
    preview.src = details.rest;
    preview.alt = '';
    preview.loading = 'lazy';
    choice.append(preview, node('span', details.name));
    choice.addEventListener('click', () => {
      character = id;
      saveCharacter(id);
      updatePicture();
      picker.close();
    });
    options.append(choice);
    return { id, choice };
  });
  const close = node('button', 'Cancel');
  close.type = 'button';
  close.addEventListener('click', () => picker.close());
  picker.append(title, options, close);
  figure.append(picker);
  peek.addEventListener('click', () => {
    window.mathVirtualKeyboard?.hide();
    picker.showModal();
    choices.find(item => item.id === character)?.choice.focus();
  });
  picker.addEventListener('close', () => peek.focus({ preventScroll: true }));

  function updatePicture() {
    figure.dataset.character = character;
    if (reaction) picture.src = companions[character][reaction];
    else {
      const pose = idleForPage(character);
      picture.src = pose === 'rest' ? companions[character].rest : new URL(`../assets/companion-${character}-${pose}.webp`, import.meta.url);
    }
    choices.forEach(({ id, choice }) => choice.setAttribute('aria-pressed', String(id === character)));
  }

  updatePicture();
  return {
    showBeside(heading) {
      if (!heading || figure.isConnected) return;
      const row = node('div', '', 'companion-heading');
      heading.before(row);
      row.append(heading, figure);
    },
    reactBeside(feedback, correct, text = correct ? 'Nice work!' : 'Let’s work it out together.') {
      figure.dataset.mood = correct ? 'celebrate' : 'downcast';
      reaction = correct ? 'hop' : 'concern';
      updatePicture();
      const message = node('p', text, 'companion-message');
      figure.append(message);
      feedback.before(figure);
    },
  };
}
