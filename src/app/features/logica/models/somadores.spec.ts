import { compilar, Bit } from './portas';
import { EXPRESSOES_SOMADOR, bitsParaNumero, meioSomador, numeroParaBits, somadorCompleto, somar, textoBits } from './somadores';

describe('somadores', () => {
  it('meio somador: 0+0, 0+1, 1+0, 1+1', () => {
    expect(meioSomador(0, 0)).toEqual({ soma: 0, vaiUm: 0 });
    expect(meioSomador(0, 1)).toEqual({ soma: 1, vaiUm: 0 });
    expect(meioSomador(1, 0)).toEqual({ soma: 1, vaiUm: 0 });
    expect(meioSomador(1, 1)).toEqual({ soma: 0, vaiUm: 1 });
  });

  it('somador completo: tabela-verdade de A B Cin', () => {
    const s: number[] = [], c: number[] = [];
    for (const a of [0, 1] as Bit[]) for (const b of [0, 1] as Bit[]) for (const cin of [0, 1] as Bit[]) {
      const r = somadorCompleto(a, b, cin);
      s.push(r.soma); c.push(r.vaiUm);
    }
    expect(s.join('')).toBe('01101001');
    expect(c.join('')).toBe('00010111');
  });

  it('as expressões das portas dão a mesma tabela dos blocos (A, B, C = Cin)', () => {
    for (const [nome, f] of [['meio', (a: Bit, b: Bit) => meioSomador(a, b)], ['completo', (a: Bit, b: Bit, c: Bit) => somadorCompleto(a, b, c)]] as const) {
      const ex = EXPRESSOES_SOMADOR[nome];
      const rs = compilar(ex.soma), rc = compilar(ex.vaiUm);
      expect(rs.ok && rc.ok).toBeTrue();
      if (!rs.ok || !rc.ok) return;
      const vars = nome === 'meio' ? 2 : 3;
      const linhas = 2 ** vars;
      for (let i = 0; i < linhas; i++) {
        const [a, b, c] = [(i >> (vars - 1)) & 1, (i >> (vars - 2)) & 1, nome === 'completo' ? i & 1 : 0] as Bit[];
        const esperado = (f as (a: Bit, b: Bit, c: Bit) => { soma: Bit; vaiUm: Bit })(a, b, c);
        const ls = rs.tabela.find(l => l.entradas.join('') === (nome === 'meio' ? `${a}${b}` : `${a}${b}${c}`))!;
        const lc = rc.tabela.find(l => l.entradas.join('') === (nome === 'meio' ? `${a}${b}` : `${a}${b}${c}`))!;
        expect(ls.saida).toBe(esperado.soma);
        expect(lc.saida).toBe(esperado.vaiUm);
      }
    }
  });

  it('ripple-carry de 4 bits confere com a soma de inteiros (todas as combinações)', () => {
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) for (const cin of [0, 1] as Bit[]) {
      const r = somar(numeroParaBits(x, 4), numeroParaBits(y, 4), cin);
      const total = x + y + cin;
      expect(bitsParaNumero(r.soma)).toBe(total % 16);
      expect(r.vaiUm).toBe(total >= 16 ? 1 : 0);
    }
  });

  it('o vai-um se propaga: 0111 + 0001 = 1000', () => {
    const r = somar(numeroParaBits(7, 4), numeroParaBits(1, 4));
    expect(textoBits(r.soma)).toBe('1000');
    expect(r.estagios.map(e => e.cout)).toEqual([1, 1, 1, 0]);
  });

  it('estouro: 1111 + 0001 = 0000 com vai-um final 1', () => {
    const r = somar(numeroParaBits(15, 4), numeroParaBits(1, 4));
    expect(textoBits(r.soma)).toBe('0000');
    expect(r.vaiUm).toBe(1);
  });

  it('conversões de bits', () => {
    expect(numeroParaBits(6, 4)).toEqual([0, 1, 1, 0]);
    expect(textoBits(numeroParaBits(6, 4))).toBe('0110');
    expect(bitsParaNumero([1, 0, 1])).toBe(5);
  });
});
