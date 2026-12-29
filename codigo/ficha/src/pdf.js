// Desenha a ficha em uma folha A4.
import f400 from './fonte-400.js';
import f600 from './fonte-600.js';
import f700 from './fonte-700.js';
import { EMPRESA, LOGO } from './empresa.js';
import { descricao, encaminhamento } from './textos.js';
import { TIPOS, FOTOS, dataBR } from './modelo.js';

const TINTA = '#1A2530';
const CINZA = '#5C6873';
const FIO = '#C5CCD3';
const M = 14; // margem, em mm
const limpar = (t) => t.replace(/[^\x20-\x7E\xA0-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u2212]/g, '').trim();

export function gerarPDF(s, fotos) {
  if (FOTOS.some((f) => !fotos[f.id])) throw new Error('Faltam fotos');
  const t = TIPOS[s.tipo];
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (const [peso, dados] of [['400', f400], ['600', f600], ['700', f700]]) {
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

  const linha = (x1, y1, x2, y2) => d.setDrawColor(FIO).setLineWidth(0.25).line(x1, y1, x2, y2);
  const DIR = 210 - M;

  // Cabeçalho
  d.setFillColor(t.cor).rect(0, 0, 210, 3, 'F');
  d.addImage(LOGO, 'JPEG', M, 10, 17, 17, 'logo', 'NONE');
  texto(EMPRESA.nome, M + 21, 19, 21, '700', TINTA);
  texto(EMPRESA.lema, M + 21, 24.5, 9.5, '400', CINZA);
  texto(`Relatório de ${t.nome.toLowerCase()}`, DIR, 19, 20, '600', t.cor, { align: 'right' });
  texto('Serviço de fibra óptica', DIR, 24.5, 9.5, '400', CINZA, { align: 'right' });

  // Quadro de dados
  const dado = (rotulo, valor, x, y, larg, tam) => {
    texto(rotulo, x + 3.5, y + 5, 8.5, '400', CINZA);
    const v = limpar(valor);
    caber(v || 'Não informado', x + 3.5, y + 10.8, larg - 7, v ? tam : 10.5, 7, v ? '600' : '400', v ? TINTA : CINZA);
  };
  const q = 33, h = 14, meio = q + h, fim = q + 2 * h;
  d.setFillColor(t.clara).rect(136, meio, 60, h, 'F');
  dado('Cliente', s.cliente, M, q, 122, 14);
  dado('Data de ativação', dataBR(s.ativacao), 136, q, 60, 14);
  dado('Condomínio', s.condominio, M, meio, 70, 12);
  dado('Bloco', s.bloco, 84, meio, 24, 12);
  dado('Apartamento', s.apartamento, 108, meio, 28, 12);
  dado('Sinal da ONT', s.sinal && `${s.sinal.replace('-', '−')} dBm`, 136, meio, 60, 14);
  for (const y of [q, meio, fim]) linha(M, y, DIR, y);
  for (const x of [M, 136, DIR]) linha(x, q, x, fim);
  for (const x of [84, 108]) linha(x, meio, x, fim);

  // Texto em parágrafo; devolve a altura da última linha
  const paragrafo = (txt, x, y, larg, tam, cor) => {
    d.setFont('b400', 'normal').setFontSize(tam);
    const linhas = d.splitTextToSize(limpar(txt), larg);
    linhas.forEach((l, i) => texto(l, x, y + i * tam * 0.47, tam, '400', cor));
    return y + (linhas.length - 1) * tam * 0.47;
  };
  const titulo = (txt, y) => {
    d.setFillColor(t.cor).rect(M, y - 3.6, 1.2, 4.6, 'F');
    texto(txt, M + 3.5, y, 12, '600', TINTA);
  };

  titulo('Descrição do serviço', 69.5);
  const fimTexto = paragrafo(descricao(s, EMPRESA.nome), M, 75.5, 182, 9.8, TINTA);

  // Fotos: inteiras, sem cortar nada, cada uma na sua moldura com legenda.
  // Ocupam o espaço entre a descrição e o encaminhamento.
  const yFotos = fimTexto + 9;
  titulo('Registro fotográfico', yFotos);
  const topo = yFotos + 3.5, base = 256;
  const L = 89, LEG = 7.5, A = (base - topo - 4) / 2 - LEG;
  FOTOS.forEach((f, i) => {
    const x = M + (i % 2) * (L + 4);
    const y = topo + Math.floor(i / 2) * (A + LEG + 4);
    d.setFillColor('#F3F5F6').rect(x, y, L, A, 'F');
    const p = fotos[f.id];
    const k = Math.min((L - 4) / p.larg, (A - 4) / p.alt);
    const w = p.larg * k, alt = p.alt * k;
    d.addImage(p.dados, 'JPEG', x + (L - w) / 2, y + (A - alt) / 2, w, alt, f.id, 'NONE');
    d.setDrawColor(FIO).setLineWidth(0.25).rect(x, y, L, A + LEG, 'S');
    linha(x, y + A, x + L, y + A);
    texto(f.nome, x + 3.5, y + A + 5.1, 10, '600', TINTA);
  });

  titulo('Encaminhamento', 264.5);
  paragrafo(encaminhamento(EMPRESA.nome), M, 269.3, 182, 8.3, CINZA);

  // Rodapé: quem fez o serviço
  const agora = new Date();
  d.setFillColor(TINTA).rect(0, 281, 210, 16, 'F').setFillColor(t.cor).rect(0, 280, 210, 1, 'F');
  texto(`${t.nome} realizada pelos técnicos da ${EMPRESA.nome}`, M, 287.3, 11, '600', '#FFFFFF');
  texto(EMPRESA.endereco, M, 292.3, 8.5, '400', '#C9D1D8');
  texto(EMPRESA.contato, DIR, 292.3, 8.5, '400', '#C9D1D8', { align: 'right' });
  texto(`Emitido em ${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    DIR, 287.3, 8.5, '400', '#C9D1D8', { align: 'right' });
  d.setProperties({ title: `${t.nome} - ${limpar(s.cliente) || 'Cliente'}`, subject: 'Ficha de serviço', author: EMPRESA.nome });
  return d.output('arraybuffer');
}

export function nomeArquivo(s) {
  const partes = [TIPOS[s.tipo].nome, s.cliente, s.bloco && `Bloco ${s.bloco}`, s.apartamento && `Ap ${s.apartamento}`];
  return `${partes.filter(Boolean).join(' - ').normalize('NFD').replace(/[^\w -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90)}.pdf`;
}
