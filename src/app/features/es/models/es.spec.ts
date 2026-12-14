import { PADRAO_ES, lerQuadro, quadroAssincrono, simularES, tempoSerialMs, validarES } from './es';

describe('E/S', () => {
  const por = (p = PADRAO_ES) => Object.fromEntries(simularES(p).map(r => [r.metodo, r]));

  it('programada: UCP nunca fica livre', () => {
    const r = por()['programada']!;
    expect(r.total).toBe(4 * 21);
    expect(r.cpuUtil).toBe(0);
  });

  it('interrupção: a UCP trabalha durante a latência, mas paga uma interrupção por palavra', () => {
    const r = por()['interrupcao']!;
    expect(r.total).toBe(4 * (1 + 20 + 10 + 1));
    expect(r.cpuUtil).toBe(80);
  });

  it('DMA: preparação + roubo de ciclo por palavra + uma interrupção no fim', () => {
    const r = por()['dma']!;
    expect(r.total).toBe(12 + 4 * 21 + 10);
    expect(r.cpuUtil).toBe(80);
    const separado = por({ ...PADRAO_ES, dma: 'separado' })['dma']!;
    expect(separado.total).toBe(r.total + 4);
  });

  it('com muitas palavras o DMA deixa a UCP mais livre que a interrupção', () => {
    const r = por({ ...PADRAO_ES, palavras: 16 });
    expect(r['dma']!.fracaoUtil).toBeGreaterThan(r['interrupcao']!.fracaoUtil);
  });

  it('valida os parâmetros', () => {
    expect(validarES(PADRAO_ES)).toBe('');
    expect(validarES({ ...PADRAO_ES, palavras: 0 })).not.toBe('');
    expect(validarES({ ...PADRAO_ES, latencia: 1.5 })).not.toBe('');
  });

  it('quadro assíncrono: início 0, dado, paradas 1', () => {
    const q = quadroAssincrono(0b01000001, 2);
    expect(q.bits).toEqual([0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1]);
    expect(q.eficiencia).toBeCloseTo(8 / 11);
    expect(lerQuadro(q.bits)).toBe(65);
    expect(() => quadroAssincrono(256)).toThrow();
  });

  it('tempo serial', () => {
    expect(tempoSerialMs(100, 11, 9600)).toBeCloseTo(114.583, 2);
  });
});
