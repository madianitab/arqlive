import { Pergunta } from '../../comum/models/quiz';
import { PADRAO_ES, quadroAssincrono, simularES, tempoSerialMs } from './es';

const [prog, intr, dma] = simularES(PADRAO_ES);
const separado = simularES({ ...PADRAO_ES, dma: 'separado' })[2];
const quadro = quadroAssincrono(0b01000001, 2);

export const EXERCICIOS_ES: Pergunta[] = [
  {
    id: 'es-por-que', tipo: 'escolha', tema: 'Módulo de E/S',
    opcoes: ['Os periféricos são mais lentos que a UCP e a memória e têm formatos e velocidades diferentes.', 'A UCP não consegue acessar a memória.', 'Os periféricos são sempre mais rápidos que a UCP.', 'Para que a memória cache funcione.'],
    resposta: 0,
    enunciado: 'Por que é preciso um módulo de E/S entre a UCP e os periféricos?',
    explicacao: 'O módulo faz o controle e a temporização, a comunicação com a UCP e com o dispositivo, a bufferização e a detecção de erros.',
  },
  {
    id: 'es-funcoes', tipo: 'escolha', tema: 'Módulo de E/S',
    opcoes: ['Bufferização de dados.', 'Executar a ULA.', 'Calcular o endereço das instruções.', 'Decodificar instruções.'],
    resposta: 0,
    enunciado: 'Qual destas é uma função do módulo de E/S?',
    explicacao: 'Funções: controle e temporização, comunicação com a UCP, comunicação com o dispositivo, bufferização e detecção de erros.',
  },
  {
    id: 'es-mapeada', tipo: 'escolha', tema: 'Mapeamento de E/S',
    opcoes: ['Dispositivos e memória dividem o mesmo espaço de endereçamento, sem instruções especiais de E/S.', 'Espaços de endereçamento separados e instruções IN e OUT.', 'O dispositivo escreve direto na cache.', 'Só funciona com DMA.'],
    resposta: 0,
    enunciado: 'Como funciona a E/S mapeada na memória (memory-mapped)?',
    explicacao: 'Ler e escrever no dispositivo usa as mesmas instruções de acesso à memória (LOAD e STORE).',
  },
  {
    id: 'es-isolada', tipo: 'texto', tema: 'Mapeamento de E/S', aceitas: ['in e out', 'in/out', 'in out', 'in,out'],
    enunciado: 'Na E/S isolada (isolated I/O) existem instruções especiais de E/S. Quais são as duas? (digite "IN e OUT")',
    explicacao: 'IN lê de uma porta e OUT escreve em uma porta; o espaço de portas é separado do da memória.',
  },
  {
    id: 'es-metodos', tipo: 'texto', tema: 'Métodos de E/S', aceitas: ['dma', 'acesso direto a memoria', 'acesso direto à memória'],
    enunciado: 'Os três métodos de E/S são: por programa, por interrupção e ... (sigla)',
    explicacao: 'DMA: Direct Memory Access.',
  },
  {
    id: 'es-polling', tipo: 'escolha', tema: 'Métodos de E/S',
    opcoes: ['E/S programada (polling).', 'Interrupção.', 'DMA.', 'Nenhum: a UCP nunca verifica o dispositivo.'],
    resposta: 0,
    enunciado: 'A funcionária verifica de tempos em tempos se alguém quer falar ao telefone (telefone sem campainha). Qual método de E/S é esse?',
    explicacao: 'Na E/S programada a UCP consulta o estado do dispositivo repetidamente (varredura ou polling) e gasta tempo de processamento com isso.',
  },
  {
    id: 'es-interrupcao', tipo: 'escolha', tema: 'Métodos de E/S',
    opcoes: ['Interrupção.', 'E/S programada.', 'DMA.', 'Varredura.'],
    resposta: 0,
    enunciado: 'A funcionária só para o trabalho quando o telefone toca (telefone com campainha). Qual método é esse?',
    explicacao: 'Na interrupção o módulo de E/S avisa a UCP quando estiver pronto, e ela não precisa ficar verificando.',
  },
  {
    id: 'es-dma-sec', tipo: 'escolha', tema: 'Métodos de E/S',
    opcoes: ['DMA.', 'Interrupção.', 'E/S programada.', 'Polling.'],
    resposta: 0,
    enunciado: 'Telefone com campainha e com secretária eletrônica: o recado fica gravado e ela o ouve quando lhe convém. Qual método é esse?',
    explicacao: 'No DMA o controlador move os dados direto para a memória e só avisa a UCP quando a transferência termina.',
  },
  {
    id: 'es-prog-total', tipo: 'numero', tema: 'Comparando os métodos', resposta: prog.total,
    enunciado: 'Dispositivo com latência de 20 ciclos por palavra, 4 palavras, E/S programada. Cada palavra custa a espera mais 1 ciclo de transferência. Quantos ciclos no total?',
    dica: 'Espere o dispositivo (20) e transfira (1), quatro vezes.',
    explicacao: `4 × (20 + 1) = ${prog.total} ciclos, todos com a UCP presa na E/S.`,
  },
  {
    id: 'es-int-total', tipo: 'numero', tema: 'Comparando os métodos', resposta: intr.total,
    enunciado: 'Mesma transferência por interrupção: por palavra, 1 ciclo de comando, 20 ciclos de latência (UCP livre), 10 ciclos de interrupção e 1 ciclo de transferência. Quantos ciclos no total?',
    dica: '4 × (1 + 20 + 10 + 1).',
    explicacao: `4 × 32 = ${intr.total} ciclos. É mais lento que o polling, mas a UCP trabalhou em 80 deles.`,
  },
  {
    id: 'es-int-livre', tipo: 'numero', tema: 'Comparando os métodos', resposta: intr.cpuUtil,
    enunciado: 'Na transferência por interrupção anterior, em quantos ciclos a UCP ficou livre para o programa?',
    dica: 'A UCP é livre durante a latência do dispositivo.',
    explicacao: `4 palavras × 20 ciclos de latência = ${intr.cpuUtil} ciclos.`,
  },
  {
    id: 'es-dma-total', tipo: 'numero', tema: 'Comparando os métodos', resposta: dma.total,
    enunciado: 'Mesma transferência por DMA integrado: 12 ciclos de preparação, por palavra 20 de latência e 1 ciclo roubado, e uma interrupção de 10 ciclos no fim. Quantos ciclos no total?',
    dica: '12 + 4 × (20 + 1) + 10.',
    explicacao: `12 + 84 + 10 = ${dma.total} ciclos, com a UCP livre durante as latências.`,
  },
  {
    id: 'es-dma-sep', tipo: 'numero', tema: 'DMA', resposta: separado.total,
    enunciado: 'Com o controlador de DMA separado (cada palavra usa o barramento duas vezes: dispositivo → DMA e DMA → memória), quantos ciclos totais no mesmo exemplo?',
    dica: 'Agora são 2 ciclos roubados por palavra.',
    explicacao: `12 + 4 × (20 + 2) + 10 = ${separado.total} ciclos. A UCP é suspensa duas vezes por palavra.`,
  },
  {
    id: 'es-roubo', tipo: 'escolha', tema: 'DMA',
    opcoes: ['O DMA toma o barramento por um ciclo e a UCP não faz troca de contexto.', 'O DMA apaga a memória por um ciclo.', 'A UCP salva todos os registradores e executa uma rotina.', 'O DMA desliga a UCP até o fim do programa.'],
    resposta: 0,
    enunciado: 'O que é o roubo de ciclo (cycle stealing) do DMA, e no que ele difere de uma interrupção?',
    explicacao: 'A UCP é suspensa só um instante, antes de acessar o barramento, sem salvar contexto. Isso reduz um pouco a velocidade da UCP, mas evita que ela mesma faça a transferência.',
  },
  {
    id: 'es-dma-param', tipo: 'escolha', tema: 'DMA',
    opcoes: ['Operação (ler ou escrever), endereço do dispositivo, endereço inicial na memória e quantidade de dados.', 'Só o endereço do dispositivo.', 'O programa inteiro.', 'O valor de cada palavra a transferir.'],
    resposta: 0,
    enunciado: 'O que a UCP informa ao controlador de DMA antes de seguir com outra tarefa?',
    explicacao: 'Depois de programar o controlador, a UCP executa outra tarefa e é avisada por uma interrupção quando a operação termina.',
  },
  // ───────────── serial ─────────────
  {
    id: 'es-serial-bits', tipo: 'numero', tema: 'Transmissão serial', resposta: quadro.bits.length,
    enunciado: 'Na transmissão assíncrona, cada byte é precedido por 1 bit de início (0) e seguido por 2 bits de parada (1). Quantos bits tem o quadro?',
    explicacao: '1 + 8 + 2 = 11 bits para 8 de dado.',
  },
  {
    id: 'es-serial-tempo', tipo: 'numero', tema: 'Transmissão serial', resposta: tempoSerialMs(200, 11, 2200),
    enunciado: 'Quantos ms levam 200 bytes enviados a 2200 bits por segundo, com quadros de 11 bits?',
    dica: 'bits totais ÷ velocidade, em segundos, vezes 1000.',
    explicacao: '200 × 11 = 2200 bits; a 2200 bps são 1 s = 1000 ms.',
  },
  {
    id: 'es-serial-sync', tipo: 'escolha', tema: 'Transmissão serial',
    opcoes: ['Não precisa dos bits de início e de parada em cada byte, só da sincronização do começo.', 'Usa mais fios que a paralela.', 'É sempre mais lenta que a assíncrona.', 'Não usa relógio.'],
    resposta: 0,
    enunciado: 'Por que a transmissão serial síncrona é mais eficiente que a assíncrona?',
    explicacao: 'Transmissor e receptor têm os relógios sincronizados, então não se gastam bits de sincronização entre os bytes.',
  },
  {
    id: 'es-uart', tipo: 'texto', tema: 'Transmissão serial', aceitas: ['uart'],
    enunciado: 'Qual é a sigla do protocolo comum da transmissão serial assíncrona (Universal Asynchronous Receiver/Transmitter)?',
    explicacao: 'UART. Sua versão que também faz o modo síncrono é a USART.',
  },
  {
    id: 'es-teclado', tipo: 'escolha', tema: 'Dispositivos',
    opcoes: ['Gera o código da tecla e um sinal de interrupção.', 'Escreve o caractere direto na tela.', 'Aciona o DMA para ler a memória.', 'Reinicia a UCP.'],
    resposta: 0,
    enunciado: 'Depois de confirmar que uma tecla foi pressionada, o que o teclado faz?',
    explicacao: 'Gera o código da tecla, gera uma interrupção e troca sinais com o processador; a BIOS analisa se a tecla faz parte de uma combinação (ALT, Shift etc.).',
  },
];
