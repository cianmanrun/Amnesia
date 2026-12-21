(() => {
  'use strict';
  // Intentionally public, SELECT only. Never put management keys here.
  const host = 'https://pogzvrauvophhmeqxhsj.supabase.co';
  const key = 'sb_publishable_3PJfLMJfjvlqd8h5bc1ivg_7Puv5N7W';
  const labels = document.querySelectorAll('[data-mint]');
  const copy = document.querySelector('[data-copy-mint]');
  const pump = document.querySelector('[data-pump]');
  const dex = document.querySelector('[data-dex]');
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let address = null, revision = -1, resetCopy;
  function valid(s) {
    if (typeof s !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return false;
    let n = 0n;
    for (const c of s) n = n * 58n + BigInt(alphabet.indexOf(c));
    return n !== 0n && s.match(/^1*/)[0].length + Math.ceil(n.toString(2).length / 8) === 32;
  }
  function link(el, url, description) {
    if (!el) return;
    el.href = url;
    el.title = description;
    el.setAttribute('aria-label', description);
  }
  function display(row) {
    if (!row || !Number.isSafeInteger(row.revision) || revision >= row.revision ||
        (row.mint !== null && !valid(row.mint))) return;
    revision = row.revision;
    address = row.mint;
    for (const label of labels) {
      label.textContent = address || 'TBA';
      if (address) label.href = 'https://solscan.io/token/' + address;
      else label.removeAttribute('href');
    }
    if (copy) {
      clearTimeout(resetCopy);
      copy.hidden = !address;
      copy.textContent = 'Copy CA';
    }
    link(pump, 'https://pump.fun/' + (address ? 'coin/' + address : ''),
      address ? 'View the token on pump.fun' : 'pump.fun homepage');
    link(dex, 'https://dexscreener.com/' + (address ? 'solana/' + address : ''),
      address ? 'View the token on DEX Screener' : 'DEX Screener homepage');
  }
  copy?.addEventListener('click', async () => {
    const current = address;
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current);
      if (current === address) copy.textContent = 'Copied!';
    } catch {
      if (current !== address) return;
      const range = document.createRange();
      range.selectNodeContents(labels[0]);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy.textContent = 'Select & copy';
    }
    clearTimeout(resetCopy);
    resetCopy = setTimeout(() => { copy.textContent = 'Copy CA'; }, 2000);
  });

  // Realtime events are invalidations only. Read back the authoritative row,
  // including on reconnect, so delayed or untrusted events cannot set a link.
  let timer, channel, online = false, pending = false, rerun = false;
  const client = window.supabase?.createClient(host, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  async function read() {
    clearTimeout(timer);
    if (document.hidden) return;
    if (pending) { rerun = true; return; }
    pending = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    let ok = false;
    try {
      const response = await fetch(host + '/rest/v1/amnesia_mint?select=mint,revision&id=eq.1', {
        headers: { apikey: key }, cache: 'no-store', signal: controller.signal
      });
      if (response.ok) {
        display((await response.json())[0]);
        ok = true;
      }
    } catch { /* Keep the last verified address through temporary outages. */ }
    finally {
      pending = false;
      clearTimeout(timeout);
      if (!document.hidden) timer = setTimeout(read, rerun ? 0 : online && ok ? 60000 : 1800);
      rerun = false;
    }
  }
  function connect() {
    if (document.hidden) return;
    read();
    if (!client || channel) return;
    const sub = client.channel('amnesia-public-mint');
    channel = sub;
    sub.on('postgres_changes', {
      schema: 'public', table: 'amnesia_mint', event: 'UPDATE', filter: 'id=eq.1'
    }, read).subscribe(status => {
      if (channel !== sub) return;
      online = status === 'SUBSCRIBED';
      read();
    });
  }
  function disconnect() {
    clearTimeout(timer);
    online = false;
    const sub = channel;
    channel = null;
    if (sub) client.removeChannel(sub);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? disconnect() : connect());
  window.addEventListener('pagehide', disconnect);
  window.addEventListener('pageshow', event => { if (event.persisted) connect(); });
  window.addEventListener('online', connect);
  connect();
})();
