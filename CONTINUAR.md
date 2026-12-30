# Futsal da Região (para continuar em outra IA)
Jogo web de futsal 5x5 (HTML/CSS/JS puros, GitHub Pages), só com a galera da região + craques famosos.
Visual e nome próprios; jogabilidade: tocar para passar, arrastar para chutar, gestão do time.
Regras: entregar em zip só os arquivos novos/modificados; menos de 100 arquivos por pasta de envio; atualizar este arquivo a cada etapa; OVR nunca aparece na tela.

## Feito (etapa 1)
index.html, css/estilo.css, js/app.js (menu, times, elenco), js/dados.js (8 times x 8 jogadores, equilibrados por OVR), js/bonecos.js (bonecos desenhados a partir das fotos; fotos NÃO entram no jogo).

## Feito (etapa 2)
js/quadra.js: quadra 5x5, passe, chute com curva, goleiro, marcação, adversário básico, gols. Ações via comando(lado, traço) para o multiplayer.

## Feito (etapa 3)
js/partida.js: partida simulada de 2x20 (relógio acelerado), lances jogáveis de ataque e defesa (js/quadra.js), faltas, tiro de 10 m, pênaltis.

## Feito (etapa 4)
Escalação (5 titulares + 3 reservas), formações 1-2-1, 2-2 e 3-1, energia e substituições (em js/partida.js).

## Feito (etapa 5)
js/campeonato.js: 2 grupos de 4 (ida e volta, 6 jogos cada), 2 classificados, semi e final ida e volta, notícias, trocas de jogadores, proposta para treinar outro time, salvo em localStorage.

## Feito (extras)
js/extras.js: praticar, galeria (troféus e replays salvos), ajustes (som, vibração, velocidade), dificuldade fácil/normal/difícil/automática, calendário.

## Feito (etapa 6)
js/online.js: sala por código (Firebase wsc-local), 1x1, 10 lances alternados; o criador roda o jogo, o convidado envia toques. Regras: leitura/escrita só em salas/$sala.

## Feito (ajustes)
Lances sorteados (3 a 8 por tempo, conforme força, formação e sorte). Online com 2 tempos, faltas, pênaltis com escolha dos dois, substituições, formação e disputa de pênaltis.

## Feito (draft)
js/draft.js: Draft contra o computador (menu) e sala Draft no multiplayer. 8 rodadas, 3 cartas, escolhe 1 (goleiro, 4 de linha, 3 reservas); mesma faixa de força para os dois. Times temporários em TIMES[8] e [9]. Visual das cartas em css/estilo.css.

## Feito (carreira)
js/campeonato.js: confiança da diretoria e moral (moral muda a força do time), coletivas com escolhas, manchetes, demissão na fase de grupos (confiança <= 20 após 3 jogos) com convite de outro time.

## Feito (mais itens)
Escudos gerados por time, apitos (início, intervalo, fim), autores dos gols no fim do jogo e artilharia do campeonato.

## Feito (mais 2)
Multiplayer com escudos, apitos e autores dos gols; estampas nas camisas; 4 conquistas na Galeria.

## Feito (cenas e estrelato)
js/cenas.js: abertura, entrada dos times, gol, título e gols dos outros jogos da rodada ao vivo. js/estrelato.js: modo Rumo ao Estrelato.

## Feito (mais 3)
Pênalti animado, premiação no fim do campeonato, instalação no celular (manifest.json, sw.js, ícones) e pausa enquanto há cena.

## Falta
7) Sons, uniformes, escudos, ajustes no celular

## Ajustes feitos
Resolvido: Miguel e Miguel B, Keyson e Keybson, Weslley e Weslley Gomes são pessoas diferentes. Elencos só com homens. Times com os nomes definidos pelo dono.

## Partida deitada
js/quadra.js: tela cheia horizontal, câmera segue a bola, grama, redes, placas, placar, rastro e câmera lenta no arrasto, 2 toques = passe por cima. Falta: telas de gestão e partida simulada no estilo horizontal.
js/visual.js: menu em blocos, tela da partida e escalação no campo. Jogada: passe antecipado, desmarcação, goleiro antecipa, seta de mira, confete.
js/draft.js refeito (contra o computador e sala Draft).
