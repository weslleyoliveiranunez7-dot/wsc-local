// Toda ação humana passa por comando(), para o multiplayer (etapa 6) só precisar enviar o comando pela rede
const W = 400, H = 640, GOL = 120, FORMAS = { // goleiro primeiro, o mais adiantado por último
  '1-2-1': [[200,610],[200,500],[80,420],[320,420],[200,350]],
  '2-2': [[200,610],[105,500],[295,500],[105,370],[295,370]],
  '3-1': [[200,610],[65,470],[200,510],[335,470],[200,345]]
};
let J = null;
function escolher(meu) {
  if (meu === undefined) {
    tela.innerHTML = '<button onclick="menu()">Voltar</button><h2>Escolha seu time</h2><div class="lista">' +
      TIMES.map((t, i) => `<button class="time" style="--c:${t.cor}" onclick="escolher(${i})">${t.nome}</button>`).join('') + '</div>';
  } else novaPartida(meu, (meu + 1 + Math.floor(Math.random() * 7)) % 8);
}
// atk: 0 = seu ataque, 1 = sua defesa. falta: {x, y} quando é cobrança de falta
function iniciarLance(times, atk, falta, fim) {
  tela.innerHTML = `<p>${atk ? 'Defenda! Toque no rival para dar o bote (cuidado com falta) ou num espaço para marcar.' : 'Seu ataque! Toque: passe (2x: por cima). Arraste: chute.'}</p><canvas id="c" width="${W}" height="${H}"></canvas>`;
  const jog = times.flatMap((ti, lado) => titulares(lado).map((p, i) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(boneco(p.nome, TIMES[ti].cor));
    return { nome: p.nome, ovr: p.ovr, lado, i, img };
  }));
  J = { rec: [], acc: 0, times, jog, atk, fim, t: 14, aviso: 0, antes: 0, msg: '' };
  const frente = atk ? 130 : -130;
  jog.forEach(p => { const c = casa(p); p.x = c.x; p.y = p.i ? c.y + (p.lado === atk ? frente : frente * .35) : c.y; p.alvo = null; });
  const dono = jog.find(p => p.lado === atk && p.i === 4);
  dono.x = falta ? falta.x : W / 2; dono.y = falta ? falta.y : H / 2 + (atk ? 40 : -40);
  if (falta) jog.filter(p => p.lado !== atk && p.i && dist(p, dono) < 90).forEach(p => p.y = Math.max(40, Math.min(H - 40, dono.y + (atk ? 90 : -90))));
  J.bola = { x: dono.x, y: dono.y, vx: 0, vy: 0, curva: 0, dono, livre: 0, posse: falta ? -2 : 0 };
  ligarToques(t => comando(0, t));
  requestAnimationFrame(quadro);
}
function ligarToques(enviar) {
  const c = document.getElementById('c');
  const ponto = e => { const r = c.getBoundingClientRect(), v = J.vista; return { x: v.x + (e.clientX - r.left) * v.w / r.width, y: v.y + (e.clientY - r.top) * v.h / r.height }; };
  const soltar = () => { if (J) J.traco = null; };
  c.onpointerdown = e => {
    // tela cheia deitada (o navegador só deixa depois de um toque)
    document.documentElement.requestFullscreen?.().then(() => screen.orientation.lock?.('landscape')).catch(() => {});
    if (!J?.vista) return;
    c.setPointerCapture(e.pointerId); J.traco = [ponto(e)];
  };
  c.onpointermove = e => J?.traco?.push(ponto(e));
  c.onpointerup = () => { if (J?.traco) enviar(J.traco); soltar(); };
  c.onpointercancel = soltar;
}
function sair() { J = null; clearInterval(relogio); menu(); }
const AVISOS = { gol: 'GOL!', golAdv: 'Gol deles', defesa: 'Defendeu!', perdeu: 'Perdeu a bola', recuperou: 'Roubou!', fora: 'Pra fora', falta: 'Falta!', fim: 'Fim do lance' };
function acabar(res, onde) {
  const gol = res === 'gol' || res === 'golAdv';
  if (gol || res === 'falta') efeito(gol);
  if (gol) { gravarQuadro(); guardarReplay({ titulo: `Gol do ${TIMES[J.times[res === 'gol' ? 0 : 1]].nome}: ${TIMES[J.times[0]].nome} x ${TIMES[J.times[1]].nome}`, jog: J.jog.map(p => [p.nome, p.lado, J.times[p.lado]]), quadros: J.rec }); } const c = J.bola.chutador; if (gol && c && c.lado === (res === 'gol' ? 0 : 1)) autor(c.nome, c.lado); J.res = res; J.onde = onde; J.msg = AVISOS[res]; J.aviso = 1.4; }
