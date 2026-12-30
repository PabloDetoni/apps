import * as banco from './banco.js';
import { TIPOS, FOTOS, novoServico, fotosFaltando, camposVazios, estaVazio, juntar, arrumarSinal, soNumeros } from './modelo.js';
import { EMPRESA, LOGO } from './empresa.js';
import { gerarPDF, nomeArquivo } from './pdf.js';
import f400 from './fonte-400.js';
import f600 from './fonte-600.js';
import f700 from './fonte-700.js';

for (const [weight, dados] of [['400', f400], ['600', f600], ['700', f700]]) {
  document.fonts.add(new FontFace('Barlow', `url(data:font/ttf;base64,${dados})`, { weight }));
}

const $ = (s, el = document) => el.querySelector(s);
const tela = $('#tela'), folha = $('#folha');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const svg = (d, classe = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${classe}">${d}</svg>`;
const I = {
  voltar: svg('<path d="M15 5l-7 7 7 7"/>'),
  lixo: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  ok: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  adicionar: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  busca: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  camera: svg('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>'),
  galeria: svg('<rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 18l5.5-5 3.5 3 3.5-3.5L21 17"/>'),
  pdf: svg('<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h4"/>'),
  enviar: svg('<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12v8.5h14V12"/>'),
  baixar: svg('<path d="M12 4v11.500M7.500 11L12 15.500 16.500 11M5 20h14"/>'),
  lapis: svg('<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z"/>'),
};
const ICONE_TIPO = {
  instalacao: svg('<path d="M3.5 11L12 4l8.500 7M6 9.500V20h12V9.500"/><path d="M9.500 16.500a3.500 3.500 0 015 0M12 13.500a6 6 0 00-3.800 1.300M12 13.500a6 6 0 013.800 1.300"/>'),
  manutencao: svg('<path d="M14.500 6.500a4.200 4.200 0 015.300-2.300l-2.700 2.700 .4 2.200 2.200.4 2.300-2.700a4.200 4.200 0 01-5.700 5L8.500 19.600a2.100 2.100 0 01-3-3l7.800-7.800a4.200 4.200 0 011.200-2.300z" transform="translate(-1 .5)"/>'),
};
const ILUSTRACAO = `<svg viewBox="0 0 200 130" class="ilustra" aria-hidden="true">
  <path class="fio" d="M0 104C40 104 46 60 78 66M0 112C48 112 60 76 92 74M200 40C170 40 168 72 138 70"/>
  <rect class="corpo" x="58" y="58" width="96" height="40" rx="8"/><path d="M74 58V26M138 58V26"/>
  <path d="M70 98v7M142 98v7"/><path d="M118 78h20M118 85h12"/>
  <circle class="led" cx="74" cy="78" r="3.500"/><circle class="led" cx="86" cy="78" r="3.500"/><circle class="led" cx="98" cy="78" r="3.500"/>
  <path class="onda" d="M94 40a17 17 0 0124 0M99.500 46a9 9 0 0113 0"/></svg>`;
const DESENHOS = {
  sinal: svg('<rect x="6" y="2.500" width="12" height="19" rx="2"/><rect x="8.500" y="5.500" width="7" height="5"/><path d="M9.500 14.500h1M13.500 14.500h1M9.500 18h1M13.500 18h1"/>', 'desenho'),
  local: svg('<path d="M3 11l9-7.500L21 11M5.500 9.500V20.500h13V9.500"/><rect x="8.500" y="14" width="7" height="3"/><path d="M10 14v-2.500M14 14v-2.500"/>', 'desenho'),
  cto: svg('<rect x="5" y="2.500" width="14" height="14" rx="1.500"/><path d="M8 7h8M8 10h8M8 13h5M8 16.500v5M12 16.500v5M16 16.500v5"/>', 'desenho'),
  traseira: svg('<rect x="2.500" y="6" width="19" height="8" rx="1.500"/><path d="M5.500 9h2.500v2.500H5.500zM10.500 9h2.500v2.500h-2.500zM16 9h2.500v2.500H16zM6.750 11.500v9M11.750 11.500v9M17.250 11.500v9"/>', 'desenho'),
};

let relogioAviso;
function avisar(texto) {
  const a = $('#aviso');
  a.textContent = texto; a.classList.add('on');
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => a.classList.remove('on'), 3500);
}
function pintar(tipo) {
  document.body.dataset.tipo = tipo;
  $('meta[name=theme-color]').content = TIPOS[tipo].cor;
}
function abrirFolha(html, aoClicar) {
  folha.innerHTML = `<div class="opcoes">${html}</div>`;
  folha.onclick = (e) => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (e.target === folha || acao) folha.close();
    if (acao && acao !== 'fechar') aoClicar(acao);
  };
  folha.showModal();
}
function confirmarExclusao(s, depois) {
  abrirFolha(`<h2>Apagar esta ficha?</h2>
    <p>${esc(s.cliente || 'Ficha sem nome')}: os dados e as fotos somem deste celular e não dá para recuperar.</p>
    <button class="botao perigo" data-acao="apagar">Apagar ficha</button>
    <button class="simples" data-acao="fechar">Cancelar</button>`,
  async () => { guardar('rascunho', ''); await banco.apagar(s.id); if (atual?.id === s.id) atual = null; avisar('Ficha apagada'); depois(); });
}

