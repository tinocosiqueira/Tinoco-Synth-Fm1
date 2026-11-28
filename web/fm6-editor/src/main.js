import './style.css';

const HEADER = [0xf0, 0x7d, 0x46, 0x4c];
const CMD = { GET: 68, PUT: 69, PATCH_LIST: 70, BEGIN: 74, WRITE: 75, END: 76, LIST: 77 };
const N = 32;
const state = {
  voices: Array.from({ length: N }, (_, i) => ({ slot: i, data: null, name: '', category: '', source: '', status: 'empty' })),
  selected: 0, input: null, output: null, midi: null, online: false, bankName: 'TINoco FM6', logs: [], pending: false, notice: '', readQueue: [], activeRead: null
};

const clamp = (n, a, b) => Math.max(a, Math.min(b, Number(n) || 0));
const ascii = b => String.fromCharCode(...b);
const clean = s => { const text = s instanceof Uint8Array || Array.isArray(s) ? ascii(s) : String(s || ''); return text.replace(/[^\x20-\x7e]/g, ' ').trim(); };
const asciiName = s => String(s || '').replace(/[^\x20-\x7e]/g, ' ').slice(0, 10).padEnd(10, ' ');
const nameOf = data => clean(data ? data.slice(118, 128) : '') || 'UNTITLED';
const bytes = u => u instanceof Uint8Array ? u : new Uint8Array(u);

function log(message, kind = '') {
  const stamp = new Date().toLocaleTimeString('pt-BR', { hour12: false });
  state.logs.unshift(`[${stamp}] ${message}`);
  state.logs = state.logs.slice(0, 80);
  const el = document.querySelector('#log');
  if (el) el.textContent = state.logs.join('\n');
  if (kind) toast(message, kind);
}
function toast(message) {
  state.notice = message;
  const old = document.querySelector('.toast'); old?.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = message; document.body.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}
