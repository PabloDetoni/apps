// Textos do relatório. Só afirmam o que foi preenchido na ficha.
import { dataBR } from './modelo.js';

export function descricao(s, empresa) {
  const local = [s.apartamento && `apartamento ${s.apartamento}`, s.bloco && `bloco ${s.bloco}`, s.condominio && `condomínio ${s.condominio}`]
    .filter(Boolean).join(', ');
  const onde = local ? `, no seguinte endereço: ${local}` : '';
  const data = s.ativacao ? ` A data de ativação do serviço é ${dataBR(s.ativacao)}.` : '';
  const sinal = s.sinal ? ` O nível de sinal óptico registrado na ONT foi de ${s.sinal.replace('-', '−')} dBm.` : '';
  const abertura = s.tipo === 'manutencao'
    ? `A equipe técnica da ${empresa} realizou a manutenção do serviço de fibra óptica do cliente identificado acima${onde}.`
    : `A equipe técnica da ${empresa} realizou a instalação do serviço de fibra óptica para o cliente identificado acima${onde}.`;
  return `${abertura}${data}${sinal} As fotografias abaixo documentam a leitura do sinal, o local da ONT, a caixa de terminação óptica (CTO) e as conexões na parte traseira do equipamento.`;
}
export const orientacoes = (empresa) =>
  `Mantenha a ONT ligada à energia, em local ventilado e longe de umidade. Não dobre, puxe nem desconecte o cabo de fibra, pois ele é sensível e pode se romper. Em caso de falha na conexão ou necessidade de mudar o equipamento de lugar, entre em contato com a ${empresa}.`;