/* ---------- Salvamento automático ----------
   Cada letra vai na hora para um rascunho (gravação instantânea) e em seguida para o banco.
   Se o celular matar o app no meio, o rascunho recupera o que faltou. */
let atual = null; // ficha aberta
let emAndamento = 0;
const guardar = (chave, valor) => {
  try { if (valor) localStorage.setItem(`ficha:${chave}`, valor); else localStorage.removeItem(`ficha:${chave}`); } catch { /* sem armazenamento */ }
};
async function salvarFicha(s) {
  s.alterado = Date.now();
  guardar('rascunho', JSON.stringify(s));
  marcarSalvo('Salvando');
  const n = ++emAndamento;
  try {
    await banco.salvar(s);
    if (n === emAndamento) { guardar('rascunho', ''); marcarSalvo('Salvo'); }
  } catch (e) { console.error(e); marcarSalvo('Não salvou'); avisar('Não consegui salvar. Libere espaço no celular.'); }
}
async function recuperarRascunho() {
  let r = null;
  try { r = JSON.parse(localStorage.getItem('ficha:rascunho')); } catch { /* rascunho ilegível */ }
  if (!r) return;
  const s = await banco.ler(r.id);
  // As fotos valem as do banco; do rascunho vêm só os textos.
  if (s && r.alterado > s.alterado) await banco.salvar({ ...r, fotos: s.fotos });
  guardar('rascunho', '');
}
function marcarSalvo(t) {
  const el = $('.salvo');
  if (el) el.innerHTML = (t === 'Salvo' ? I.ok : '') + t;
}

/* ---------- Tela 1: histórico ---------- */
let pedidoInstalar = null;
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoInstalar = e; cartaoInstalar(); });
addEventListener('appinstalled', () => { pedidoInstalar = null; cartaoInstalar(); avisar('Aplicativo instalado'); });