function crc32(data) {
  let c = 0xffffffff;
  for (const x of data) { c ^= x; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0); }
  return (c ^ 0xffffffff) >>> 0;
}
function crcPayload(c) { return Uint8Array.from([0xf0, 0x7d, 0x46, 0x4c, CMD.END, ...Array.from({ length: 10 }, (_, i) => (state.bankName.padEnd(10, ' ').charCodeAt(i) & 127)), ...Array.from({ length: 5 }, (_, i) => (c >>> (7 * i)) & 127), 0xf7]); }
function frame(cmd, payload = []) { return Uint8Array.from([...HEADER, cmd, ...payload, 0xf7]); }
function validRecord(data) {
  return data && data.length === 128 && data.every(x => x < 128);
}
function validateRecord(data) {
  const problems = [];
  if (!data || data.length !== 128) problems.push(`tamanho ${data?.length || 0}, esperado 128`);
  if (data && data.some(x => x > 127)) problems.push('há bytes fora do intervalo SysEx 7-bit');
  if (data) {
    for (let i = 0; i < 6; i++) { const o = i * 17; for (let j = 0; j < 11; j++) if (data[o + j] > 99) problems.push(`OP${i + 1} parâmetro ${j} acima de 99`); }
    for (const i of [...Array(8).keys(), 112, 113, 114, 115]) if (data[i] > 99) problems.push(`parâmetro global ${i} acima de 99`);
    if (data[110] > 31) problems.push('algoritmo fora de 0–31');
  }
  return problems;
}
function sanitize(data, displayName) {
  const q = Uint8Array.from(data); const warnings = [];
  for (let i = 0; i < 6; i++) { const o = i * 17; for (let j = 0; j < 11; j++) { if (q[o + j] > 99) warnings.push(`OP${i + 1}/${j}`); q[o + j] = Math.min(q[o + j], 99); } q[o + 14] = (q[o + 14] & 7) | (Math.min((q[o + 14] >> 3) & 15, 14) << 3); q[o + 15] &= 0x3f; q[o + 16] = Math.min(q[o + 16], 99); }
  for (const i of [...Array(8).keys(), 112, 113, 114, 115]) q[i] = Math.min(q[i], 99);
  q[110] &= 31; q[111] &= 15; q[116] = (q[116] & 1) | (((q[116] >> 1) & 7) << 1) | (((q[116] >> 4) & 7) << 4); q[117] &= 127;
  const label = asciiName(displayName || nameOf(q)).toUpperCase();
  q.set([...label].map(c => c.charCodeAt(0)), 118); return { data: q, warnings };
}
function dx7Checksum(body) { return (-body.reduce((a, b) => a + b, 0)) & 127; }
function dx7ToFm6(packed) {
  if (packed.length !== 128) throw new Error('voz DX7 precisa ter 128 bytes compactados');
  const raw = new Uint8Array(155);
  for (let k = 0; k < 6; k++) {
    const p = k * 17, o = k * 21; raw.set(packed.slice(p, p + 11), o);
    raw[o + 11] = packed[p + 11] & 3; raw[o + 12] = (packed[p + 11] >> 2) & 3;
    raw[o + 13] = packed[p + 12] & 7; raw[o + 20] = (packed[p + 12] >> 3) & 15;
    raw[o + 14] = packed[p + 13] & 3; raw[o + 15] = (packed[p + 13] >> 2) & 7;
    raw[o + 16] = packed[p + 14]; raw[o + 17] = packed[p + 15] & 1;
    raw[o + 18] = (packed[p + 15] >> 1) & 31; raw[o + 19] = packed[p + 16];
  }
  raw.set(packed.slice(102, 111), 126); raw[135] = packed[111] & 7; raw[136] = (packed[111] >> 3) & 1;
  raw.set(packed.slice(112, 116), 137); raw[141] = packed[116] & 1; raw[142] = (packed[116] >> 1) & 7;
  raw[143] = (packed[116] >> 4) & 7; raw[144] = packed[117]; raw.set(packed.slice(118, 128), 145);
  const out = new Uint8Array(128);
  for (let k = 0; k < 6; k++) { const o = k * 21, p = k * 17; out.set(raw.slice(o, o + 11), p); out[p + 11] = (raw[o + 11] & 3) | ((raw[o + 12] & 3) << 2); out[p + 12] = (raw[o + 13] & 7) | ((raw[o + 20] & 15) << 3); out[p + 13] = (raw[o + 14] & 3) | ((raw[o + 15] & 7) << 2); out[p + 14] = raw[o + 16]; out[p + 15] = (raw[o + 17] & 1) | ((raw[o + 18] & 31) << 1); out[p + 16] = raw[o + 19]; }
  out.set(raw.slice(126, 135), 102); out[111] = (raw[135] & 7) | ((raw[136] & 1) << 3); out.set(raw.slice(137, 141), 112);
  out[116] = (raw[141] & 1) | ((raw[142] & 7) << 1) | ((raw[143] & 7) << 4); out[117] = raw[144]; out.set(raw.slice(145, 155), 118);
  return out;
}
function parseDx7(buffer) {
  const b = bytes(buffer); if (b.length !== 4104 || !HEADER_DX7.every((x, i) => b[i] === x) || b[4103] !== 0xf7) throw new Error('arquivo não é bulk DX7 padrão de 32 vozes');
  const body = b.slice(6, 4102); if (dx7Checksum(body) !== b[4102]) throw new Error('checksum DX7 inválido');
  return Array.from({ length: 32 }, (_, i) => dx7ToFm6(b.slice(6 + i * 128, 6 + (i + 1) * 128)));
}
const HEADER_DX7 = [0xf0, 0x43, 0x00, 0x09, 0x20, 0x00];
function parseTinoco(buffer) {
  const b = bytes(buffer), records = []; let i = 0, bankName = '', begun = false, ended = false, written = [];
  while (i < b.length) {
    if (b[i] !== 0xf0 || b[i + 1] !== 0x7d || b[i + 2] !== 0x46 || b[i + 3] !== 0x4c) throw new Error('frame Tinoco inválido');
    const end = b.indexOf(0xf7, i + 5); if (end < 0) throw new Error('SysEx Tinoco sem F7'); const f = b.slice(i, end + 1), cmd = f[4], payload = f.slice(5, -1);
    if (payload.some(x => x > 127)) throw new Error(`cmd ${cmd}: byte fora do intervalo 7-bit`);
    if (cmd === CMD.BEGIN && f.length === 6 && !begun) begun = true;
    else if (cmd === CMD.WRITE && begun && f.length === 135 && payload[0] < 32 && validRecord(payload.slice(1))) { if (written.includes(payload[0])) throw new Error(`slot B${payload[0] + 1} repetido`); written.push(payload[0]); records.push({ slot: payload[0], data: payload.slice(1) }); }
    else if (cmd === CMD.END && begun && f.length === 21 && !ended) { const expected = payload[10] | (payload[11] << 7) | (payload[12] << 14) | (payload[13] << 21) | (payload[14] << 28); const actual = crc32(Uint8Array.from(records.flatMap(r => [...r.data]))); if (actual !== expected) throw new Error(`CRC Tinoco inválido: esperado ${expected.toString(16)}, calculado ${actual.toString(16)}`); bankName = clean(payload.slice(0, 10)); ended = true; }
    else if (cmd !== CMD.LIST) throw new Error(`frame Tinoco inesperado ou tamanho inválido: cmd ${cmd}`);
    i = end + 1;
  }
  if (!begun || !ended) throw new Error('banco Tinoco precisa de BEGIN, WRITE e END'); return { records, bankName };
}
function parseFile(file, buffer) {
  const ext = file.name.toLowerCase();
  if (ext.endsWith('.fm6') || (buffer.byteLength === 128 && !ext.endsWith('.syx'))) return [{ data: bytes(buffer), source: file.name }];
  if (ext.endsWith('.syx') || bytes(buffer)[0] === 0xf0) {
    const b = bytes(buffer); if (b.length === 4104 && b[1] === 0x43) return parseDx7(b).map((data, i) => ({ data, source: `${file.name} · DX7 #${i + 1}` }));
    return parseTinoco(b).records.map(r => ({ data: r.data, source: `${file.name} · B${r.slot + 1}`, slot: r.slot }));
  }
  throw new Error('formato não reconhecido; use .fm6 ou .syx');
}
function putVoice(slot, raw, source = 'importado', requestedName = '') {
  const result = sanitize(raw, requestedName || nameOf(raw)); const problems = validateRecord(result.data);
  if (problems.length) throw new Error(`B${slot + 1}: ${problems[0]}`);
  state.voices[slot] = { slot, data: result.data, name: nameOf(result.data), category: categoryFor(result.data), source, status: 'ready', warnings: result.warnings };
  return result.warnings;
}
function categoryFor(data) { const alg = data?.[110] ?? 0; return alg < 8 ? 'FM' : alg < 16 ? 'MOTION' : alg < 24 ? 'PAD' : 'LEAD'; }
function emptySlots() { return state.voices.filter(v => v.data).length; }

