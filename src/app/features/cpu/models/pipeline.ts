/**
 * Pipeline clássico de 5 estágios (IF, ID, EX, MEM, WB) com hazards de dados e de controle.
 * Lógica pura (sem Angular). O programa é a sequência de instruções que realmente executa (o "trace").
 *
 * Regras (as mesmas do livro-texto):
 * - o registrador é escrito na primeira metade do ciclo de WB e lido na segunda metade do ID: ler no mesmo ciclo do WB funciona;
 * - sem forwarding, a instrução espera no ID até o WB da instrução de que depende;
 * - com forwarding, o resultado da ULA vai direto da saída do EX para o EX seguinte (sem espera); só o LW seguido de uso
 *   imediato perde 1 ciclo (load-use), porque o dado só existe depois do MEM;
 * - o desvio (BEQ) é resolvido no EX: parar o pipeline custa 2 ciclos; prever "não tomado" não custa nada se acertar e custa 2 ciclos (flush) se errar.
 * Não há hazard estrutural (memórias de instruções e de dados separadas).
 */

export const ESTAGIOS = ['IF', 'ID', 'EX', 'MEM', 'WB'] as const;
export type PoliticaDesvio = 'parar' | 'nao-tomado';

export interface Instrucao {
  texto: string;
  op: string;
  /** Registrador escrito (null se não escreve). */
  escreve: string | null;
  /** Registradores lidos. */
  le: string[];
  carga: boolean;
  desvio: boolean;
  /** Só para desvios: o desvio é tomado nesta execução? */
  tomado: boolean;
}

export class ErroPipeline extends Error {
  constructor(mensagem: string, readonly linha: number) { super(mensagem); }
}

const REG = /^R(\d{1,2})$/i;
const reg = (s: string, linha: number): string => {
  const m = REG.exec(s.trim());
  if (!m) throw new ErroPipeline(`"${s.trim()}" não é um registrador (use R0 a R31).`, linha);
  return `R${Number(m[1])}`;
};

/** Lê uma linha de programa. Formatos: `ADD R1,R2,R3`, `ADDI R1,R2,5`, `LW R1,0(R2)`, `SW R1,0(R2)`, `BEQ R1,R2,ALVO [tomado]`. */
export function lerInstrucao(texto: string, linha: number): Instrucao {
  const limpo = texto.replace(/#.*$/, '').trim();
  const m = /^([A-Za-z]+)\s*(.*)$/.exec(limpo);
  if (!m) throw new ErroPipeline('Escreva uma instrução, por exemplo: ADD R1,R2,R3', linha);
  const op = m[1].toUpperCase();
  let resto = m[2].trim();
  const base = { texto: limpo, op, carga: false, desvio: false, tomado: false };

  if (['ADD', 'SUB', 'AND', 'OR', 'SLT', 'MUL'].includes(op)) {
    const p = resto.split(',');
    if (p.length !== 3) throw new ErroPipeline(`${op} precisa de 3 registradores: ${op} R1,R2,R3`, linha);
    return { ...base, escreve: reg(p[0], linha), le: [reg(p[1], linha), reg(p[2], linha)] };
  }
  if (op === 'ADDI') {
    const p = resto.split(',');
    if (p.length !== 3 || !/^-?\d+$/.test(p[2].trim())) throw new ErroPipeline('ADDI precisa de: ADDI R1,R2,5', linha);
    return { ...base, escreve: reg(p[0], linha), le: [reg(p[1], linha)] };
  }
  if (op === 'LW' || op === 'SW') {
    const p = /^([^,]+),\s*(-?\d+)\s*\(\s*([^)]+)\)$/.exec(resto);
    if (!p) throw new ErroPipeline(`${op} precisa de: ${op} R1,0(R2)`, linha);
    return op === 'LW'
      ? { ...base, carga: true, escreve: reg(p[1], linha), le: [reg(p[3], linha)] }
      : { ...base, escreve: null, le: [reg(p[1], linha), reg(p[3], linha)] };
  }
  if (op === 'BEQ' || op === 'BNE') {
    const tomado = /\s+tomado$/i.test(resto);
    resto = resto.replace(/\s+(tomado|nao-tomado|não-tomado)$/i, '');
    const p = resto.split(',');
    if (p.length !== 3) throw new ErroPipeline(`${op} precisa de: ${op} R1,R2,ALVO`, linha);
    return { ...base, desvio: true, tomado, escreve: null, le: [reg(p[0], linha), reg(p[1], linha)] };
  }
  if (op === 'NOP') return { ...base, escreve: null, le: [] };
  throw new ErroPipeline(`Instrução desconhecida: ${op}. Use ADD, SUB, AND, OR, SLT, MUL, ADDI, LW, SW, BEQ, BNE ou NOP.`, linha);
}