function cartaoInstalar() {
  const el = $('#instalar');
  if (!el) return;
  if (instalado() || (!pedidoInstalar && !iphone)) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="instalar"><strong>Instale antes de começar</strong>${pedidoInstalar
    ? `<p>Fica na tela inicial e abre sem internet.</p><button class="botao">Instalar no celular</button>`
    : PASSOS_IPHONE}</div>`;
  const b = $('button', el);
  if (b) b.onclick = () => (pedidoInstalar ? pedidoInstalar.prompt() : copiarLink());
}
// O iPhone não deixa o site mostrar um botão de instalar: a pessoa faz pelo menu do Safari.
const PASSOS_IPHONE = `<p>São 3 toques, uma vez só:</p><ol class="guia">
    <li><i>${I.enviar}</i><span>No Safari, toque em <b>Compartilhar</b>. Em alguns iPhones ele fica dentro dos três pontinhos <b class="pontos">•••</b></span></li>
    <li><i>${I.adicionar}</i><span>Role a lista e toque em <b>Adicionar à Tela de Início</b></span></li>
    <li><i class="logo"><img src="${LOGO}" alt=""></i><span>Abra pelo <b>ícone da iMeta</b>, com internet na primeira vez</span></li></ol>
    <p>Abriu dentro do WhatsApp ou de outro app? Copie o link e cole no Safari.</p>
    <button class="botao leve">Copiar link</button>`;
async function copiarLink() {
  try { await navigator.clipboard.writeText(location.origin + location.pathname); avisar('Link copiado. Cole no Safari.'); } catch { avisar('Não consegui copiar. Copie o endereço na barra do navegador.'); }
}

/* Mostra quando o app já está todo guardado no celular e pode ser usado sem internet. */
let offline = 'baixando';
function mostrarOffline() {
  const el = $('#offline');
  if (!el) return;
  el.className = offline;
  el.innerHTML = { pronto: `${I.ok}Pronto para usar sem internet`, baixando: 'Baixando para usar sem internet', falhou: 'Ainda não funciona sem internet. Conecte e abra de novo.' }[offline];
}
async function prepararOffline() {
  try {
    if (!('serviceWorker' in navigator)) throw new Error('Sem service worker');
    const falha = new Promise((_, erro) => {
      navigator.serviceWorker.register('sw.js').then((reg) => {
        const novo = reg.installing;
        novo?.addEventListener('statechange', () => { if (novo.state === 'redundant' && !reg.active) erro(new Error('Download incompleto')); });
      }, (e) => navigator.serviceWorker.getRegistration().then((reg) => { if (!reg?.active) erro(e); }));
    });
    await Promise.race([navigator.serviceWorker.ready, falha]);
    offline = (await caches.match('./')) ? 'pronto' : 'falhou';
  } catch (e) { console.warn(e); offline = 'falhou'; }
  mostrarOffline();
}

function tituloDia(ms) {
  const dia = (d) => new Date(d).toDateString();
  const ontem = new Date(); ontem.setDate(ontem.getDate() - 1);
  if (dia(ms) === dia(Date.now())) return 'Hoje';
  if (dia(ms) === dia(ontem)) return 'Ontem';
  return new Date(ms).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

let filtroTipo = '';
async function telaHistorico(vez) {
  atual = null;
  let todos = await banco.listar();
  for (const s of todos.filter(estaVazio)) await banco.apagar(s.id); // fichas abertas e nunca preenchidas
  todos = todos.filter((s) => !estaVazio(s)).sort((a, b) => b.criado - a.criado);
  if (vez !== rota) return;
  pintar('instalacao');
  tela.innerHTML = `<header class="topo casa"><div class="marca"><img src="${LOGO}" alt="${EMPRESA.nome}"><div><h1>Fichas de serviço</h1><p>${EMPRESA.lema}</p></div></div>
      ${todos.length ? `<label class="busca">${I.busca}<input type="search" placeholder="Buscar cliente ou condomínio" aria-label="Buscar cliente ou condomínio"></label>
      <div class="filtros" role="group" aria-label="Filtrar por tipo">${[['', 'Todas'], ['instalacao', 'Instalações'], ['manutencao', 'Manutenções']].map(([k, n]) =>
        `<button data-filtro="${k}" aria-pressed="${k === filtroTipo}">${n} <b>${todos.filter((s) => !k || s.tipo === k).length}</b></button>`).join('')}</div>` : ''}</header>
    <div id="instalar"></div><div id="lista"></div><p id="offline" role="status"></p>
    <div class="rodape"><div><button class="botao" id="novo">${I.mais}Novo serviço</button></div></div>`;
  cartaoInstalar();
  mostrarOffline();
  const criar = async () => {
    const s = novoServico();
    await banco.salvar(s);
    navigator.storage?.persist?.(); // pede ao celular para não limpar os dados
    location.hash = `#/ficha/${s.id}`;
  };
  // No iPhone, o que é feito no Safari não passa para o app instalado: avisa antes da primeira ficha.
  $('#novo').onclick = () => {
    if (!iphone || instalado() || todos.length) { criar(); return; }
    abrirFolha(`<h2>Instale o app primeiro</h2>
      <p>No iPhone, as fichas feitas no navegador não aparecem no app instalado.</p>
      <button class="botao" data-acao="fechar">Ver como instalar</button>
      <button class="simples" data-acao="seguir">Fazer aqui mesmo</button>`, criar);
    folha.addEventListener('close', () => $('#instalar')?.scrollIntoView({ block: 'start' }), { once: true });
  };
  const desenhar = () => {
    const filtro = $('.busca input')?.value ?? '';
    const achados = todos.filter((s) => (!filtroTipo || s.tipo === filtroTipo) && semAcento(`${s.cliente} ${s.condominio} ${s.bloco} ${s.apartamento} ${TIPOS[s.tipo].nome}`).includes(semAcento(filtro.trim())));
    if (!achados.length) {
      $('#lista').innerHTML = `<div class="vazio">${ILUSTRACAO}<h2>${todos.length ? 'Nada encontrado' : 'Nenhuma ficha ainda'}</h2>
        <p>${todos.length ? 'Tente outro nome, condomínio ou filtro.' : 'Toque em “Novo serviço”, preencha os dados e tire as 4 fotos.'}</p></div>`;
      return;
    }
    let html = '', dia = '';
    for (const s of achados) {
      const d = tituloDia(s.criado);
      if (d !== dia) { html += `${dia ? '</ul>' : ''}<h2 class="dia">${d}</h2><ul class="lista">`; dia = d; }
      const falta = fotosFaltando(s).length;
      const local = [s.condominio, s.bloco && `Bloco ${s.bloco}`, s.apartamento && `Ap ${s.apartamento}`].filter(Boolean).join(', ');
      html += `<li class="item" data-tipo="${s.tipo}"><a href="#/ficha/${s.id}"><i class="selo">${ICONE_TIPO[s.tipo]}</i><div><strong>${esc(s.cliente || 'Sem nome')}</strong>
        <span><b>${TIPOS[s.tipo].nome}</b> ${esc(local)}</span>
        ${falta ? `<span class="pend">${falta === 1 ? 'Falta 1 foto' : `Faltam ${falta} fotos`}</span>` : ''}</div></a>
        ${falta ? '' : `<button class="abrir" data-pdf="${s.id}" aria-label="Ver PDF de ${esc(s.cliente || 'Sem nome')}">${I.pdf}PDF</button>`}
        <button class="icone" data-apagar="${s.id}" aria-label="Apagar ficha de ${esc(s.cliente || 'Sem nome')}">${I.lixo}</button></li>`;
    }
    $('#lista').innerHTML = `${html}</ul>`;
  };
  desenhar();
  $('.busca input')?.addEventListener('input', desenhar);
  $('.filtros')?.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    filtroTipo = b.dataset.filtro;
    for (const x of $('.filtros').children) x.setAttribute('aria-pressed', x === b);
    desenhar();
  });
  $('#lista').onclick = (e) => {
    const { pdf, apagar } = e.target.closest('button')?.dataset ?? {};
    if (pdf) location.hash = `#/pdf/${pdf}`;
    if (apagar) confirmarExclusao(todos.find((s) => s.id === apagar), navegar);
  };
}

