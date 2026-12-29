// Desenha o relatório em folha A4.
import f400 from './fonte-400.js';
import f600 from './fonte-600.js';
import f700 from './fonte-700.js';
import { EMPRESA, LOGO } from './empresa.js';
import serifa from './fonte-titulo.js';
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
  // Cabeçalho
  d.addImage(LOGO, 'JPEG', M, 11, 16, 16, 'logo', 'NONE');
  texto(EMPRESA.nome, M + 20, 18.5, 17, 'serifa', TINTA);
  texto(EMPRESA.lema, M + 20, 23.7, 9.5, '400', CINZA);
  [EMPRESA.endereco, EMPRESA.telefone, EMPRESA.email].forEach((l, i) => texto(l, DIR, 15.5 + i * 4.3, 9, '400', CINZA, { align: 'right' }));
  fio(31, 0.6, t.cor);
  fio(32.3, 0.2, t.cor);
  texto(`Relatório Técnico de ${t.nome}`, 105, 42.5, 20, 'serifa', t.cor, { align: 'center' });

  // 1. Identificação
  titulo('1. Identificação', 51);
  const H = 7, R = 32, T0 = 53.5;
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

  // 2. Fotos: duas por linha, inteiras, no maior tamanho que cabe em uma folha só
  const L = 89, LEG = 7, VAO = 1.5, BASE = 282.5;
  let y = 90;
  titulo('2. Registro fotográfico', y);
  y += 3;
  const alturas = [0, 2].map((i) => Math.max(...FOTOS.slice(i, i + 2).map((f) => L * fotos[f.id].alt / fotos[f.id].larg)));
  const livre = BASE - y - 2 * LEG - VAO;
  // Reduz primeiro a linha mais alta; só mexe na outra se ainda for preciso.
  const [a1, a2] = alturas;
  const linhas = a1 + a2 <= livre ? alturas
    : a1 <= livre / 2 ? [a1, livre - a1]
      : a2 <= livre / 2 ? [livre - a2, a2] : [livre / 2, livre / 2];
  linhas.forEach((A, n) => {
    FOTOS.slice(n * 2, n * 2 + 2).forEach((f, k) => {
      const p = fotos[f.id];
      const x = M + k * (L + 4);
      const e = Math.min(L / p.larg, A / p.alt);
      const w = p.larg * e, h = p.alt * e;
      d.setFillColor('#F1F4F7').rect(x, y, L, A, 'F');
      d.addImage(p.dados, 'JPEG', x + (L - w) / 2, y + (A - h) / 2, w, h, f.id, 'NONE');
      d.setDrawColor('#AEB8C3').setLineWidth(0.2).rect(x, y, L, A, 'S');
      texto(`Foto ${n * 2 + k + 1}: ${f.nome}`, x + L / 2, y + A + 4.8, 10.5, '600', TINTA, { align: 'center' });
    });
    y += A + LEG + VAO;
  });

  // Rodapé
  const agora = new Date();
  fio(285, 0.2, t.cor);
  texto(`${t.nome} realizada pelos técnicos da ${EMPRESA.nome}`, M, 289.7, 9, '400', CINZA);
  texto(`Emitido em ${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    DIR, 289.7, 9, '400', CINZA, { align: 'right' });
  d.setProperties({ title: `${t.nome} - ${limpar(s.cliente) || 'Cliente'}`, subject: 'Ficha de serviço', author: EMPRESA.nome });
  return d.output('arraybuffer');
}

export function nomeArquivo(s) {
  const partes = [TIPOS[s.tipo].nome, s.cliente, s.bloco && `Bloco ${s.bloco}`, s.apartamento && `Ap ${s.apartamento}`];
  return `${partes.filter(Boolean).join(' - ').normalize('NFD').replace(/[^\w -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90)}.pdf`;
}
