const tela = document.getElementById('tela');
function menu() {
  TIMES.length = 8; // remove os times de draft
  elencosDe(ORIGINAL);
  tela.innerHTML = `<h1>Futsal da Região</h1><div class="lista">
    <button onclick="times()">Ver times</button>
    <button onclick="amistoso()">Amistoso</button>
    <button onclick="draftSolo()">🃏 Draft</button>
    <button onclick="estrelato()">⭐ Rumo ao Estrelato</button>
    <button onclick="campeonato()">Campeonato</button>
    <button onclick="praticar()">Praticar</button>
    <button onclick="galeria()">Galeria</button>
    <button onclick="ajustes()">Ajustes</button>
    <button onclick="online()">Multiplayer</button></div>`;
}
function times() {
  tela.innerHTML = `<button onclick="menu()">Voltar</button><h2 style="--c:#0a3a33">Escolha um time</h2><div class="lista">` +
    TIMES.map((t, i) => `<button class="time" style="--c:${t.cor}" onclick="elenco(${i})">${escudo(i)} ${t.nome}</button>`).join('') + '</div>';
}
function elenco(i) {
  const t = TIMES[i];
  tela.innerHTML = `<button onclick="times()">Voltar</button><div style="--c:${t.cor}"><h2>${t.nome}</h2><ul>` +
    t.elenco.map(p => `<li>${boneco(p.nome, t.cor)}${p.nome}</li>`).join('') + '</ul></div>';
  scrollTo(0, 0);
}
menu();
abertura();
