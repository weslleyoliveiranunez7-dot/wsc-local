// RUMO AO ESTRELATO: você é um jogador e sobe de Promessa até Lenda
const FASES = [[0, 'Promessa'], [76, 'Titular'], [82, 'Destaque'], [88, 'Estrela'], [95, 'Lenda']];
const fase = n => FASES.filter(f => n >= f[0]).pop()[1];
let E;
const guardar = () => gravar('futsal-estrela', E);
function estrelato() {
  E = ler('futsal-estrela', null);
  if (!E) return pagina('Rumo ao Estrelato', `<p>Qual é o seu nome?</p><input id="nome" maxlength="14" autocomplete="off"><p>Escolha o clube</p><div class="lista">${TIMES.map((t, i) => `<button class="time" style="--c:${t.cor}" onclick="nascer(${i})">${escudo(i)} ${t.nome}</button>`).join('')}</div>`);
  pagina('Rumo ao Estrelato', `<div class="perfil">${boneco(E.nome, TIMES[E.time].cor)}<h3>${E.nome}</h3><p>${escudo(E.time)} ${TIMES[E.time].nome} • ${fase(E.nivel)}</p></div>
    <p>${E.jogos} jogos • ${E.gols} gols • ${E.fas} fãs${E.nota ? ` • última nota ${E.nota}` : ''}</p>${E.manchete ? `<div class="jornal"><small>📰 MANCHETE</small><b>${E.manchete}</b></div>` : ''}
    ${botoes([['Jogar próxima partida', 'jogoEstrela()'], ...(E.convite != null ? [[`Ir para o ${TIMES[E.convite].nome}`, 'aceitarConvite()']] : []), ['Recomeçar carreira', 'apagarEstrela()']])}`);
}
function nascer(time) {
  const nome = document.getElementById('nome').value.replace(/[<>&"'`]/g, '').trim();
  if (!nome) return;
  E = { nome, time, nivel: 72, jogos: 0, gols: 0, fas: 0, convite: null }; guardar(); estrelato();
}
function jogoEstrela() {
  elencosDe(ORIGINAL);
  const l = TIMES[E.time].elenco, fraco = l.reduce((m, p, i) => p.ovr < l[m].ovr ? i : m, 0);
  l[fraco] = { nome: E.nome, ovr: E.nivel };
  novaPartida(E.time, (E.time + 1 + Math.floor(Math.random() * 7)) % 8, { estrela: E.nome, fim: fimEstrela });
}
function fimEstrela([a, b]) {
  const meus = (P.autores || []).filter(g => !g.lado && g.nome === E.nome).length;
  const nota = Math.max(3, Math.min(10, 6 + meus * 1.5 + (a > b ? 1 : a < b ? -1 : 0))), antes = fase(E.nivel);
  E.nota = nota; E.jogos++; E.gols += meus; E.fas += Math.max(0, Math.round((nota - 5) * 40));
  E.nivel = Math.max(65, Math.min(99, E.nivel + Math.round((nota - 6) * 1.2)));
  E.manchete = meus >= 3 ? `${E.nome} faz ${meus} e para a cidade!` : meus ? `${E.nome} balança a rede` : a > b ? `${TIMES[E.time].nome} vence, ${E.nome} passa em branco` : `Noite difícil para ${E.nome}`;
  E.convite = E.jogos % 4 === 0 && nota >= 7 ? (E.time + 1 + Math.floor(Math.random() * 7)) % 8 : null;
  guardar(); elencosDe(ORIGINAL); estrelato();
  if (fase(E.nivel) !== antes && E.nivel >= 76) cena(`${confete()}<div class="taca">⭐</div><h1>${fase(E.nivel)}!</h1><div class="pula">${boneco(E.nome, TIMES[E.time].cor)}</div><h3>${E.nome}</h3>`, 5000);
}
function aceitarConvite() { E.time = E.convite; E.convite = null; E.manchete = `${E.nome} é o reforço do ${TIMES[E.time].nome}`; guardar(); estrelato(); }
function apagarEstrela() { pagina('Recomeçar?', botoes([['Sim, apagar a carreira', "localStorage.removeItem('futsal-estrela');estrelato()"], ['Não', 'estrelato()']]), 'estrelato()'); }