export function lerPrograma(texto: string): Instrucao[] {
  const out: Instrucao[] = [];
  texto.split('\n').forEach((l, i) => {
    if (l.replace(/#.*$/, '').trim()) out.push(lerInstrucao(l, i + 1));
  });
  if (!out.length) throw new ErroPipeline('Escreva pelo menos uma instrução.', 1);
  if (out.length > 24) throw new ErroPipeline('Use no máximo 24 instruções.', 25);
  return out;
}

export type Celula = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB' | 'espera' | 'flush';

export interface LinhaPipeline {
  instrucao: Instrucao;
  /** Célula de cada ciclo (índice 0 = ciclo 1). Ciclos sem nada ficam undefined. */
  ciclos: (Celula | undefined)[];
  /** Ciclos perdidos esperando um dado (hazard de dados). */
  bolhasDados: number;
  /** Ciclos perdidos por desvio (parada ou flush). */
  bolhasControle: number;
  /** De qual instrução (índice) esta depende, se houve espera. */
  dependeDe: number | null;
}

export interface ResultadoPipeline {
  linhas: LinhaPipeline[];
  totalCiclos: number;
  /** Ciclos sem forwarding/desvios (ideal): K + M − 1. */
  ciclosIdeais: number;
  /** Sem pipeline: K × M. */
  ciclosSemPipeline: number;
  bolhasDados: number;
  bolhasControle: number;
  cpi: number;
  /** Ganho em relação à execução sem pipeline. */
  ganho: number;
}

export interface OpcoesPipeline { forwarding: boolean; desvio: PoliticaDesvio }

export function simularPipeline(programa: Instrucao[], op: OpcoesPipeline): ResultadoPipeline {
  interface T { ifIni: number; idIni: number; idFim: number; ex: number; mem: number; wb: number }
  const t: T[] = [];
  const linhas: LinhaPipeline[] = [];
  let atrasoFetch = 0; // ciclos extras antes do próximo IF, por causa de um desvio

  programa.forEach((ins, i) => {
    const anterior = t[i - 1];
    const ifIni = (anterior ? anterior.ifIni + 1 : 1) + atrasoFetch;
    const fetchAtrasado = atrasoFetch;
    atrasoFetch = 0;
    let idIni = Math.max(ifIni + 1, anterior ? anterior.idFim + 1 : 0);
    // dependências de dados: o último instrução anterior que escreve cada registrador lido
    let idFim = idIni;
    let dependeDe: number | null = null;
    for (const r of ins.le) {
      for (let j = i - 1; j >= 0; j--) {
        if (programa[j].escreve === r) {
          const p = t[j];
          const minimo = op.forwarding ? (programa[j].carga ? p.mem : 0) : p.wb;
          if (minimo > idFim) { idFim = minimo; dependeDe = j; }
          break;
        }
      }
    }
    const ex = idFim + 1;
    t.push({ ifIni, idIni, idFim, ex, mem: ex + 1, wb: ex + 2 });

    // desvio: a próxima instrução só é buscada de verdade depois do EX do desvio
    let penalidade = 0;
    if (ins.desvio) {
      // o próximo IF normal seria em ifIni + 1; o correto é em ex + 1
      penalidade = op.desvio === 'parar' || ins.tomado ? ex + 1 - (ifIni + 1) : 0;
      atrasoFetch = penalidade;
    }

    const fim = ex + 2;
    const ciclos: (Celula | undefined)[] = Array(fim).fill(undefined);
    // espera pelo fetch atrasado (flush ou parada)
    for (let c = ifIni - fetchAtrasado; c < ifIni; c++) ciclos[c - 1] = op.desvio === 'parar' ? 'espera' : 'flush';
    ciclos[ifIni - 1] = 'IF';
    for (let c = ifIni + 1; c < idIni; c++) ciclos[c - 1] = 'espera'; // fica no IF esperando a vaga do ID
    ciclos[idIni - 1] = 'ID';
    for (let c = idIni + 1; c <= idFim; c++) ciclos[c - 1] = 'espera';
    ciclos[ex - 1] = 'EX';
    ciclos[ex] = 'MEM';
    ciclos[ex + 1] = 'WB';
    linhas.push({ instrucao: ins, ciclos, bolhasDados: idFim - idIni, bolhasControle: fetchAtrasado, dependeDe: idFim > idIni ? dependeDe : null });
  });

  const totalCiclos = t.length ? t[t.length - 1].wb : 0;
  // as bolhas de dados da instrução seguinte também contam quando a anterior parou: o que importa é o total
  const bolhasControle = linhas.reduce((s, l) => s + l.bolhasControle, 0);
  const K = ESTAGIOS.length;
  const ciclosIdeais = K + programa.length - 1;
  const bolhasDados = totalCiclos - ciclosIdeais - bolhasControle;
  return {
    linhas, totalCiclos, ciclosIdeais, ciclosSemPipeline: K * programa.length,
    bolhasDados, bolhasControle,
    cpi: totalCiclos / programa.length,
    ganho: (K * programa.length) / totalCiclos,
  };
}

// ───────────── fórmulas da aula ─────────────

/** Tempo com pipeline: (K + M − 1) × t. */
export const tempoPipeline = (k: number, m: number, t: number): number => (k + m - 1) * t;
/** Tempo sem pipeline: K × M × t. */
export const tempoSemPipeline = (k: number, m: number, t: number): number => k * m * t;

/** Tempo de execução com vários núcleos (lei de Amdahl): parte sequencial + parte paralela dividida pelos núcleos. */
export const tempoMulticore = (trabalho: number, nucleos: number, paralelizavel: number): number =>
  trabalho * (1 - paralelizavel) + (trabalho * paralelizavel) / nucleos;

export interface ExemploPipeline { id: string; nome: string; descricao: string; programa: string; opcoes?: Partial<OpcoesPipeline> }

export const EXEMPLOS_PIPELINE: ExemploPipeline[] = [
  {
    id: 'sem-hazard', nome: 'Sem dependências',
    descricao: 'Instruções independentes: o pipeline funciona sem parar. Ciclos = K + M − 1.',
    programa: 'ADD R1,R2,R3\nSUB R4,R5,R6\nAND R7,R8,R9\nOR R10,R11,R12\nADD R13,R14,R15',
  },
  {
    id: 'dados', nome: 'Hazard de dados (I2 depende de I1)',
    descricao: 'A segunda instrução lê o R1 que a primeira ainda não escreveu. Ligue e desligue o forwarding.',
    programa: 'ADD R1,R2,R3\nADD R4,R1,R5\nSUB R6,R4,R2\nOR R7,R8,R9',
  },
  {
    id: 'load-use', nome: 'Load-use (LW seguido de uso)',
    descricao: 'Mesmo com forwarding, o dado do LW só existe depois do MEM: sobra 1 bolha.',
    programa: 'LW R1,0(R2)\nADD R3,R1,R4\nSUB R5,R3,R6\nSW R5,4(R2)',
  },
  {
    id: 'desvio', nome: 'Hazard de controle (desvio tomado)',
    descricao: 'O BEQ é tomado (a lista mostra só as instruções que de fato executam). Quem apostou em "não tomado" perde 2 ciclos com o flush.',
    programa: 'ADDI R1,R0,3\nBEQ R1,R1,FIM tomado\nADD R8,R9,R10\nSUB R11,R12,R13',
  },
];
