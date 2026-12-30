// The large ZIP is split at publish time. Each part has its own SHA-256
// and length so the download can be checked without holding the full game
// in memory. The original ZIP remains directly usable by Windows Explorer.
(() => {
  'use strict';
  const pack = {"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip","size":353185050,"sha256":"99d43ab0c4669f7c125f3c9dce35449d8eebac9f121511347e4dc58b6a88bfa8","parts":[{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.001","size":50331648,"sha256":"1b5080ce9f07975ae398d67dd827da2e69a293cf15ac87214d3fb6c1f59e9272"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.002","size":50331648,"sha256":"c01ada793bba3c57b853b8b32b6b867e60083d049521bc2a21537b3e98e1c070"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.003","size":50331648,"sha256":"10b6224438627eccf7866de969b2021f855b3d0a57e1761260e322a18d412655"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.004","size":50331648,"sha256":"cc231ba475351baf47b3501b5e6152c9d5220905de4a6233b1b8a69bb0570ae5"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.005","size":50331648,"sha256":"59d64164026605032e52e6d201e33d987fb50650f17e7116569a2153bcfbee6c"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.006","size":50331648,"sha256":"8bb9f972755063b6533bb124ef51fc994fa40d296499c7faf8b4358b51222858"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.007","size":50331648,"sha256":"422e05fcd477848f97d28126190fdd0b9edf19c94afe66842e59c7b864839081"},{"name":"Sunskim-2.1.0-Windows-UE5.9-x64.zip.008","size":863514,"sha256":"d2beaf5aedd1df6d8883d4e0d3447352d452a7b2fd744eef3c8c0c37908b558b"}]};
  const root = new URL('.', document.currentScript.src);
  const launch = document.querySelector('[data-build="unreal"]');
  const dialog = document.querySelector('#transfer');
  if (!launch || !dialog?.showModal || !globalThis.crypto?.subtle || !globalThis.AbortController) return;
  const byId = name => dialog.querySelector('#transfer-' + name);
  const meter = byId('meter'), status = byId('status'), amount = byId('amount');
  const title = byId('title'), save = byId('save'), dismiss = byId('dismiss'), retry = byId('retry');
  let operation, ready;
  const mb = size => (size / 1e6).toFixed(1);
  const hash = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  function progress(count) {
    meter.value = count;
    amount.textContent = mb(count) + ' / ' + mb(pack.size) + ' MB';
  }
  async function readPart(part, written, signal) {
    const response = await fetch(new URL(part.name, root), {
      signal, mode: 'same-origin', credentials: 'omit', redirect: 'error', cache: 'no-store'
    });
    if (!response.ok) throw Error('A file is unavailable.');
    let data;
    if (response.body?.getReader) {
      const reader = response.body.getReader();
      data = new Uint8Array(part.size);
      let offset = 0;
      try {
        for (;;) {
          const {value, done} = await reader.read();
          if (done) break;
          if (offset + value.length > data.length) throw Error('File size changed.');
          data.set(value, offset);
          offset += value.length;
          progress(written + offset);
        }
      } finally {
        reader.releaseLock();
      }
      if (offset !== part.size) throw Error('Incomplete file.');
    } else data = new Uint8Array(await response.arrayBuffer());
    if (data.byteLength !== part.size || await hash(data) !== part.sha256) throw Error('File check failed.');
    return data;
  }
  function cleanup() {
    operation?.abort();
    operation = null;
    if (ready) {
      // Let an already started download acquire the Blob before releasing it.
      const url = ready;
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      ready = null;
    }
    save.removeAttribute('href');
    save.hidden = true;
  }
  dialog.addEventListener('close', cleanup);
  dismiss.addEventListener('click', () => dialog.close());
  retry.addEventListener('click', download);
  launch.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (!operation) download();
  });
  async function download() {
    cleanup();
    const controller = operation = new AbortController(), signal = controller.signal;
    let file, written = 0;
    const pieces = [];
    retry.hidden = true;
    dismiss.textContent = 'Cancel';
    title.textContent = 'Windows Unreal';
    status.textContent = 'Preparing your ZIP…';
    meter.max = pack.size;
    progress(0);
    if (!dialog.open) dialog.showModal();
    try {
      // Request a save location during the click when supported. Browsers
      // without a streaming file picker receive a single Blob download.
      if (typeof window.showSaveFilePicker === 'function' && window.top === window) {
        try {
          const dest = await window.showSaveFilePicker({
            suggestedName: pack.name, types:[{description:'ZIP archive', accept:{'application/zip':['.zip']}}]
          });
          if (signal.aborted) return;
          file = await dest.createWritable();
        } catch (error) {
          if (error.name === 'AbortError') { dialog.close(); return; }
          if (!['SecurityError','NotAllowedError','NotSupportedError'].includes(error.name)) throw error;
        }
      }
      for (const [index, part] of pack.parts.entries()) {
        let data;
        for (let attempt=0;attempt<3;attempt++) {
          if (signal.aborted) return;
          status.textContent = (attempt?'Retrying file ':'Downloading file ') + (index+1) + ' of ' + pack.parts.length;
          try {
            data = await readPart(part, written, signal);
            break;
          } catch (error) {
            if (signal.aborted) return;
            if (attempt===2) throw error;
            progress(written);
            await new Promise(done => setTimeout(done, (attempt+1)*900));
          }
        }
        if (signal.aborted) return;
        if (file) await file.write(data);
        else pieces.push(new Blob([data]));
        written += part.size;
        progress(written);
      }
      if (signal.aborted) return;
      if (written !== pack.size) throw Error('Incorrect ZIP length.');
      if (file) {
        await file.close();
        file = null;
      } else {
        const blob = new Blob(pieces, {type:'application/zip'});
        if (blob.size !== pack.size) throw Error('Unable to assemble ZIP.');
        ready = URL.createObjectURL(blob);
        save.download = pack.name;
        save.href = ready;
        save.hidden = false;
        save.click();
      }
      if (signal.aborted) return;
      title.textContent = ready?'Your ZIP is ready':'Download complete';
      status.textContent = 'Extract the ZIP. Open the Windows folder and run Sunskim.exe.';
      dismiss.textContent = 'Done';
    } catch {
      if (signal.aborted) return;
      title.textContent = 'Download interrupted';
      status.textContent = 'Check your connection and free disk space, then retry or use the individual files.';
      retry.hidden = false;
      dismiss.textContent = 'Close';
    } finally {
      if (file) await file.abort().catch(() => {});
      if (operation === controller) operation = null;
    }
  }
})();
