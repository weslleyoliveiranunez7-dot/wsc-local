// Quem cria a sala roda o jogo; o convidado só envia os toques e desenha o que recebe
const FIREBASE = {
  apiKey: "AIzaSyBsXTHPrCMtyhO33Ho9dXK8dyQ6ZBokPLU",
  authDomain: "wsc-local.firebaseapp.com",
  databaseURL: "https://wsc-local-default-rtdb.firebaseio.com",
  projectId: "wsc-local",
  appId: "1:781763730199:web:cbff3732c162cc8d8f7552"
};
let sala = null, codigo = '', envio, vez = 0;
const banco = () => { if (!firebase.apps.length) firebase.initializeApp(FIREBASE); return firebase.database(); };
const escolhaTime = (titulo, fn) => pagina(titulo, '<div class="lista">' + TIMES.map((t, i) => `<button class="time" style="--c:${t.cor}" onclick="${fn}(${i})">${t.nome}</button>`).join('') + '</div>', 'sairOnline()');
function online() {
  elencosDe(ORIGINAL);
  if (typeof firebase === 'undefined') return pagina('Multiplayer', '<p>Sem conexão com o Firebase. Confira a internet e recarregue a página.</p>');
  pagina('Multiplayer', botoes([['Criar sala', "escolhaTime('Seu time','criarSala')"], ['🃏 Criar sala Draft', 'criarSalaDraft()']]) +
    '<p>Ou entre na sala de um amigo:</p><div class="lista"><input id="cod" maxlength="4" placeholder="CÓDIGO" autocomplete="off"><button onclick="entrarSala()">Entrar</button></div>');
}
function sairOnline() {
  clearInterval(envio); J = null; vez++;
  if (sala) { sala.off(); sala.child('b').off(); sala.child('cmd').off(); sala.child('estado').off(); sala.child('saiu').off(); sala.onDisconnect().cancel(); sala.remove(); sala = null; }
  menu();
}
const falhou = () => pagina('Multiplayer', '<p>Não deu para acessar o banco. Confira a internet e as regras no Firebase.</p>', 'sairOnline()');
const novoCodigo = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
function criarSala(a) {
  codigo = novoCodigo();
  sala = banco().ref('salas/' + codigo);
  sala.set({ a }).catch(falhou);
  sala.onDisconnect().remove();
  pagina('Sala ' + codigo, `<p>Passe o código <b>${codigo}</b> para o seu amigo. Esperando ele entrar...</p>`, 'sairOnline()');
  sala.child('b').on('value', s => { if (s.val() !== null) { sala.child('b').off(); jogoHost(a, s.val()); } });
}
// HOST: controla relógio, lances, faltas, pênaltis e trocas; "est" é o que os dois aparelhos mostram
let est = null, sel = null, lado = 0, mandar = () => {};
function jogoHost(a, b, dr = null) {
  const minha = ++vez;
  prepararPartida(a, b, null); P.online = true;
  P.lances = [...sortearLances(0), ...sortearLances(20)];
  lado = 0; sel = null;
  let pausa = 3, depois = null, pen = null, disp = null, n = 0;
  const publicar = (tipo, texto, extra) => {
    est = { dr, au: P.autores || [], tipo, texto, min: P.min, g: P.gols, fa: P.faltas, a, b, formas: P.formas, e: P.elencos.map(l => l.map(p => ({ n: p.nome, en: Math.round(p.en) }))), ...extra };
    sala.child('estado').set(est);
    if (tipo !== 'lance') mostrar();
  };
  const esperar = (texto, ticks, fn) => { pausa = ticks; depois = fn || null; publicar('sim', texto); };
  const continuar = () => {
    if (P.min === 20 && !P.intervalo) { P.intervalo = true; P.faltas = [0, 0]; return esperar('Intervalo: hora de trocar', 15); }
    if (P.min >= 40) {
      if (P.gols[0] !== P.gols[1]) return acabou();
      disp = { g: [0, 0], n: [0, 0] }; return penaltis();
    }
    esperar('Aguardando um lance...', 1);
  };
  const acabou = extra => { publicar('fim', '', extra); clearInterval(envio); J = null; };
  const penaltis = () => {
    const { g, n: q } = disp, resta = l => Math.max(0, 5 - q[l]);
    if (g[0] > g[1] + resta(1) || g[1] > g[0] + resta(0) || (q[0] === q[1] && q[0] >= 5 && g[0] !== g[1])) return acabou({ pn: g });
    const l = q[0] > q[1] ? 1 : 0;
    cobranca(l, `Disputa ${g[0]} x ${g[1]}`, gol => { g[l] += gol; q[l]++; penaltis(); });
  };
  // cada um escolhe o lado sem ver a escolha do outro
  const cobranca = (l, titulo, fn) => {
    pen = { l, titulo, id: ++n, esc: [null, null], fn };
    publicar('pen', `${titulo}: ${titulares(l)[4].nome} x ${titulares(1 - l)[0].nome}`, { l, id: n });
  };
  const lance = (atk, falta) => {
    n++;
    iniciarLance(P.times, atk, falta, (res, onde) => {
      if (minha !== vez) return;
      if (res === 'gol' || res === 'golAdv') { const q = res === 'gol' ? 0 : 1; P.gols[q]++; return esperar('⚽ Gol do ' + TIMES[P.times[q]].nome, 4, continuar); }
      if (res !== 'falta') return continuar();
      const def = 1 - atk; P.faltas[def]++;
      const area = Math.hypot(onde.x - W / 2, onde.y - (atk ? H : 0)) < 110;
      if (area || P.faltas[def] > 5) return cobranca(atk, area ? 'Pênalti' : 'Tiro livre de 10 m', gol => { if (gol) { P.gols[atk]++; autor(titulares(atk)[4].nome, atk); } esperar(gol ? 'GOL!' : 'Não entrou!', 4, continuar); });
      esperar('Falta do ' + TIMES[P.times[def]].nome, 5, () => lance(atk, onde));
    });
    J.humanos = true;
    tela.insertAdjacentHTML('afterbegin', `<p>${P.min}' ${P.gols[0]} x ${P.gols[1]}. Você ${atk ? 'defende' : 'ataca'}.</p>`);
    tela.insertAdjacentHTML('beforeend', '<button onclick="sairOnline()">Sair</button>');
    if (atk) document.getElementById('c').scrollIntoView?.();
    publicar('lance', '', { n, atk, nomes: J.jog.map(p => p.nome) });
  };
  const tratar = (l, m) => {
    if (m.t) return comando(1, m.t);
    if (m.forma && FORMAS[m.forma]) P.formas[l] = m.forma;
    if (m.sub) { const e = P.elencos[l], [i, j] = m.sub; [e[i], e[j]] = [e[j], e[i]]; }
    if (m.k !== undefined && pen && m.id === pen.id) {
      pen.esc[l] = m.k;
      if (pen.esc.includes(null)) return;
      const p = pen; pen = null;
      const gol = Math.random() < (p.esc[0] === p.esc[1] ? .2 : p.titulo === 'Tiro livre de 10 m' ? .8 : .92);
      return p.fn(gol);
    }
    if ((m.sub || m.forma) && est.tipo === 'sim') publicar('sim', est.texto);
  };
  mandar = m => tratar(0, m);
  sala.child('cmd').on('child_added', s => { tratar(1, s.val()); s.ref.remove(); });
  sala.child('saiu').off();
  sala.child('saiu').on('value', s => { if (s.val()) fimOnline('Seu amigo saiu da partida.'); });
  envio = setInterval(() => {
    if (emCena()) return;
    if (J) return sala.child('estado').set({ ...est, msg: J.aviso > 0 ? J.msg : '', d: J.jog.indexOf(J.bola.dono), f: [...J.jog, J.bola].flatMap(p => [Math.round(p.x), Math.round(p.y)]) });
    if (est.tipo !== 'sim' || ++tique % 10) return;
    if (--pausa > 0) return;
    if (depois) { const f = depois; depois = null; return f(); }
    P.min++; cansar();
    if (P.lances.includes(P.min)) return lance(quemAtaca());
    if (P.min === 20 || P.min >= 40) return continuar();
    pausa = 1; publicar('sim', 'Aguardando um lance...');
  }, 100);
  esperar('Começa a partida!', 8);
}
let tique = 0, ultimoMarco = '', golsVistos = [0, 0];
// telas fora de quadra, iguais para os dois (cada um vê o seu time)
function mostrar() {
  const e = est, nomes = [TIMES[e.a].nome, TIMES[e.b].nome], eu = lado, outro = 1 - lado;
  const t = [e.a, e.b];
  const placar = `<h2 class="placar" style="--c:#0a3a33">${escudo(t[eu])} ${nomes[eu]} ${e.g[eu]} x ${e.g[outro]} ${nomes[outro]} ${escudo(t[outro])}</h2>`;
  // apita uma vez no começo, no intervalo e no fim
  const marco = e.tipo === 'fim' ? 'fim' : /^(Começa|Intervalo)/.test(e.texto) ? e.texto.split(':')[0] : '';
  if (marco && marco !== ultimoMarco) apito(marco === 'fim' ? 3 : marco === 'Intervalo' ? 2 : 1);
  ultimoMarco = marco || ultimoMarco;
  const soma = e.g[0] + e.g[1];
  if (marco === 'Começa a partida!' && !soma && e.min === 0) cenaEntrada(t, e.e.map(l => l.map(p => p.n)));
  else if (soma > golsVistos[0] + golsVistos[1]) { const l = e.g[0] > golsVistos[0] ? 0 : 1; cenaGol(t[l], [...(e.au || [])].reverse().find(a => a.lado === l)?.nome); }
  golsVistos = [...e.g];
  if (e.tipo === 'fim') {
    const r = e.pn || e.g;
    return tela.innerHTML = placar + resumoGols(e.au, t) + `<p>${e.pn ? `Pênaltis: ${r[eu]} x ${r[outro]}. ` : ''}${r[eu] > r[outro] ? 'Você venceu!' : 'Você perdeu.'}</p><button onclick="${eu ? 'sairConvidado()' : 'sairOnline()'}">Menu</button>`;
  }
  let corpo = `<p>${e.min}' • faltas ${e.fa[eu]} x ${e.fa[outro]}</p><p>${e.texto}</p>`;
  if (e.tipo === 'pen') corpo += `<p>${e.l === eu ? 'Onde você chuta?' : 'Para onde seu goleiro pula?'}</p><div class="lista">${['Esquerda', 'Meio', 'Direita'].map((t, i) => `<button onclick="penOn(${i})">${t}</button>`).join('')}</div>`;
  else corpo += `<p>Toque em dois para substituir</p><div class="lista">${e.e[eu].map((p, i) => `<button class="vaga${sel === i ? ' sel' : ''}" onclick="subOn(${i})">${boneco(p.n, TIMES[eu ? e.b : e.a].cor)}<span>${p.n}<br><small>${i === 0 ? 'Goleiro' : i < 5 ? 'Linha' : 'Reserva'} ${p.en}%</small></span></button>`).join('')}</div>
    <p></p><div class="lista">${Object.keys(FORMAS).map(f => `<button class="${e.formas[eu] === f ? 'sel' : ''}" onclick="mandar({forma:'${f}'})">${f}</button>`).join('')}</div>`;
  tela.innerHTML = placar + corpo + `<p></p><button onclick="${eu ? 'sairConvidado()' : 'sairOnline()'}">Sair</button>`;
}
function subOn(i) {
  if (sel === null) { sel = i; return mostrar(); }
  const par = [sel, i]; sel = null; mostrar();
  if (par[0] !== i) mandar({ sub: par });
}
function penOn(k) {
  const id = est.id;
  tela.innerHTML = '<p>Escolha feita. Esperando o outro...</p>';
  mandar({ k, id });
}
function fimOnline(texto) {
  clearInterval(envio); J = null; vez++;
  if (sala) sala.remove();
  pagina('Fim de jogo', `<p>${texto}</p>`, 'sairOnline()');
}
function entrarSala() {
  codigo = document.getElementById('cod').value.trim().toUpperCase();
  if (codigo.length !== 4) return;
  banco().ref('salas/' + codigo).once('value').then(s => {
    const v = s.val();
    if (!v || v.b != null || v.g) return pagina('Multiplayer', '<p>Sala não encontrada ou já cheia.</p>', 'online()');
    if (v.draft) return draftConvidado(v.draft);
    escolhaTime('Seu time', 'jogoConvidado');
  }).catch(falhou);
}
function jogoConvidado(b) {
  const ref = banco().ref('salas/' + codigo), minha = ++vez;
  ref.once('value').then(s => {
    const v = s.val();
    if (!v || v.b != null) return online();
    lado = 1; sel = null; est = null;
    let jog = [], n = 0;
    pagina('Esperando o jogo...', '<p>Aguardando o criador da sala.</p>', 'sairConvidado()');
    ref.child('saiu').onDisconnect().set(true);
    ref.child('b').set(b);
    mandar = m => ref.child('cmd').push(m);
    const toque = t => mandar({ t: [t[0], t[Math.floor(t.length / 2)], t[t.length - 1]].map(p => ({ x: Math.round(W - p.x), y: Math.round(H - p.y) })) });
    ref.child('estado').on('value', s => {
      const e = s.val();
      if (!e) { if (est && est.tipo !== 'fim') { ref.child('estado').off(); vez++; J = null; pagina('Fim de jogo', '<p>A sala foi fechada.</p>'); } return; }
      const antes = est; est = e;
      if (e.dr) montarDraft(e.dr);
      if (e.tipo !== 'lance') {
        J = null;
        // as mensagens durante o lance repetem o estado; só redesenha quando muda
        return mostrar();
      }
      if (!antes || antes.tipo !== 'lance' || antes.n !== e.n) {
        n = 0;
        jog = e.nomes.map((nome, i) => {
          const l = i < 5 ? 0 : 1, img = new Image();
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(boneco(nome, TIMES[l ? e.b : e.a].cor));
          return { nome, lado: l, img };
        });
        tela.innerHTML = `<p>${e.min}' ${e.g[1]} x ${e.g[0]}. Você ${e.atk ? 'ataca' : 'defende'}.</p><canvas id="c" width="${W}" height="${H}"></canvas><button onclick="sairConvidado()">Sair</button>`;
        ligarToques(toque);
      }
    });
    const quadroC = () => {
      if (minha !== vez) return;
      const e = est;
      if (e && e.tipo === 'lance' && e.f) {
        const bola = { x: W - e.f[20], y: H - e.f[21], dono: jog[e.d] };
        jog.forEach((p, i) => { const k = n ? .35 : 1; p.x = (p.x || 0) + (W - e.f[i * 2] - (p.x || 0)) * k; p.y = (p.y || 0) + (H - e.f[i * 2 + 1] - (p.y || 0)) * k; });
        n++;
        const msg = { 'Gol deles': 'GOL!', 'GOL!': 'Gol deles', 'Perdeu a bola': 'Roubou!', 'Roubou!': 'Perdeu a bola' }[e.msg] || e.msg;
        J = { ...J, jog, bola, aviso: msg ? 1 : 0, msg };
        desenhar();
      }
      requestAnimationFrame(quadroC);
    };
    requestAnimationFrame(quadroC);
  }).catch(falhou);
}
function sairConvidado() {
  vez++; J = null;
  const ref = banco().ref('salas/' + codigo);
  ref.child('estado').off(); ref.child('saiu').set(true); menu();
}
