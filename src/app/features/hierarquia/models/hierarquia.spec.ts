import { GERACOES_DDR, NIVEIS_PADRAO, bitsParaEnderecar, capacidade, formatarBytes, larguraBandaMBs, tempoMedioHierarquia, tempoTransferencia, transferenciasDDR, validarCapacidade, validarNiveis } from './hierarquia';

describe('hierarquia de memória', () => {
  it('2K células de 16 bits = 4096 bytes', () => {
    const c = capacidade(11, 16);
    expect(c.celulas).toBe(2048);
    expect(c.bits).toBe(32768);
    expect(c.bytes).toBe(4096);
  });

  it('endereço de 32 bits com células de 1 byte = 4 GiB', () => {
    expect(capacidade(32, 8).bytes).toBe(2 ** 32);
    expect(formatarBytes(2 ** 32)).toBe('4 GiB');
  });

  it('bits para endereçar', () => {
    expect(bitsParaEnderecar(65536)).toBe(16);
    expect(bitsParaEnderecar(1000)).toBe(10);
    expect(bitsParaEnderecar(1)).toBe(0);
  });

  it('formata bytes', () => {
    expect(formatarBytes(512)).toBe('512 B');
    expect(formatarBytes(1536)).toBe('1,5 KiB');
    expect(formatarBytes(4096)).toBe('4 KiB');
  });

  it('valida capacidade', () => {
    expect(validarCapacidade(11, 16)).toBe('');
    expect(validarCapacidade(0, 16)).not.toBe('');
    expect(validarCapacidade(11, 1.5)).not.toBe('');
  });

  it('tempo de transferência do material', () => {
    expect(tempoTransferencia(0.02, 600e6, 500e6)).toBeCloseTo(1.22, 10);
    expect(tempoTransferencia(0.01, 500e6, 1e9)).toBeCloseTo(0.51, 10);
  });

  it('tempo médio multinível', () => {
    const r = tempoMedioHierarquia(NIVEIS_PADRAO);
    // 1 + 0,05 × (60 + 0,001 × 100000) = 9 ns
    expect(r.tempoMedio).toBeCloseTo(9, 10);
    expect(r.niveis[0]?.resolvidos).toBeCloseTo(0.95, 10);
    expect(r.niveis.reduce((a, n) => a + n.resolvidos, 0)).toBeCloseTo(1, 10);
    expect(r.tempoSemHierarquia).toBe(100000);
  });

  it('uma cache com 90% de acerto, 2 ns e 100 ns de penalidade', () => {
    const r = tempoMedioHierarquia([{ nome: 'Cache', tempo: 2, acerto: 0.9 }, { nome: 'RAM', tempo: 100, acerto: 1 }]);
    expect(r.tempoMedio).toBeCloseTo(12, 10);
  });

  it('valida níveis', () => {
    expect(validarNiveis(NIVEIS_PADRAO)).toBe('');
    expect(validarNiveis([{ nome: 'X', tempo: 1, acerto: 1.5 }])).not.toBe('');
  });

  it('largura de banda da DDR', () => {
    expect(transferenciasDDR(200)).toBe(400);
    expect(larguraBandaMBs(400)).toBe(3200);
    expect(larguraBandaMBs(GERACOES_DDR[2]!.mts)).toBe(12800);
  });
});
