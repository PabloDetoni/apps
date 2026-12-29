// O que é uma ficha: tipos, campos e as 4 fotos.
export const TIPOS = {
  instalacao: { nome: 'Instalação', cor: '#1A6BBF', clara: '#E8F1FA' },
  manutencao: { nome: 'Manutenção', cor: '#14305A', clara: '#E6EAF1' },
};
export const FOTOS = [
  { id: 'sinal', nome: 'Sinal da ONT', dica: 'Leitura do medidor' },
  { id: 'local', nome: 'Local da ONT', dica: 'Onde ela ficou' },
  { id: 'cto', nome: 'CTO', dica: 'Caixa e porta usada' },
  { id: 'traseira', nome: 'Traseira da ONT', dica: 'Cabos conectados' },
];
export const CAMPOS = {
  cliente: 'nome do cliente', condominio: 'condomínio', bloco: 'bloco',
  apartamento: 'apartamento', ativacao: 'data de ativação', sinal: 'sinal da ONT',
};
export const novoServico = () => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  tipo: 'instalacao', cliente: '', condominio: '', bloco: '', apartamento: '', ativacao: '', sinal: '',
  fotos: {}, criado: Date.now(), alterado: Date.now(),
});
export const fotosFaltando = (s) => FOTOS.filter((f) => !s.fotos[f.id]);
export const camposVazios = (s) => Object.keys(CAMPOS).filter((c) => !s[c].trim()).map((c) => CAMPOS[c]);
export const estaVazio = (s) => camposVazios(s).length === 6 && fotosFaltando(s).length === 4;
export const dataBR = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
export const soNumeros = (t) => t.replace(/\D/g, '');
export const juntar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
// O sinal da ONT é negativo; muitos teclados de celular não têm o "-", então o app completa.
export const arrumarSinal = (t) => {
  const v = t.trim().replace('.', ',').replace(/\s*dbm$/i, '').replace(/^[−–—]/, '-');
  return /^\d+(,\d+)?$/.test(v) && Number(v.replace(',', '.')) > 0 ? `-${v}` : v;
};
