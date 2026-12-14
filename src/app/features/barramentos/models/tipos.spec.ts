import { DISPOSITIVOS_PADRAO, ESCRAVOS_PADRAO, arbitrar, compararBarramentos, compararTemporizacao, validarPrioridades, validarTemporizacao, validarTransferencia } from './tipos';

describe('tipos de barramento', () => {
  it('arbitração centralizada: vence quem está mais perto do árbitro', () => {
    const r = arbitrar(DISPOSITIVOS_PADRAO, 'centralizada');
    expect(r.ordem).toEqual(['D1', 'D3', 'D4']);
    expect(r.mestre).toBe('D1');
    expect(r.linhasRequisicao).toBe(1);
  });

  it('arbitração distribuída: vence a maior prioridade e há uma linha por dispositivo', () => {
    const ds = DISPOSITIVOS_PADRAO.map(d => (d.nome === 'D3' ? { ...d, prioridade: 1 } : d.nome === 'D1' ? { ...d, prioridade: 2 } : d));
    const r = arbitrar(ds, 'distribuida');
    expect(r.ordem).toEqual(['D3', 'D1', 'D4']);
    expect(r.linhasRequisicao).toBe(5);
  });

  it('sem requisições, ninguém ganha', () => {
    expect(arbitrar(DISPOSITIVOS_PADRAO.map(d => ({ ...d, requisita: false })), 'centralizada').mestre).toBeNull();
  });

  it('valida prioridades', () => {
    expect(validarPrioridades(DISPOSITIVOS_PADRAO)).toBe('');
    expect(validarPrioridades(DISPOSITIVOS_PADRAO.map(d => ({ ...d, prioridade: 1 })))).not.toBe('');
    expect(validarPrioridades(DISPOSITIVOS_PADRAO.map((d, i) => ({ ...d, prioridade: i + 6 })))).not.toBe('');
  });

  it('dedicado × multiplexado, palavra a palavra e em bloco', () => {
    const [ded, mux] = compararBarramentos({ palavras: 8, esperas: 2, linhasEndereco: 16, linhasDados: 32 });
    expect(ded?.porPalavra).toBe(3);
    expect(ded?.palavraAPalavra).toBe(24);
    expect(ded?.emBloco).toBe(10);
    expect(ded?.linhas).toBe(48);
    expect(mux?.porPalavra).toBe(4);
    expect(mux?.palavraAPalavra).toBe(32);
    expect(mux?.emBloco).toBe(11);
    expect(mux?.linhas).toBe(32);
  });

  it('valida a transferência', () => {
    expect(validarTransferencia({ palavras: 8, esperas: 2, linhasEndereco: 16, linhasDados: 32 })).toBe('');
    expect(validarTransferencia({ palavras: 0, esperas: 2, linhasEndereco: 16, linhasDados: 32 })).not.toBe('');
  });

  it('síncrono arredonda para ciclos inteiros; assíncrono soma o handshake', () => {
    const [r, m, l] = compararTemporizacao(20, 4, ESCRAVOS_PADRAO);
    expect(r?.sincrono).toBe(20);
    expect(r?.assincrono).toBe(14);
    expect(r?.melhor).toBe('assíncrono');
    expect(m?.ciclosSincronos).toBe(2);
    expect(m?.sincrono).toBe(40);
    expect(m?.assincrono).toBe(29);
    expect(l?.sincrono).toBe(60);
    expect(l?.assincrono).toBe(64);
    expect(l?.melhor).toBe('síncrono');
  });

  it('valida a temporização', () => {
    expect(validarTemporizacao(20, 4, ESCRAVOS_PADRAO)).toBe('');
    expect(validarTemporizacao(0, 4, ESCRAVOS_PADRAO)).not.toBe('');
    expect(validarTemporizacao(20, 4, [{ nome: 'X', tempo: 0 }])).not.toBe('');
  });
});
