/**
 * Circuitos combinacionais: multiplexadores, demultiplexador, decodificadores e conversor BCD → display de 7 segmentos.
 * Lógica pura (sem Angular). Cada bloco guarda as expressões das saídas; a tela as compila com o motor de portas.
 */
import { Bit, combinacoes } from './portas';
import { minimizar } from './simplificar';

export type TipoBloco = 'mux2' | 'mux4' | 'demux4' | 'dec24' | 'dec38' | 'bcd7';

export interface SaidaBloco { nome: string; expr: string }
export interface LinhaFuncao { condicao: string; resultado: string }

export interface Bloco {
  tipo: TipoBloco;
  nome: string;
  descricao: string;
  /** Entradas, na ordem em que aparecem na tela. */
  entradas: string[];
  saidas: SaidaBloco[];
  /** Tabela da função do bloco (compacta, no estilo dos livros). */
  funcao: LinhaFuncao[];
  /** Linha de `funcao` em vigor para os valores das entradas. */
  linha: (v: Record<string, Bit>) => number;
}

const n = (v: Record<string, Bit>, nomes: string[]): number => nomes.reduce((t, k) => t * 2 + (v[k] ?? 0), 0);
const bin = (x: number, largura: number) => x.toString(2).padStart(largura, '0');

/** Termo E que vale 1 quando as variáveis (da mais para a menos significativa) formam o número `x`. */
const termo = (vars: string[], x: number, extra: string[] = []): string =>
  [...extra, ...vars.map((nome, i) => ((x >> (vars.length - 1 - i)) & 1 ? nome : '!' + nome))].join(' & ');

const mux2: Bloco = {
  tipo: 'mux2', nome: 'Multiplexador 2:1',
  descricao: 'Escolhe uma entre 2 entradas de dados, conforme a entrada de seleção S.',
  entradas: ['I0', 'I1', 'S'],
  saidas: [{ nome: 'Y', expr: '(!S & I0) | (S & I1)' }],
  funcao: [{ condicao: 'S = 0', resultado: 'Y = I0' }, { condicao: 'S = 1', resultado: 'Y = I1' }],
  linha: v => v['S'] ?? 0,
};

const mux4: Bloco = {
  tipo: 'mux4', nome: 'Multiplexador 4:1',
  descricao: 'Escolhe uma entre 4 entradas de dados; S1 e S0 formam o número da entrada escolhida.',
  entradas: ['I0', 'I1', 'I2', 'I3', 'S1', 'S0'],
  saidas: [{ nome: 'Y', expr: [0, 1, 2, 3].map(i => `(${termo(['S1', 'S0'], i, [`I${i}`])})`).join(' | ') }],
  funcao: [0, 1, 2, 3].map(i => ({ condicao: `S1 S0 = ${bin(i, 2)}`, resultado: `Y = I${i}` })),
  linha: v => n(v, ['S1', 'S0']),
};

const demux4: Bloco = {
  tipo: 'demux4', nome: 'Demultiplexador 1:4',
  descricao: 'Leva a entrada D para uma das 4 saídas; S1 e S0 formam o número da saída escolhida.',
  entradas: ['D', 'S1', 'S0'],
  saidas: [0, 1, 2, 3].map(i => ({ nome: `Y${i}`, expr: termo(['S1', 'S0'], i, ['D']) })),
  funcao: [0, 1, 2, 3].map(i => ({ condicao: `S1 S0 = ${bin(i, 2)}`, resultado: `Y${i} = D, as outras = 0` })),
  linha: v => n(v, ['S1', 'S0']),
};

const dec = (bits: number): Bloco => {
  const vars = Array.from({ length: bits }, (_, i) => `A${bits - 1 - i}`);
  const saidas = 2 ** bits;
  return {
    tipo: bits === 2 ? 'dec24' : 'dec38', nome: `Decodificador ${bits}→${saidas}`,
    descricao: `Acende a única saída cujo número é o valor binário de ${vars.join(' ')}.`,
    entradas: vars,
    saidas: Array.from({ length: saidas }, (_, i) => ({ nome: `Y${i}`, expr: termo(vars, i) })),
    funcao: Array.from({ length: saidas }, (_, i) => ({ condicao: `${vars.join(' ')} = ${bin(i, bits)}`, resultado: `Y${i} = 1` })),
    linha: v => n(v, vars),
  };
};

// ───────────── display de 7 segmentos ─────────────

export const SEGMENTOS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'] as const;
export type Segmento = (typeof SEGMENTOS)[number];

/** Segmentos acesos em cada dígito (0 a 9), display de catodo comum (1 = aceso). */
export const DIGITOS_7SEG: Record<number, string> = {
  0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
};

/** Segmentos acesos para um valor BCD de 4 bits (0 a 15). Valores de 10 a 15 não são BCD: o display apaga. */
export const segmentosDoBcd = (valor: number): string => DIGITOS_7SEG[valor] ?? '';

const VARS_BCD = ['D3', 'D2', 'D1', 'D0'];
const bcd7: Bloco = {
  tipo: 'bcd7', nome: 'BCD → display de 7 segmentos',
  descricao: 'Converte um dígito BCD (0 a 9) nos segmentos acesos. Valores de 10 a 15 apagam o display.',
  entradas: VARS_BCD,
  saidas: SEGMENTOS.map(seg => ({
    nome: seg,
    expr: minimizar(VARS_BCD, combinacoes(4).map((_, i) => (segmentosDoBcd(i).includes(seg) ? 1 : 0) as Bit)),
  })),
  funcao: Array.from({ length: 16 }, (_, i) => ({
    condicao: `${bin(i, 4)} (${i})`,
    resultado: i <= 9 ? `acesos: ${segmentosDoBcd(i).split('').join(' ')}` : 'display apagado',
  })),
  linha: v => n(v, VARS_BCD),
};

export const BLOCOS: Bloco[] = [mux2, mux4, demux4, dec(2), dec(3), bcd7];
export const blocoDe = (t: TipoBloco): Bloco => BLOCOS.find(b => b.tipo === t)!;
