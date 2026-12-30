// Draft: 8 rodadas, 3 cartas, escolhe 1 (goleiro, 4 de linha, 3 reservas). OVR nunca aparece.
const DRAFT = [{ nome: 'Seu Draft', cor: '#e8830c', draft: true }, { nome: 'Draft Rival', cor: '#7b2cbf', draft: true }];
const VAGAS = ['Goleiro', 'Linha 1', 'Linha 2', 'Linha 3', 'Linha 4', 'Reserva 1', 'Reserva 2', 'Reserva 3'];
const todos = () => TIMES.slice(0, 8).flatMap(t => t.elenco);

// sorteia as cartas dos dois lados: na mesma rodada, a mesma faixa de força
function sortearDraft() {
  const livres = todos().sort(() => Math.random() - .5), o = [[], []];
  for (let r = 0; r < 8; r++) {
    const base = livres[Math.floor(Math.random() * livres.length)].ovr;
    for (const l of [r % 2, 1 - r % 2]) o[l].push([0, 1, 2].map(() => {
      let i = livres.findIndex(p => Math.abs(p.ovr - base) <= 3);
      if (i < 0) i = livres.reduce((m, p, k) => Math.abs(p.ovr - base) < Math.abs(livres[m].ovr - base) ? k : m, 0);
      return livres.splice(i, 1)[0].nome;
    }));
  }
  return o;
}
function montarDraft(nomes) {
  const pool = todos();
  DRAFT.forEach((t, l) => { t.elenco = nomes[l].map(n => pool.find(p => p.nome === n)); TIMES[8 + l] = t; });
}
let DR = null;
function escolherCartas(ofertas, lado, volta, fim) {
  DR = { ofertas, lado, volta, fim, meus: [] };
  telaDraft();
}
function telaDraft() {
  const { ofertas, lado, meus, volta } = DR, r = meus.length, cor = DRAFT[lado].cor;
  const codigoSala = volta === 'menu()' ? '' : `<p>Sala <b class="codigo">${codigo}</b></p>`;
  pagina(`${VAGAS[r]} (${r + 1} de 8)`, `${codigoSala}<div class="cartas">${ofertas[r].map((n, i) =>
    `<button class="carta" style="--c:${cor};--d:${i * .12}s" onclick="pegar(${i})">${boneco(n, cor)}<b>${n}</b></button>`).join('')}</div>
    <div class="meus"><p>Seu time</p>${meus.map((n, i) => `<figure>${n}<br><small>${VAGAS[i]}</small></figure>`).join('')}</div>`, volta);
  scrollTo(0, 0);
}
function pegar(i) {
  DR.meus.push(DR.ofertas[DR.meus.length][i]);
  if (DR.meus.length < 8) telaDraft(); else DR.fim(DR.meus);
}
function draftSolo() {
  elencosDe(ORIGINAL);
  const o = sortearDraft();
  escolherCartas(o[0], 0, 'menu()', meus => {
    const pool = todos(), forca = n => pool.find(p => p.nome === n).ovr + Math.random() * 3;
    const rival = o[1].map(c => c.map(n => [n, forca(n)]).sort((a, b) => b[1] - a[1])[0][0]);
    montarDraft([meus, rival]);
    novaPartida(8, 9);
  });
}
// Multiplayer: o criador sorteia as cartas; cada um escolhe no seu aparelho
function criarSalaDraft() {
  elencosDe(ORIGINAL);
  const o = sortearDraft(), minha = ++vez;
  let meus = null, dele = null;
  const comecar = () => {
    if (minha !== vez) return;
    if (meus && dele) { montarDraft([meus, dele]); return jogoHost(8, 9, [meus, dele]); }
    if (meus) pagina('Sala ' + codigo, `<p>Passe o código <b class="codigo">${codigo}</b>. Esperando o amigo escolher...</p>`, 'sairOnline()');
  };
  codigo = novoCodigo();
  sala = banco().ref('salas/' + codigo);
  sala.set({ draft: o[1] }).catch(falhou);
  sala.onDisconnect().remove();
  sala.child('b').on('value', s => { if (s.val() !== null) { dele = s.val(); sala.child('b').off(); comecar(); } });
  escolherCartas(o[0], 0, 'sairOnline()', m => { meus = m; comecar(); });
}
function draftConvidado(ofertas) {
  escolherCartas(ofertas, 1, 'sairOnline()', meus => jogoConvidado(meus));
}
