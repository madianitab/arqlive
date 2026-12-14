import { Pergunta } from '../../comum/models/quiz';
import { lerPrograma, simularPipeline, tempoMulticore, tempoPipeline, tempoSemPipeline } from './pipeline';

const rodar = (texto: string, forwarding: boolean, desvio: 'parar' | 'nao-tomado' = 'nao-tomado') =>
  simularPipeline(lerPrograma(texto), { forwarding, desvio });

const prog1 = 'ADD R1,R2,R3\nADD R4,R1,R5';
const prog2 = 'LW R1,0(R2)\nADD R3,R1,R4';
const prog3 = 'ADD R1,R2,R3\nSUB R4,R5,R6\nAND R7,R8,R9\nOR R10,R11,R12';
const prog4 = 'ADDI R1,R0,3\nBEQ R1,R1,FIM tomado\nADD R8,R9,R10';
const prog5 = 'ADD R1,R2,R3\nADD R4,R1,R5\nSUB R6,R4,R2';

const semFwd = rodar(prog1, false);
const comFwd = rodar(prog5, true);
const loadUso = rodar(prog2, true);
const indep = rodar(prog3, false);
const desvio = rodar(prog4, true, 'nao-tomado');
const mc95 = Math.round(tempoMulticore(100, 16, 0.95) * 100) / 100;
const mc30 = Math.round(tempoMulticore(100, 16, 0.3) * 100) / 100;
const mc30dois = tempoMulticore(100, 2, 0.3);