const casa = p => { const [x, y] = FORMAS[P.formas[p.lado]][p.i]; return p.lado ? { x: W - x, y: H - y } : { x, y }; };
const gravarQuadro = () => J.rec.push([...J.jog, J.bola].flatMap(p => [Math.round(p.x), Math.round(p.y)]));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function chutar(dir, forca, curva = 0) {
  const b = J.bola, d = Math.hypot(dir.x, dir.y) || 1;
  b.chutador = b.ultimo = b.dono; b.dono = null; b.livre = .3;
  b.alto = 0; b.vx = dir.x / d * forca; b.vy = dir.y / d * forca; b.curva = curva;
}
const passar = q => { const b = J.bola, d = dist(b, q), t = Math.min(.6, d / 450); chutar({ x: q.x + (q.vx || 0) * t - b.x, y: q.y + (q.vy || 0) * t - b.y }, Math.min(520, 150 + d * 1.3)); };
function comando(lado, traco) {
  if (!J) return;
  const ini = traco[0], fim = traco[traco.length - 1], b = J.bola, meus = J.jog.filter(p => p.lado === lado);
  const meu = b.dono && b.dono.lado === lado;
  if (dist(ini, fim) > 30) {
    if (!meu) return;
    const d = { x: fim.x - ini.x, y: fim.y - ini.y }, meio = traco[Math.floor(traco.length / 2)];
    const arco = (d.x * (meio.y - ini.y) - d.y * (meio.x - ini.x)) / Math.hypot(d.x, d.y); // desvio do traço
    const c = Math.max(-1.6, Math.min(1.6, -arco / 30));
    // sai aberto para o lado do arco e volta
    const g = -c * .35, dir = { x: d.x * Math.cos(g) - d.y * Math.sin(g), y: d.x * Math.sin(g) + d.y * Math.cos(g) };
    return chutar(dir, 480 + (b.dono.ovr - 75) * 5, c);
  }
  const colega = meus.find(p => p !== b.dono && dist(p, fim) < 36);
  if (!b.dono && colega && b.ultimo?.lado === lado && b.livre > 0) { b.alto = .55; return; }
  if (meu) { if (colega) passar(colega); else b.dono.alvo = fim; }
  else {
    const m = meus.filter(p => p.i).sort((p, q) => dist(p, fim) - dist(q, fim))[0];
    m.bote = !!b.dono && dist(b.dono, fim) < 40; m.alvo = m.bote ? b.dono : fim; // alvo no rival = perseguir
  }
}
function mover(p, alvo, v, dt) {
  const d = dist(p, alvo);
  if (d < 3) return true;
  const k = Math.min(1, v * dt / d);
  const dx = (alvo.x - p.x) * k, dy = (alvo.y - p.y) * k;
  p.x += dx; p.y += dy; p.vx = dx / dt; p.vy = dy / dt;
}
function passo(dt) {
  const b = J.bola;
  if (J.aviso > 0) { J.aviso -= dt; if (J.aviso <= 0) { const f = J.fim, r = J.res, o = J.onde; J = null; f(r, o); } return; }
  J.acc += dt; if (J.acc >= .05) { J.acc -= .05; gravarQuadro(); }
  J.t -= dt;
  if (J.t <= 0 && (b.dono || Math.hypot(b.vx, b.vy) < 80)) return acabar('fim');
  const perto = [0, 1].map(l => J.jog.filter(p => p.lado === l && p.i).sort((p, q) => dist(p, b) - dist(q, b))[0]);
  for (const p of J.jog) {
    const v = 55 + (p.ovr - 70) * 1.6, gy = p.lado ? H : 0; // gy = gol que ele ataca
    const vem = !b.dono && (p.lado ? b.vy < -150 : b.vy > 150);
    if (!p.i && b.dono !== p) mover(p, { x: Math.max(145, Math.min(255, b.x + b.vx * (vem ? Math.min(.7, Math.abs((casa(p).y - b.y) / b.vy)) : .15))), y: casa(p).y }, v * 1.25, dt);
    else if (p.alvo) { if (mover(p, p.alvo, v, dt)) p.alvo = null; }
    else if (b.dono === p) { if (p.lado && !J.humanos) mover(p, { x: W / 2, y: gy }, v * .8, dt); }
    else if (p === perto[p.lado] && (!b.dono || b.dono.lado !== p.lado)) mover(p, b, v * (p.lado && !J.humanos ? .85 : 1), dt);
    else if (!J.humanos && p.lado && p.i === 2 && b.dono && !b.dono.lado) mover(p, { x: (b.x + W / 2) / 2, y: b.y / 2 }, v, dt);
    else if (p.i > 2 && b.dono && b.dono.lado === p.lado) { const c = casa(p), f = p.lado ? 1 : -1; mover(p, { x: Math.max(30, Math.min(W - 30, c.x + Math.sin(J.t * 1.7 + p.i * 2) * 70)), y: Math.max(70, Math.min(H - 70, b.y + f * (90 + (p.i - 3) * 50))) }, v * .9, dt); }
    else if (p.i) { const c = casa(p); mover(p, { x: c.x, y: c.y + (b.y - H / 2) * .6 }, v * .7, dt); }
  }
  const d = b.dono;
  if (d) {
    b.posse += dt;
    const gy = d.lado ? H : 0;
    b.x = d.x; b.y = d.y + (d.lado ? 12 : -12);
    const rival = J.jog.find(p => p.lado !== d.lado && p.i && dist(p, d) < 24);
    if (d.i && rival && b.posse > 1.2 && Math.random() < dt * (rival.bote ? 3.5 : .6) * rival.ovr / d.ovr) {
      if (Math.random() < (rival.bote ? .3 : .12)) return acabar('falta', { x: d.x, y: d.y });
      return acabar(J.atk ? 'recuperou' : 'perdeu');
    }
    if (!d.i && b.posse > (d.lado && !J.humanos ? 1 : 4)) passar(J.jog.filter(p => p.lado === d.lado && p.i)[Math.floor(Math.random() * 4)]);
    else if (!J.humanos && d.lado && d.i) { // computador
      if (Math.abs(gy - d.y) < 200) { const gk = J.jog.find(p => !p.lado && !p.i); chutar({ x: W / 2 + (gk.x > W / 2 ? -1 : 1) * (30 + Math.random() * 28) - d.x, y: gy - d.y }, 470 + (d.ovr - 75) * 5); }
      else if (rival && b.posse > .7) passar(J.jog.filter(p => p.lado && p.i && p !== d).sort((p, q) => q.y - p.y)[0]);
    }
    return;
  }
  b.livre -= dt; b.alto = Math.max(0, (b.alto || 0) - dt);
  const vel = Math.hypot(b.vx, b.vy) || 1, ax = -b.vy / vel, ay = b.vx / vel;
  b.vx += ax * b.curva * 260 * dt; b.vy += ay * b.curva * 260 * dt;
  const atrito = Math.pow(.45, dt);
  b.vx *= atrito; b.vy *= atrito; b.curva *= Math.pow(.3, dt);
  b.x += b.vx * dt; b.y += b.vy * dt;
  if (b.x < 8 || b.x > W - 8) { b.vx *= -.7; b.x = Math.max(8, Math.min(W - 8, b.x)); }
  if (b.y < 14 || b.y > H - 14)
    return acabar(Math.abs(b.x - W / 2) < GOL / 2 ? (b.y < H / 2 ? 'gol' : 'golAdv') : 'fora');
  for (const p of J.jog) {
    if (b.alto > 0) break; // bola no alto passa por cima
    if (dist(p, b) > (p.i ? 16 : 20) || (b.livre > 0 && p === b.ultimo)) continue;
    // goleiro pode levar frango em chute forte
    if (!p.i && vel > 300 && Math.random() > .35 + (p.ovr - 75) / 60) { b.ultimo = p; b.livre = .4; continue; }
    if (p.lado !== J.atk) return acabar(!p.i ? 'defesa' : J.atk ? 'recuperou' : 'perdeu');
    b.dono = p; b.posse = 0; p.alvo = null; break;
  }
}
function desenhar() {
  const c = document.getElementById('c'), b = J.bola, d = Math.min(2, devicePixelRatio || 1);
  const cw = c.clientWidth || 800, ch = c.clientHeight || 360;
  if (c.width !== Math.round(cw * d)) c.width = Math.round(cw * d);
  if (c.height !== Math.round(ch * d)) c.height = Math.round(ch * d);
  // câmera: campo inteiro na largura, rolando atrás da bola (parada enquanto arrasta)
  const w = cw > ch ? 720 : 440, h = w * ch / cw;
  const alvo = h >= H + 80 ? (H - h) / 2 : Math.max(-60, Math.min(H + 60 - h, b.y - h / 2));
  if (!J.traco) J.camY = J.camY === undefined ? alvo : J.camY + (alvo - J.camY) * .08;
  const v = J.vista = { x: (W - w) / 2, y: J.camY, w, h };
  const g = c.getContext('2d'), s = c.width / w;
  const tr = J.aviso > 1 && /GOL|gol/.test(J.msg) ? Math.sin(J.aviso * 90) * 4 : 0;
  g.setTransform(s, 0, 0, s, -v.x * s + tr * s, -v.y * s);
  for (let y = -200, i = 0; y < H + 200; y += 53, i++) { g.fillStyle = i % 2 ? '#3f9b3a' : '#48a843'; g.fillRect(v.x, y, w, 54); }
  // placas de publicidade
  g.font = 'bold 13px system-ui'; g.textAlign = 'center';
  for (const y of [-58, H + 38]) for (let x = v.x, i = 0; x < v.x + w; x += 150, i++) {
    g.fillStyle = i % 2 ? '#ffd23f' : '#0a3a33'; g.fillRect(x, y, 150, 22);
    g.fillStyle = i % 2 ? '#0a3a33' : '#fff'; g.fillText('FUTSAL DA REGIÃO', x + 75, y + 16);
  }
  g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.strokeRect(6, 14, W - 12, H - 28);
  g.beginPath(); g.moveTo(6, H / 2); g.lineTo(W - 6, H / 2); g.stroke();
  g.beginPath(); g.arc(W / 2, H / 2, 55, 0, 7); g.stroke();
  for (const [y, i, f] of [[14, 0, 1], [H - 14, Math.PI, -1]]) {
    g.beginPath(); g.arc(W / 2, y, 95, i, i + Math.PI); g.stroke();
    // gol com rede
    const x0 = W / 2 - GOL / 2, y0 = y - f * 30;
    g.lineWidth = 1; g.beginPath();
    for (let k = 0; k <= GOL; k += 10) { g.moveTo(x0 + k, y); g.lineTo(x0 + k, y0); }
    for (let k = 0; k <= 30; k += 10) { g.moveTo(x0, y - f * k); g.lineTo(x0 + GOL, y - f * k); }
    g.stroke(); g.lineWidth = 4; g.strokeRect(x0, Math.min(y, y0), GOL, 30); g.lineWidth = 3;
  }
  g.font = 'bold 10px system-ui';
  for (const p of [...J.jog].sort((p, q) => p.y - q.y)) {
    g.fillStyle = '#0004'; g.beginPath(); g.ellipse(p.x, p.y + 4, 13, 6, 0, 0, 7); g.fill();
    if (b.dono === p) { g.strokeStyle = '#ffd23f'; g.beginPath(); g.ellipse(p.x, p.y + 4, 21, 11, 0, 0, 7); g.stroke(); }
    g.drawImage(p.img, p.x - 17, p.y - 34, 34, 43);
    g.fillStyle = '#fff'; g.fillText(p.nome, p.x, p.y + 19);
  }
  const alt = Math.sin(Math.min(1, (b.alto || 0) / .55) * Math.PI) * 28;
  g.fillStyle = '#0005'; g.beginPath(); g.ellipse(b.x, b.y + 3, 6, 3, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1;
  g.beginPath(); g.arc(b.x, b.y - alt, 6 + alt / 10, 0, 7); g.fill(); g.stroke();
  if (J.traco?.length > 1 && b.dono) { // seta de mira
    const a = J.traco[0], z = J.traco[J.traco.length - 1], n = Math.atan2(z.y - a.y, z.x - a.x);
    g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, b.y); const x = b.x + Math.cos(n) * 130, y = b.y + Math.sin(n) * 130; g.lineTo(x, y);
    for (const s of [-1, 1]) { g.moveTo(x, y); g.lineTo(x - Math.cos(n + s * .5) * 14, y - Math.sin(n + s * .5) * 14); } g.stroke();
  }
  if (J.traco?.length > 1) { // rastro do chute
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 10]);
    g.beginPath(); J.traco.forEach(p => g.lineTo(p.x, p.y)); g.stroke(); g.setLineDash([]);
  }
  // placar e jogador com a bola, fixos na tela
  const u = c.width / cw; g.setTransform(u, 0, 0, u, 0, 0);
  if (J.times) {
    const gols = typeof P !== 'undefined' && P?.gols, meio = gols ? `${gols[0]} x ${gols[1]}` : 'x';
    const lado = (i, x, al) => { g.fillStyle = TIMES[J.times[i]].cor; g.fillRect(x, 8, 130, 28); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(TIMES[J.times[i]].nome, x + 65, 27, 122); };
    g.font = 'bold 14px system-ui'; lado(0, cw / 2 - 160, 'l'); lado(1, cw / 2 + 30, 'r');
    g.fillStyle = '#10201d'; g.fillRect(cw / 2 - 30, 8, 60, 28); g.fillStyle = '#fff'; g.fillText(meio, cw / 2, 27);
  }
  if (b.dono) { g.fillStyle = '#000a'; g.fillRect(8, ch - 36, 140, 28); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = 'bold 14px system-ui'; g.fillText(b.dono.nome, 18, ch - 17, 120); }
  if (J.aviso > 0 && J.msg === 'GOL!') for (let i = 0; i < 70; i++) { g.fillStyle = ['#ffd23f', '#fff', '#ff5a5f', '#4cc9f0'][i % 4]; g.fillRect((i * 97) % cw, (i * 53 + (1.4 - J.aviso) * (150 + i * 3)) % ch, 6, 9); }
  if (J.aviso > 0) { g.fillStyle = '#0008'; g.fillRect(0, ch / 2 - 36, cw, 72); g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.font = 'italic 900 44px system-ui'; g.fillText(J.msg, cw / 2, ch / 2 + 15); }
}
function quadro(t) {
  const jogo = J;
  if (!J) return;
  const dt = Math.min(.033, (t - jogo.antes) / 1000 || 0); jogo.antes = t; if (!emCena()) passo(J.traco?.length > 3 ? dt * .25 : dt); // câmera lenta mirando
  if (J !== jogo) return; // outro lance já tem o próprio laço
  desenhar();
  requestAnimationFrame(quadro);
}
