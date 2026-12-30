// Runs only in the local game document. No callable Java objects are exposed.
(() => {
  if (window.sunskimAndroid) return;
  let exportsPort = null;
  window.addEventListener('message', event => {
    if (event.data !== 'sunskim:export' || event.ports.length !== 1) return;
    exportsPort?.close();
    exportsPort = event.ports[0];
  });
  let current = null, native = false;
  const changes = [];
  const pad = {
    id: 'Android controller', index: 0, connected: true, mapping: 'standard',
    axes: [0, 0, 0, 0], buttons: Array.from({length:16}, () => ({}))
  };
  const original = navigator.getGamepads?.bind(navigator);
  function readPad() {
    if (changes.length) current = changes.shift();
    if (!current) return !native && original ? original() : [];
    const {bits, axes} = current;
    for (let i = 0; i < 4; i++) pad.axes[i] = axes[i] / 1000;
    for (let i = 0; i < pad.buttons.length; i++) {
      const value = bits & (1 << i) ? 1 :
        i === 6 || i === 7 ? Math.max(0, axes[i - 2]) / 1000 : 0;
      const b = pad.buttons[i];
      b.value = value;
      b.pressed = value > .5;
      b.touched = value > 0;
    }
    pad.timestamp = performance.now();
    return [pad];
  }
  function clear() {
    current = null;
    changes.length = 0;
  }
  // Pad.update uses a different threshold for releasing a held trigger.
  // Moving through the gap can only replace a sample in the same band.
  function triggerBand(value) {
    return value > 290 ? 2 : value > 160 ? 1 : 0;
  }
  // Preserve the game's responsive :root settings. Override them on body
  // only when Android reserves a strip for mandatory navigation gestures.
  let gesture = [0, 0, 0, 0];
  function layout() {
    const root = getComputedStyle(document.documentElement);
    const style = document.body.style;
    ['--left', '--top', '--right', '--bottom'].forEach((key, i) => {
      const minimum = root.getPropertyValue(key).trim();
      const pixels = Math.ceil(gesture[i] / window.devicePixelRatio);
      if (minimum && pixels > 0) style.setProperty(key, 'max(' + minimum + ', ' + pixels + 'px)');
      else style.removeProperty(key);
    });
  }
  window.addEventListener('resize', layout);
  window.sunskimAndroid = Object.freeze({
    insets(left, top, right, bottom) {
      gesture = [left, top, right, bottom];
      layout();
    },
    exportCampaign(json) {
      // The Android picker obtains consent for one destination. No URL, path
      // or filename from the page is interpreted by the native side.
      if (!exportsPort || typeof json !== 'string') return false;
      exportsPort.postMessage(json);
      return true;
    },
    back() {
      const screen = document.body?.dataset.screen;
      if (!screen || screen === 'title') return false;
      const action = screen === 'game' ? 'pause' : 'back';
      const button = document.querySelector('button[data-act="' + action + '"]');
      if (!button || button.disabled) return false;
      button.click();
      return true;
    },
    suspend() {
      clear();
      window.dispatchEvent(new Event('blur'));
    },
    disconnect() {
      clear();
      const event = new Event('gamepaddisconnected');
      Object.defineProperty(event, 'gamepad', {value: {index:pad.index, connected:false}});
      window.dispatchEvent(event);
    },
    pad(bits, axes) {
      // The game unlocks audio on a new pad press. Do not synthesize keyboard
      // events, which would switch its hints and touch layout. Once Android
      // supplies events, the WebView's potentially stale pad stays hidden.
      native = true;
      const next = {bits, axes};
      // Keep a short tap visible for one game poll even if release followed
      // press between frames. Consecutive stick-only changes may be coalesced.
      const last = changes[changes.length - 1];
      if (last && last.bits === bits && triggerBand(last.axes[4]) === triggerBand(axes[4])
            && triggerBand(last.axes[5]) === triggerBand(axes[5])) {
        changes[changes.length - 1] = next;
      } else {
        if (changes.length >= 12) changes.shift();
        changes.push(next);
      }
    }
  });
  Object.defineProperty(navigator, 'getGamepads', {configurable:true, value:readPad});
})();
