// Desenha o relatório em folha A4.
import f400 from './fonte-400.js';
import f600 from './fonte-600.js';
import f700 from './fonte-700.js';
import { EMPRESA, LOGO } from './empresa.js';
import serifa from './fonte-titulo.js';
import { descricao } from './textos.js';
import { TIPOS, FOTOS, dataBR } from './modelo.js';

const TINTA = '#1A2530';
const CINZA = '#5C6873';
const M = 14; // margem, em mm
const limpar = (t) => t.replace(/[^\x20-\x7E\xA0-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u2212]/g, '').trim();

export function gerarPDF(s, fotos) {
  if (FOTOS.some((f) => !fotos[f.id])) throw new Error('Faltam fotos');
  const t = TIPOS[s.tipo];
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (const [peso, dados] of [['400', f400], ['600', f600], ['700', f700], ['serifa', serifa]]) {
    d.addFileToVFS(`b${peso}.ttf`, dados);
    d.addFont(`b${peso}.ttf`, `b${peso}`, 'normal');
  }
  const texto = (txt, x, y, tam, peso, cor, op) => {
    d.setFont(`b${peso}`, 'normal').setFontSize(tam).setTextColor(cor).text(txt, x, y, op);
  };
  // Diminui a letra até caber; no tamanho mínimo, corta com reticências.
  const caber = (txt, x, y, larg, tam, min, peso, cor) => {
    d.setFont(`b${peso}`, 'normal');
    let n = tam;
    while (n > min && d.setFontSize(n).getTextWidth(txt) > larg) n -= 0.5;
    d.setFontSize(n);
    let r = txt;
    while (r.length > 1 && d.getTextWidth(r === txt ? r : `${r}…`) > larg) r = r.slice(0, -1);
    texto(r === txt ? r : `${r.trimEnd()}…`, x, y, n, peso, cor);
  };

  const DIR = 210 - M, UTIL = DIR - M;
  const fio = (y, esp, cor) => d.setDrawColor(cor).setLineWidth(esp).line(M, y, DIR, y);
  const titulo = (txt, y) => texto(txt, M, y, 13, 'serifa', t.cor);
  // Parágrafo justificado; devolve a altura da última linha
  const paragrafo = (txt, y, tam) => {
    d.setFont('b400', 'normal').setFontSize(tam);
    const linhas = d.splitTextToSize(limpar(txt), UTIL);
    const passo = tam * 0.49;
    linhas.forEach((l, i) => {
      const yl = y + i * passo;
      const palavras = l.trim().split(/\s+/);
      if (i === linhas.length - 1 || palavras.length === 1) { texto(l.trim(), M, yl, tam, '400', TINTA); return; }
      const largs = palavras.map((p) => d.getTextWidth(p));
      const vao = (UTIL - largs.reduce((x, n) => x + n, 0)) / (palavras.length - 1);
      let x = M;
      palavras.forEach((p, k) => { texto(p, x, yl, tam, '400', TINTA); x += largs[k] + vao; });
    });
    return y + (linhas.length - 1) * passo;
  };

  // Cabeçalho
  d.addImage(LOGO, 'JPEG', M, 11, 16, 16, 'logo', 'NONE');
  texto(EMPRESA.nome, M + 20, 18.5, 17, 'serifa', TINTA);
  texto(EMPRESA.lema, M + 20, 23.7, 9.5, '400', CINZA);
  [EMPRESA.endereco, EMPRESA.telefone, EMPRESA.email].forEach((l, i) => texto(l, DIR, 15.5 + i * 4.3, 9, '400', CINZA, { align: 'right' }));
  fio(31, 0.6, t.cor);
  fio(32.3, 0.2, t.cor);
  texto(`Relatório Técnico de ${t.nome}`, 105, 43.5, 20, 'serifa', t.cor, { align: 'center' });

  // 1. Identificação
  titulo('1. Identificação', 53);
  const H = 7, R = 32, T0 = 56;
  const celula = (rotulo, valor, x, y, larg, forte) => {
    d.setDrawColor('#AEB8C3').setLineWidth(0.2);
    d.setFillColor(t.clara).rect(x, y, R, H, 'FD').rect(x + R, y, larg - R, H, 'S');
    texto(rotulo, x + 3, y + 4.7, 10, '400', CINZA);
    const v = limpar(valor);
    caber(v || 'Não informado', x + R + 3, y + 4.7, larg - R - 6, 10.5, 7, v && forte ? '700' : '400', v ? TINTA : CINZA);
  };
  celula('Cliente', s.cliente, M, T0, UTIL, true);
  celula('Condomínio', s.condominio, M, T0 + H, UTIL);
  celula('Bloco', s.bloco, M, T0 + 2 * H, UTIL / 2);
  celula('Apartamento', s.apartamento, 105, T0 + 2 * H, UTIL / 2);
  celula('Data de ativação', dataBR(s.ativacao), M, T0 + 3 * H, UTIL / 2);
  celula('Sinal da ONT', s.sinal && `${s.sinal.replace('-', '−')} dBm`, 105, T0 + 3 * H, UTIL / 2, true);

  // 2. Descrição
  titulo('2. Descrição do serviço', 92.5);
  const fimTexto = paragrafo(descricao(s, EMPRESA.nome), 98.5, 10.3);

  // 3. Fotos: duas por linha, inteiras e no maior tamanho que a folha permite.
  // Se a segunda linha não couber na primeira folha, vai para a segunda.
  const L = 89, LEG = 8, BASE = 281;
  let y = fimTexto + 9.5;
  titulo('3. Registro fotográfico', y);
  y += 3.5;
  const altura = (f) => L * fotos[f.id].alt / fotos[f.id].larg;
  const linhas = [0, 2].map((i) => Math.min(118, Math.max(...FOTOS.slice(i, i + 2).map(altura))));
  // Se faltar pouco para caber tudo em uma folha, reduz as fotos um pouquinho em vez de abrir outra.
  const aperto = (BASE - y - 2 * LEG - 2) / (linhas[0] + linhas[1]);
  const escala = aperto < 1 && aperto >= 0.85 ? aperto : 1;
  for (const i of [0, 2]) {
    const dupla = FOTOS.slice(i, i + 2);
    let A = linhas[i / 2] * escala;
    if (i === 0) A = Math.min(A, BASE - y - LEG);
    else if (y + A + LEG > BASE + 0.1) {
      d.addPage();
      titulo('3. Registro fotográfico (continuação)', 20);
      y = 23.5;
    }
    dupla.forEach((f, k) => {
      const p = fotos[f.id];
      const x = M + k * (L + 4);
      const e = Math.min(L / p.larg, A / p.alt);
      const w = p.larg * e, h = p.alt * e;
      d.setFillColor('#F1F4F7').rect(x, y, L, A, 'F');
      d.addImage(p.dados, 'JPEG', x + (L - w) / 2, y + (A - h) / 2, w, h, f.id, 'NONE');
      d.setDrawColor('#AEB8C3').setLineWidth(0.2).rect(x, y, L, A, 'S');
      texto(`Foto ${i + k + 1}: ${f.nome}`, x + L / 2, y + A + 5, 10.5, '600', TINTA, { align: 'center' });
    });
    y += A + LEG + 2;
  }

  // Rodapé em todas as folhas
  const agora = new Date();
  const emitido = `Emitido em ${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  const total = d.getNumberOfPages();
  for (let n = 1; n <= total; n++) {
    d.setPage(n);
    fio(285, 0.2, t.cor);
    texto(`${t.nome} realizada pelos técnicos da ${EMPRESA.nome}`, M, 289.7, 9, '400', CINZA);
    texto(total > 1 ? `${emitido}   |   Página ${n} de ${total}` : emitido, DIR, 289.7, 9, '400', CINZA, { align: 'right' });
  }
  d.setProperties({ title: `${t.nome} - ${limpar(s.cliente) || 'Cliente'}`, subject: 'Ficha de serviço', author: EMPRESA.nome });
  return d.output('arraybuffer');
}

export function nomeArquivo(s) {
  const partes = [TIPOS[s.tipo].nome, s.cliente, s.bloco && `Bloco ${s.bloco}`, s.apartamento && `Ap ${s.apartamento}`];
  return `${partes.filter(Boolean).join(' - ').normalize('NFD').replace(/[^\w -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90)}.pdf`;
}
