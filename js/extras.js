const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const A = { som: true, vibra: true, vel: 1, dif: 3, nivel: 0, ...ler('futsal-ajustes', {}) };
const DIFS = ['Fácil', 'Normal', 'Difícil', 'Automática'];
// automática: o nível sobe quando você vence e desce quando perde, com uma variação sorteada em cada partida
const ajusteCpu = variacao => A.dif === 3 ? A.nivel + variacao : [-7, 0, 7][A.dif];
function aprender(saldo) { A.nivel = Math.max(-9, Math.min(10, A.nivel + Math.sign(saldo) * 2)); gravar('futsal-ajustes', A); }
let audio;
function efeito(gol) {
  if (A.vibra && typeof navigator !== 'undefined') navigator.vibrate?.(gol ? [100, 50, 200] : 60);
  if (!A.som || typeof AudioContext === 'undefined') return;
  audio = audio || new AudioContext(); audio.resume();
  const o = audio.createOscillator(), v = audio.createGain();
  o.frequency.value = gol ? 660 : 1800; v.gain.value = .08;
  o.connect(v); v.connect(audio.destination); o.start();
  if (gol) o.frequency.linearRampToValueAtTime(990, audio.currentTime + .4);
  o.stop(audio.currentTime + (gol ? .5 : .15));
}
const pagina = (titulo, corpo, volta = 'menu()') => tela.innerHTML = `<button onclick="${volta}">Voltar</button><h2 style="--c:#0a3a33">${titulo}</h2>${corpo}`;
const botoes = l => '<div class="lista">' + l.map(([t, f]) => `<button onclick="${f}">${t}</button>`).join('') + '</div>';

function praticar() { pagina('Praticar', botoes([['Treino de ataque', 'treinar(0)'], ['Treino de defesa', 'treinar(1)'], ['Pênaltis', 'treinoPenaltis()'], ['Como jogar', 'comoJogar()']])); }
function preparar() {
  const a = Math.floor(Math.random() * 8);
  prepararPartida(a, (a + 1) % 8, { fim: praticar });
}
function treinar(atk) {
  preparar();
  const outra = () => { iniciarLance(P.times, atk, null, outra); tela.insertAdjacentHTML('afterbegin', '<button onclick="J=null;praticar()">Sair do treino</button>'); };
  outra();
}
function treinoPenaltis() { preparar(); disputa([0, 0], [0, 0]); }
function comoJogar() { pagina('Como jogar', '<ul><li>Passe: toque num colega.</li><li>Chute: arraste na direção do gol; em arco, a bola faz curva.</li><li>Correr: toque num espaço vazio.</li><li>Bote: sem a bola, toque no rival. Pode dar falta.</li></ul>', 'praticar()'); }

function galeria() { pagina('Galeria', botoes([['Troféus', 'trofeus()'], ['Replays', 'replays()'], ['Conquistas', 'conquistas()']])); }
function trofeus() { const t = ler('futsal-trofeus', []); pagina('Troféus', t.length ? `<ul>${t.map(n => `<li>🏆 Campeão com o ${n}</li>`).join('')}</ul>` : '<p>Vença um campeonato para ganhar o primeiro troféu.</p>', 'galeria()'); }
// guarda os 6 últimos gols, além dos que você salvar (até 6)
function guardarReplay(r) {
  const l = ler('futsal-replays', []);
  let soltos = 0;
  gravar('futsal-replays', [r, ...l].filter(x => x.fixo || ++soltos <= 6));
}
function replays() {
  const l = ler('futsal-replays', []);
  pagina('Replays', l.length ? l.map((r, i) => `<p>${r.fixo ? '⭐ ' : ''}${r.titulo}</p>` + botoes([['Assistir', `assistir(${i})`], [r.fixo ? 'Soltar' : 'Salvar', `fixar(${i})`], ['Apagar', `apagar(${i})`]])).join('') : '<p>Os gols das partidas aparecem aqui.</p>', 'galeria()');
}
function fixar(i) {
  const l = ler('futsal-replays', []);
  if (l[i].fixo || l.filter(r => r.fixo).length < 6) { l[i].fixo = !l[i].fixo; gravar('futsal-replays', l); replays(); }
  else tela.insertAdjacentHTML('afterbegin', '<p>Limite de 6 replays salvos. Solte um antes.</p>');
}
function apagar(i) { const l = ler('futsal-replays', []); l.splice(i, 1); gravar('futsal-replays', l); replays(); }
let sessao = 0;
function assistir(i) {
  const r = ler('futsal-replays', [])[i], minha = ++sessao;
  pagina(r.titulo, `<canvas id="c" width="${W}" height="${H}"></canvas>`, 'sessao++;replays()');
  const jog = r.jog.map(([nome, lado, time]) => { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(boneco(nome, (TIMES[time] || DRAFT[time - 8]).cor)); return { nome, lado, img }; });
  let ini;
  const quadroR = t => {
    if (minha !== sessao) return;
    ini = ini ?? t;
    const f = r.quadros[Math.floor((t - ini) / 50) % r.quadros.length];
    jog.forEach((p, k) => { p.x = f[k * 2]; p.y = f[k * 2 + 1]; });
    J = { jog, bola: { x: f[20], y: f[21] }, aviso: 0 }; desenhar(); J = null;
    requestAnimationFrame(quadroR);
  };
  requestAnimationFrame(quadroR);
}

