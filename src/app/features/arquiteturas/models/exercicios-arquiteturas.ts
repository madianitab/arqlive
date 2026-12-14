import { Pergunta } from '../../comum/models/quiz';
import { lerAtribuicao, tempoExecucaoUs, traduzir } from './arquiteturas';

const soma = lerAtribuicao('C = A + B');
const composta = lerAtribuicao('E = (A + B) * (C - D)');
const memMem = traduzir(composta, 'memoria-memoria');
const regReg = traduzir(composta, 'registrador-registrador');
const acum = traduzir(composta, 'acumulador');
const pilha = traduzir(composta, 'pilha');
const tCisc = tempoExecucaoUs({ nome: 'CISC', instrucoes: 1000, cpi: 6, clockMHz: 1000 });
const tRisc = tempoExecucaoUs({ nome: 'RISC', instrucoes: 4000, cpi: 1.5, clockMHz: 1000 });

export const EXERCICIOS_ARQUITETURAS: Pergunta[] = [
  {
    id: 'ar-dif', tipo: 'escolha', tema: 'Arquiteturas',
    opcoes: ['Onde os operandos ficam armazenados e como as instruções os acessam.', 'A marca do fabricante.', 'O tamanho do monitor.', 'O sistema operacional usado.'],
    resposta: 0,
    enunciado: 'Qual é a principal diferença entre as arquiteturas de processador (pilha, acumulador, registrador...)?',
    explicacao: 'Todas fazem a mesma operação; muda como o processador acessa os dados.',
  },
  {
    id: 'ar-pilha', tipo: 'texto', tema: 'Arquiteturas', aceitas: ['push a, push b, add, pop c', 'push a push b add pop c', 'push a,push b,add,pop c'],
    enunciado: 'Escreva o código de C = A + B em uma máquina de pilha, instruções separadas por vírgula.',
    explicacao: 'PUSH A, PUSH B, ADD, POP C: os operandos ficam no topo da pilha.',
  },
  {
    id: 'ar-acum', tipo: 'numero', tema: 'Arquiteturas', resposta: traduzir(soma, 'acumulador').total,
    enunciado: 'Quantas instruções tem C = A + B em uma máquina de acumulador (LOAD, ADD, STORE)?',
    explicacao: 'LOAD A, ADD B, STORE C: 3 instruções.',
  },
  {
    id: 'ar-memmem', tipo: 'numero', tema: 'Arquiteturas', resposta: traduzir(soma, 'memoria-memoria').total,
    enunciado: 'E em uma arquitetura memória–memória, quantas instruções tem C = A + B?',
    explicacao: 'Uma só (ADD C, A, B), mas com hardware complexo: ela lê dois operandos e escreve o resultado na memória.',
  },
  {
    id: 'ar-regreg', tipo: 'numero', tema: 'Arquiteturas', resposta: traduzir(soma, 'registrador-registrador').total,
    enunciado: 'E em uma arquitetura registrador–registrador (LOAD, LOAD, ADD, STORE)?',
    explicacao: 'LOAD R1,A; LOAD R2,B; ADD R3,R1,R2; STORE C,R3: 4 instruções.',
  },
  {
    id: 'ar-regreg-mem', tipo: 'escolha', tema: 'Arquiteturas',
    opcoes: ['Somente LOAD e STORE acessam a memória.', 'Todas as instruções acessam a memória.', 'A memória nunca é acessada.', 'Somente o ADD acessa a memória.'],
    resposta: 0,
    enunciado: 'Na arquitetura registrador–registrador, quais instruções acessam a memória?',
    explicacao: 'As operações ocorrem só entre registradores. Isso deixa o hardware mais simples, mais rápido e com menor consumo.',
  },
  {
    id: 'ar-pilha-uso', tipo: 'escolha', tema: 'Arquiteturas',
    opcoes: ['Máquinas virtuais como a JVM e o WebAssembly.', 'Smartphones.', 'GPUs.', 'Discos rígidos.'],
    resposta: 0,
    enunciado: 'Onde a arquitetura de pilha é muito utilizada?',
    explicacao: 'O código é compacto. O acumulador, por sua vez, é comum em microcontroladores.',
  },
  {
    id: 'ar-comp-pilha', tipo: 'numero', tema: 'Expressão composta', resposta: pilha.total,
    enunciado: 'Em uma máquina de pilha, quantas instruções tem E = (A + B) * (C - D)?',
    dica: '4 PUSH, 3 operações (ADD, SUB, MUL) e 1 POP.',
    explicacao: `4 PUSH + 3 operações + 1 POP = ${pilha.total} instruções.`,
  },
  {
    id: 'ar-comp-acum', tipo: 'numero', tema: 'Expressão composta', resposta: acum.total,
    enunciado: 'Em uma máquina de acumulador, quantas instruções tem E = (A + B) * (C - D)? (use um temporário na memória)',
    dica: 'O acumulador só guarda um valor: o resultado de C − D precisa ser guardado antes de calcular A + B.',
    explicacao: `LOAD C, SUB D, STORE T1, LOAD A, ADD B, MUL T1, STORE E = ${acum.total} instruções.`,
  },
  {
    id: 'ar-comp-memmem', tipo: 'numero', tema: 'Expressão composta', resposta: memMem.total,
    enunciado: 'Em memória–memória, quantas instruções tem E = (A + B) * (C - D)?',
    explicacao: `ADD T1,A,B; SUB T2,C,D; MUL E,T1,T2 = ${memMem.total} instruções.`,
  },
  {
    id: 'ar-comp-acessos', tipo: 'numero', tema: 'Expressão composta', resposta: memMem.acessosMemoria,
    enunciado: 'Quantos acessos à memória faz o código memória–memória do exercício anterior? (cada instrução lê 2 operandos e escreve 1)',
    explicacao: `3 instruções × 3 acessos = ${memMem.acessosMemoria}. Na registrador–registrador seriam ${regReg.acessosMemoria} (4 LOAD + 1 STORE).`,
  },
  {
    id: 'ar-comp-regreg', tipo: 'numero', tema: 'Expressão composta', resposta: regReg.total,
    enunciado: 'Em registrador–registrador, quantas instruções tem E = (A + B) * (C - D)?',
    dica: '4 LOAD, 3 operações e 1 STORE.',
    explicacao: `${regReg.total} instruções: mais instruções, mas todas simples e sem acessar a memória, exceto LOAD e STORE.`,
  },
  {
    id: 'ar-desempenho', tipo: 'escolha', tema: 'RISC × CISC',
    opcoes: ['Número de instruções × CPI × tempo de cada ciclo.', 'Número de registradores × clock.', 'Capacidade da memória ÷ clock.', 'Número de núcleos × CPI.'],
    resposta: 0,
    enunciado: 'De que três fatores depende o tempo de execução de um programa?',
    explicacao: 'Dá para melhorar o desempenho diminuindo o número de instruções, diminuindo o CPI ou aumentando a frequência.',
  },
  {
    id: 'ar-cisc-tempo', tipo: 'numero', tema: 'RISC × CISC', resposta: tCisc,
    enunciado: 'CISC: 1000 instruções, CPI 6, clock de 1000 MHz. Qual é o tempo de execução em µs?',
    dica: 'tempo = N × CPI ÷ f(MHz).',
    explicacao: `1000 × 6 ÷ 1000 = ${tCisc} µs.`,
  },
  {
    id: 'ar-risc-tempo', tipo: 'numero', tema: 'RISC × CISC', resposta: tRisc,
    enunciado: 'RISC no mesmo programa: 4000 instruções (mais simples), CPI 1,5 e o mesmo clock. Tempo em µs?',
    explicacao: `4000 × 1,5 ÷ 1000 = ${tRisc} µs. Foi um empate com ${tCisc}: o RISC usa mais instruções, porém com menor CPI.`,
  },
  {
    id: 'ar-risc-cisc-ex', tipo: 'escolha', tema: 'RISC × CISC',
    opcoes: ['CISC: Intel x86 e AMD x86-64. RISC: ARM, Apple Silicon, RISC-V, MIPS, SPARC.', 'CISC: ARM. RISC: Intel x86.', 'Os dois são só da Intel.', 'Nenhum dos dois existe hoje.'],
    resposta: 0,
    enunciado: 'Onde encontramos as arquiteturas CISC e RISC?',
    explicacao: 'Os processadores Intel modernos continuam compatíveis com o x86 (CISC), mas convertem internamente muitas instruções em operações simples, semelhantes ao RISC.',
  },
  {
    id: 'ar-quando', tipo: 'texto', tema: 'RISC × CISC', aceitas: ['cisc'],
    enunciado: 'Para manter a compatibilidade com softwares antigos, a escolha é CISC ou RISC?',
    explicacao: 'CISC (x86). Para smartphones, tablets e microcontroladores a escolha é RISC; em computadores pessoais, o x86 moderno é um híbrido.',
  },
];
