import { Pergunta } from '../../comum/models/quiz';
import { acessosPorInstrucao, bandaBarramentoMBs, posicoesEnderecaveis, simularCiclo } from './ciclo';

const leitura = simularCiclo({ operacao: 'leitura', destino: 'memoria', endereco: 42, dado: 127, esperas: 2 });

export const EXERCICIOS_CICLO: Pergunta[] = [
  {
    id: 'bc-def', tipo: 'escolha', tema: 'Conceito',
    opcoes: ['Um conjunto de linhas de comunicação que liga CPU, memória e E/S.', 'Um tipo de memória cache.', 'Um registrador da CPU.', 'Um programa do sistema operacional.'],
    resposta: 0,
    enunciado: 'O que é um barramento?',
    explicacao: 'É a estrutura de interconexão: um conjunto de linhas elétricas que transportam informações entre os dispositivos. Um barramento de 8 bits transmite 8 bits em paralelo por 8 linhas.',
  },
  {
    id: 'bc-vias', tipo: 'escolha', tema: 'Estrutura',
    opcoes: ['Dados, endereços e controle.', 'Entrada, saída e memória.', 'Leitura, escrita e cache.', 'Clock, reset e disco.'],
    resposta: 0,
    enunciado: 'Quais são as três vias de um barramento?',
    explicacao: 'Via de dados (o conteúdo), via de endereços (a posição) e via de controle (sinais que sincronizam as duas anteriores).',
  },
  {
    id: 'bc-endereco', tipo: 'escolha', tema: 'Estrutura',
    opcoes: ['Nas linhas de endereço.', 'Nas linhas de dados.', 'Na linha de reset.', 'Na linha de interrupção.'],
    resposta: 0,
    enunciado: 'Onde a CPU coloca o endereço da palavra que quer ler?',
    explicacao: 'As linhas de endereço definem origem e destino dos dados e também endereçam as portas do módulo de E/S.',
  },
  {
    id: 'bc-posicoes', tipo: 'numero', tema: 'Estrutura', resposta: posicoesEnderecaveis(16),
    enunciado: 'Um barramento de endereços tem 16 linhas. Quantas posições diferentes ele consegue endereçar?',
    dica: '2^16.',
    explicacao: `2^16 = ${posicoesEnderecaveis(16)} posições.`,
  },
  {
    id: 'bc-controle', tipo: 'escolha', tema: 'Linhas de controle',
    opcoes: ['Leitura e escrita na memória, leitura e escrita em porta de E/S, interrupção, relógio e reset.', 'Somente o endereço da memória.', 'O conteúdo das variáveis do programa.', 'O valor dos registradores.'],
    resposta: 0,
    enunciado: 'O que as linhas de controle incluem?',
    explicacao: 'Escrita e leitura na memória e em portas de E/S, confirmação de transferência, confirmação de interrupção, requisição e concessão de barramento, relógio e reset.',
  },
  {
    id: 'bc-ciclos', tipo: 'numero', tema: 'Ciclo de leitura', resposta: leitura.ciclos,
    enunciado: 'Um ciclo de leitura tem 1 ciclo para o endereço e o controle, 2 ciclos de espera e 1 ciclo para transferir o dado. Quantos ciclos de clock no total?',
    explicacao: `1 + 2 + 1 = ${leitura.ciclos} ciclos de clock.`,
  },
  {
    id: 'bc-ordem', tipo: 'escolha', tema: 'Ciclo de leitura',
    opcoes: ['Endereço e controle primeiro, depois (após a espera) o dado.', 'O dado primeiro, depois o endereço.', 'Os dois no último ciclo.', 'O controle só no último ciclo.'],
    resposta: 0,
    enunciado: 'Na leitura, qual é a ordem dos sinais no barramento?',
    explicacao: 'A CPU coloca o endereço e ativa a leitura no primeiro ciclo; o dispositivo responde com o dado quando estiver pronto.',
  },
  {
    id: 'bc-escrita', tipo: 'escolha', tema: 'Ciclo de escrita',
    opcoes: ['A CPU, desde o primeiro ciclo.', 'A memória, no último ciclo.', 'O disco rígido.', 'Ninguém: as linhas de dados ficam livres.'],
    resposta: 0,
    enunciado: 'Na escrita, quem coloca o dado nas linhas de dados?',
    explicacao: 'Na escrita a CPU coloca endereço e dado juntos e o dispositivo captura no fim. Na leitura quem coloca o dado é o dispositivo.',
  },
  {
    id: 'bc-rw', tipo: 'texto', tema: 'Sinais', aceitas: ['w', 'escrita', 'write'],
    enunciado: 'Para gravar um dado na memória, a linha R/W fica em R ou W? (digite a letra)',
    explicacao: 'W (Write). R é leitura (Read).',
  },
  {
    id: 'bc-acessos', tipo: 'numero', tema: 'Largura', resposta: acessosPorInstrucao(16, 8),
    enunciado: 'O barramento de dados tem 8 bits e cada instrução tem 16 bits. Quantos acessos à memória são necessários por instrução?',
    explicacao: '16 ÷ 8 = 2 acessos. A largura do barramento de dados é um fator importante de desempenho.',
  },
  {
    id: 'bc-banda', tipo: 'numero', tema: 'Largura', resposta: bandaBarramentoMBs(64, 100),
    enunciado: 'Barramento de dados de 64 bits com clock de 100 MHz, uma transferência por ciclo. Qual é a banda em MB/s?',
    dica: 'largura (bits) × clock (MHz) ÷ 8.',
    explicacao: '64 × 100 ÷ 8 = 800 MB/s.',
  },
  {
    id: 'bc-gargalo', tipo: 'escolha', tema: 'Hierarquia',
    opcoes: ['Criar uma hierarquia de barramentos, com níveis de velocidades e prioridades diferentes ligados por interfaces.', 'Ligar todos os dispositivos num único barramento comprido.', 'Remover o barramento de endereços.', 'Diminuir o clock da CPU.'],
    resposta: 0,
    enunciado: 'O barramento virou gargalo porque muitos dispositivos estão ligados nele. Qual é a solução da aula?',
    explicacao: 'Mais dispositivos significam um barramento mais comprido e mais atraso na propagação. A hierarquia separa os dispositivos rápidos dos lentos.',
  },
  {
    id: 'bc-fluxos', tipo: 'escolha', tema: 'Fluxos',
    opcoes: ['DMA.', 'Interrupção.', 'Polling.', 'Cache.'],
    resposta: 0,
    enunciado: 'Como se chama a transferência direta entre um dispositivo de E/S e a memória, sem passar pela CPU?',
    explicacao: 'DMA (acesso direto à memória).',
  },
];
