const ORIGINAL = JSON.stringify(TIMES.map(t => t.elenco));
const elencosDe = txt => JSON.parse(txt).forEach((e, i) => TIMES[i].elenco = e);
const CHAVE = 'futsal-camp', sorte = n => Math.floor(Math.random() * n);
let C = null;
const salvar = () => { try { C.elencos = TIMES.map(t => t.elenco); localStorage.setItem(CHAVE, JSON.stringify(C)); } catch (e) {} };
function amistoso() { elencosDe(ORIGINAL); escolher(); }
function campeonato() {
  clearInterval(relogio);
  try { C = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (C) { elencosDe(JSON.stringify(C.elencos)); return central(); }
  elencosDe(ORIGINAL);
  tela.innerHTML = '<button onclick="menu()">Voltar</button><h2>Campeonato: escolha seu time</h2><div class="lista">' +
    TIMES.map((t, i) => `<button class="time" style="--c:${t.cor}" onclick="criar(${i})">${t.nome}</button>`).join('') + '</div>';
}
function criar(eu) {
  const s = [0,1,2,3,4,5,6,7].sort(() => Math.random() - .5);
  C = { eu, grupos: [s.slice(0, 4), s.slice(4)], rodada: 0, fase: 'grupos', feitos: [], chaves: [], perna: 0, trocou: false, noticias: [], conf: 60, moral: 60, art: {} };
  noticia('Começa o campeonato!'); salvar(); central();
}
const N = i => TIMES[i].nome;
const noticia = t => { C.noticias.unshift(t); C.noticias.length = Math.min(C.noticias.length, 20); };
// rodadas de ida (0-2) e volta (3-5)
const RODADAS = [[[0,1],[2,3]], [[0,2],[3,1]], [[0,3],[1,2]]];
function jogosRodada() {
  if (C.fase !== 'grupos') return C.chaves.map(k => C.perna ? [k.b, k.a] : [k.a, k.b]);
  const r = RODADAS[C.rodada % 3];
  return C.grupos.flatMap(g => r.map(([a, b]) => C.rodada < 3 ? [g[a], g[b]] : [g[b], g[a]]));
}
function tabela(g) {
  const L = Object.fromEntries(C.grupos[g].map(t => [t, { t, j: 0, pts: 0, sg: 0, gp: 0 }]));
  for (const [a, b, x, y] of C.feitos) for (const [t, f, c] of [[a, x, y], [b, y, x]]) if (L[t]) {
    L[t].j++; L[t].pts += f > c ? 3 : f === c ? 1 : 0; L[t].sg += f - c; L[t].gp += f;
  }
  return Object.values(L).sort((a, b) => b.pts - a.pts || b.sg - a.sg || b.gp - a.gp);
}
const meuJogo = () => jogosRodada().find(j => j.includes(C.eu));
function central() {
  C.conf ??= 60; C.moral ??= 60; // campeonatos salvos antes
  if (C.demitido) return telaDemissao();
  if (C.entrevista) return telaEntrevista();
  const j = C.fase !== 'fim' && meuJogo();
  const fase = { grupos: `Grupos, rodada ${C.rodada + 1} de 6`, semi: 'Semifinal, ' + (C.perna ? 'volta' : 'ida'), final: 'Final, ' + (C.perna ? 'volta' : 'ida'), fim: 'Campeão: ' + N(C.campeao ?? C.eu) }[C.fase];
  tela.innerHTML = `<button onclick="menu()">Voltar</button><h2 style="--c:${TIMES[C.eu].cor}">${escudo(C.eu)} ${N(C.eu)}</h2><p>${fase}</p>${C.manchete ? `<div class="jornal"><small>📰 MANCHETE</small><b>${C.manchete}</b></div>` : ''}${barra('Diretoria', C.conf)}${barra('Moral do elenco', C.moral)}
    <div class="lista">${j ? `<button onclick="jogarRodada()">Jogar contra ${N(j.find(t => t !== C.eu))}</button>` : C.fase !== 'fim' ? '<button onclick="fecharRodada()">Simular rodada</button>' : ''}
    ${C.fase !== 'fim' ? '<button onclick="mercado()">Transferências</button>' : ''}<button onclick="calendario()">Calendário</button><button onclick="artilharia()">Artilharia</button><button onclick="abandonar()">${C.fase === 'fim' ? 'Novo campeonato' : 'Abandonar'}</button></div>
    ${C.proposta != null ? `<p>${N(C.proposta)} quer você no comando!</p><div class="lista"><button onclick="proposta(true)">Aceitar</button><button onclick="proposta(false)">Recusar</button></div>` : ''}
    ${C.fase === 'fim' ? premiacao() : ''}
    ${C.chaves.map(k => `<p>${N(k.a)} ${k.ga} x ${k.gb} ${N(k.b)}</p>`).join('')}
    ${[0, 1].map(g => `<table><tr><th>Grupo ${'AB'[g]}</th><th>J</th><th>SG</th><th>PTS</th></tr>${tabela(g).map((l, i) => `<tr class="${i < 2 ? 'classifica' : ''}"><td>${N(l.t)}</td><td>${l.j}</td><td>${l.sg}</td><td>${l.pts}</td></tr>`).join('')}</table>`).join('')}
    <h2 style="--c:#0a3a33">Notícias</h2><ul>${C.noticias.map(n => `<li>${n}</li>`).join('')}</ul>`;
}
function jogarRodada() {
  const adv = meuJogo().find(t => t !== C.eu);
  let decisivo = null;
  if (C.fase !== 'grupos' && C.perna) { const k = C.chaves.find(k => k.a === C.eu || k.b === C.eu); decisivo = k.a === C.eu ? [k.ga, k.gb] : [k.gb, k.ga]; }
  novaPartida(C.eu, adv, { oficial: true, agregado: decisivo, fim: (gols, venceuPen) => fecharRodada(adv, gols, venceuPen) });
}
const gols = (a, b) => { const f = t => TIMES[t].elenco.reduce((s, p) => s + p.ovr, 0) / TIMES[t].elenco.length; return Math.max(0, Math.round(Math.random() * 4 + (f(a) - f(b)) / 6)); };
function fecharRodada(adv, meus, pen) {
  for (const [a, b] of jogosRodada()) {
    const meu = a === C.eu || b === C.eu;
    const ao = meus && !meu && P?.outros?.find(j => j.a === a && j.b === b);
    let x = meu ? meus[a === C.eu ? 0 : 1] : gols(a, b), y = meu ? meus[b === C.eu ? 0 : 1] : gols(b, a);
    if (ao) [x, y] = placarOutro(ao, 99);
    noticia(`${N(a)} ${x} x ${y} ${N(b)}`);
    C.art = C.art || {};
    const soma = (nome, t) => (C.art[nome] = C.art[nome] || { g: 0, t }).g++;
    if (meu && meus) (P?.autores || []).forEach(g => soma(g.nome, P.times[g.lado]));
    else if (ao) ao.lances.forEach(g => soma(g.nome, g.t));
    else [[a, x], [b, y]].forEach(([t, q]) => { while (q--) soma(TIMES[t].elenco[sorte(8)].nome, t); });
    if (C.fase === 'grupos') C.feitos.push([a, b, x, y]);
    else { const k = C.chaves.find(k => k.a === a || k.b === a); k.ga += k.a === a ? x : y; k.gb += k.a === a ? y : x; (C.mata = C.mata || []).push([a, b, x, y, C.fase]); }
  }
  C.trocou = false; C.manchete = null;
  const saldo = meus && adv != null ? meus[0] - meus[1] : null;
  if (C.fase === 'grupos') {
    C.rodada++;
    if (C.rodada === 3) { const o = [0,1,2,3,4,5,6,7].filter(t => t !== C.eu); C.proposta = o[sorte(7)]; }
    else C.proposta = null;
    if (C.rodada === 6) {
      const [A, B] = [tabela(0), tabela(1)];
      mata([[A[0].t, B[1].t], [B[0].t, A[1].t]], 'semi');
    }
  } else if (!C.perna) C.perna = 1;
  else {
    const venc = C.chaves.map(k => {
      if (k.ga !== k.gb) return k.ga > k.gb ? k.a : k.b;
      if (k.a === C.eu || k.b === C.eu) return pen ? C.eu : adv;
      return sorte(2) ? k.a : k.b;
    });
    if (C.fase === 'semi') mata([venc], 'final');
    else { C.campeao = venc[0]; C.fase = 'fim'; noticia('🏆 ' + N(venc[0]) + ' é o campeão!'); if (venc[0] === C.eu) gravar('futsal-trofeus', [...ler('futsal-trofeus', []), N(C.eu)]); }
  }
  if (C.fase !== 'grupos' && C.fase !== 'fim') C.proposta = null;
  if (C.fase !== 'fim' && sorte(3) === 0) trocaCpu();
  if (saldo !== null) avaliar(saldo);
  salvar(); central();
  if (C.fase === 'fim' && C.campeao === C.eu) cenaTitulo(C.eu);
}
function mata(pares, fase) {
  C.fase = fase; C.perna = 0; C.chaves = pares.map(([a, b]) => ({ a, b, ga: 0, gb: 0 }));
  pares.forEach(([a, b]) => noticia(`${fase === 'semi' ? 'Semifinal' : 'Final'}: ${N(a)} x ${N(b)}`));
}
function permutar(a, i, b, j) {
  const x = TIMES[a].elenco[i], y = TIMES[b].elenco[j];
  TIMES[a].elenco[i] = y; TIMES[b].elenco[j] = x;
  noticia(`Transferência: ${x.nome} vai para ${N(b)} e ${y.nome} para ${N(a)}`);
}
function trocaCpu() {
  const o = [0,1,2,3,4,5,6,7].filter(t => t !== C.eu).sort(() => Math.random() - .5);
  permutar(o[0], sorte(8), o[1], sorte(8));
}
let saiu = null;
function mercado(time) {
  const botoes = (t, fn) => TIMES[t].elenco.map((p, i) => `<button class="vaga" onclick="${fn}(${i})">${boneco(p.nome, TIMES[t].cor)}<span>${p.nome}</span></button>`).join('');
  let corpo;
  if (C.trocou) corpo = '<p>Você já fez uma troca nesta rodada.</p>';
  else if (saiu === null) corpo = `<p>Quem sai do seu time?</p><div class="lista">${botoes(C.eu, 'escolheSaida')}</div>`;
  else if (time === undefined) corpo = `<p>De qual time vem o reforço?</p><div class="lista">${TIMES.map((t, i) => i === C.eu ? '' : `<button class="time" style="--c:${t.cor}" onclick="mercado(${i})">${t.nome}</button>`).join('')}</div>`;
  else { C.alvo = time; corpo = `<p>Quem você quer do ${N(time)}?</p><div class="lista">${botoes(time, 'propor')}</div>`; }
  tela.innerHTML = `<button onclick="saiu=null;central()">Voltar</button><h2 style="--c:#0a3a33">Transferências</h2>${corpo}`;
}
function escolheSaida(i) { saiu = i; mercado(); }
function propor(j) {
  const meu = TIMES[C.eu].elenco[saiu], dele = TIMES[C.alvo].elenco[j];
  if (dele.ovr <= meu.ovr + 2) { permutar(C.eu, saiu, C.alvo, j); C.trocou = true; }
  else noticia(`${N(C.alvo)} recusou trocar ${dele.nome} por ${meu.nome}`);
  saiu = null; salvar(); central();
}
function proposta(sim) {
  if (sim) { C.eu = C.proposta; C.conf = C.moral = 60; noticia('Novo técnico no ' + N(C.eu)); }
  C.proposta = null; salvar(); central();
}
function abandonar() {
  if (C.fase !== 'fim' && !C.sair) { C.sair = true; noticia('Toque em Abandonar de novo para apagar o campeonato'); return central(); }
  try { localStorage.removeItem(CHAVE); } catch (e) {}
  C = null; campeonato();
}
// DIRETORIA, DEMISSÃO E IMPRENSA
const limite = v => Math.max(0, Math.min(100, v));
const manchete = t => { C.manchete = t; noticia('📰 ' + t); };
const barra = (nome, v) => `<div class="barra"><span>${nome}: ${v < 30 ? 'em crise' : v < 55 ? 'instável' : v < 80 ? 'boa' : 'excelente'}</span><i style="--v:${v}%;--b:${v < 30 ? '#e63946' : v < 55 ? '#f4a300' : '#3ddc84'}"></i></div>`;
function avaliar(saldo) {
  C.conf = limite((C.conf ?? 60) + (saldo > 0 ? 10 : saldo < 0 ? -12 : -3) + (saldo <= -3 ? -10 : 0));
  C.moral = limite((C.moral ?? 60) + (saldo > 0 ? 6 : saldo < 0 ? -7 : 0));
  if (C.fase === 'fim') return;
  // demissão só na fase de grupos, depois de pelo menos 3 jogos
  if (C.fase === 'grupos' && C.rodada >= 3 && C.conf <= 20) {
    const outros = [0,1,2,3,4,5,6,7].filter(t => t !== C.eu);
    C.demitido = true; C.proposta = outros[sorte(7)];
    return manchete(`${N(C.eu)} demite o técnico após sequência ruim`);
  }
  if (C.conf <= 32) manchete(`Técnico do ${N(C.eu)} balança no cargo`);
  // coletiva no meio do campeonato, antes das fases finais ou depois de goleada
  if (C.rodada === 3 || (C.fase !== 'grupos' && !C.perna) || Math.abs(saldo) >= 3 || sorte(4) === 0)
    C.entrevista = saldo > 0 ? 'vitoria' : saldo < 0 ? 'derrota' : 'empate';
}
// cada resposta: [texto, diretoria, moral, manchete]
const COLETIVAS = {
  vitoria: ['Grande vitória! Qual é o segredo?', [
    ['O mérito é todo dos jogadores.', 0, 10, 'Técnico exalta o elenco e vestiário comemora'],
    ['É o meu esquema funcionando.', 6, -8, '"O esquema é meu", dispara o técnico'],
    ['Ainda não ganhamos nada.', 4, 2, 'Pés no chão: comando pede foco depois da vitória']]],
  derrota: ['A torcida está cobrando. O que aconteceu?', [
    ['A culpa é minha.', -3, 10, 'Técnico assume a culpa e protege o grupo'],
    ['Faltou vontade em quadra.', 5, -12, 'Crise no vestiário: técnico cobra raça dos jogadores'],
    ['A arbitragem atrapalhou.', -8, 4, 'Técnico reclama da arbitragem e diretoria não gosta']]],
  empate: ['O empate foi bom resultado?', [
    ['Queremos sempre vencer.', 3, 3, 'Comando promete time mais ofensivo'],
    ['Foi um ponto importante.', -4, 2, 'Empate satisfaz técnico, mas não a torcida'],
    ['Vou mudar o time.', 2, -6, 'Titulares ameaçados após empate']]]
};
function telaEntrevista() {
  const [pergunta, opcoes] = COLETIVAS[C.entrevista];
  salvar();
  tela.innerHTML = `<h2 style="--c:#0a3a33">🎤 Coletiva de imprensa</h2><p class="pergunta">“${pergunta}”</p><div class="respostas">${opcoes.map((o, i) => `<button onclick="responder(${i})">${o[0]}</button>`).join('')}</div>`;
  scrollTo(0, 0);
}
function responder(i) {
  if (!C.entrevista) return;
  const [, conf, moral, titulo] = COLETIVAS[C.entrevista][1][i];
  C.conf = limite(C.conf + conf); C.moral = limite(C.moral + moral); C.entrevista = null;
  manchete(titulo); salvar(); central();
}
function telaDemissao() {
  salvar();
  tela.innerHTML = `<h2 style="--c:#8b1020;text-align:center">Você foi demitido!</h2><div class="jornal"><small>📰 MANCHETE</small><b>${C.manchete}</b></div>
    <p>O ${N(C.proposta)} aceita te dar uma nova chance.</p><div class="lista"><button onclick="recomecar()">Assumir o ${N(C.proposta)}</button><button onclick="encerrarCarreira()">Encerrar carreira</button></div>`;
  scrollTo(0, 0);
}
function recomecar() {
  C.eu = C.proposta; C.proposta = null; C.demitido = false; C.conf = C.moral = 60;
  manchete(`${N(C.eu)} anuncia novo técnico`); salvar(); central();
}
function encerrarCarreira() { try { localStorage.removeItem(CHAVE); } catch (e) {} C = null; menu(); }
function artilharia() {
  const l = Object.entries(C.art || {}).sort((a, b) => b[1].g - a[1].g).slice(0, 10);
  pagina('Artilharia', l.length ? `<ul>${l.map(([nome, a], i) => `<li>${i + 1}º ${escudo(a.t)} ${nome}: <b>${a.g}</b></li>`).join('')}</ul>` : '<p>Ninguém marcou ainda.</p>', 'central()');
}
function premiacao() {
  const T = TIMES.slice(0, 8).map((_, t) => ({ t, pro: 0, contra: 0 }));
  [...C.feitos, ...(C.mata || [])].forEach(([a, b, x, y]) => { T[a].pro += x; T[a].contra += y; T[b].pro += y; T[b].contra += x; });
  const art = Object.entries(C.art || {}).sort((a, b) => b[1].g - a[1].g)[0];
  const ataque = [...T].sort((a, b) => b.pro - a.pro)[0], defesa = [...T].sort((a, b) => a.contra - b.contra)[0];
  return `<div class="jornal"><small>🏅 PREMIAÇÃO DA TEMPORADA</small>${art ? `<b>👟 Chuteira de ouro: ${art[0]} (${art[1].g})</b>` : ''}<b>⚔️ Melhor ataque: ${N(ataque.t)} (${ataque.pro})</b><b>🛡️ Melhor defesa: ${N(defesa.t)} (${defesa.contra})</b></div>`;
}
