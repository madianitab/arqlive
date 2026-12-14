/**
 * Somadores: meio somador, somador completo e somador ripple-carry (vai-um em cascata).
 * Lógica pura (sem Angular). Os vetores de bits são guardados do menos significativo (índice 0)
 * para o mais significativo; a tela mostra do mais significativo para o menos.
 */
import { Bit } from './portas';

export type TipoSomador = 'meio' | 'completo' | 'ripple2' | 'ripple4';

export const SOMADORES: { tipo: TipoSomador; nome: string; bits: number; descricao: string }[] = [
  { tipo: 'meio', nome: 'Meio somador', bits: 1, descricao: 'Soma dois bits. Não recebe vai-um.' },
  { tipo: 'completo', nome: 'Somador completo', bits: 1, descricao: 'Soma dois bits e o vai-um que veio da coluna anterior.' },
  { tipo: 'ripple2', nome: 'Somador de 2 bits', bits: 2, descricao: 'Um meio somador e um somador completo, em cascata.' },
  { tipo: 'ripple4', nome: 'Somador de 4 bits', bits: 4, descricao: 'Um meio somador e três somadores completos, em cascata.' },
];

/** Expressões das portas. Em ambos, a entrada de vai-um (Cin) é a variável C. */
export const EXPRESSOES_SOMADOR = {
  meio: { soma: 'A ^ B', vaiUm: 'A & B' },
  completo: { soma: 'A ^ B ^ C', vaiUm: '(A & B) | (C & (A ^ B))' },
} as const;

export interface Estagio {
  /** Posição do bit (0 = menos significativo). */
  posicao: number;
  a: Bit; b: Bit; cin: Bit;
  soma: Bit; cout: Bit;
}

export const meioSomador = (a: Bit, b: Bit): { soma: Bit; vaiUm: Bit } =>
  ({ soma: (a ^ b) as Bit, vaiUm: (a & b) as Bit });

export function somadorCompleto(a: Bit, b: Bit, cin: Bit): { soma: Bit; vaiUm: Bit } {
  const total = a + b + cin;
  return { soma: (total % 2) as Bit, vaiUm: (total >= 2 ? 1 : 0) as Bit };
}

/** Soma em cascata; `cin` é o vai-um que entra no bit menos significativo. */
export function somar(a: Bit[], b: Bit[], cin: Bit = 0): { estagios: Estagio[]; soma: Bit[]; vaiUm: Bit } {
  const estagios: Estagio[] = [];
  let carry: Bit = cin;
  for (let i = 0; i < a.length; i++) {
    const r = somadorCompleto(a[i], b[i], carry);
    estagios.push({ posicao: i, a: a[i], b: b[i], cin: carry, soma: r.soma, cout: r.vaiUm });
    carry = r.vaiUm;
  }
  return { estagios, soma: estagios.map(e => e.soma), vaiUm: carry };
}

/** Valor sem sinal de um vetor de bits (índice 0 = menos significativo). */
export const bitsParaNumero = (bits: Bit[]): number => bits.reduce<number>((t, b, i) => t + b * 2 ** i, 0);

/** Vetor de bits (índice 0 = menos significativo) com a largura pedida. */
export const numeroParaBits = (n: number, largura: number): Bit[] =>
  Array.from({ length: largura }, (_, i) => (Math.floor(n / 2 ** i) % 2) as Bit);

/** Texto do vetor do mais para o menos significativo, ex.: [1,0,1,0] → "0101". */
export const textoBits = (bits: Bit[]): string => [...bits].reverse().join('');
