// Pinned library version matches the course concept notes.
const $ = id => document.getElementById(id);
let room, chat, history, names, selfId, key, myName, clock = 0;
let records = new Map(), peers = new Map();
const status = text => $('status').textContent = text;
$('room').value = new URLSearchParams(location.search).get('room') || '';
function render() {
  const list = $('messages');
  list.replaceChildren();
  const ordered = [...records.values()].sort((a,b) => a.clock-b.clock || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const m of ordered) {
    const li = document.createElement('li');
    li.textContent = `${m.name}: ${m.text}`; // Never interpret incoming HTML.
    list.append(li);
  }
  list.scrollTop = list.scrollHeight;
  try { localStorage.setItem(key, JSON.stringify(ordered)); } catch { status('Browser storage unavailable or full.'); }
}
function accept(m) {
  if (!m || typeof m.id !== 'string' || m.id.length > 150 || typeof m.name !== 'string' || m.name.length > 40 || typeof m.text !== 'string' || m.text.length > 1000 || !Number.isSafeInteger(m.clock) || m.clock < 1 || m.clock > 1e12 || records.has(m.id) || records.size >= 1000) return false;
  records.set(m.id, {id:m.id,name:m.name,text:m.text,clock:m.clock});
  clock = Math.max(clock,m.clock);
  return true;
}
function showPeers() {
  $('peers').replaceChildren();
  for (const name of [myName + ' (you)', ...peers.values()]) {
    const li = document.createElement('li'); li.textContent = name; $('peers').append(li);
  }
}
$('join').addEventListener('submit', async e => {
  e.preventDefault(); if(room) return;
  const button = e.target.querySelector('button'); button.disabled = true;
  try {
    const lib = await import('https://esm.run/trystero@0.26.0');
    selfId = lib.selfId; myName = $('name').value.trim();
    const code = $('room').value.trim(), password = $('password').value;
    if (!myName || !code) throw Error('Enter a name and room code.');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([code,password])));
    key = 'peerconnect:' + Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,'0')).join('');
    records.clear(); peers.clear(); clock = 0;
    try { for(const m of JSON.parse(localStorage.getItem(key) || '[]')) accept(m); } catch {}
    room = lib.joinRoom({appId:'upes-peerconnect-study-hub-dy-v1', ...(password ? {password} : {})},code);
    chat = room.makeAction('chat'); history = room.makeAction('history'); names = room.makeAction('name');
    chat.onMessage = m => { if(accept(m)) render(); };
    history.onMessage = data => { if(Array.isArray(data)) { for(const m of data.slice(0,1000)) accept(m); render(); } };
    names.onMessage = (name,{peerId}) => { if(typeof name === 'string' && name.length <= 40 && peers.has(peerId)) {peers.set(peerId,name);showPeers();} };
    room.onPeerJoin = peerId => { peers.set(peerId,'Peer '+peerId.slice(0,6)); showPeers(); status(`${peers.size} remote peer(s) connected`); names.send(myName,{target:peerId}).catch(console.error); history.send([...records.values()],{target:peerId}).catch(console.error); };
    room.onPeerLeave = peerId => {peers.delete(peerId);showPeers();status(`${peers.size} remote peer(s) connected`);};
    $('workspace').hidden=false; render(); showPeers(); status('Room joined. Waiting for peers.');
  } catch(err) { if(room) {try{await room.leave();}catch{} room=null;} status('Unable to join: '+err.message); button.disabled=false; }
});
$('chat').addEventListener('submit', async e => {
  e.preventDefault(); if(!room) return;
  const text=$('message').value.trim(); if(!text) return;
  const m={id:crypto.randomUUID(),name:myName,text,clock:clock+1};
  if(!accept(m)){status('Room history limit reached (1000 messages).');return;}
  render(); $('message').value='';
  try {await chat.send(m);} catch {status('Message saved locally; sending failed.');}
});
$('invite').onclick=async()=>{const url=new URL(location.href);url.searchParams.set('room',$('room').value.trim());try{await navigator.clipboard.writeText(url.href);status('Invite copied. Share password separately.');}catch{window.prompt('Copy invite link',url.href);}};
$('leave').onclick=async()=>{if(room) await room.leave();room=null;peers.clear();$('workspace').hidden=true;$('join').querySelector('button').disabled=false;status('Left room. Local history retained.');};
