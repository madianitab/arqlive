import { CONFIG_HW, compararCpuGpu, divergenciaWarp, indiceGlobal, lancarKernel, somaVetores, utilizacao, validarLancamento, warpsParaEsconder } from './gpu';

describe('GPU e CUDA', () => {
  it('índice global', () => {
    expect(indiceGlobal(2, 4, 3)).toBe(11);
  });

  it('lançamento: 10 elementos em blocos de 4 → 3 blocos, 2 threads ociosas', () => {
    const l = lancarKernel(10, 4);
    expect(l.blocos).toBe(3);
    expect(l.threadsTotais).toBe(12);
    expect(l.ociosas).toBe(2);
    expect(l.threads.filter(t => t.ativa).length).toBe(10);
    expect(l.threads[11]).toEqual({ bloco: 2, local: 3, global: 11, warp: 0, ativa: false });
  });

  it('blocos de 64 threads têm 2 warps', () => {
    const l = lancarKernel(100, 64);
    expect(l.warpsPorBloco).toBe(2);
    expect(l.warpsTotais).toBe(4);
    expect(l.threads[40]?.warp).toBe(1);
  });

  it('soma de vetores do material', () => {
    expect(somaVetores([10, 20, 30, 40, 50, 60], [1, 2, 3, 4, 5, 6], 4)).toEqual([11, 22, 33, 44, 55, 66]);
  });

  it('validação', () => {
    expect(validarLancamento(10, 4)).toBe('');
    expect(validarLancamento(0, 4)).not.toBe('');
    expect(validarLancamento(10, 200)).not.toBe('');
  });

  it('divergência: caminhos diferentes no warp dobram os passos', () => {
    expect(divergenciaWarp('todas').passos).toBe(1);
    expect(divergenciaWarp('todas').eficiencia).toBe(1);
    const par = divergenciaWarp('par');
    expect(par.passos).toBe(2);
    expect(par.eficiencia).toBe(0.5);
    expect(divergenciaWarp('primeiras', 32).passos).toBe(1);
    expect(divergenciaWarp('primeiras', 0).passos).toBe(1);
  });

  it('poucos dados: a CPU vence; muitos: a GPU vence', () => {
    expect(compararCpuGpu(5, 20).vencedor).toBe('CPU');
    expect(compararCpuGpu(10_000_000, 20).vencedor).toBe('GPU');
    const t = compararCpuGpu(10_000_000, 20);
    expect(t.cpu).toBe(Math.ceil(10_000_000 / CONFIG_HW.nucleosCPU) * 20);
    expect(t.gpu).toBe(t.gpuLancamento + t.gpuComputo + t.gpuTransferencia);
  });

  it('latência: warps suficientes escondem a espera da memória', () => {
    expect(utilizacao(1, 10, 30)).toBe(0.25);
    expect(utilizacao(2, 10, 30)).toBe(0.5);
    expect(utilizacao(8, 10, 30)).toBe(1);
    expect(warpsParaEsconder(10, 30)).toBe(4);
  });
});