function midiName(p) { return p ? `${p.name || 'MIDI'}${p.manufacturer ? ` · ${p.manufacturer}` : ''}` : 'Nenhuma porta'; }
async function connectMIDI() {
  if (!navigator.requestMIDIAccess) throw new Error('este navegador não oferece Web MIDI; use Chrome ou Edge em computador');
  state.midi = await navigator.requestMIDIAccess({ sysex: true }); state.midi.onstatechange = refreshPorts; refreshPorts(); log('Acesso Web MIDI autorizado.');
}
function refreshPorts() {
  if (!state.midi) return; const ins = [...state.midi.inputs.values()], outs = [...state.midi.outputs.values()];
  const oldIn = state.input?.id, oldOut = state.output?.id; state.input = ins.find(p => p.id === oldIn) || ins[0] || null; state.output = outs.find(p => p.id === oldOut) || outs[0] || null; state.online = !!state.output; if (state.input) state.input.onmidimessage = onMIDIMessage; render();
}
function selectPort(type, id) { const collection = type === 'input' ? state.midi?.inputs : state.midi?.outputs; const p = [...(collection?.values() || [])].find(x => x.id === id) || null; if (type === 'input') { state.input = p; if (p) p.onmidimessage = onMIDIMessage; } else state.output = p; state.online = !!state.output; render(); }
function onMIDIMessage(event) { const b = bytes(event.data); if (b[0] !== 0xf0 || b[b.length - 1] !== 0xf7) return; const cmd = b[4], payload = b.slice(5, -1); if (b[1] === 0x7d && b[2] === 0x46 && b[3] === 0x4c) { log(`Resposta Tinoco cmd ${cmd}: ${payload.length} bytes`); if (cmd === CMD.GET) parseGetReply(payload); if (cmd === CMD.LIST) parseListReply(payload); if (cmd === CMD.END) log(`Banco finalizado: rc=${payload[0] ?? '?'} · vozes=${payload[1] ?? '?'}`, payload[0] ? 'error' : ''); } }
function parseGetReply(payload) { const target = payload[0], index = payload[1], rc = payload[2], req = state.activeRead; state.activeRead = null; if (rc === 0 && payload.length === 131) { const slot = req?.slot ?? state.selected; try { putVoice(slot, payload.slice(3), req?.label || `FM-1 · alvo ${target}/${index}`); state.selected = slot; log(`Leitura concluída: ${req?.label || `alvo ${target}/${index}`} → B${slot + 1}.`); } catch (e) { log(`Leitura inválida do FM-1: ${e.message}`); } render(); } else { log(`Leitura FM6 recusada: alvo ${target ?? '?'} índice ${index ?? '?'} · rc=${rc ?? '?'}.`); render(); } sendNextRead(); }
function parseListReply(payload) { const count = payload[0], has = payload[1]; let pos = 2; const readString = () => { const start = pos; while (pos < payload.length && payload[pos]) pos++; const s = clean(payload.slice(start, pos)); pos++; return s; }; const bank = readString(); const names = []; for (let i = 0; i < count && i < 32; i++) { const used = payload[pos++]; names[i] = used ? readString() : ''; } names.forEach((n, i) => { if (n) { state.voices[i].name = n; if (!state.voices[i].data) state.voices[i].status = 'device'; } }); log(`FM6B_LIST: ${has ? `banco “${bank}”` : 'nenhum banco'} · ${names.filter(Boolean).length} slots com nome`); render(); }
function sendFrame(f) { if (!state.output) throw new Error('selecione uma saída MIDI'); if (f[0] !== 0xf0 || f[f.length - 1] !== 0xf7 || f.slice(1, -1).some(x => x > 127)) throw new Error('frame SysEx inválido: bytes precisam ser 7-bit'); state.output.send(f); }
const wait = ms => new Promise(r => setTimeout(r, ms));
async function sendToTrack() {
  const v = state.voices[state.selected]; if (!v?.data) return toast('Selecione uma voz antes'); if (!state.output) return toast('Conecte uma saída MIDI antes');
  try { if (validateRecord(v.data).length) throw new Error('voz inválida: corrija os parâmetros antes de enviar'); sendFrame(frame(CMD.PUT, [0, 0, ...v.data])); log(`FM6_PUT: ${v.name} enviado para a Track 1.`); toast('Voz enviada para a Track 1.'); } catch (e) { log(`Erro de envio à track: ${e.message}`); toast(e.message); }
}
async function transfer(slots, label) {
  if (state.pending) return; if (!state.output) return toast('Conecte uma saída MIDI antes de enviar'); const records = slots.map(i => state.voices[i]).filter(v => v.data); if (records.some(v => validateRecord(v.data).length)) throw new Error('há uma voz inválida no envio'); if (!records.length) return toast('Não há patches ocupados para enviar');
  state.pending = true; render(); try { sendFrame(frame(CMD.BEGIN)); log(`${label}: FM6B_BEGIN enviado`); await wait(80); let all = []; for (const v of records) { sendFrame(frame(CMD.WRITE, [v.slot, ...v.data])); all.push(...v.data); log(`${label}: B${v.slot + 1} · ${v.name}`); await wait(55); } const c = crc32(Uint8Array.from(all)); sendFrame(crcPayload(c)); log(`${label}: FM6B_END enviado · CRC ${c.toString(16).padStart(8, '0')}`); await wait(120); const first = records[0]?.slot, last = records[records.length - 1]?.slot; const range = first === undefined ? 'nenhum slot' : first === last ? `B${first + 1}` : `B${first + 1}–B${last + 1}`; log(`${label}: gravação concluída com rc aguardando resposta. No FM-1, use engine FM6 e o parâmetro SLOT para selecionar ${range}.`); toast(`${label} enviado. No FM-1: FM6 → SLOT → ${range}.`); } catch (e) { log(`Erro de envio: ${e.message}`); toast(e.message); } finally { state.pending = false; render(); }
}
function downloadBank() { const list = state.voices.filter(v => v.data); if (!list.length) return toast('Nenhum patch para exportar'); const all = []; const push = f => all.push(...f); push(frame(CMD.BEGIN)); let raw = []; for (const v of list) { push(frame(CMD.WRITE, [v.slot, ...v.data])); raw.push(...v.data); } push(crcPayload(crc32(Uint8Array.from(raw)))); const blob = new Blob([Uint8Array.from(all)], { type: 'application/octet-stream' }); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'tinoco-fm6-bank.syx' }); a.click(); URL.revokeObjectURL(a.href); log('Banco Tinoco exportado como SysEx.'); }
function requestList() { if (!state.output) return toast('Selecione uma saída MIDI antes'); sendFrame(frame(CMD.LIST)); log('FM6B_LIST solicitado: o FM-1 responderá somente nomes e ocupação B1–B32.'); }
function sendNextRead() { if (state.activeRead || !state.readQueue.length) return; const req = state.readQueue.shift(); state.activeRead = req; try { sendFrame(frame(CMD.GET, [req.target, req.index])); log(`Lendo ${req.label}…`); setTimeout(() => { if (state.activeRead === req) { state.activeRead = null; log(`Sem resposta para ${req.label}. Confira a entrada MIDI selecionada.`); sendNextRead(); } }, 1400); } catch (e) { state.activeRead = null; state.readQueue = []; log(`Erro ao ler ${req.label}: ${e.message}`); toast(e.message); } }
function readTracks() { if (!state.output) return toast('Selecione uma saída MIDI antes'); if (state.activeRead || state.readQueue.length) return toast('Já existe uma leitura em andamento'); state.readQueue = [0, 1, 2, 3].map(i => ({ target: 0, index: i, slot: i, label: `Track ${i + 1}` })); log('Leitura das quatro tracks iniciada: os sons serão carregados em B1–B4.'); sendNextRead(); }

