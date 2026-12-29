// WKWebView can withhold navigator.getGamepads on an app-specific scheme.
// GameController feeds the game's existing standard mapping in that case.
// There is no script-callable native API.
(() => {
  'use strict';
  if (location.protocol !== 'sunskim:' || location.host !== 'game') return;
  // A synthetic anchor click alone must never launch the system browser.
  // WebKit's download delegate independently checks its own gesture flag.
  window.addEventListener('click', event => {
    if (event.isTrusted || navigator.userActivation?.isActive) return;
    const link = event.target?.closest?.('a[href]');
    if (link && !(link.protocol === 'blob:' && link.hasAttribute('download'))) event.preventDefault();
  }, true);
  const original = navigator.getGamepads?.bind(navigator);
  let current = null;
  const changes = [];
  function getGamepads() {
    if (changes.length) apply(changes.shift());
    if (current) return [current];
    try { return original?.() || []; } catch { return []; }
  }
  try {
    Object.defineProperty(navigator, 'getGamepads', { value: getGamepads });
  } catch {
    // Newer WebKit may already expose an unoverrideable Gamepad API.
    return;
  }
  function signal(type, gamepad) {
    const event = new Event(type);
    Object.defineProperty(event, 'gamepad', { value: gamepad });
    window.dispatchEvent(event);
  }
  // The native timer can deliver a press and release between two WebKit
  // frames. Keep button edges for the next polls, replacing stick-only
  // samples with the newest position. Match both trigger thresholds in Pad.
  function sameButtons(a, b) {
    for (let i = 4; i < 20; i++) {
      if (i === 10 || i === 11) {
        if ((a[i] > .29) !== (b[i] > .29) || (a[i] > .16) !== (b[i] > .16)) return false;
      } else if ((a[i] > .5) !== (b[i] > .5)) return false;
    }
    return true;
  }
  function apply(sample) {
    current.timestamp = performance.now();
    current.axes = sample.slice(0, 4);
    current.buttons = sample.slice(4).map(value => ({
      value, pressed: value > 0.5, touched: value > 0
    }));
  }
  function update(sample) {
    if (!sample) {
      changes.length = 0;
      if (current) {
        const old = current;
        old.connected = false;
        current = null;
        signal('gamepaddisconnected', old);
      }
      return;
    }
    const first = !current;
    current ??= {
      index: 0, id: 'Apple GameController', mapping: 'standard', connected: true,
      axes: [], buttons: [],
      // Keep WebKit's own actuator when the OS and physical pad expose it.
      get vibrationActuator() {
        try {
          return Array.from(original?.() || [])
            .find(pad => pad?.connected && pad.mapping === 'standard')?.vibrationActuator;
        } catch { return undefined; }
      }
    };
    const last = changes.length - 1;
    if (last >= 0 && sameButtons(changes[last], sample)) changes[last] = sample;
    else {
      if (changes.length >= 12) changes.shift();
      changes.push(sample);
    }
    if (first) {
      apply(sample);
      signal('gamepadconnected', current);
    }
  }
  Object.defineProperty(window, '__sunskimController', { value: update });
})();
