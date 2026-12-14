import { Pergunta } from '../../comum/models/quiz';
import { DISPOSITIVOS_PADRAO, ESCRAVOS_PADRAO, arbitrar, compararBarramentos, compararTemporizacao } from './tipos';

const [ded, mux] = compararBarramentos({ palavras: 8, esperas: 2, linhasEndereco: 16, linhasDados: 32 });
const [rapido, medio, lento] = compararTemporizacao(20, 4, ESCRAVOS_PADRAO);
const central = arbitrar(DISPOSITIVOS_PADRAO, 'centralizada');
const distribuida = arbitrar(DISPOSITIVOS_PADRAO, 'distribuida');

export const EXERCICIOS_TIPOS: Pergunta[] = [
  {
    id: 'tb-dedicado', tipo: 'escolha', tema: 'Dedicado e multiplexado',
    opcoes: ['Dedicado tem função fixa; multiplexado usa a mesma via para endereços e depois para dados.', 'Dedicado usa a mesma via para tudo.', 'Multiplexado tem uma via para cada sinal.', 'São sinônimos.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre barramento dedicado e multiplexado?',
    explicacao: 'O multiplexado reduz o número de linhas (custo menor), às custas de um tempo de transferência maior. É uma alternativa para aumentar a largura sem aumentar o número de linhas.',
  },
  {
    id: 'tb-linhas', tipo: 'numero', tema: 'Dedicado e multiplexado', resposta: mux!.linhas,
    enunciado: 'Um barramento tem 16 linhas de endereço e 32 de dados. Multiplexado, com uma via compartilhada, quantas linhas ele usa (no máximo entre as duas necessidades)?',
    dica: 'A mesma via leva o endereço e depois o dado: vale a maior das duas larguras.',
    explicacao: `max(16, 32) = ${mux!.linhas} linhas, contra ${ded!.linhas} do dedicado.`,
  },
  {
    id: 'tb-palavra', tipo: 'numero', tema: 'Transferência em bloco', resposta: ded!.palavraAPalavra,
    enunciado: 'Barramento dedicado: cada palavra leva 1 ciclo de base mais 2 ciclos de espera. Quantos ciclos para 8 palavras, uma transferência por palavra?',
    dica: '8 × (1 + 2).',
    explicacao: `8 × 3 = ${ded!.palavraAPalavra} ciclos.`,
  },
  {
    id: 'tb-bloco', tipo: 'numero', tema: 'Transferência em bloco', resposta: ded!.emBloco,
    enunciado: 'Mesmas condições, mas em bloco: a primeira palavra custa 1 + 2 ciclos e cada uma das outras 7 chega em 1 ciclo. Quantos ciclos no total?',
    dica: '3 + 7.',
    explicacao: `3 + 7 = ${ded!.emBloco} ciclos, contra ${ded!.palavraAPalavra} uma a uma: o mestre pede uma vez e o escravo manda uma palavra por ciclo.`,
  },
  {
    id: 'tb-mux-bloco', tipo: 'numero', tema: 'Transferência em bloco', resposta: mux!.emBloco,
    enunciado: 'No barramento multiplexado (2 ciclos de base + 2 de espera para a primeira palavra), quantos ciclos levam 8 palavras em bloco?',
    dica: '4 + 7.',
    explicacao: `4 + 7 = ${mux!.emBloco} ciclos.`,
  },
  {
    id: 'tb-bloco-contador', tipo: 'escolha', tema: 'Transferência em bloco',
    opcoes: ['O mestre informa o tamanho do bloco em um contador; o escravo envia uma palavra por ciclo até o contador zerar.', 'O escravo envia o bloco inteiro de uma vez.', 'O mestre pede cada palavra separadamente.', 'O árbitro decide o tamanho do bloco.'],
    resposta: 0,
    enunciado: 'Como funciona a transferência em bloco?',
    explicacao: 'No primeiro ciclo o mestre ativa o sinal de bloco e informa o contador; a cada ciclo o escravo coloca uma palavra, decrementando o contador.',
  },
  {
    id: 'tb-rmw', tipo: 'escolha', tema: 'Transferência em bloco',
    opcoes: ['Garantir que só um processador de cada vez altere um dado compartilhado, lendo, modificando e escrevendo sem liberar o barramento.', 'Ler um bloco inteiro.', 'Aumentar a largura do barramento.', 'Reiniciar o escravo.'],
    resposta: 0,
    enunciado: 'Para que serve o ciclo leitura-modificar-escrever?',
    explicacao: 'Em multiprocessadores, o processador lê, altera e grava de volta sem que outro interfira, porque não libera o barramento entre os passos.',
  },
  {
    id: 'tb-mestre', tipo: 'escolha', tema: 'Arbitração',
    opcoes: ['Mestre inicia a transferência; escravo responde às requisições do mestre.', 'Mestre responde; escravo inicia.', 'Mestre e escravo são o mesmo dispositivo.', 'Escravo é o árbitro.'],
    resposta: 0,
    enunciado: 'O que são mestre e escravo do barramento?',
    explicacao: 'A arbitração é o mecanismo que seleciona o mestre quando dois ou mais dispositivos querem usar o mesmo barramento.',
  },
  {
    id: 'tb-central', tipo: 'texto', tema: 'Arbitração', aceitas: [central.mestre ?? ''],
    enunciado: 'Arbitração centralizada em cadeia (árbitro → D0 → D1 → D2 → D3 → D4). Pedem o barramento D1, D3 e D4. Quem ganha primeiro?',
    dica: 'A prioridade é a distância física ao árbitro.',
    explicacao: `${central.mestre}: é o mais próximo do árbitro entre os que pedem. A ordem é ${central.ordem.join(', ')}.`,
  },
  {
    id: 'tb-distrib', tipo: 'texto', tema: 'Arbitração', aceitas: [distribuida.mestre ?? ''],
    enunciado: 'Arbitração distribuída com prioridades D0=3, D1=1, D2=4, D3=2, D4=5 (1 é a mais alta). Pedem D1, D3 e D4. Quem ganha?',
    explicacao: `${distribuida.mestre}: tem a maior prioridade (1) entre os que pedem.`,
  },
  {
    id: 'tb-desvantagem', tipo: 'escolha', tema: 'Arbitração',
    opcoes: ['Uma linha de requisição por dispositivo limita quantos dispositivos podem ser ligados.', 'Precisa de um árbitro caro.', 'Só funciona com um dispositivo.', 'É sempre mais lenta.'],
    resposta: 0,
    enunciado: 'Qual é a desvantagem da arbitração distribuída?',
    explicacao: 'Não há árbitro, mas cada dispositivo precisa de linha de requisição própria, com um nível de prioridade.',
  },
  {
    id: 'tb-sinc', tipo: 'escolha', tema: 'Temporização',
    opcoes: ['Síncrona: relógio mestre, operações em ciclos inteiros, barata e simples. Assíncrona: sem relógio, cada operação leva o tempo necessário, mais difícil de implementar.', 'Síncrona: sem relógio.', 'Assíncrona: usa um relógio mestre.', 'As duas usam ciclos inteiros.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre temporização síncrona e assíncrona?',
    explicacao: 'A assíncrona suporta pares mestre-escravo heterogêneos (lentos e rápidos); a síncrona prende os pares mais rápidos ao ciclo do barramento.',
  },
  {
    id: 'tb-sinc-tempo', tipo: 'numero', tema: 'Temporização', resposta: medio!.sincrono,
    enunciado: 'Barramento síncrono com ciclo de 20 ns. Um escravo precisa de 25 ns para responder. Quantos ns dura a operação?',
    dica: 'Sempre um número inteiro de ciclos.',
    explicacao: `ceil(25 / 20) = 2 ciclos = ${medio!.sincrono} ns.`,
  },
  {
    id: 'tb-assinc-tempo', tipo: 'numero', tema: 'Temporização', resposta: medio!.assincrono,
    enunciado: 'No barramento assíncrono com handshake de 4 ns, o mesmo escravo de 25 ns leva quantos ns?',
    dica: 'tempo do escravo + handshake.',
    explicacao: `25 + 4 = ${medio!.assincrono} ns. Para o escravo rápido (10 ns) seriam ${rapido!.assincrono} ns contra ${rapido!.sincrono} no síncrono.`,
  },
  {
    id: 'tb-lento', tipo: 'texto', tema: 'Temporização', aceitas: ['sincrono', 'síncrono'],
    enunciado: `Escravo lento de 60 ns, ciclo de 20 ns e handshake de 4 ns: quem termina antes, o síncrono (${lento!.sincrono} ns) ou o assíncrono (${lento!.assincrono} ns)?`,
    explicacao: 'Quando o tempo do escravo é múltiplo exato do ciclo, o síncrono não desperdiça nada e ainda evita o handshake.',
  },
  {
    id: 'tb-hierarquia', tipo: 'escolha', tema: 'Tipos de barramento',
    opcoes: ['Barramento de cache, de memória e de E/S (PCI, USB, SCSI, IDE...).', 'Somente o barramento de dados.', 'Somente o PCI.', 'Barramento de disco e de monitor.'],
    resposta: 0,
    enunciado: 'Quais são exemplos de barramentos por função?',
    explicacao: 'Cache: dedicado ao acesso à cache. Memória: liga o processador à memória principal. E/S: liga os dispositivos de entrada e saída e permite expandir periféricos.',
  },
];