/* ---------- Tela 2: ficha ---------- */
async function telaFicha(id, vez) {
  const s = await banco.ler(id);
  if (vez !== rota) return;
  if (!s) { location.replace('#/'); return; }
  atual = s;
  pintar(s.tipo);
  const campo = (nome, rotulo, extra = '', classe = '', depois = '') =>
    `<label class="campo ${classe}"><span>${rotulo}</span><div class="caixa"><input name="${nome}" value="${esc(s[nome])}" autocomplete="off" ${extra}>${depois}</div></label>`;
  tela.innerHTML = `<header class="topo"><div class="barra">
      <button class="icone" id="voltar" aria-label="Voltar para as fichas">${I.voltar}</button>
      <span class="salvo" aria-live="off">${I.ok}Salvo</span>
      <button class="icone fim" id="apagar" aria-label="Apagar ficha">${I.lixo}</button></div>
      <div class="chave" role="radiogroup" aria-label="Tipo de serviço">${Object.entries(TIPOS).map(([k, t]) =>
        `<label><input type="radio" name="tipo" value="${k}" ${k === s.tipo ? 'checked' : ''}>${t.nome}</label>`).join('')}</div></header>
    <form><section class="cartao campos"><h2 class="todo">Cliente</h2>
      ${campo('cliente', 'Nome do cliente', 'autocapitalize="words" enterkeyhint="next" maxlength="90"', 'todo')}
      ${campo('condominio', 'Condomínio', 'autocapitalize="words" enterkeyhint="next" maxlength="70"', 'todo')}
      ${campo('bloco', 'Bloco', 'inputmode="numeric" pattern="[0-9]*" enterkeyhint="next"')}
      ${campo('apartamento', 'Apartamento', 'inputmode="numeric" pattern="[0-9]*" enterkeyhint="next"')}
      </section><section class="cartao campos"><h2 class="todo">Ativação</h2>
      ${campo('ativacao', 'Data de ativação', 'type="date"', 'todo', '<button type="button" id="hoje">Hoje</button>')}
      ${campo('sinal', 'Sinal da ONT', 'inputmode="decimal" enterkeyhint="done" maxlength="8" placeholder="Ex.: 19,50"', 'todo', '<em>dBm</em>')}
    </section></form>
    <section class="cartao"><h2>Fotos do serviço</h2><div class="fotos">${FOTOS.map((f) => `<button class="foto" data-foto="${f.id}"></button>`).join('')}</div></section>
    <div class="rodape"><div><div class="passos" aria-hidden="true">${FOTOS.map((f) => `<i data-passo="${f.id}"></i>`).join('')}</div><p id="situacao"></p><button class="botao" id="gerar">${I.pdf}Gerar PDF</button></div></div>`;

  const situacao = () => {
    const f = fotosFaltando(s), v = camposVazios(s);
    $('#situacao').textContent = f.length
      ? `${f.length === 1 ? 'Falta a foto' : `Faltam ${f.length} fotos`}: ${juntar(f.map((x) => x.nome))}`
      : v.length ? `Fotos prontas. Em branco: ${juntar(v)}` : 'Tudo preenchido';
    for (const p of FOTOS) $(`[data-passo=${p.id}]`).classList.toggle('feito', !!s.fotos[p.id]);
    $('#gerar').classList.toggle('parado', f.length > 0);
    $('#gerar').setAttribute('aria-disabled', f.length > 0);
  };
  const desenharFoto = async (f) => {
    const p = s.fotos[f.id] ? await banco.lerFoto(s.id, f.id) : null;
    const el = $(`[data-foto=${f.id}]`);
    if (!el || atual !== s) return;
    el.classList.remove('lendo', 'falta');
    el.classList.toggle('cheia', !!p);
    el.setAttribute('aria-label', p ? `${f.nome}: foto pronta, toque para trocar` : `${f.nome}: adicionar foto`);
    el.innerHTML = p ? `<img alt="" src="${p.dados}"><b>${I.ok}${f.nome}</b>` : `${DESENHOS[f.id]}<b>${f.nome}</b><small>${f.dica}</small>`;
  };
  FOTOS.forEach(desenharFoto);
  situacao();

  const form = $('form');
  form.onsubmit = (e) => { e.preventDefault(); document.activeElement.blur(); };
  form.oninput = (e) => {
    if (e.target.name === 'bloco' || e.target.name === 'apartamento') {
      const v = soNumeros(e.target.value).slice(0, 6);
      if (v !== e.target.value) e.target.value = v;
    }
    s[e.target.name] = e.target.value; salvarFicha(s); situacao();
  };
  form.sinal.onblur = () => {
    const v = arrumarSinal(form.sinal.value);
    if (v !== s.sinal) { form.sinal.value = s.sinal = v; salvarFicha(s); }
  };
  form.onkeydown = (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const campos = [...form.querySelectorAll('input')];
    (campos[campos.indexOf(e.target) + 1] ?? { focus: () => e.target.blur() }).focus();
  };
  $('#hoje').onclick = () => {
    const d = new Date();
    form.ativacao.value = s.ativacao = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    salvarFicha(s); situacao();
  };
  $('.chave').onchange = (e) => { s.tipo = e.target.value; pintar(s.tipo); salvarFicha(s); };
  $('#voltar').onclick = () => { location.hash = '#/'; };
  $('#apagar').onclick = () => confirmarExclusao(s, () => { location.hash = '#/'; });
  $('#gerar').onclick = () => {
    const falta = fotosFaltando(s);
    if (!falta.length) { location.hash = `#/pdf/${s.id}`; return; }
    avisar('O PDF só sai com as 4 fotos');
    for (const f of falta) {
      const el = $(`[data-foto=${f.id}]`);
      el.classList.remove('falta'); void el.offsetWidth; el.classList.add('falta');
    }
    $(`[data-foto=${falta[0].id}]`).scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  $('.fotos').onclick = (e) => {
    const el = e.target.closest('.foto');
    if (!el || el.classList.contains('lendo')) return;
    const f = FOTOS.find((x) => x.id === el.dataset.foto);
    const tem = s.fotos[f.id];
    abrirFolha(`<h2>${f.nome}</h2><p>${tem ? 'A nova foto entra no lugar da atual.' : 'Cabe uma foto aqui.'}</p>
      <div class="escolha"><button class="botao" data-acao="camera">${I.camera}Tirar foto</button>
      <button class="botao leve" data-acao="galeria">${I.galeria}Escolher da galeria</button></div>
      ${tem ? '<button class="simples perigo" data-acao="remover">Remover foto</button>' : ''}
      <button class="simples" data-acao="fechar">Cancelar</button>`, async (acao) => {
      if (acao === 'remover') {
        delete s.fotos[f.id];
        await banco.apagarFoto(s, f.id);
        desenharFoto(f); situacao();
        return;
      }
      const entrada = $(`#${acao}`);
      entrada.value = '';
      entrada.onchange = async () => {
        const arquivo = entrada.files[0];
        if (!arquivo) return;
        el.classList.add('lendo');
        try {
          const foto = await prepararFoto(arquivo);
          await banco.salvarFoto({ ...s, fotos: { ...s.fotos, [f.id]: true } }, f.id, foto);
          s.fotos[f.id] = true;
          await salvarFicha(s); // junta com o que foi digitado enquanto a foto carregava
        } catch (erro) {
          console.error(erro);
          avisar(erro.name === 'QuotaExceededError' ? 'Celular sem espaço para salvar a foto.' : 'Não consegui abrir essa foto. Tente tirar pela câmera.');
        }
        if (atual === s) { desenharFoto(f); situacao(); }
      };
      entrada.click();
    });
  };
}

// Reduz a foto para o PDF ficar leve, mantendo os números do medidor legíveis.
async function prepararFoto(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    // O Safari às vezes recusa decode() em fotos grandes que ele consegue abrir normalmente.
    await new Promise((ok, erro) => { img.onload = ok; img.onerror = () => erro(new Error('Foto não abriu')); img.src = url; });
    await img.decode?.().catch(() => {});
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    const dados = c.toDataURL('image/jpeg', 0.82);
    if (!dados.startsWith('data:image/jpeg')) throw new Error('Foto inválida');
    return { dados, larg: c.width, alt: c.height };
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- Tela 3: PDF ---------- */
let leitor;
const carregarLeitor = () => (leitor ??= import('./lib/pdf.js').then((m) => {
  m.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.js', location.href).href;
  return m;
}));

async function telaPDF(id, vez) {
  const s = await banco.ler(id);
  if (vez !== rota) return;
  if (!s || fotosFaltando(s).length) { location.replace(s ? `#/ficha/${id}` : '#/'); return; }
  atual = null;
  pintar(s.tipo);
  tela.innerHTML = `<header class="topo"><div class="barra">
      <button class="icone" id="voltar" aria-label="Voltar para as fichas">${I.voltar}</button><h2>PDF da ${TIPOS[s.tipo].nome.toLowerCase()}</h2>
      <button class="icone fim" id="editar" aria-label="Editar ficha">${I.lapis}</button></div></header>
    <div class="previa"><p class="carregando">Montando o PDF</p></div>
    <div class="rodape"><div class="dupla"><button class="botao leve" id="baixar" disabled>${I.baixar}Baixar</button>
      <button class="botao" id="enviar" disabled>${I.enviar}Compartilhar</button></div></div>`;
  $('#voltar').onclick = () => { location.hash = '#/'; };
  $('#editar').onclick = () => { location.hash = `#/ficha/${id}`; };
  try {
    const fotos = Object.fromEntries(await Promise.all(FOTOS.map(async (f) => [f.id, await banco.lerFoto(id, f.id)])));
    const bytes = gerarPDF(s, fotos);
    if (vez !== rota) return;
    const arquivo = new File([bytes], nomeArquivo(s), { type: 'application/pdf' });
    const baixar = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(arquivo); a.download = arquivo.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    };
    $('#baixar').onclick = baixar;
    $('#enviar').onclick = async () => {
      if (!navigator.canShare?.({ files: [arquivo] })) {
        baixar(); avisar('Este navegador não compartilha arquivos. Baixei o PDF para você anexar no WhatsApp.'); return;
      }
      try { await navigator.share({ files: [arquivo] }); } catch (e) {
        if (e.name !== 'AbortError') { baixar(); avisar('Não abriu o compartilhamento. Baixei o PDF para você anexar.'); }
      }
    };
    $('#baixar').disabled = $('#enviar').disabled = false;
    const pdfjs = await carregarLeitor();
    const doc = await pdfjs.getDocument({ data: bytes.slice(0), isOffscreenCanvasSupported: false, isImageDecoderSupported: false }).promise;
    const area = $('.previa');
    if (vez !== rota) { doc.destroy(); return; }
    const folhas = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const pagina = await doc.getPage(n);
      const escala = (area.clientWidth - 24) * Math.min(3, Math.max(2, devicePixelRatio)) / pagina.getViewport({ scale: 1 }).width;
      const vista = pagina.getViewport({ scale: escala });
      const c = document.createElement('canvas');
      c.width = vista.width; c.height = vista.height;
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Página ${n} de ${doc.numPages} do PDF de ${s.cliente || 'cliente'}`);
      await pagina.render({ canvasContext: c.getContext('2d', { willReadFrequently: true }), viewport: vista }).promise;
      folhas.push(c);
    }
    if (vez === rota) area.replaceChildren(...folhas);
    doc.destroy();
  } catch (e) {
    console.error(e);
    if (vez === rota) $('.previa').innerHTML = `<p class="carregando">${$('#enviar').disabled ? 'Não consegui montar o PDF. Volte à ficha e confira as fotos.' : 'O PDF está pronto, mas a prévia não abriu neste celular. Use Baixar ou Compartilhar.'}</p>`;
  }
}

/* ---------- Navegação ---------- */
let rota = 0;
async function navegar() {
  if (folha.open) folha.close();
  const vez = ++rota;
  const [, nome, id] = location.hash.split('/');
  guardar('ultima', nome === 'ficha' ? location.hash : '');
  if (nome === 'ficha') await telaFicha(id, vez);
  else if (nome === 'pdf') await telaPDF(id, vez);
  else await telaHistorico(vez);
  scrollTo(0, 0);
}
addEventListener('hashchange', navegar);

// Se o app foi fechado no meio de uma ficha, volta direto para ela.
if (!location.hash) {
  let ultima = '';
  try { ultima = localStorage.getItem('ficha:ultima') ?? ''; } catch { /* sem armazenamento */ }
  if (ultima) { history.replaceState(null, '', '#/'); history.pushState(null, '', ultima); }
}
recuperarRascunho().then(navegar).catch((e) => {
  console.error(e);
  tela.innerHTML = '<p class="carregando">Não consegui abrir o armazenamento do celular. Saia da aba anônima e abra de novo.</p>';
});
prepararOffline();
