// What an object knows: its name, whether it is a hazard, and why.
AFRAME.registerComponent('item', {
  schema: { name: { type: 'string' }, hazard: { type: 'boolean' }, why: { type: 'string' } },
  init() {
    this.el.addEventListener('click', () => this.el.sceneEl.components.hunt.check(this));
  }
});

// What the hunt does: answer every click, and hold the debrief until all hazards are found.
AFRAME.registerComponent('hunt', {
  init() {
    this.found = new Set();
    this.log = [];
    this.el.addEventListener('loaded', () => this.addButtons());
  },

  check(item) {
    const { name, hazard, why } = item.data;
    this.log.push({ name, hazard, second: Math.round(performance.now() / 1000) });
    if (hazard) {
      this.found.add(name);
      item.el.setAttribute('color', '#2e9e5b');
    }
    const left = this.items().filter((i) => i.hazard).length - this.found.size;
    if (left === 0) return this.debrief();
    this.say((hazard ? `Yes: ${name}.` : `Not a hazard: ${name}.`) + `\n${why}\n${left} left to find.`);
  },

  debrief() {
    const extra = this.log.filter((c) => !c.hazard).length;
    this.say(`All found: ${[...this.found].join(', ')}.\nSafe things you clicked: ${extra}.\nWhich one would you fix first, and why?`);
    console.table(this.log);
  },

  say(text) {
    document.querySelector('#sign').setAttribute('value', text);
    document.querySelector('#spoken').textContent = text;
  },

  items() {
    return [...document.querySelectorAll('[item]')].map((el) => el.components.item.data);
  },

  // The same task without a mouse: one button for each object.
  addButtons() {
    for (const el of document.querySelectorAll('[item]')) {
      const button = document.createElement('button');
      button.textContent = el.components.item.data.name;
      button.onclick = () => this.check(el.components.item);
      document.querySelector('#buttons').append(button);
    }
  }
});
