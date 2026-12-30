// Simulação: o relógio corre e só os lances de ataque e defesa são jogados
let P, relogio;
function novaPartida(a, b, camp) { prepararPartida(a, b, camp); escalacao(); }
function prepararPartida(a, b, camp) {
  // 5 titulares (o primeiro é o goleiro) e depois os reservas
  const monta = ti => {
    let e = [...TIMES[ti].elenco];
    if (!TIMES[ti].draft) { e.sort((x, y) => y.ovr - x.ovr); e = [...e.slice(0, 5).reverse(), ...e.slice(5)]; } // no draft vale a ordem escolhida
    return e.map(p => ({ ...p, en: 100 }));
  };
  P = { variacao: Math.random() * 6 - 3, camp, times: [a, b], elencos: [monta(a), monta(b)], formas: ['1-2-1', Object.keys(FORMAS)[Math.floor(Math.random() * 3)]], gols: [0, 0], faltas: [0, 0], min: 0, lances: [], log: [] };
  P.lances = [...sortearLances(0), ...sortearLances(20)];
  if (camp?.estrela) { const e = P.elencos[0], i = e.findIndex(p => p.nome === camp.estrela); [e[i], e[4]] = [e[4], e[i]]; }
  if (camp?.oficial) P.outros = sortearOutros();
}
// cansaço reduz a força em campo
const titulares = lado => P.elencos[lado].slice(0, 5).map(p => ({ ...p, ovr: p.ovr - (100 - p.en) * .15 + (lado && !P.online ? ajusteCpu(P.variacao) : 0) + (!lado && P.camp?.oficial ? ((C.moral ?? 60) - 60) / 10 : 0) }));
const forca = lado => titulares(lado).reduce((s, p) => s + p.ovr, 0) / 5;
// times mais fortes criam mais; formação e sorte também pesam (3 a 8 lances por tempo)
function sortearLances(ini) {
  const ajuste = { '1-2-1': 0, '2-2': 1, '3-1': -1 };
  const n = Math.max(3, Math.min(8, Math.round(4.5 + (forca(0) + forca(1) - 170) / 8 + (ajuste[P.formas[0]] + ajuste[P.formas[1]]) / 2 + Math.random() * 3 - 1.5)));
  const m = new Set();
  while (m.size < n) m.add(ini + 1 + Math.floor(Math.random() * 19));
  return [...m];
}
// quem está perdendo no 2º tempo pressiona mais
const quemAtaca = () => Math.random() < .5 + (forca(0) - forca(1)) / 40 + (P.min > 20 ? Math.sign(P.gols[1] - P.gols[0]) * .1 : 0) ? 0 : 1;
function cansar() {
  P.elencos.forEach(e => e.forEach((p, i) => p.en = Math.max(20, Math.min(100, p.en + (i >= 5 ? 3 : i ? -1.8 : -.5)))));
  const adv = P.online ? [] : P.elencos[1]; // o computador troca quem cansou
  for (let i = 1; i < 5; i++) for (let j = 5; j < adv.length; j++)
    if (adv[i].en < 65 && adv[j].en > 85) [adv[i], adv[j]] = [adv[j], adv[i]];
}
let marcado = null;
function escalacao() {
  clearInterval(relogio);
  const cor = TIMES[P.times[0]].cor;
  const item = (p, i) => `<button class="vaga${marcado === i ? ' sel' : ''}" onclick="trocar(${i})">${boneco(p.nome, cor)}<span>${p.nome}<br><small>${i === 0 ? 'Goleiro' : i < 5 ? 'Linha' : 'Reserva'}, energia ${Math.round(p.en)}%</small></span></button>`;
  tela.innerHTML = `<h2 style="--c:${cor}">Escalação</h2><p>Toque em dois jogadores para trocar.</p><div class="lista">${P.elencos[0].map(item).join('')}</div>
    <p>Formação</p><div class="lista">${Object.keys(FORMAS).map(f => `<button class="${P.formas[0] === f ? 'sel' : ''}" onclick="formar('${f}')">${f}</button>`).join('')}</div>
    <p></p><div class="lista"><button onclick="marcado=null;simular()">${P.min ? 'Voltar ao jogo' : 'Começar jogo'}</button></div>`;
}
function trocar(i) {
  const e = P.elencos[0];
  if (marcado === null) marcado = i;
  else { [e[marcado], e[i]] = [e[i], e[marcado]]; marcado = null; }
  escalacao();
}
function formar(f) { P.formas[0] = f; escalacao(); }
const nome = l => TIMES[P.times[l]].nome;
function cabecalho(extra) {
  return `<h2 class="placar" style="--c:#0a3a33">${escudo(P.times[0])} ${nome(0)} ${P.gols[0]} x ${P.gols[1]} ${nome(1)} ${escudo(P.times[1])}</h2><p>${P.min}' • ${P.min > 20 ? '2º' : '1º'} tempo • faltas ${P.faltas[0]} x ${P.faltas[1]}</p>` + quadroOutros() + extra;
}
function tela2(texto, botoes) {
  tela.innerHTML = cabecalho(`<p>${texto}</p><div class="lista">${botoes}</div><button onclick="escalacao()">Time e substituições</button><ul>${P.log.map(l => `<li>${l}</li>`).join('')}</ul><button onclick="sair()">Sair</button>`);
}
const anota = t => P.log.unshift(`${P.min}' ${t}`);
function simular() {
  clearInterval(relogio);
  if (!P.min && !P.entrou) { P.entrou = true; return cenaEntrada(P.times, P.elencos.map(l => l.map(p => p.nome)), simular); }
  tela2('Aguardando um lance...', '');
  relogio = setInterval(() => {
    if (emCena()) return;
    P.min++; cansar(); radio();
    if (P.lances.includes(P.min)) { clearInterval(relogio); const atk = quemAtaca(); return jogarLance(atk); }
    if (P.min === 20) { clearInterval(relogio); P.faltas = [0, 0]; apito(2); return tela2('Intervalo', '<button onclick="simular()">2º tempo</button>'); }
    if (P.min >= 40) { clearInterval(relogio); return encerrar(); }
    tela2('Aguardando um lance...', '');
  }, 600 / A.vel);
}
function jogarLance(atk, falta) {
  iniciarLance(P.times, atk, falta, (res, onde) => {
    if (res === 'gol' || res === 'golAdv') marcar(res === 'gol' ? 0 : 1);
    if (res !== 'falta') return voltar();
    const def = 1 - atk;
    P.faltas[def]++; anota('Falta de ' + nome(def));
    const area = Math.hypot(onde.x - W / 2, onde.y - (atk ? H : 0)) < 110;
    if (area || P.faltas[def] > 5) return cobrar(atk, area ? 'Pênalti' : 'Tiro livre de 10 m', gol => { if (gol) { autor(titulares(atk)[4].nome, atk); marcar(atk); } voltar(); });
    tela2(atk ? 'Falta para eles' : 'Falta a seu favor', `<button onclick="jogarLance(${atk},{x:${Math.round(onde.x)},y:${Math.round(onde.y)}})">Cobrar</button>`);
  });
}
const marcar = l => { P.gols[l]++; anota('⚽ Gol do ' + nome(l)); cenaGol(P.times[l], [...(P.autores || [])].reverse().find(a => a.lado === l)?.nome); };
// O minuto do intervalo ou do fim pode ter sido um lance
function voltar() {
  if (P.min === 20) { P.faltas = [0, 0]; apito(2); return tela2('Intervalo', '<button onclick="simular()">2º tempo</button>'); }
  if (P.min >= 40) return encerrar();
  simular();
}
let escolha;
function cobrar(lado, titulo, depois) {
  const cobrador = titulares(lado)[4], goleiro = titulares(1 - lado)[0];
  tela2(`${titulo}: ${cobrador.nome} x ${goleiro.nome}. ${lado ? 'Para onde seu goleiro pula?' : 'Onde você chuta?'}`,
    ['Esquerda', 'Meio', 'Direita'].map((t, i) => `<button onclick="escolha(${i})">${t}</button>`).join(''));
  escolha = i => {
    const outro = Math.floor(Math.random() * 3);
    const gol = Math.random() < (i === outro ? .2 : titulo === 'Pênalti' ? .92 : .8);
    anota(`${titulo}: ${cobrador.nome} ${gol ? 'marcou' : 'perdeu'}`);
    cenaPenalti(TIMES[P.times[1 - lado]].cor, goleiro.nome, lado ? outro : i, lado ? i : outro, gol, () => {
      tela2(gol ? 'GOL!' : 'Não entrou!', '<button id="ok">Continuar</button>');
      document.getElementById('ok').onclick = () => depois(gol);
    });
  };
}
const fechar = venceu => { if (!P.camp || P.camp.oficial) aprender(P.gols[0] - P.gols[1]); P.camp ? P.camp.fim(P.gols, venceu) : menu(); };
function encerrar() {
  apito(3);
  const ag = P.camp && P.camp.agregado, [x, y] = [P.gols[0] + (ag ? ag[0] : 0), P.gols[1] + (ag ? ag[1] : 0)];
  // no campeonato só há pênaltis no jogo de volta empatado no placar somado
  if (x !== y || (P.camp && !ag)) return tela2(`${conferirConquistas()}${resumoGols()}Fim de jogo.${ag ? ` Placar somado: ${x} x ${y}.` : ''} ${x > y ? 'Você venceu!' : x < y ? 'Você perdeu.' : 'Empate.'}`, `<button onclick="fechar(${x > y})">Continuar</button>`);
  tela2('Empate! Vai para os pênaltis.', '<button onclick="disputa([0,0],[0,0])">Começar</button>');
}
function disputa(g, n) {
  const resta = l => Math.max(0, 5 - n[l]);
  const acabou = g[0] > g[1] + resta(1) || g[1] > g[0] + resta(0) || (n[0] === n[1] && n[0] >= 5 && g[0] !== g[1]);
  if (acabou) return tela2(`Pênaltis: ${g[0]} x ${g[1]}. ${g[0] > g[1] ? 'Você venceu!' : 'Você perdeu.'}`, `<button onclick="fechar(${g[0] > g[1]})">Continuar</button>`);
  const l = n[0] > n[1] ? 1 : 0;
  cobrar(l, 'Pênalti', gol => { g[l] += gol; n[l]++; disputa(g, n); });
}
