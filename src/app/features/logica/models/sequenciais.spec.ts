import { Bit, avaliarCircuito, compilar } from './portas';
import { MAQUINAS, arestas, bitsDoEstado, equacoesD, maquinaDe, pulsar, transicoes, variaveisDaTabela } from './sequenciais';

const rodar = (id: Parameters<typeof maquinaDe>[0], entradas: number[]): number => {
  const m = maquinaDe(id);
  return entradas.reduce((s, e) => pulsar(m, s, e), m.inicial);
};

describe('circuitos sequenciais', () => {
  it('flip-flop D copia D no pulso', () => {
    expect(rodar('ffd', [1])).toBe(1);
    expect(rodar('ffd', [1, 0])).toBe(0);
    expect(rodar('ffd', [1, 1, 1])).toBe(1);
  });

  it("lâmpada com Q' em D alterna a cada pulso", () => {
    expect([1, 2, 3, 4].map(n => rodar('lampada', Array(n).fill(0)))).toEqual([1, 0, 1, 0]);
  });

  it('contador de 2 bits conta e volta a zero; sem EN, mantém', () => {
    expect(rodar('contador', [1, 1, 1])).toBe(3);
    expect(rodar('contador', [1, 1, 1, 1])).toBe(0);
    expect(rodar('contador', [1, 0, 0, 1])).toBe(2);
  });

  it('registrador: mantém ou carrega', () => {
    const m = maquinaDe('registrador');
    const s = pulsar(m, 0, 1 + 0b0101);
    expect(s).toBe(5);
    expect(pulsar(m, s, 0)).toBe(5);
    expect(pulsar(m, s, 1 + 0b1111)).toBe(15);
  });

  it('semáforo: verde → amarelo → vermelho → verde', () => {
    expect([1, 2, 3].map(n => maquinaDe('semaforo').estados[rodar('semaforo', Array(n).fill(0))])).toEqual(['Amarelo', 'Vermelho', 'Verde']);
  });

  it('fechadura abre só com 1, 3, 2', () => {
    // entradas são índices: tecla 1 → 0, tecla 2 → 1, tecla 3 → 2
    expect(rodar('fechadura', [0, 2, 1])).toBe(3);
    expect(rodar('fechadura', [0, 1, 2])).not.toBe(3);
    expect(rodar('fechadura', [0, 2, 2])).not.toBe(3);
    expect(rodar('fechadura', [0, 0, 2, 1])).toBe(3); // 1 1 3 2: o segundo 1 recomeça a sequência
    expect(rodar('fechadura', [1, 0, 2, 1])).toBe(3); // 2 1 3 2
  });

  it('estacionamento não passa de 4 nem de 0', () => {
    expect(rodar('estacionamento', [2, 2])).toBe(0);
    expect(rodar('estacionamento', [1, 1, 1, 1, 1, 1])).toBe(4);
    expect(rodar('estacionamento', [1, 1, 2, 0])).toBe(1);
  });

  it('as equações dos flip-flops D reproduzem a tabela de transição de cada máquina', () => {
    for (const m of MAQUINAS) {
      const eq = equacoesD(m);
      if (!eq) continue;
      const k = bitsDoEstado(m);
      const vars = variaveisDaTabela(m);
      const nEntradas = m.entrada ? m.entrada.opcoes.length : 1;
      for (let s = 0; s < m.estados.length; s++) for (let e = 0; e < nEntradas; e++) {
        const valores: Record<string, Bit> = {};
        for (let i = 0; i < k; i++) valores[`Q${i}`] = ((s >> i) & 1) as Bit;
        const ni = vars.length - k;
        for (let i = 0; i < ni; i++) valores[vars[vars.length - 1 - i]] = ((e >> i) & 1) as Bit;
        const prox = m.proximo(s, e);
        for (const d of eq) {
          const r = compilar(d.expr);
          if (!r.ok) throw new Error(`${m.id}.${d.nome}: ${r.erro}`);
          const bit = Number(d.nome.slice(1));
          expect(avaliarCircuito(r.circuito, valores)[r.circuito.saida]).withContext(`${m.id} ${d.nome} s=${s} e=${e}`).toBe(((prox >> bit) & 1) as Bit);
        }
      }
    }
  });

  it('contador: D0 = Q0 ⊕ EN (equivalente)', () => {
    const eq = equacoesD(maquinaDe('contador'))!;
    expect(eq.map(e => e.nome)).toEqual(['D1', 'D0']);
  });

  it('arestas agrupam entradas com o mesmo destino', () => {
    const a = arestas(maquinaDe('fechadura')).find(x => x.de === 0 && x.para === 0)!;
    expect(a.rotulo).toBe('2, 3');
    expect(transicoes(maquinaDe('contador')).length).toBe(8);
  });
});
