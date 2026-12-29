// Textos do relatório, que é enviado à operadora depois do serviço. Só afirmam o que foi preenchido na ficha.
import { dataBR } from './modelo.js';

export function descricao(s, empresa) {
  const local = [s.apartamento && `apartamento ${s.apartamento}`, s.bloco && `bloco ${s.bloco}`, s.condominio && (/^cond/i.test(s.condominio) ? s.condominio : `condomínio ${s.condominio}`)]
    .filter(Boolean).join(', ');
  const servico = s.tipo === 'manutencao' ? 'manutenção' : 'instalação';
  const cliente = s.cliente.trim() ? ` em nome de ${s.cliente.trim()}` : '';
  const onde = local ? `, no seguinte endereço: ${local}` : '';
  const data = s.ativacao ? ` A data de ativação é ${dataBR(s.ativacao)}.` : '';
  const sinal = s.sinal ? ` O nível de sinal óptico registrado na ONT foi de ${s.sinal.replace('-', '−')} dBm.` : '';
  return `A ${empresa} informa que sua equipe técnica realizou a ${servico} do serviço de fibra óptica${cliente}${onde}.${data}${sinal} As fotografias a seguir comprovam a leitura do sinal, o local da ONT, a caixa de terminação óptica (CTO) e a traseira do equipamento.`;
}
