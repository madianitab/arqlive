/**
 * GPU e CUDA: hierarquia grid → bloco → thread → warp, divergência, CPU × GPU e latência.
 */

export const TAMANHO_WARP = 32;

export interface ThreadCuda {
  /** blockIdx.x e threadIdx.x. */
  bloco: number;
  local: number;
  /** blockIdx.x * blockDim.x + threadIdx.x */
  global: number;
  /** Warp dentro do bloco (threadIdx.x / 32). */
  warp: number;
  /** false quando global >= n: a thread existe, mas o if (i < n) a deixa sem trabalho. */
  ativa: boolean;
}

export interface Lancamento {
  n: number;
  threadsPorBloco: number;
  blocos: number;
  threadsTotais: number;
  ociosas: number;
  warpsPorBloco: number;
  warpsTotais: number;
  threads: ThreadCuda[];
}

export function indiceGlobal(blockIdx: number, blockDim: number, threadIdx: number): number {
  return blockIdx * blockDim + threadIdx;
}

export function validarLancamento(n: number, tpb: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 256) return 'Use de 1 a 256 elementos.';
  if (!Number.isInteger(tpb) || tpb < 1 || tpb > 128) return 'Use de 1 a 128 threads por bloco.';
  return '';
}

/** Lança <<<blocos, tpb>>> com blocos = ceil(n / tpb). */
export function lancarKernel(n: number, tpb: number): Lancamento {
  const blocos = Math.ceil(n / tpb);
  const threads: ThreadCuda[] = [];
  for (let b = 0; b < blocos; b++) {
    for (let t = 0; t < tpb; t++) {
      const g = indiceGlobal(b, tpb, t);
      threads.push({ bloco: b, local: t, global: g, warp: Math.floor(t / TAMANHO_WARP), ativa: g < n });
    }
  }
  const warpsPorBloco = Math.ceil(tpb / TAMANHO_WARP);
  return { n, threadsPorBloco: tpb, blocos, threadsTotais: blocos * tpb, ociosas: blocos * tpb - n, warpsPorBloco, warpsTotais: blocos * warpsPorBloco, threads };
}

/** Kernel soma(): cada thread ativa calcula C[i] = A[i] + B[i]. */
export function somaVetores(a: number[], b: number[], tpb: number): number[] {
  const n = a.length;
  const c = new Array<number>(n).fill(0);
  for (const t of lancarKernel(n, tpb).threads) if (t.ativa) c[t.global] = (a[t.global] ?? 0) + (b[t.global] ?? 0);
  return c;
}

// ───────────── divergência ─────────────

export type CondicaoDivergencia = 'todas' | 'par' | 'primeiras';

export interface ResultadoWarp {
  /** Caminho de cada uma das 32 threads: 'A' ou 'B'. */
  caminhos: ('A' | 'B')[];
  /** Passos que o warp gasta: um por caminho distinto. */
  passos: number;
  /** Fração das posições de thread que fizeram trabalho útil nos passos gastos. */
  eficiencia: number;
}

/** `limite`: só para 'primeiras' (as primeiras `limite` threads vão por A). */
export function divergenciaWarp(condicao: CondicaoDivergencia, limite = 16): ResultadoWarp {
  const caminhos: ('A' | 'B')[] = Array.from({ length: TAMANHO_WARP }, (_, i) =>
    condicao === 'todas' ? 'A' : condicao === 'par' ? (i % 2 === 0 ? 'A' : 'B') : (i < limite ? 'A' : 'B'));
  const passos = new Set(caminhos).size;
  return { caminhos, passos, eficiencia: TAMANHO_WARP / (passos * TAMANHO_WARP) };
}

// ───────────── CPU × GPU ─────────────

export interface ParametrosDesempenho {
  /** Elementos a processar (todos independentes). */
  n: number;
  /** Operações por elemento. */
  ops: number;
}

export const CONFIG_HW = {
  nucleosCPU: 8, nsOpCPU: 1,
  unidadesGPU: 2048, nsOpGPU: 2,
  /** Custo fixo de lançar o kernel e sincronizar (ns). */
  lancamentoNs: 10000,
  /** Transferência ida e volta por elemento, em décimos de ns (2 = 0,2 ns por elemento). */
  decimosNsTransf: 2,
};

export interface TemposDesempenho {
  cpu: number;
  gpuComputo: number;
  gpuTransferencia: number;
  gpuLancamento: number;
  gpu: number;
  vencedor: 'CPU' | 'GPU';
  ganho: number;
}

/** Tempos em ns. */
export function compararCpuGpu(n: number, ops: number): TemposDesempenho {
  const h = CONFIG_HW;
  const cpu = Math.ceil(n / h.nucleosCPU) * ops * h.nsOpCPU;
  const gpuComputo = Math.ceil(n / h.unidadesGPU) * ops * h.nsOpGPU;
  const gpuTransferencia = (n * h.decimosNsTransf) / 10;
  const gpu = h.lancamentoNs + gpuComputo + gpuTransferencia;
  const vencedor = gpu < cpu ? 'GPU' : 'CPU';
  return { cpu, gpuComputo, gpuTransferencia, gpuLancamento: h.lancamentoNs, gpu, vencedor, ganho: vencedor === 'GPU' ? cpu / gpu : gpu / cpu };
}

// ───────────── escondendo a latência ─────────────

/**
 * Cada warp calcula `calculo` ciclos e espera `memoria` ciclos pelo dado. Com W warps alternando,
 * a unidade de execução fica ocupada min(1, W · calculo / (calculo + memoria)) do tempo.
 */
export function utilizacao(warps: number, calculo: number, memoria: number): number {
  return Math.min(1, (warps * calculo) / (calculo + memoria));
}

/** Menor número de warps que mantém a unidade 100% ocupada. */
export function warpsParaEsconder(calculo: number, memoria: number): number {
  return Math.ceil((calculo + memoria) / calculo);
}
