// [pele 0-3, cabelo: c=curto e=encaracolado l=longo f=franja, extras: g=óculos o=escuros b=boné branco p=boné preto m=bigode]
const VISUAL = {
 "Alan":[2,'c'],"Alexsandre":[2,'e','m'],"Carlos André":[2,'c'],"Dalbert":[2,'c','m'],"David":[2,'e','o'],"Du":[1,'c','o'],
 "Dudu":[1,'c','b'],"Elerson":[2,'c','m'],"Jacaré":[2,'e'],"José Vinicius":[2,'c'],"Kayo":[1,'f'],"Keybson":[1,'e','g'],
 "Matheus":[2,'c'],"Miguel":[1,'c','p'],"Mychel":[1,'e','g'],"Nilson":[1,'l'],"Nino":[3,'e'],"Ryan":[2,'c'],
 "Tyaslan":[2,'c'],"Wellington":[3,'e'],"Weslley":[1,'f'],"Luiz":[2,'c','m'],"Pedro":[3,'c']
};
// estampa da camisa conforme a cor do time
const ESTAMPAS = {
  '#111111': 'M21 42L27 41L43 56V59H38Z',
  '#c1121f': 'M26 42h4v17h-4zM34 42h4v17h-4z',
  '#e63946': 'M21 48h22v5H21z',
  '#2a9d4b': 'M30 42h4v17h-4z',
  '#7b3fc4': 'M22 42L32 52L42 42h-5L32 47L27 42Z'
};
function boneco(nome, cor) {
  const h = [...nome].reduce((a, c) => a + c.charCodeAt(0), 0); // quem não tem foto ganha visual genérico
  const [p, cab, x = ''] = VISUAL[nome] || [h % 4, 'cef'[h % 3]];
  const pele = ['#f3c7a0', '#d9a074', '#b97c50', '#85542f'][p], k = '#1c1412';
  const bolas = (l) => l.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${k}"/>`).join('');
  const cabelo = {
    c: `<path d="M17 24Q16 7 32 7T47 24Q42 15 32 16T17 24" fill="${k}"/>`,
    f: `<path d="M16 28Q13 6 33 7Q50 8 48 27L44 19Q30 24 24 17L19 22Z" fill="${k}"/>`,
    e: bolas([[19,20,6],[22,13,7],[29,10,7],[37,10,7],[43,14,7],[46,21,5]]),
    l: bolas([[17,20,8],[23,12,8],[33,9,8],[43,13,8],[47,22,8],[16,31,6],[48,32,6]])
  }[cab];
  const bone = /[bp]/.test(x) ? `<path d="M16 21Q17 5 32 5T48 21Z M30 18H54V22H30Z" fill="${x.includes('b') ? '#eee' : '#222'}"/>` : '';
  const oculos = /[go]/.test(x) ? `<g stroke="#222" stroke-width="1.5" fill="${x.includes('o') ? '#1b3a66' : 'none'}"><rect x="21" y="23" width="9" height="7" rx="2"/><rect x="34" y="23" width="9" height="7" rx="2"/><path d="M30 25h4"/></g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="56" height="70">
   <path d="M22 62h8v16h-8zM34 62h8v16h-8z" fill="${pele}"/><path d="M20 75h11v5H20zM33 75h11v5H33z" fill="${k}"/>
   <path d="M19 55h26v13H34l-2-5-2 5H19z" fill="#fff"/>
   <path d="M20 41h24l10 12-6 5-5-6v7H21v-7l-5 6-6-5z" fill="${cor}" stroke="#fff" stroke-width="1.5"/>${ESTAMPAS[cor] ? `<path d="${ESTAMPAS[cor]}" fill="#fff"/>` : ''}
   <circle cx="32" cy="27" r="16" fill="${pele}"/><circle cx="26" cy="27" r="2" fill="${k}"/><circle cx="38" cy="27" r="2" fill="${k}"/>
   ${x.includes('m') ? `<path d="M26 34q6-3 12 0" stroke="${k}" stroke-width="2.5" fill="none"/>` : ''}
   <path d="M27 36q5 3 10 0" stroke="#5a2a1e" stroke-width="1.5" fill="none"/>${cabelo}${oculos}${bone}</svg>`;
}