export const EXERCICIOS_PIPELINE: Pergunta[] = [
  // ───────────── conceito ─────────────
  {
    id: 'pl-throughput', tipo: 'escolha', tema: 'Pipeline',
    opcoes: ['Aumentar o throughput: mais instruções concluídas por tempo.', 'Diminuir o tempo de uma instrução individual.', 'Eliminar a necessidade do clock.', 'Executar uma única instrução em um ciclo.'],
    resposta: 0,
    enunciado: 'Qual é o principal objetivo do pipeline?',
    explicacao: 'O pipeline sobrepõe as fases de várias instruções para aumentar o throughput. O tempo de uma instrução sozinha continua o mesmo (ou até aumenta um pouco).',
  },
  {
    id: 'pl-estagio', tipo: 'texto', tema: 'Pipeline', aceitas: ['ex', 'execute', 'execucao', 'execução'],
    enunciado: 'No pipeline de 5 estágios (IF, ID, EX, MEM, WB), qual estágio faz o cálculo da ULA? (sigla)',
    explicacao: 'EX (Execute): executa a operação e calcula endereços de memória.',
  },
  {
    id: 'pl-wb', tipo: 'texto', tema: 'Pipeline', aceitas: ['wb', 'write back', 'writeback'],
    enunciado: 'Qual estágio escreve o resultado no registrador? (sigla)',
    explicacao: 'WB (Write Back).',
  },
  // ───────────── fórmulas ─────────────
  {
    id: 'pl-lavajato', tipo: 'numero', tema: 'Tempo de execução', resposta: tempoSemPipeline(4, 5, 15),
    enunciado: 'Um lava a jato tem 4 etapas de 15 minutos. Sem pipeline, quantos minutos leva para lavar 5 carros?',
    dica: 'Cada carro termina antes do próximo começar: 4 × 15 minutos por carro.',
    explicacao: '5 carros × 4 etapas × 15 min = 300 minutos (5 horas).',
  },
  {
    id: 'pl-lavajato-pipe', tipo: 'numero', tema: 'Tempo de execução', resposta: tempoPipeline(4, 5, 15),
    enunciado: 'E com pipeline (as 4 etapas funcionando ao mesmo tempo), quantos minutos?',
    dica: 'T = (K + M − 1) × t.',
    explicacao: '(4 + 5 − 1) × 15 = 120 minutos (2 horas).',
  },
  {
    id: 'pl-formula', tipo: 'numero', tema: 'Tempo de execução', resposta: tempoPipeline(5, 1000, 2),
    enunciado: 'Pipeline de 5 estágios, 1000 instruções, 2 ns por ciclo. Quantos ns leva a execução?',
    dica: 'T = (K + M − 1) × t.',
    explicacao: '(5 + 1000 − 1) × 2 = 2008 ns. Sem pipeline seriam 5 × 1000 × 2 = 10000 ns.',
  },
  {
    id: 'pl-ganho', tipo: 'numero', tema: 'Tempo de execução', resposta: 5,
    enunciado: 'Para onde tende o ganho de um pipeline de 5 estágios sobre o processador sem pipeline quando o número de instruções fica muito grande?',
    explicacao: 'O ganho (K·M)/(K+M−1) tende a K = 5.',
  },
  // ───────────── hazards ─────────────
  {
    id: 'pl-tipos', tipo: 'escolha', tema: 'Hazards',
    opcoes: ['Estrutural, de dados e de controle.', 'Somente de dados.', 'De clock, de cache e de disco.', 'De IF, de ID e de WB.'],
    resposta: 0,
    enunciado: 'Quais são os três tipos de hazard do pipeline?',
    explicacao: 'Estrutural (falta de hardware), de dados (dependência entre instruções) e de controle (desvios).',
  },
  {
    id: 'pl-dados', tipo: 'numero', tema: 'Hazards', resposta: semFwd.bolhasDados,
    enunciado: 'I1: ADD R1,R2,R3 e I2: ADD R4,R1,R5 em sequência, sem forwarding. Quantos ciclos de espera (bolhas) a I2 sofre? (O registrador é escrito no WB e pode ser lido no mesmo ciclo.)',
    contexto: prog1,
    dica: 'A I2 só pode ler o R1 no ciclo do WB da I1.',
    explicacao: `A I1 faz o WB no ciclo 5 e a I2 estaria no ID no ciclo 3: espera ${semFwd.bolhasDados} ciclos. Execução total: ${semFwd.totalCiclos} ciclos.`,
  },
  {
    id: 'pl-fwd', tipo: 'numero', tema: 'Hazards', resposta: comFwd.bolhasDados,
    enunciado: 'As mesmas dependências de ULA (I1 → I2 → I3) em um pipeline COM forwarding: quantas bolhas no total?',
    contexto: prog5,
    dica: 'O forwarding leva o resultado da ULA direto para a instrução seguinte.',
    explicacao: `Com forwarding o resultado sai do EX direto para o EX seguinte: ${comFwd.bolhasDados} bolhas (${comFwd.totalCiclos} ciclos).`,
  },
  {
    id: 'pl-loaduso', tipo: 'numero', tema: 'Hazards', resposta: loadUso.bolhasDados,
    enunciado: 'LW R1,0(R2) seguido de ADD R3,R1,R4, com forwarding. Quantas bolhas?',
    contexto: prog2,
    dica: 'O dado de um LW só existe depois do estágio MEM.',
    explicacao: `Mesmo com forwarding sobra ${loadUso.bolhasDados} bolha (load-use): o dado só existe depois do MEM do LW.`,
  },
  {
    id: 'pl-solucoes', tipo: 'escolha', tema: 'Hazards',
    opcoes: ['Esperar, inserir bolhas ou usar forwarding.', 'Aumentar o clock.', 'Apagar a instrução dependente.', 'Trocar a memória por registradores.'],
    resposta: 0,
    enunciado: 'O que o processador pode fazer diante de um hazard de dados?',
    explicacao: 'Esperar (parar o pipeline), inserir bolhas ou usar forwarding/adiantamento.',
  },
  {
    id: 'pl-total', tipo: 'numero', tema: 'Hazards', resposta: indep.totalCiclos,
    enunciado: 'Quatro instruções independentes (sem hazards) passam por um pipeline de 5 estágios. Quantos ciclos para terminar todas?',
    contexto: prog3,
    dica: 'K + M − 1.',
    explicacao: `5 + 4 − 1 = ${indep.totalCiclos} ciclos.`,
  },
  {
    id: 'pl-flush', tipo: 'numero', tema: 'Hazards de controle', resposta: desvio.bolhasControle,
    enunciado: 'O pipeline prevê "desvio não tomado", mas o BEQ é tomado. Quantos ciclos se perdem com o flush (desvio resolvido no EX)?',
    contexto: prog4,
    dica: 'As instruções já buscadas depois do desvio são descartadas.',
    explicacao: `O desvio só é resolvido no EX, ${desvio.bolhasControle} ciclos depois da busca da instrução seguinte: ${desvio.bolhasControle} ciclos perdidos.`,
  },
  {
    id: 'pl-flush-def', tipo: 'escolha', tema: 'Hazards de controle',
    opcoes: ['Descartar as instruções buscadas por engano depois de uma previsão errada.', 'Zerar todos os registradores.', 'Reiniciar o computador.', 'Copiar a cache para a memória principal.'],
    resposta: 0,
    enunciado: 'O que é um pipeline flush?',
    explicacao: 'É esvaziar o pipeline das instruções especulativas do caminho errado. Reduz o desempenho porque o trabalho já feito é jogado fora.',
  },
  {
    id: 'pl-estrutural', tipo: 'escolha', tema: 'Hazards',
    opcoes: ['Separar a memória em cache de instruções e cache de dados.', 'Aumentar o número de estágios.', 'Prever o desvio.', 'Usar forwarding.'],
    resposta: 0,
    enunciado: 'Uma única memória compartilhada por instruções e dados causa hazard estrutural. Como evitá-lo?',
    explicacao: 'Duplicando o hardware: caches separadas para instruções e dados, de modo que a busca e o acesso a dados aconteçam no mesmo ciclo.',
  },
  // ───────────── arquiteturas avançadas ─────────────
  {
    id: 'pl-super', tipo: 'escolha', tema: 'Superpipeline e superescalar',
    opcoes: ['Superpipeline divide os estágios em subestágios; superescalar inicia várias instruções por ciclo.', 'São nomes diferentes da mesma técnica.', 'Superpipeline usa vários núcleos; superescalar usa uma só instrução.', 'O superescalar tem menos unidades funcionais que o pipeline simples.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre superpipeline e superescalar?',
    explicacao: 'Superpipeline: estágios menores e mais profundos, permitindo clock mais alto. Superescalar: múltiplos pipelines e unidades funcionais, iniciando duas ou mais instruções por ciclo.',
  },
  {
    id: 'pl-vliw', tipo: 'escolha', tema: 'Superpipeline e superescalar',
    opcoes: ['O compilador, que monta o pacote de instruções independentes.', 'O hardware, em tempo de execução.', 'O sistema operacional.', 'O usuário.'],
    resposta: 0,
    enunciado: 'No VLIW, quem descobre o paralelismo entre as instruções?',
    explicacao: 'No VLIW o compilador agrupa instruções independentes em uma palavra longa; se não achar instruções independentes suficientes, os slots ficam vazios (desperdiçados). No superescalar é o hardware quem decide.',
  },
  // ───────────── multicore ─────────────
  {
    id: 'pl-mc95', tipo: 'numero', tema: 'Multicore', resposta: mc95, tolerancia: 0.05,
    enunciado: 'Um programa leva 100 unidades de tempo num núcleo e 95% dele pode ser paralelizado. Qual é o tempo com 16 núcleos? (tempo = parte sequencial + parte paralela ÷ núcleos)',
    dica: 'Sequencial: 5. Paralelo: 95 ÷ 16.',
    explicacao: `5 + 95 / 16 = ${mc95.toFixed(2).replace('.', ',')}.`,
  },
  {
    id: 'pl-mc30', tipo: 'numero', tema: 'Multicore', resposta: mc30, tolerancia: 0.05,
    enunciado: 'E se só 30% puder ser paralelizado, com 16 núcleos?',
    explicacao: `70 + 30 / 16 = ${mc30.toFixed(2).replace('.', ',')}. Dobrar os núcleos quase não ajuda: a parte sequencial domina (com 2 núcleos o tempo já é ${mc30dois.toFixed(0)}).`,
  },
  {
    id: 'pl-mc-conceito', tipo: 'escolha', tema: 'Multicore',
    opcoes: ['Não necessariamente: depende do grau de paralelismo, da sincronização, do acesso à memória e do overhead.', 'Sim, sempre dobra.', 'Sim, mas só se o clock também dobrar.', 'Não: núcleos extras nunca ajudam.'],
    resposta: 0,
    enunciado: 'Dobrar o número de núcleos dobra o desempenho?',
    explicacao: 'Só se o programa for totalmente paralelizável e sem sobrecarga. Na prática, a parte sequencial, a sincronização e a memória limitam o ganho.',
  },
];
