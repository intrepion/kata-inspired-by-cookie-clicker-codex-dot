export function orchardStartup(t, { raw = null, unavailable = false } = {}) {
  const nodes = new Map();
  let stored = raw;

  class Element {
    children = [];
    events = {};
    parts = new Map();
    style = {};
    classList = { toggle() {} };
    append(node) {
      this.children.push(node);
    }
    querySelector(selector) {
      if (!this.parts.has(selector)) this.parts.set(selector, new Element());
      return this.parts.get(selector);
    }
    addEventListener(event, listener) {
      this.events[event] = listener;
    }
    showModal() {
      this.open = true;
    }
  }

  const el = (id) => {
    if (!nodes.has(id)) nodes.set(id, new Element());
    return nodes.get(id);
  };
  const document = Object.assign(new Element(), {
    hidden: false,
    getElementById: el,
    querySelector: (selector) => el(selector.slice(1)),
    createElement: () => new Element(),
  });
  const storage = {
    getItem() {
      if (unavailable) throw Error("Storage unavailable");
      return stored;
    },
    setItem(_key, value) {
      if (unavailable) throw Error("Storage unavailable");
      stored = value;
    },
  };
  for (const [key, value] of Object.entries({
    document,
    window: new Element(),
    localStorage: storage,
    setInterval() {},
    setTimeout() {},
  })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, key, prior);
      else delete globalThis[key];
    });
  }
  t.mock.method(Date, "now", () => 1000);
  return { el, saved: () => JSON.parse(stored) };
}
