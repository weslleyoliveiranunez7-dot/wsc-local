// Cenas por cima da tela: tocar pula. "depois" roda quando a cena fecha.
const emCena = () => !!document.querySelector?.('.cena');
function cena(html, ms, depois, classe = '') {
  if (!document.body) return depois?.();
  document.querySelector('.cena')?.remove();
  const d = document.createElement('div');
  d.className = 'cena ' + classe; d.innerHTML = html;
  let feito = false;
  const fechar = () => { if (feito) return; feito = true; const atual = d.isConnected; d.remove(); if (atual) depois?.(); };
  d.onclick = fechar; document.body.appendChild(d); setTimeout(fechar, ms);
}
const confete = () => Array.from({ length: 40 }, (_, i) => `<i class="confete" style="left:${Math.random() * 100}%;background:${['#ffd23f', '#e63946', '#3ddc84', '#fff', '#1d6fd1'][i % 5]};animation-delay:${Math.random()}s"></i>`).join('');
const abertura = () => cena('<div class="bola">⚽</div><h1>Futsal da Região</h1><p>A galera entra em quadra</p><small>Toque para começar</small>', 4500);
function cenaEntrada(times, listas, depois) {
  apito();
  cena(`<h3>Os times entram em quadra</h3>${times.map((t, l) => `<div>${escudo(t, 44)}<b>${TIMES[t].nome}</b><div class="fila">${listas[l].slice(0, 5).map((n, i) => `<figure style="animation-delay:${l * .8 + i * .25}s">${boneco(n, TIMES[t].cor)}<figcaption>${n}</figcaption></figure>`).join('')}</div></div>`).join('')}`, 5000, depois);
}
function cenaGol(time, nome, depois) {
  efeito(true);
  cena(`${confete()}<div class="golzao">GOOOL!</div>${nome ? `<div class="pula">${boneco(nome, TIMES[time].cor)}</div><h3>${nome}</h3>` : ''}<p>${TIMES[time].nome}</p>`, 2200, depois);
}
function cenaTitulo(time) {
  apito(3); efeito(true);
  cena(`${confete()}<div class="taca">🏆</div><h1>É CAMPEÃO!</h1>${escudo(time, 70)}<h3>${TIMES[time].nome}</h3><div class="fila">${TIMES[time].elenco.map((p, i) => `<figure class="pula" style="animation-delay:${i * .1}s">${boneco(p.nome, TIMES[time].cor)}</figure>`).join('')}</div>`, 9000);
}
// outros jogos da rodada: o placar de cada um é sorteado com o minuto de cada gol
function sortearOutros() {
  return jogosRodada().filter(j => !j.includes(C.eu)).map(([a, b]) => ({ a, b, lances: [[a, gols(a, b)], [b, gols(b, a)]].flatMap(([t, q]) => Array.from({ length: q }, () => ({ t, min: 1 + sorte(39), nome: TIMES[t].elenco[sorte(8)].nome }))) }));
}
const placarOutro = (j, ate = P.min) => [j.a, j.b].map(t => j.lances.filter(g => g.t === t && g.min <= ate).length);
function radio() {
  (P.outros || []).forEach(j => j.lances.filter(g => g.min === P.min).forEach(g => {
    const [x, y] = placarOutro(j), texto = `📻 Gol de ${g.nome}! ${TIMES[j.a].nome} ${x} x ${y} ${TIMES[j.b].nome}`;
    anota(texto);
    if (!document.body) return;
    const d = document.createElement('div'); d.className = 'aviso'; d.textContent = texto;
    document.body.appendChild(d); setTimeout(() => d.remove(), 3500);
  }));
}
const quadroOutros = () => P.outros ? `<div class="outros">${P.outros.map(j => { const [x, y] = placarOutro(j); return `<span>${TIMES[j.a].nome} <b>${x} x ${y}</b> ${TIMES[j.b].nome}</span>`; }).join('')}</div>` : '';
// chute e pulo: 0 esquerda, 1 meio, 2 direita
function cenaPenalti(cor, goleiro, chute, pulo, gol, depois) {
  const x = [-90, 0, 90], fora = !gol && chute !== pulo; // não entrou e o goleiro foi para o outro lado: pra fora
  cena(`<div class="trave"><div class="goleiro" style="--x:${x[pulo]}px;--r:${(pulo - 1) * 55}deg">${boneco(goleiro, cor)}</div><div class="chute" style="--x:${x[chute] * (fora ? 1.8 : 1)}px;--y:${fora ? -190 : -120}px">⚽</div></div><h1 class="resultado">${gol ? 'GOL!' : fora ? 'PRA FORA!' : 'DEFENDEU!'}</h1>`, 2400, depois);
}
