import { Pergunta } from '../../comum/models/quiz';
import { PROGRAMA_EXEMPLO, corrida, emitir, granularidade } from './paralelismo';

const ordem2 = emitir(PROGRAMA_EXEMPLO, 2, 'em-ordem');
const fora2 = emitir(PROGRAMA_EXEMPLO, 2, 'fora-de-ordem');
const vliw2 = emitir(PROGRAMA_EXEMPLO, 2, 'vliw');
const larga = emitir(PROGRAMA_EXEMPLO, 8, 'fora-de-ordem');
const c2 = corrida(2, false);
const c3 = corrida(3, false);
const grossa = granularidade(1000, 4, 4, 5);
const fina = granularidade(1000, 1000, 4, 5);
const desb = granularidade(1000, 5, 4, 0);

export const EXERCICIOS_PARALELISMO: Pergunta[] = [
  {
    id: 'pa-super', tipo: 'escolha', tema: 'Superescalar × VLIW',
    opcoes: ['No superescalar o hardware decide o que emitir; no VLIW o compilador monta os pacotes.', 'No VLIW o hardware reordena as instruções.', 'Os dois são idênticos.', 'O superescalar executa só uma instrução por ciclo.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre processador superescalar e VLIW?',
    explicacao: 'O superescalar verifica dependências em tempo de execução (hardware mais complexo). O VLIW deixa isso para o compilador (hardware mais simples, código maior, com NOPs).',
  },
  {
    id: 'pa-ciclos-ordem', tipo: 'numero', tema: 'Superescalar × VLIW', resposta: ordem2.total,
    enunciado: 'Programa de 8 instruções do simulador, largura 2, superescalar em ordem. Quantos ciclos?',
    dica: 'Use o simulador: escolha "Superescalar × VLIW" e largura 2.',
    explicacao: `${ordem2.total} ciclos (IPC ${(ordem2.ipc).toFixed(2).replace('.', ',')}).`,
  },
  {
    id: 'pa-ciclos-fora', tipo: 'numero', tema: 'Superescalar × VLIW', resposta: fora2.total,
    enunciado: 'No mesmo programa, largura 2, superescalar fora de ordem. Quantos ciclos?',
    explicacao: `${fora2.total} ciclos: o hardware adianta instruções independentes.`,
  },
  {
    id: 'pa-vliw-nop', tipo: 'numero', tema: 'Superescalar × VLIW', resposta: vliw2.vagasVazias,
    enunciado: 'No VLIW com largura 2, quantas vagas ficam vazias (NOP)?',
    explicacao: `${vliw2.total} pacotes × 2 vagas − 8 instruções = ${vliw2.vagasVazias} NOPs.`,
  },
  {
    id: 'pa-critico', tipo: 'numero', tema: 'Superescalar × VLIW', resposta: larga.total,
    enunciado: 'Com largura 8 e fora de ordem, quantos ciclos o programa leva no mínimo?',
    dica: 'A cadeia LOAD → MUL → SUB → STORE não pode ser paralelizada.',
    explicacao: `${larga.total} ciclos: o caminho crítico (cadeia de dependências) limita o ganho, por maior que seja a largura.`,
  },
  {
    id: 'pa-corrida-def', tipo: 'escolha', tema: 'Condição de corrida',
    opcoes: ['Várias threads acessam o mesmo dado e o resultado depende da ordem de execução.', 'Duas threads competem por velocidade e a mais rápida ganha.', 'Um erro de compilação.', 'Uma otimização do processador.'],
    resposta: 0,
    enunciado: 'O que é uma condição de corrida?',
    explicacao: 'Sem sincronização, o resultado muda de uma execução para outra.',
  },
  {
    id: 'pa-corrida-passos', tipo: 'numero', tema: 'Condição de corrida', resposta: 3,
    enunciado: 'Em quantos passos de máquina se divide contador = contador + 1 (LOAD, ADD, ...)?',
    explicacao: 'LOAD (lê da memória), ADD (soma no registrador) e STORE (grava). Se a thread for interrompida entre eles, outra pode ler o valor antigo.',
  },
  {
    id: 'pa-corrida-2', tipo: 'numero', tema: 'Condição de corrida', resposta: c2.valores[0] ?? 0,
    enunciado: 'Duas threads executam contador = contador + 1 (inicial 0), sem trava. Qual é o menor valor final possível?',
    explicacao: `Se as duas lerem 0 antes de gravar, ambas gravam 1: uma atualização se perde. Há ${c2.totalIntercalacoes} intercalações; só ${c2.contagem[2]} dão 2.`,
  },
  {
    id: 'pa-corrida-3', tipo: 'numero', tema: 'Condição de corrida', resposta: c3.valores[0] ?? 0,
    enunciado: 'Com 3 threads, sem trava, qual é o menor valor final possível?',
    explicacao: 'Se todas leem 0 antes de qualquer gravação, todas gravam 1.',
  },
  {
    id: 'pa-trava', tipo: 'escolha', tema: 'Condição de corrida',
    opcoes: ['Um lock faz cada thread executar LOAD, ADD e STORE sem ser interrompida por outra.', 'O lock deixa as threads mais rápidas.', 'O lock elimina a necessidade de memória.', 'O lock cria mais threads.'],
    resposta: 0,
    enunciado: 'Como a trava (lock) resolve o problema?',
    explicacao: 'Só uma thread por vez entra na seção crítica. O custo é a perda de paralelismo naquele trecho.',
  },
  {
    id: 'pa-gran-grossa', tipo: 'numero', tema: 'Granularidade', resposta: grossa.tempoParalelo,
    enunciado: '1000 ms de trabalho em 4 tarefas iguais, 4 núcleos, overhead de 5 ms por tarefa. Tempo paralelo em ms?',
    dica: 'Cada núcleo executa 1 tarefa: 1000/4 + 5.',
    explicacao: `250 + 5 = ${grossa.tempoParalelo} ms.`,
  },
  {
    id: 'pa-gran-fina', tipo: 'numero', tema: 'Granularidade', resposta: fina.tempoParalelo,
    enunciado: 'O mesmo trabalho em 1000 tarefas, 4 núcleos, overhead de 5 ms por tarefa. Tempo paralelo em ms?',
    dica: 'Cada núcleo executa 250 tarefas de 1 ms + 5 ms de overhead.',
    explicacao: `250 × (1 + 5) = ${fina.tempoParalelo} ms. Granularidade fina demais: o overhead supera o trabalho útil.`,
  },
  {
    id: 'pa-gran-desb', tipo: 'numero', tema: 'Granularidade', resposta: desb.tempoParalelo,
    enunciado: '1000 ms em 5 tarefas iguais, 4 núcleos, sem overhead. Tempo paralelo em ms?',
    dica: 'Um dos núcleos executa 2 tarefas de 200 ms.',
    explicacao: `Um núcleo executa 2 tarefas: 2 × 200 = ${desb.tempoParalelo} ms (o ideal seria 250). Desbalanceamento de carga.`,
  },
  {
    id: 'pa-mem', tipo: 'escolha', tema: 'Memória',
    opcoes: ['Memória compartilhada: os núcleos veem os mesmos dados e precisam sincronizar. Distribuída: cada nó tem a sua e troca mensagens.', 'Memória compartilhada usa mensagens; distribuída usa locks.', 'As duas são iguais.', 'Memória distribuída só existe em GPUs.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre memória compartilhada e distribuída?',
    explicacao: 'Multicore usa memória compartilhada (threads, locks); clusters usam memória distribuída (mensagens, como MPI ou gRPC).',
  },
];