function rangeRow(label, value, max, key, suffix = '') { return `<div class="param-row"><span>${label}</span><input type="range" min="0" max="${max}" value="${value}" data-key="${key}"><span class="value" data-value="${key}">${value}${suffix}</span></div>`; }
function opView(data, i) { const o = i * 17, packed = data.slice(o, o + 17); const det = (packed[12] >> 3) & 15, fc = (packed[15] >> 1) & 31; return `<div class="op"><h4>OPERADOR ${i + 1} <span style="float:right;color:#789099">${i === 0 ? 'CARRIER?' : ''}</span></h4>${[0,1,2,3].map(j => rangeRow(`R${j + 1}`, packed[j], 99, `op${i}.r${j}`)).join('')}${[0,1,2,3].map(j => rangeRow(`L${j + 1}`, packed[4 + j], 99, `op${i}.l${j}`)).join('')} ${rangeRow('NÍVEL', packed[14], 99, `op${i}.ol`)}${rangeRow('COARSE', fc, 31, `op${i}.fc`)}${rangeRow('FINE', packed[16], 99, `op${i}.ff`)}${rangeRow('DETUNE', det, 14, `op${i}.det`)}${rangeRow('BREAKPOINT', packed[8], 99, `op${i}.bp`)}${rangeRow('LEFT DEPTH', packed[9], 99, `op${i}.ld`)}${rangeRow('RIGHT DEPTH', packed[10], 99, `op${i}.rd`)}</div>`; }
function editorView(v) { if (!v?.data) return `<div class="panel"><h2>EDITOR DE VOZ</h2><p class="help">Selecione um slot ocupado ou importe um arquivo DX7/FM6. Os controles editam o registro FM6 compactado em tempo real.</p></div>`; const d = v.data; return `<div class="panel"><div class="toolbar"><div><h2>EDITOR DE VOZ · B${v.slot + 1}</h2><small>${v.source || 'voz local'} · ${v.warnings?.length ? `${v.warnings.length} ajustes de limite` : 'sem ajustes de limite'}</small></div><div class="actions"><button class="btn primary" data-action="send-one">Gravar só este B no banco</button><button class="btn" data-action="send-track">Testar na Track 1</button><button class="btn" data-action="download-one">Baixar .fm6</button></div></div><div class="editor-grid"><div><div class="control"><label>Nome no dispositivo · máximo 10 caracteres</label><input id="voice-name" maxlength="10" value="${v.name.replace(/"/g, '&quot;')}"></div>${rangeRow('ALGORITMO', d[110], 31, 'alg', '')}${rangeRow('FEEDBACK', d[111] & 7, 7, 'fb', '')}${rangeRow('TRANSPOSE', d[117], 127, 'transpose', '')}<h3>Pitch envelope</h3>${[0,1,2,3].map(i => rangeRow(`RATE ${i + 1}`, d[102 + i], 99, `pr${i}`)).join('')}${[0,1,2,3].map(i => rangeRow(`LEVEL ${i + 1}`, d[106 + i], 99, `pl${i}`)).join('')}</div><div><h3>LFO</h3>${rangeRow('SPEED', d[112], 99, 'lfs')}${rangeRow('DELAY', d[113], 99, 'lfd')}${rangeRow('PMD', d[114], 99, 'lpmd')}${rangeRow('AMD', d[115], 99, 'lamd')}<h3>Banco</h3><div class="control"><label>Categoria</label><input id="voice-category" value="${v.category || ''}" maxlength="14"></div><p class="help">A voz será transmitida como B${v.slot + 1}. “Gravar só este B no banco” inicia uma gravação de banco e substitui os demais slots no FM-1. Use “Enviar banco” para escrever todos os patches ocupados da biblioteca local.</p></div></div><h3>Operadores · editor FM6</h3><div class="ops">${[0,1,2,3,4,5].map(i => opView(d, i)).join('')}</div></div>`; }
function render() {
  const ins = [...(state.midi?.inputs?.values() || [])], outs = [...(state.midi?.outputs?.values() || [])], v = state.voices[state.selected];
  document.querySelector('#app').innerHTML = `<main class="shell"><header class="topbar"><div><div class="eyebrow">TINoco / FM-1 / TOOL 01</div><div class="brand">FM6 EDITOR</div><div class="subtitle">Editor de sons, conversor DX7 e transmissor seguro para o firmware Tinoco Synth.</div></div><div class="status"><span class="dot ${state.online ? 'good' : ''}"></span>${state.online ? 'MIDI ONLINE' : 'MIDI OFFLINE'}</div></header><div class="layout"><aside class="side"><section class="panel"><h2>CONEXÃO MIDI</h2><button class="btn primary full" data-action="connect">${state.midi ? 'Atualizar portas' : 'Conectar MIDI / SysEx'}</button><div class="control"><label>Entrada · respostas FM-1</label><select id="input-port"><option value="">${midiName(state.input)}</option>${ins.map(p => `<option value="${p.id}" ${state.input?.id === p.id ? 'selected' : ''}>${midiName(p)}</option>`).join('')}</select></div><div class="control"><label>Saída · envio ao FM-1</label><select id="output-port"><option value="">${midiName(state.output)}</option>${outs.map(p => `<option value="${p.id}" ${state.output?.id === p.id ? 'selected' : ''}>${midiName(p)}</option>`).join('')}</select></div><div class="actions"><button class="btn" data-action="test">Testar conexão</button><button class="btn" data-action="list">Ler nomes B1–B32</button><button class="btn" data-action="read-tracks">Ler vozes Track 1–4</button></div></section><section class="panel"><h2>IMPORTAR / CONVERTER</h2><p class="help">O conversor lê bulk DX7 de 32 vozes e registros .fm6. Os parâmetros DX7 são sanitizados para os limites do motor FM6.</p><p class="help"><strong>Importar arquivo:</strong> clique em “Selecionar DX7 / FM6”, escolha o arquivo no computador e aguarde a mensagem de patches carregados. Isso preenche a biblioteca local; ainda não envia nada ao FM-1.</p><input id="file-input" type="file" accept=".syx,.fm6" multiple hidden><button class="btn primary full" data-action="choose-file">Selecionar DX7 / FM6</button><div class="control"><label>Destino da importação</label><select id="import-mode"><option value="sequential">Slots sequenciais B1–B32</option><option value="selected">A partir do slot selecionado</option></select></div><button class="btn full" data-action="clear">Limpar slots</button></section><section class="panel"><h2>INSTRUÇÕES RÁPIDAS</h2><p class="help"><strong>1.</strong> Use Chrome ou Edge em computador; conecte o FM-1 por USB e permita MIDI/SysEx.<br><strong>2.</strong> Selecione a <strong>Entrada</strong> e a <strong>Saída</strong> MIDI do FM-1; normalmente são duas portas do mesmo dispositivo.<br><strong>3.</strong> Para carregar sons do equipamento, clique <strong>Ler vozes Track 1–4</strong>. Para o banco B1–B32, <strong>Ler nomes</strong> só consulta nomes: o firmware não oferece download dos bytes do banco.<br><strong>4.</strong> Para arquivos, clique <strong>Selecionar DX7 / FM6</strong>, escolha .syx ou .fm6 e revise os slots.<br><strong>5.</strong> Só depois use <strong>Enviar banco</strong> ou <strong>Enviar à Track 1</strong>.</p></section></aside><section class="main"><div class="notice"><strong>COMO ENCONTRAR NO FM-1:</strong> “Enviar à Track 1” apenas troca o som da Track 1. Para gravar B1–B32, use “Enviar banco”; depois, no FM-1, selecione o motor <strong>FM6</strong>, escolha o parâmetro <strong>SLOT</strong> e gire até <strong>B1–B32</strong>. Esses sons não aparecem na lista de Program Change.<br><strong>PROTEÇÃO:</strong> a ferramenta nunca envia automaticamente ao importar ou editar. Primeiro revise os slots e só depois confirme o envio. Arquivos DX7 originais são convertidos; não são enviados diretamente ao protocolo Tinoco.</div><section class="panel"><div class="toolbar"><div><h2>BANCO FM6 · ${emptySlots()}/32 OCUPADOS</h2><small>Slots do banco persistente Tinoco · selecione um patch para editar</small></div><div class="actions"><button class="btn" data-action="download-bank">Exportar banco .syx</button><button class="btn primary" data-action="send-bank" ${state.pending ? 'disabled' : ''}>${state.pending ? 'Enviando…' : 'Enviar banco'}</button></div></div><div class="slots">${state.voices.map((x, i) => `<button class="slot ${x.data ? '' : 'empty'} ${i === state.selected ? 'selected' : ''}" data-slot="${i}"><div class="slot-num">B${i + 1}</div><div class="slot-name">${x.data ? x.name : x.name || 'VAZIO'}</div><div class="slot-meta">${x.data ? (x.category || 'FM6') : x.status === 'device' ? 'NO FM-1' : 'livre'}</div></button>`).join('')}</div></section>${editorView(v)}<section class="panel"><div class="toolbar"><h2>MONITOR DE PROTOCOLO</h2><button class="btn" data-action="clear-log">Limpar log</button></div><div id="log" class="log">${state.logs.join('\n') || 'Aguardando conexão e operações.'}</div></section></section></div></main>`;
}
function updateData(key, value) { const v = state.voices[state.selected]; if (!v?.data) return; const d = v.data, n = Number(value); if (key === 'alg') d[110] = clamp(n, 0, 31); else if (key === 'fb') d[111] = (d[111] & 8) | clamp(n, 0, 7); else if (key === 'transpose') d[117] = clamp(n, 0, 127); else if (['lfs','lfd','lpmd','lamd'].includes(key)) d[{lfs:112,lfd:113,lpmd:114,lamd:115}[key]] = clamp(n, 0, 99); else if (key.startsWith('pr')) d[102 + Number(key.slice(2))] = clamp(n, 0, 99); else if (key.startsWith('pl')) d[106 + Number(key.slice(2))] = clamp(n, 0, 99); else { const m = key.match(/^op(\d+)\.(r|l)(\d)$/); const m2 = key.match(/^op(\d+)\.(ol|fc|ff|det|bp|ld|rd)$/); if (m) d[Number(m[1]) * 17 + (m[2] === 'r' ? Number(m[3]) : 4 + Number(m[3]))] = clamp(n, 0, 99); else if (m2) { const o = Number(m2[1]) * 17, x = m2[2]; if (x === 'ol') d[o + 14] = clamp(n, 0, 99); if (x === 'fc') d[o + 15] = (d[o + 15] & 1) | (clamp(n, 0, 31) << 1); if (x === 'ff') d[o + 16] = clamp(n, 0, 99); if (x === 'det') d[o + 12] = (d[o + 12] & 7) | (clamp(n, 0, 14) << 3); if (x === 'bp') d[o + 8] = clamp(n, 0, 99); if (x === 'ld') d[o + 9] = clamp(n, 0, 99); if (x === 'rd') d[o + 10] = clamp(n, 0, 99); } }
  v.name = nameOf(d);
}

