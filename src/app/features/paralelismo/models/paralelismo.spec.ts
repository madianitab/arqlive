import { ErroParalelismo, PROGRAMA_EXEMPLO, corrida, emitir, granularidade } from './paralelismo';

describe('paralelismo', () => {
  it('largura 1 emite uma instrução por ciclo', () => {
    expect(emitir(PROGRAMA_EXEMPLO, 1, 'em-ordem').total).toBe(8);
  });

  it('em ordem × fora de ordem × VLIW com largura 2', () => {
    const a = emitir(PROGRAMA_EXEMPLO, 2, 'em-ordem');
    const b = emitir(PROGRAMA_EXEMPLO, 2, 'fora-de-ordem');
    const v = emitir(PROGRAMA_EXEMPLO, 2, 'vliw');
    expect(b.total).toBeLessThanOrEqual(a.total);
    expect(v.total).toBe(b.total);
    expect(v.vagasVazias).toBe(v.total * 2 - 8);
    expect(b.ipc).toBeCloseTo(8 / b.total, 5);
  });

  it('o caminho crítico limita o ganho', () => {
    // cadeia LOAD → ADD → SUB → STORE tem 4 níveis: nem largura 8 faz em menos de 4 ciclos
    expect(emitir(PROGRAMA_EXEMPLO, 8, 'fora-de-ordem').total).toBeGreaterThanOrEqual(4);
    expect(emitir(PROGRAMA_EXEMPLO, 8, 'fora-de-ordem').total).toBe(4);
  });

  it('ciclo 1 de fora de ordem (largura 2) emite os dois LOAD seguintes', () => {
    const r = emitir(PROGRAMA_EXEMPLO, 2, 'fora-de-ordem');
    expect(r.ciclos[0]).toEqual(['LOAD R1,A', 'LOAD R2,B']);
    expect(r.ciclos[1]).toEqual(['ADD R3,R1,R2', 'LOAD R4,C']);
  });

  it('rejeita largura inválida', () => {
    expect(() => emitir(PROGRAMA_EXEMPLO, 0, 'vliw')).toThrowError(ErroParalelismo);
  });

  it('corrida sem trava com 2 threads: valores 1 e 2', () => {
    const r = corrida(2, false);
    expect(r.valores).toEqual([1, 2]);
    expect(r.totalIntercalacoes).toBe(20);
    expect(r.contagem[2]).toBe(2);
    expect(r.contagem[1]).toBe(18);
  });

  it('corrida com trava: sempre o valor esperado', () => {
    expect(corrida(2, true).valores).toEqual([2]);
    expect(corrida(3, true).valores).toEqual([3]);
    expect(corrida(3, true).totalIntercalacoes).toBe(6);
  });

  it('3 threads sem trava podem terminar entre 1 e 3', () => {
    const r = corrida(3, false);
    expect(r.valores).toEqual([1, 2, 3]);
    expect(r.totalIntercalacoes).toBe(1680);
  });

  it('granularidade: tarefa grossa × fina', () => {
    const grossa = granularidade(1000, 4, 4, 5);
    expect(grossa.tempoParalelo).toBe(255);
    const fina = granularidade(1000, 1000, 4, 5);
    expect(fina.tempoParalelo).toBe(250 * 6);
    expect(fina.speedup).toBeLessThan(grossa.speedup);
    expect(granularidade(1000, 5, 4, 0).tempoParalelo).toBe(400); // 5 tarefas em 4 núcleos: desbalanceado
  });

  it('valida a granularidade', () => {
    expect(() => granularidade(0, 4, 4, 1)).toThrowError(ErroParalelismo);
    expect(() => granularidade(100, 0, 4, 1)).toThrowError(ErroParalelismo);
  });

  it('o exemplo de corrida mostra registradores e a thread de cada passo', () => {
    const r = corrida(2, false);
    expect(r.exemplo.length).toBe(6);
    expect(r.exemplo.every(p => p.regs.length === 2)).toBeTrue();
    expect(r.exemplo[5]?.contador).toBe(1);
    expect(r.exemplo.filter(p => p.thread === 0).map(p => p.etapa)).toEqual([0, 1, 2]);
  });
});
