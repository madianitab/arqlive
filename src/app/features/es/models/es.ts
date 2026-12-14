/**
 * Entrada e saída: os três métodos de transferência (programada, por interrupção e DMA)
 * e o quadro da transmissão serial assíncrona.
 */

export type MetodoES = 'programada' | 'interrupcao' | 'dma';
export type TipoSegmento = 'util' | 'espera' | 'es' | 'interrupcao' | 'roubo' | 'setup';
/** DMA: controlador separado (2 usos do barramento por palavra) ou integrado / barramento de E/S (1 uso). */
export type ConfigDMA = 'separado' | 'integrado' | 'barramento-es';

export interface Segmento { tipo: TipoSegmento; ciclos: number }

export interface ParametrosES {
  /** Palavras a transferir. */
  palavras: number;
  /** Ciclos que o dispositivo leva para preparar cada palavra. */
  latencia: number;
  /** Ciclos gastos para atender uma interrupção (salvar contexto, executar a rotina, voltar). */
  custoInterrupcao: number;
  /** Ciclos que a UCP gasta programando o controlador de DMA. */
  setupDMA: number;
  dma: ConfigDMA;
}

export interface ResultadoMetodo {
  metodo: MetodoES;
  nome: string;
  segmentos: Segmento[];
  /** Ciclos até a transferência terminar. */
  total: number;
  /** Ciclos em que a UCP ficou livre para o programa. */
  cpuUtil: number;
  /** Ciclos da UCP gastos com a E/S (espera, comando, interrupção, transferência, roubo, setup). */
  cpuOcupada: number;
  /** Fração do tempo total em que a UCP trabalhou no programa (0 a 1). */
  fracaoUtil: number;
}

export const NOMES_METODO: Record<MetodoES, string> = {
  programada: 'E/S programada (polling)',
  interrupcao: 'Por interrupção',
  dma: 'DMA',
};

export const PADRAO_ES: ParametrosES = { palavras: 4, latencia: 20, custoInterrupcao: 10, setupDMA: 12, dma: 'integrado' };

/** Quantos ciclos a UCP fica suspensa por palavra transferida por DMA. */
export function roubosPorPalavra(dma: ConfigDMA): number {
  return dma === 'separado' ? 2 : 1;
}

export function validarES(p: ParametrosES): string {
  if (!Number.isInteger(p.palavras) || p.palavras < 1 || p.palavras > 16) return 'Use de 1 a 16 palavras.';
  if (!Number.isInteger(p.latencia) || p.latencia < 1 || p.latencia > 100) return 'A latência vai de 1 a 100 ciclos.';
  if (!Number.isInteger(p.custoInterrupcao) || p.custoInterrupcao < 0 || p.custoInterrupcao > 100) return 'O custo da interrupção vai de 0 a 100 ciclos.';
  if (!Number.isInteger(p.setupDMA) || p.setupDMA < 0 || p.setupDMA > 100) return 'A preparação do DMA vai de 0 a 100 ciclos.';
  return '';
}

function juntar(segs: Segmento[]): Segmento[] {
  const saida: Segmento[] = [];
  for (const s of segs) {
    if (s.ciclos <= 0) continue;
    const ult = saida[saida.length - 1];
    if (ult && ult.tipo === s.tipo) ult.ciclos += s.ciclos;
    else saida.push({ ...s });
  }
  return saida;
}

function resumir(metodo: MetodoES, segmentos: Segmento[]): ResultadoMetodo {
  const segs = juntar(segmentos);
  const total = segs.reduce((a, s) => a + s.ciclos, 0);
  const cpuUtil = segs.filter(s => s.tipo === 'util').reduce((a, s) => a + s.ciclos, 0);
  return { metodo, nome: NOMES_METODO[metodo], segmentos: segs, total, cpuUtil, cpuOcupada: total - cpuUtil, fracaoUtil: total ? cpuUtil / total : 0 };
}

/**
 * Cada palavra custa: (programada) espera ativa pelo dispositivo + 1 ciclo de transferência;
 * (interrupção) 1 ciclo de comando, o dispositivo trabalha enquanto a UCP executa o programa,
 * atendimento da interrupção e 1 ciclo de transferência; (DMA) o dispositivo trabalha com a UCP livre e
 * o controlador rouba 1 (ou 2) ciclo(s) de barramento. O DMA ainda paga a preparação e uma interrupção no fim.
 */
export function simularES(p: ParametrosES): ResultadoMetodo[] {
  const prog: Segmento[] = [];
  const intr: Segmento[] = [];
  const dma: Segmento[] = [{ tipo: 'setup', ciclos: p.setupDMA }];
  for (let i = 0; i < p.palavras; i++) {
    prog.push({ tipo: 'espera', ciclos: p.latencia }, { tipo: 'es', ciclos: 1 });
    intr.push({ tipo: 'es', ciclos: 1 }, { tipo: 'util', ciclos: p.latencia }, { tipo: 'interrupcao', ciclos: p.custoInterrupcao }, { tipo: 'es', ciclos: 1 });
    dma.push({ tipo: 'util', ciclos: p.latencia }, { tipo: 'roubo', ciclos: roubosPorPalavra(p.dma) });
  }
  dma.push({ tipo: 'interrupcao', ciclos: p.custoInterrupcao });
  return [resumir('programada', prog), resumir('interrupcao', intr), resumir('dma', dma)];
}

/** Estado de espera do telefone de cada método (analogia da aula). */
export const ANALOGIAS: Record<MetodoES, string> = {
  programada: 'Telefone sem campainha: a funcionária verifica de tempos em tempos se alguém quer falar.',
  interrupcao: 'Telefone com campainha: ela só para o trabalho quando o telefone toca.',
  dma: 'Telefone com campainha e secretária eletrônica: o recado fica gravado e ela o ouve quando lhe convém.',
};

// ───────────── transmissão serial assíncrona ─────────────

export interface QuadroSerial {
  bits: number[];
  /** Rótulo de cada bit: início, dado ou parada. */
  papeis: ('inicio' | 'dado' | 'parada')[];
  /** Fração dos bits do quadro que carregam dado. */
  eficiencia: number;
}

/** Byte (0 a 255) vira um quadro: 1 bit de início (0), 8 bits de dado (menos significativo primeiro) e bits de parada (1). */
export function quadroAssincrono(byte: number, bitsParada = 2): QuadroSerial {
  if (!Number.isInteger(byte) || byte < 0 || byte > 255) throw new Error('O byte vai de 0 a 255.');
  if (bitsParada !== 1 && bitsParada !== 2) throw new Error('Use 1 ou 2 bits de parada.');
  const dado = Array.from({ length: 8 }, (_, i) => (byte >> i) & 1);
  const bits = [0, ...dado, ...Array<number>(bitsParada).fill(1)];
  const papeis: QuadroSerial['papeis'] = ['inicio', ...Array<'dado'>(8).fill('dado'), ...Array<'parada'>(bitsParada).fill('parada')];
  return { bits, papeis, eficiencia: 8 / bits.length };
}

/** Lê o byte de volta de um quadro (o receptor). */
export function lerQuadro(bits: number[]): number {
  let v = 0;
  for (let i = 0; i < 8; i++) v |= (bits[1 + i] ?? 0) << i;
  return v;
}

/** Tempo, em ms, para enviar n bytes a certa velocidade (bits por segundo = baud). */
export function tempoSerialMs(bytes: number, bitsPorQuadro: number, bps: number): number {
  return (bytes * bitsPorQuadro / bps) * 1000;
}
