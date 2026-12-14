import { acessosPorInstrucao, bandaBarramentoMBs, posicoesEnderecaveis, simularCiclo, validarCiclo } from './ciclo';

describe('ciclo de barramento', () => {
  const base = { operacao: 'leitura' as const, destino: 'memoria' as const, endereco: 0x2a, dado: 0x7f, esperas: 0 };

  it('leitura sem espera: 2 ciclos, dado só no último', () => {
    const r = simularCiclo(base);
    expect(r.ciclos).toBe(2);
    expect(r.sinais.find(s => s.nome === 'Dados')?.valores).toEqual(['', '7F']);
    expect(r.sinais.find(s => s.nome === 'Endereço')?.valores).toEqual(['2A', '2A']);
    expect(r.sinais.find(s => s.nome === 'R/W')?.valores).toEqual(['R', 'R']);
  });

  it('escrita: dado presente desde o primeiro ciclo', () => {
    const r = simularCiclo({ ...base, operacao: 'escrita', esperas: 2 });
    expect(r.ciclos).toBe(4);
    expect(r.sinais.find(s => s.nome === 'Dados')?.valores).toEqual(['7F', '7F', '7F', '7F']);
    expect(r.sinais.find(s => s.nome === 'R/W')?.valores[0]).toBe('W');
  });

  it('destino E/S ativa a linha de E/S em vez da memória', () => {
    const r = simularCiclo({ ...base, destino: 'es' });
    expect(r.sinais.find(s => s.nome === 'E/S')?.valores[0]).toBe('1');
    expect(r.sinais.find(s => s.nome === 'ME (memória)')?.valores[0]).toBe('0');
  });

  it('cada ciclo tem um passo explicado', () => {
    const r = simularCiclo({ ...base, esperas: 3 });
    expect(r.passos.length).toBe(5);
    expect(r.passos[1]).toContain('espera');
  });

  it('valida', () => {
    expect(validarCiclo(base)).toBe('');
    expect(validarCiclo({ ...base, endereco: 256 })).not.toBe('');
    expect(validarCiclo({ ...base, esperas: 5 })).not.toBe('');
  });

  it('largura e banda', () => {
    expect(acessosPorInstrucao(16, 8)).toBe(2);
    expect(acessosPorInstrucao(32, 64)).toBe(1);
    expect(bandaBarramentoMBs(64, 100)).toBe(800);
    expect(posicoesEnderecaveis(16)).toBe(65536);
  });
});
