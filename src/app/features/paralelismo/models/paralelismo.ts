/**
 * Paralelismo: emissão superescalar × VLIW, condição de corrida e granularidade de tarefas.
 */

// ───────────── 1) Superescalar × VLIW ─────────────

export interface Instr {
  nome: string;
  /** Índices (0-based) das instruções de que depende; latência de 1 ciclo. */
  deps: number[];
}

export type Emissao = 'em-ordem' | 'fora-de-ordem' | 'vliw';

export interface ResultadoEmissao {
  /** Para cada ciclo, os nomes emitidos (ou 'NOP' nas vagas vazias, no VLIW). */
  ciclos: string[][];
  total: number;
  ipc: number;
  vagasVazias: number;
}

export class ErroParalelismo extends Error {}

/** Instruções do exemplo: duas cadeias independentes e uma instrução que junta as duas. */
export const PROGRAMA_EXEMPLO: Instr[] = [
  { nome: 'LOAD R1,A', deps: [] },
  { nome: 'LOAD R2,B', deps: [] },
  { nome: 'ADD R3,R1,R2', deps: [0, 1] },
  { nome: 'LOAD R4,C', deps: [] },
  { nome: 'LOAD R5,D', deps: [] },
  { nome: 'MUL R6,R4,R5', deps: [3, 4] },
  { nome: 'SUB R7,R3,R6', deps: [2, 5] },
  { nome: 'STORE E,R7', deps: [6] },
];

/**
 * Superescalar em ordem: o hardware emite até `largura` instruções por ciclo, na ordem do programa; para na primeira que
 * não esteja pronta. Fora de ordem: escolhe qualquer instrução pronta da janela. VLIW: o compilador monta pacotes fixos
 * com a mesma regra do fora de ordem e preenche as vagas vazias com NOP.
 */
export function emitir(prog: Instr[], largura: number, modo: Emissao, janela = 8): ResultadoEmissao {
  if (!Number.isInteger(largura) || largura < 1 || largura > 8) throw new ErroParalelismo('A largura de emissão vai de 1 a 8.');
  const n = prog.length;
  const feita: number[] = new Array(n).fill(-1); // ciclo em que cada instrução foi emitida
  const ciclos: string[][] = [];
  let restantes = n;
  let ciclo = 0;
  while (restantes > 0) {
    if (ciclo > n + 1) throw new ErroParalelismo('Dependência circular no programa.');
    const pronta = (i: number) => feita[i] === -1 && (prog[i]?.deps ?? []).every(d => (feita[d] ?? -1) !== -1 && (feita[d] ?? ciclo) < ciclo);
    const emitidas: number[] = [];
    if (modo === 'em-ordem') {
      for (let i = 0; i < n && emitidas.length < largura; i++) {
        if (feita[i] !== -1) continue;
        if (pronta(i)) emitidas.push(i); else break;
      }
    } else {
      let vistas = 0;
      for (let i = 0; i < n && emitidas.length < largura && vistas < janela; i++) {
        if (feita[i] !== -1) continue;
        vistas++;
        if (pronta(i)) emitidas.push(i);
      }
    }
    for (const i of emitidas) feita[i] = ciclo;
    restantes -= emitidas.length;
    const linha = emitidas.map(i => prog[i]?.nome ?? '');
    if (modo === 'vliw') while (linha.length < largura) linha.push('NOP');
    ciclos.push(linha);
    ciclo++;
  }
  const total = ciclos.length;
  return {
    ciclos,
    total,
    ipc: n / total,
    vagasVazias: modo === 'vliw' ? ciclos.reduce((s, c) => s + c.filter(x => x === 'NOP').length, 0) : total * largura - n,
  };
}

// ───────────── 2) Condição de corrida ─────────────

export interface PassoCorrida {
  passo: string;
  /** Valor do contador na memória depois do passo. */
  contador: number;
  /** Thread (0-based) que executou o passo e o passo dela (0 = LOAD, 1 = ADD, 2 = STORE). */
  thread: number;
  etapa: number;
  /** Registrador de cada thread depois do passo. */
  regs: number[];
}

export interface ResultadoCorrida {
  /** Valores finais possíveis do contador, ordenados. */
  valores: number[];
  /** Quantas intercalações levam a cada valor. */
  contagem: Record<number, number>;
  totalIntercalacoes: number;
  /** Uma intercalação que gera o menor valor, mostrada passo a passo. */
  exemplo: PassoCorrida[];
}

