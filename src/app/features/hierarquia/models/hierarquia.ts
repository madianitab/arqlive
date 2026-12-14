/**
 * Hierarquia de memória: endereçamento e capacidade, tempo de transferência (acesso não aleatório),
 * tempo médio de acesso em vários níveis e largura de banda da DDR.
 */

// ───────────── capacidade ─────────────

export interface Capacidade {
  /** 2^bitsEndereco células endereçáveis. */
  celulas: number;
  bitsPorCelula: number;
  /** T = M × N, em bits. */
  bits: number;
  bytes: number;
}

export function capacidade(bitsEndereco: number, bitsPorCelula: number): Capacidade {
  const celulas = 2 ** bitsEndereco;
  const bits = celulas * bitsPorCelula;
  return { celulas, bitsPorCelula, bits, bytes: bits / 8 };
}

export function validarCapacidade(bitsEndereco: number, bitsPorCelula: number): string {
  if (!Number.isInteger(bitsEndereco) || bitsEndereco < 1 || bitsEndereco > 48) return 'Os bits de endereço vão de 1 a 48.';
  if (!Number.isInteger(bitsPorCelula) || bitsPorCelula < 1 || bitsPorCelula > 512) return 'A célula tem de 1 a 512 bits.';
  return '';
}

/** Quantos bits de endereço são necessários para `celulas` posições. */
export function bitsParaEnderecar(celulas: number): number {
  return celulas <= 1 ? 0 : Math.ceil(Math.log2(celulas));
}

const UNIDADES = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];

/** 4096 → "4 KiB"; 1536 → "1,5 KiB". */
export function formatarBytes(bytes: number): string {
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < UNIDADES.length - 1) { v /= 1024; i++; }
  const texto = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
  return `${texto} ${UNIDADES[i]}`;
}

// ───────────── acesso não aleatório ─────────────

/** TN = TA + N / R (segundos; N em bits e R em bits por segundo). */
export function tempoTransferencia(tempoAcesso: number, bits: number, taxa: number): number {
  return tempoAcesso + bits / taxa;
}

// ───────────── tempo médio multinível ─────────────

export interface NivelMemoria {
  nome: string;
  /** Tempo para consultar este nível (ns). */
  tempo: number;
  /** Fração dos acessos que chegam a este nível e são resolvidos nele (0 a 1). O último nível sempre resolve. */
  acerto: number;
}

export interface ResultadoNivel {
  nome: string;
  tempo: number;
  /** Fração de TODOS os acessos que chegam a este nível. */
  chegam: number;
  /** Fração de TODOS os acessos resolvidos neste nível. */
  resolvidos: number;
}

export interface ResultadoHierarquia {
  niveis: ResultadoNivel[];
  /** tempo médio = t1 + falha1 × (t2 + falha2 × (t3 + ...)) */
  tempoMedio: number;
  /** Tempo se todo acesso fosse direto ao último nível. */
  tempoSemHierarquia: number;
}

export const NIVEIS_PADRAO: NivelMemoria[] = [
  { nome: 'Cache', tempo: 1, acerto: 0.95 },
  { nome: 'Memória principal', tempo: 60, acerto: 0.999 },
  { nome: 'SSD', tempo: 100_000, acerto: 1 },
];

export function validarNiveis(niveis: NivelMemoria[]): string {
  for (const n of niveis) {
    if (!(n.tempo >= 0) || !Number.isFinite(n.tempo)) return `Tempo inválido em ${n.nome}.`;
    if (!(n.acerto >= 0 && n.acerto <= 1)) return `A taxa de acerto de ${n.nome} vai de 0 a 100%.`;
  }
  return '';
}

export function tempoMedioHierarquia(niveis: NivelMemoria[]): ResultadoHierarquia {
  const res: ResultadoNivel[] = [];
  let chegam = 1;
  let tempoMedio = 0;
  niveis.forEach((n, i) => {
    const ultimo = i === niveis.length - 1;
    const acerto = ultimo ? 1 : n.acerto;
    tempoMedio += chegam * n.tempo;
    res.push({ nome: n.nome, tempo: n.tempo, chegam, resolvidos: chegam * acerto });
    chegam *= 1 - acerto;
  });
  const ult = niveis[niveis.length - 1];
  return { niveis: res, tempoMedio, tempoSemHierarquia: ult ? ult.tempo : 0 };
}

// ───────────── DDR ─────────────

/** A DDR transfere na subida e na descida do clock: MT/s = 2 × MHz. */
export const transferenciasDDR = (clockMHz: number): number => 2 * clockMHz;

/** Largura de banda em MB/s: transferências por segundo × bytes por transferência (barramento de 64 bits = 8 bytes). */
export const larguraBandaMBs = (mts: number, bytesPorTransferencia = 8): number => mts * bytesPorTransferencia;

export interface GeracaoDDR { nome: string; ano: string; tensao: string; mts: number }

export const GERACOES_DDR: GeracaoDDR[] = [
  { nome: 'DDR-400', ano: '1998', tensao: '2,5 V', mts: 400 },
  { nome: 'DDR2-1066', ano: '2003', tensao: '1,8 V', mts: 1066 },
  { nome: 'DDR3-1600', ano: '2007', tensao: '1,5 V', mts: 1600 },
  { nome: 'DDR4-3200', ano: '2014', tensao: '1,2 V', mts: 3200 },
];
