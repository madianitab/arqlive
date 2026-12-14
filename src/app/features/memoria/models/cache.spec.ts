import { CONFIG_PADRAO, ConfigCache, EXEMPLOS_CACHE, dividirEndereco, estatisticas, lerEndereco, nomeMapeamento, simular, tempoMedioDeAcesso, validarConfig } from './cache';

const cfg = (extra: Partial<ConfigCache> = {}): ConfigCache => ({ ...CONFIG_PADRAO, ...extra });

describe('cache', () => {
  it('divide o endereço em tag | índice | offset', () => {
    // 8 bits, bloco de 4 bytes (2 bits), 8 linhas diretas (3 bits) → tag de 3 bits
    const c = dividirEndereco(0b101_011_10, cfg());
    expect(c).toEqual(jasmine.objectContaining({ offsetBits: 2, indiceBits: 3, tagBits: 3, offset: 2, indice: 3, tag: 5 }));
  });

  it('totalmente associativa não tem índice; mapeamento direto não tem vias extras', () => {
    expect(dividirEndereco(77, cfg({ vias: 8 })).indiceBits).toBe(0);
    expect(nomeMapeamento(cfg())).toBe('Mapeamento direto');
    expect(nomeMapeamento(cfg({ vias: 2 }))).toContain('2 vias');
    expect(nomeMapeamento(cfg({ vias: 8 }))).toBe('Totalmente associativa');
  });

  it('valida a configuração', () => {
    expect(validarConfig(cfg())).toBeNull();
    expect(validarConfig(cfg({ linhas: 6 }))).toBeTruthy();
    expect(validarConfig(cfg({ vias: 16 }))).toBeTruthy();
    expect(validarConfig(cfg({ enderecoBits: 3 }))).toBeTruthy();
  });

  it('leitura sequencial: 1 falha por bloco e 3 acertos (bloco de 4 bytes)', () => {
    const p = simular(cfg(), EXEMPLOS_CACHE[0].sequencia);
    const e = estatisticas(p);
    expect(e.falhas).toBe(4);
    expect(e.acertos).toBe(12);
    expect(e.porTipo['compulsória']).toBe(4);
    expect(p.map(x => x.acerto).slice(0, 4)).toEqual([false, true, true, true]);
  });

  it('conflito no mapeamento direto: 0 e 32 sempre se expulsam', () => {
    const direto = estatisticas(simular(cfg(), [0, 32, 0, 32, 0, 32]));
    expect(direto.acertos).toBe(0);
    expect(direto.porTipo.conflito).toBe(4);
    // com 2 vias o conflito some
    const duas = estatisticas(simular(cfg({ vias: 2 }), [0, 32, 0, 32, 0, 32]));
    expect(duas.acertos).toBe(4);
  });

  it('capacidade: 12 blocos em 8 linhas (totalmente associativa, LRU) nunca acerta ao repetir', () => {
    const seq = EXEMPLOS_CACHE[3].sequencia;
    const e = estatisticas(simular(cfg({ vias: 8 }), seq));
    expect(e.acertos).toBe(0);
    expect(e.porTipo.capacidade).toBe(12);
    expect(e.porTipo['compulsória']).toBe(12);
  });

  it('laço de 8 blocos cabe na cache: só as 8 primeiras falhas', () => {
    const e = estatisticas(simular(cfg(), EXEMPLOS_CACHE[1].sequencia));
    expect(e.falhas).toBe(8);
    expect(e.acertos).toBe(16);
  });

  it('LRU e FIFO escolhem vítimas diferentes', () => {
    // 1 conjunto de 2 vias; blocos A=0, B=4, C=8 (bloco de 4 bytes): A B A C → LRU tira B, FIFO tira A
    const base = cfg({ linhas: 2, vias: 2 });
    const lru = simular({ ...base, politica: 'LRU' }, [0, 4, 0, 8]);
    const fifo = simular({ ...base, politica: 'FIFO' }, [0, 4, 0, 8]);
    expect(lru[3].substituido).toBe(1); // bloco 1 (endereço 4)
    expect(fifo[3].substituido).toBe(0); // bloco 0 (endereço 0)
  });

  it('o estado da cache em cada passo é uma cópia independente', () => {
    const p = simular(cfg(), [0, 4]);
    expect(p[0].cache[1][0].valida).toBeFalse();
    expect(p[1].cache[1][0].valida).toBeTrue();
  });

  it('tempo médio de acesso e leitura de endereço', () => {
    expect(tempoMedioDeAcesso(0.9, 1, 20)).toBeCloseTo(3);
    expect(lerEndereco('0x1A', 8)).toBe(26);
    expect(lerEndereco('0b1010', 8)).toBe(10);
    expect(lerEndereco('300', 8)).toBeNull();
    expect(lerEndereco('abc', 8)).toBeNull();
  });
});
