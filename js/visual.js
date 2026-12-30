// telas no estilo horizontal (menu, partida simulada, escalação)
const bloco = (ic, t, f, c = '') => `<button class="bloco ${c}" onclick="${f}"><i>${ic}</i>${t}</button>`;
menu = function () {
  clearInterval(relogio); TIMES.length = 8; elencosDe(ORIGINAL);
  tela.innerHTML = `<h1>⚽ Futsal da Região</h1><div class="blocos">${bloco('▶', 'JOGAR', 'amistoso()', 'grande')}${bloco('🏆', 'Campeonato', 'campeonato()')}${bloco('⭐', 'Estrelato', 'estrelato()')}${bloco('🎯', 'Praticar', 'praticar()')}${typeof draftSolo === 'function' ? bloco('🃏', 'Draft', 'draftSolo()') : ''}${bloco('👥', 'Times', 'times()')}${bloco('🌐', 'Multiplayer', 'online()')}${bloco('🖼', 'Galeria', 'galeria()')}${bloco('⚙', 'Ajustes', 'ajustes()')}</div>`;
};
const topoPartida = () => `<header class="topo"><b style="--c:${TIMES[P.times[0]].cor}">${escudo(P.times[0])}<span>${nome(0)}</span></b><em>${P.gols[0]} : ${P.gols[1]}</em><b style="--c:${TIMES[P.times[1]].cor}"><span>${nome(1)}</span>${escudo(P.times[1])}</b></header>`;
let posse = 50;
tela2 = function (texto, botoes) {
  posse = Math.max(25, Math.min(75, posse + Math.random() * 10 - 5));
  const pontos = [0, 1].map(l => [1, 2, 3, 4].map(i => `<i style="background:${TIMES[P.times[l]].cor};left:${(l ? 52 : 8) + (i * 9 + Math.random() * 14)}%;top:${i * 21 - 8 + Math.random() * 10}%"></i>`).join('')).join('');
  tela.innerHTML = `${topoPartida()}<div class="faixa">${P.min}' • ${P.min > 20 ? '2º' : '1º'} tempo • faltas ${P.faltas[0]} x ${P.faltas[1]}</div>
  <div class="campo">${pontos}<div class="aviso">${texto}</div></div>
  <div class="posse"><span style="width:${posse}%;background:${TIMES[P.times[0]].cor}"></span><span style="width:${100 - posse}%;background:${TIMES[P.times[1]].cor}"></span></div>
  <div class="lista">${botoes}<button onclick="escalacao()">📋 Time</button><button onclick="sair()">Sair</button></div>${quadroOutros()}<ul>${P.log.map(l => `<li>${l}</li>`).join('')}</ul>`;
};
escalacao = function () {
  clearInterval(relogio);
  const cor = TIMES[P.times[0]].cor, f = FORMAS[P.formas[0]];
  const ficha = (p, i, st = '') => `<button class="ficha${marcado === i ? ' sel' : ''}" style="${st}" onclick="trocar(${i})">${boneco(p.nome, cor)}<span>${p.nome}</span><u style="width:${Math.round(p.en)}%"></u></button>`;
  const e = P.elencos[0];
  tela.innerHTML = `${topoPartida()}<div class="gestao"><div class="campo alto">${e.slice(0, 5).map((p, i) => ficha(p, i, `left:${(640 - f[i][1]) / 4 + 4}%;top:${f[i][0] / 5 - 2}%`)).join('')}</div>
  <aside><p>Reservas</p><div class="banco">${e.slice(5).map((p, i) => ficha(p, i + 5)).join('')}</div>
  <div class="lista">${Object.keys(FORMAS).map(k => `<button class="${P.formas[0] === k ? 'sel' : ''}" onclick="formar('${k}')">${k}</button>`).join('')}</div>
  <button class="jogar" onclick="marcado=null;simular()">${P.min ? 'Voltar ao jogo' : 'JOGAR ▶'}</button></aside></div>`;
};
menu();