async function importFiles(files) { const mode = document.querySelector('#import-mode')?.value || 'sequential'; let next = mode === 'selected' ? state.selected : 0, total = 0; for (const file of files) { try { const entries = parseFile(file, await file.arrayBuffer()); for (const e of entries) { const slot = e.slot ?? next; if (slot >= 32) break; const warnings = putVoice(slot, e.data, e.source); if (e.slot == null) next = slot + 1; total++; if (warnings.length) log(`B${slot + 1}: ${warnings.length} valores ajustados aos limites FM6.`); } log(`${file.name}: ${entries.length} registro(s) convertido(s)/importado(s).`); } catch (e) { log(`${file.name}: ERRO · ${e.message}`); toast(e.message); } } render(); toast(`${total} patch${total === 1 ? '' : 'es'} carregado${total === 1 ? '' : 's'} localmente. Revise antes de enviar.`); }
function downloadBytes(data, name) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data])), download: name }); a.click(); URL.revokeObjectURL(a.href); }
function bind() {
  document.addEventListener('click', async e => { const action = e.target.closest('[data-action]')?.dataset.action; if (action) { try { if (action === 'connect') await connectMIDI(); if (action === 'choose-file') document.querySelector('#file-input').click(); if (action === 'send-bank') await transfer(state.voices.map((_, i) => i), 'Banco'); if (action === 'send-one') await transfer([state.selected], 'Voz (banco de um slot)'); if (action === 'send-track') await sendToTrack(); if (action === 'list') requestList(); if (action === 'read-tracks') readTracks(); if (action === 'test') { sendFrame(frame(CMD.LIST)); log('Teste: FM6B_LIST enviado.'); } if (action === 'download-bank') downloadBank(); if (action === 'download-one') downloadBytes(state.voices[state.selected].data, `B${state.selected + 1}-${state.voices[state.selected].name.trim() || 'voice'}.fm6`); if (action === 'clear') { if (confirm('Limpar os 32 slots locais? Isso não altera o FM-1 até um envio explícito.')) { state.voices = state.voices.map((v, i) => ({ slot: i, data: null, name: '', category: '', source: '', status: 'empty' })); render(); } } if (action === 'clear-log') { state.logs = []; render(); } } catch (err) { log(`ERRO: ${err.message}`); toast(err.message); } return; } const slot = e.target.closest('[data-slot]')?.dataset.slot; if (slot !== undefined) { state.selected = Number(slot); render(); } });
  document.addEventListener('change', e => { if (e.target.id === 'file-input') importFiles(e.target.files); if (e.target.id === 'input-port') selectPort('input', e.target.value); if (e.target.id === 'output-port') selectPort('output', e.target.value); if (e.target.matches('[data-key]')) { updateData(e.target.dataset.key, e.target.value); render(); } if (e.target.id === 'voice-name') { const v = state.voices[state.selected]; const name = asciiName(e.target.value); v.data.set([...name].map(c => c.charCodeAt(0)), 118); v.name = nameOf(v.data); render(); } if (e.target.id === 'voice-category') { state.voices[state.selected].category = e.target.value; render(); } });
  document.addEventListener('input', e => { const k = e.target.dataset.key; if (k) { const out = document.querySelector(`[data-value="${k}"]`); if (out) out.textContent = e.target.value; } });
}
bind(); render();
