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
  function getGamepads() {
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
  function update(sample) {
    if (!sample) {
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
    current.timestamp = performance.now();
    current.axes = sample.slice(0, 4);
    current.buttons = sample.slice(4).map(value => ({
      value, pressed: value > 0.5, touched: value > 0
    }));
    if (first) signal('gamepadconnected', current);
  }
  Object.defineProperty(window, '__sunskimController', { value: update });
})();