/**
 * Cada thread faz `contador = contador + 1` em três passos (LOAD, ADD, STORE). Sem trava, vale qualquer intercalação dos
 * passos; com trava, uma thread executa os três passos sem ser interrompida.
 */
export function corrida(threads: number, usaTrava: boolean, valorInicial = 0): ResultadoCorrida {
  if (!Number.isInteger(threads) || threads < 2 || threads > 3) throw new ErroParalelismo('Use 2 ou 3 threads.');
  const contagem: Record<number, number> = {};
  let total = 0;
  let pior: PassoCorrida[] = [];
  let piorValor = Infinity;

  const sequencias: number[][] = [];
  const gerar = (pos: number[], atual: number[]) => {
    if (pos.every(p => p === 3)) { sequencias.push(atual.slice()); return; }
    for (let t = 0; t < threads; t++) {
      if ((pos[t] ?? 0) < 3) { pos[t] = (pos[t] ?? 0) + 1; atual.push(t); gerar(pos, atual); atual.pop(); pos[t] = (pos[t] ?? 1) - 1; }
    }
  };
  gerar(new Array(threads).fill(0), []);

  const ordemSemTrava = sequencias;
  const ordemComTrava: number[][] = [];
  const perm = (resto: number[], atual: number[]) => {
    if (!resto.length) { ordemComTrava.push(atual.flatMap(t => [t, t, t])); return; }
    resto.forEach((t, i) => perm(resto.filter((_, j) => j !== i), [...atual, t]));
  };
  perm(Array.from({ length: threads }, (_, i) => i), []);

  for (const seq of usaTrava ? ordemComTrava : ordemSemTrava) {
    let mem = valorInicial;
    const reg: number[] = new Array(threads).fill(0);
    const passo: number[] = new Array(threads).fill(0);
    const log: PassoCorrida[] = [];
    for (const t of seq) {
      const k = passo[t] ?? 0;
      if (k === 0) { reg[t] = mem; log.push({ passo: `T${t + 1}: LOAD (lê ${mem})`, contador: mem, thread: t, etapa: 0, regs: [...reg] }); }
      else if (k === 1) { reg[t] = (reg[t] ?? 0) + 1; log.push({ passo: `T${t + 1}: ADD (calcula ${reg[t]})`, contador: mem, thread: t, etapa: 1, regs: [...reg] }); }
      else { mem = reg[t] ?? 0; log.push({ passo: `T${t + 1}: STORE (grava ${mem})`, contador: mem, thread: t, etapa: 2, regs: [...reg] }); }
      passo[t] = k + 1;
    }
    total++;
    contagem[mem] = (contagem[mem] ?? 0) + 1;
    if (mem < piorValor) { piorValor = mem; pior = log; }
  }
  return { valores: Object.keys(contagem).map(Number).sort((a, b) => a - b), contagem, totalIntercalacoes: total, exemplo: pior };
}

// ───────────── 3) Granularidade ─────────────

export interface ResultadoGranularidade {
  tempoSerial: number;
  tempoParalelo: number;
  speedup: number;
  eficiencia: number;
  tarefasPorNucleo: number;
}

/**
 * `trabalho` em ms divididos em `tarefas` iguais, distribuídas em `nucleos`. Cada tarefa custa `overheadMs` de criação e
 * sincronização. O tempo é o do núcleo mais carregado: ceil(tarefas / núcleos) tarefas.
 */
export function granularidade(trabalho: number, tarefas: number, nucleos: number, overheadMs: number): ResultadoGranularidade {
  if (!(trabalho > 0) || trabalho > 1e7) throw new ErroParalelismo('O trabalho total vai de 1 a 10.000.000 ms.');
  if (!Number.isInteger(tarefas) || tarefas < 1 || tarefas > 100000) throw new ErroParalelismo('O número de tarefas vai de 1 a 100.000.');
  if (!Number.isInteger(nucleos) || nucleos < 1 || nucleos > 1024) throw new ErroParalelismo('O número de núcleos vai de 1 a 1024.');
  if (!(overheadMs >= 0) || overheadMs > 1000) throw new ErroParalelismo('O overhead por tarefa vai de 0 a 1000 ms.');
  const porNucleo = Math.ceil(tarefas / nucleos);
  const tempoParalelo = porNucleo * (trabalho / tarefas + overheadMs);
  return { tempoSerial: trabalho, tempoParalelo, speedup: trabalho / tempoParalelo, eficiencia: trabalho / tempoParalelo / nucleos, tarefasPorNucleo: porNucleo };
}
