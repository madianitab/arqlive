import { Bit, avaliarCircuito, combinacoes, compilar } from './portas';
import { BLOCOS, DIGITOS_7SEG, SEGMENTOS, blocoDe, segmentosDoBcd } from './combinacionais';

const saidaDe = (expr: string, v: Record<string, Bit>): Bit => {
  const r = compilar(expr);
  if (!r.ok) throw new Error(r.erro);
  return avaliarCircuito(r.circuito, v)[r.circuito.saida];
};
const valores = (entradas: string[], x: number): Record<string, Bit> =>
  Object.fromEntries(entradas.map((nome, i) => [nome, ((x >> (entradas.length - 1 - i)) & 1) as Bit]));

describe('circuitos combinacionais', () => {
  it('todas as expressões compilam (até 6 variáveis)', () => {
    for (const b of BLOCOS) for (const s of b.saidas) expect(compilar(s.expr).ok).withContext(`${b.tipo}.${s.nome}`).toBeTrue();
  });

  it('MUX 2:1 escolhe I0 ou I1', () => {
    const b = blocoDe('mux2');
    for (let x = 0; x < 8; x++) {
      const v = valores(b.entradas, x);
      expect(saidaDe(b.saidas[0].expr, v)).toBe(v['S'] === 1 ? v['I1'] : v['I0']);
    }
  });

  it('MUX 4:1 escolhe a entrada indicada por S1 S0 (64 combinações)', () => {
    const b = blocoDe('mux4');
    for (let x = 0; x < 64; x++) {
      const v = valores(b.entradas, x);
      const escolhida = v['S1'] * 2 + v['S0'];
      expect(saidaDe(b.saidas[0].expr, v)).withContext(`${x}`).toBe(v[`I${escolhida}`]);
    }
  });

  it('DEMUX 1:4 leva D só para a saída escolhida', () => {
    const b = blocoDe('demux4');
    for (let x = 0; x < 8; x++) {
      const v = valores(b.entradas, x);
      b.saidas.forEach((s, i) => expect(saidaDe(s.expr, v)).toBe(v['D'] === 1 && v['S1'] * 2 + v['S0'] === i ? 1 : 0));
    }
  });

  it('decodificadores acendem exatamente uma saída', () => {
    for (const t of ['dec24', 'dec38'] as const) {
      const b = blocoDe(t);
      combinacoes(b.entradas.length).forEach((_, x) => {
        const v = valores(b.entradas, x);
        const acesas = b.saidas.map(s => saidaDe(s.expr, v));
        expect(acesas.reduce<number>((a, c) => a + c, 0)).toBe(1);
        expect(acesas[x]).toBe(1);
      });
    }
  });

  it('BCD → 7 segmentos: as expressões reproduzem os dígitos 0 a 9 e apagam 10 a 15', () => {
    const b = blocoDe('bcd7');
    for (let x = 0; x < 16; x++) {
      const v = valores(b.entradas, x);
      SEGMENTOS.forEach((seg, i) => {
        expect(saidaDe(b.saidas[i].expr, v)).withContext(`${x}.${seg}`).toBe(segmentosDoBcd(x).includes(seg) ? 1 : 0);
      });
    }
  });

  it('a tabela de dígitos tem os segmentos certos', () => {
    expect(DIGITOS_7SEG[8].length).toBe(7);
    expect(DIGITOS_7SEG[1]).toBe('bc');
    expect(segmentosDoBcd(12)).toBe('');
  });

  it('a linha da tabela de função acompanha as entradas', () => {
    expect(blocoDe('mux4').linha({ I0: 0, I1: 0, I2: 0, I3: 0, S1: 1, S0: 0 })).toBe(2);
    expect(blocoDe('dec38').linha({ A2: 1, A1: 0, A0: 1 })).toBe(5);
  });
});