function ajustes() {
  pagina('Ajustes', botoes([[`Som: ${A.som ? 'ligado' : 'desligado'}`, "mudar('som')"], [`Vibração: ${A.vibra ? 'sim' : 'não'}`, "mudar('vibra')"],
    [`Simulação: ${A.vel}x`, "mudar('vel')"], [`Dificuldade: ${DIFS[A.dif]}`, "mudar('dif')"]]));
}
function mudar(k) {
  A[k] = k === 'vel' ? A.vel % 3 + 1 : k === 'dif' ? (A.dif + 1) % 4 : !A[k];
  gravar('futsal-ajustes', A); ajustes();
}

function calendario() {
  const g = C.grupos.findIndex(x => x.includes(C.eu));
  const linha = (t, a, b, f) => `<li>${t}: ${N(a)} ${f ? `${f[2]} x ${f[3]}` : 'x'} ${N(b)}</li>`;
  const grupos = [0, 1, 2, 3, 4, 5].map(r => {
    const [a, b] = RODADAS[r % 3].map(([x, y]) => r < 3 ? [C.grupos[g][x], C.grupos[g][y]] : [C.grupos[g][y], C.grupos[g][x]]).find(j => j.includes(C.eu));
    return linha(`Rodada ${r + 1}`, a, b, C.feitos.find(f => f[0] === a && f[1] === b));
  });
  pagina('Calendário', `<ul>${grupos.join('')}${(C.mata || []).map(f => linha(f[4] === 'semi' ? 'Semifinal' : 'Final', f[0], f[1], f)).join('')}</ul>`, 'central()');
}
// ESCUDOS, APITO E AUTORES DOS GOLS
const escudo = (i, tam = 28) => `<svg class="escudo" viewBox="0 0 40 46" width="${tam}" height="${tam * 1.15}"><path d="M3 3H37V24Q36 38 20 44Q4 38 3 24Z" fill="${TIMES[i].cor}" stroke="#fff" stroke-width="3"/><text x="20" y="26" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${TIMES[i].nome.split(' ').map(p => p[0]).join('').slice(0, 3)}</text></svg>`;
function apito(vezes = 1) {
  if (!A.som || typeof AudioContext === 'undefined') return;
  audio = audio || new AudioContext(); audio.resume();
  for (let i = 0; i < vezes; i++) {
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * .35;
    o.type = 'square'; o.frequency.value = 2300; v.gain.value = .05;
    o.connect(v); v.connect(audio.destination); o.start(t); o.stop(t + (i === vezes - 1 ? .5 : .2));
  }
}
const autor = (nome, lado) => (P.autores = P.autores || []).push({ nome, lado });
const resumoGols = (lista = P.autores || [], times = P.times) => [0, 1].map(l => {
  const n = {};
  lista.filter(a => a.lado === l).forEach(a => n[a.nome] = (n[a.nome] || 0) + 1);
  const t = Object.entries(n).map(([nome, q]) => q > 1 ? `${nome} (${q})` : nome).join(', ');
  return t && `<p>⚽ ${TIMES[times[l]].nome}: ${t}</p>`;
}).join('');
// CONQUISTAS
const METAS = {
  vitoria: ['Primeira vitória', 'Vença uma partida', (a, b) => a > b],
  goleada: ['Goleada', 'Vença por 3 gols ou mais', (a, b) => a - b >= 3],
  muralha: ['Muralha', 'Vença sem sofrer gol', (a, b) => a > b && !b],
  triplo: ['Três do mesmo', 'Um jogador seu marca 3 gols no jogo', () => Object.values((P.autores || []).filter(g => !g.lado).reduce((n, g) => (n[g.nome] = (n[g.nome] || 0) + 1, n), {})).some(q => q >= 3)]
};
function conferirConquistas() {
  const tem = ler('futsal-conquistas', []);
  const novas = Object.keys(METAS).filter(k => !tem.includes(k) && METAS[k][2](...P.gols));
  if (novas.length) gravar('futsal-conquistas', [...tem, ...novas]);
  return novas.map(k => `<p class="medalha">🏅 Conquista: ${METAS[k][0]}</p>`).join('');
}
function conquistas() {
  const tem = ler('futsal-conquistas', []);
  pagina('Conquistas', `<ul>${Object.entries(METAS).map(([k, [nome, como]]) => `<li>${tem.includes(k) ? '🏅' : '🔒'} <b>${nome}</b>: ${como}</li>`).join('')}</ul>`, 'galeria()');
}
