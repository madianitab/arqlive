import { ErroPipeline, EXEMPLOS_PIPELINE, lerInstrucao, lerPrograma, simularPipeline, tempoMulticore, tempoPipeline, tempoSemPipeline } from './pipeline';

const rodar = (texto: string, forwarding: boolean, desvio: 'parar' | 'nao-tomado' = 'nao-tomado') =>
  simularPipeline(lerPrograma(texto), { forwarding, desvio });

describe('pipeline', () => {
  it('lê as instruções', () => {
    expect(lerInstrucao('ADD R1,R2,R3', 1)).toEqual(jasmine.objectContaining({ escreve: 'R1', le: ['R2', 'R3'] }));
    expect(lerInstrucao('lw r1, 8(r2)', 1)).toEqual(jasmine.objectContaining({ carga: true, escreve: 'R1', le: ['R2'] }));
    expect(lerInstrucao('SW R1,0(R2)', 1)).toEqual(jasmine.objectContaining({ escreve: null, le: ['R1', 'R2'] }));
    expect(lerInstrucao('BEQ R1,R2,FIM tomado', 1)).toEqual(jasmine.objectContaining({ desvio: true, tomado: true }));
    expect(() => lerInstrucao('FOO R1', 1)).toThrowError(ErroPipeline);
    expect(() => lerInstrucao('ADD R1,R2', 1)).toThrowError(ErroPipeline);
    expect(() => lerPrograma('')).toThrowError(ErroPipeline);
  });

  it('sem dependências: K + M − 1 ciclos', () => {
    const r = rodar(EXEMPLOS_PIPELINE[0].programa, false);
    expect(r.totalCiclos).toBe(5 + 5 - 1);
    expect(r.bolhasDados).toBe(0);
    expect(r.cpi).toBeCloseTo(9 / 5);
  });

  it('hazard de dados sem forwarding: 2 bolhas por dependência imediata', () => {
    const r = rodar('ADD R1,R2,R3\nADD R4,R1,R5', false);
    expect(r.bolhasDados).toBe(2);
    expect(r.totalCiclos).toBe(5 + 2 - 1 + 2);
    expect(r.linhas[1].dependeDe).toBe(0);
  });

  it('com forwarding a dependência de ULA não custa nada', () => {
    const r = rodar('ADD R1,R2,R3\nADD R4,R1,R5\nSUB R6,R4,R2', true);
    expect(r.bolhasDados).toBe(0);
    expect(r.totalCiclos).toBe(5 + 3 - 1);
  });

  it('load-use: 1 bolha mesmo com forwarding', () => {
    const r = rodar('LW R1,0(R2)\nADD R3,R1,R4', true);
    expect(r.bolhasDados).toBe(1);
    expect(r.totalCiclos).toBe(5 + 2 - 1 + 1);
    // sem forwarding são 2
    expect(rodar('LW R1,0(R2)\nADD R3,R1,R4', false).bolhasDados).toBe(2);
  });

  it('uma instrução no meio da dependência não paga bolhas se já passou tempo suficiente', () => {
    const r = rodar('ADD R1,R2,R3\nSUB R6,R7,R8\nADD R4,R1,R5', false);
    expect(r.bolhasDados).toBe(1);
  });

  it('desvio tomado: 2 ciclos perdidos ao prever "não tomado" errado ou ao parar', () => {
    const tomado = 'ADDI R1,R0,3\nBEQ R1,R1,FIM tomado\nADD R8,R9,R10';
    expect(rodar(tomado, true, 'nao-tomado').bolhasControle).toBe(2);
    expect(rodar(tomado, true, 'parar').bolhasControle).toBe(2);
    expect(rodar(tomado, true, 'nao-tomado').totalCiclos).toBe(5 + 3 - 1 + 2);
  });

  it('desvio não tomado: prever "não tomado" não custa nada; parar custa 2', () => {
    const naoTomado = 'ADDI R1,R0,3\nBEQ R1,R2,FIM\nADD R8,R9,R10';
    expect(rodar(naoTomado, true, 'nao-tomado').bolhasControle).toBe(0);
    expect(rodar(naoTomado, true, 'parar').bolhasControle).toBe(2);
  });

  it('as células de cada instrução seguem IF ID EX MEM WB em ordem', () => {
    const r = rodar('ADD R1,R2,R3\nADD R4,R5,R6', true);
    const sequencia = (k: number) => r.linhas[k].ciclos.filter(c => c && c !== 'espera' && c !== 'flush');
    expect(sequencia(0)).toEqual(['IF', 'ID', 'EX', 'MEM', 'WB']);
    expect(r.linhas[1].ciclos[0]).toBeUndefined();
    expect(r.linhas[1].ciclos[1]).toBe('IF');
  });

  it('o resumo é coerente: total = ideal + bolhas', () => {
    for (const e of EXEMPLOS_PIPELINE) for (const f of [true, false]) {
      const r = rodar(e.programa, f);
      expect(r.totalCiclos).withContext(e.id).toBe(r.ciclosIdeais + r.bolhasDados + r.bolhasControle);
      expect(r.bolhasDados).toBeGreaterThanOrEqual(0);
    }
  });

  it('fórmulas da aula', () => {
    // lava-jato: 4 etapas, 5 carros, 15 min
    expect(tempoSemPipeline(4, 5, 15)).toBe(300);
    expect(tempoPipeline(4, 5, 15)).toBe(120);
    // 5 estágios, 1000 instruções, 2 ns
    expect(tempoPipeline(5, 1000, 2)).toBe(2008);
    expect(tempoSemPipeline(5, 1000, 2)).toBe(10000);
    // multicore: 95% paralelo em 16 núcleos
    expect(tempoMulticore(100, 16, 0.95)).toBeCloseTo(5 + 95 / 16);
    expect(tempoMulticore(100, 1, 0.3)).toBe(100);
  });
});
