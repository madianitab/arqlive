import { Bit, combinacoes, compilar, expressaoDeTabela } from './portas';
import { TEOREMAS, equivalentes, implicantesPrimos, minimizar, simplificar } from './simplificar';

const colunaDe = (expr: string) => { const r = compilar(expr); if (!r.ok) throw new Error(r.erro); return r.tabela.map(l => l.saida).join(''); };

describe('simplificação', () => {
  it('acha os implicantes primos', () => {
    // f(A,B) com saída 1 em 01, 10, 11  →  B e A
    expect(implicantesPrimos(2, [1, 2, 3]).sort()).toEqual(['-1', '1-']);
  });

  it('A | (A & B) vira A; (A | B) & !(A & B) vira o XOR', () => {
    expect(simplificar('A | (A & B)')!.texto).toBe('A');
    expect(simplificar('A | (!A & B)')!.texto).toBe('B | A');
    const x = simplificar('(A | B) & !(A & B)')!;
    expect(colunaDe(x.texto)).toBe('0110');
  });

  it('a expressão simplificada é sempre equivalente (todas as funções de 3 variáveis)', () => {
    for (let f = 0; f < 256; f++) {
      const saidas = Array.from({ length: 8 }, (_, i) => ((f >> (7 - i)) & 1) as Bit);
      const texto = minimizar(['A', 'B', 'C'], saidas);
      expect(equivalentes(texto, expressaoDeTabela(['A', 'B', 'C'], saidas)).iguais).withContext(`f=${f} → ${texto}`).toBeTrue();
    }
  });

  it('vale também para 4 variáveis (amostra)', () => {
    let semente = 7;
    for (let k = 0; k < 40; k++) {
      semente = (semente * 1103515245 + 12345) & 0x7fffffff;
      const saidas = Array.from({ length: 16 }, (_, i) => ((semente >> i) & 1) as Bit);
      const texto = minimizar(['A', 'B', 'C', 'D'], saidas);
      expect(equivalentes(texto, expressaoDeTabela(['A', 'B', 'C', 'D'], saidas)).iguais).withContext(texto).toBeTrue();
    }
  });

  it('não aumenta o circuito e informa o ganho', () => {
    const s = simplificar('(A & B) | (A & !B)')!;
    expect(s.texto).toBe('A');
    expect(s.portasDepois).toBe(0);
    expect(s.portasAntes).toBeGreaterThan(s.portasDepois);
    expect(simplificar('A & B')!.jaSimples).toBeTrue();
    expect(simplificar('A &')).toBeNull();
  });

  it('funções constantes mantêm as variáveis', () => {
    expect(colunaDe(minimizar(['A', 'B'], [0, 0, 0, 0]))).toBe('0000');
    expect(colunaDe(minimizar(['A', 'B'], [1, 1, 1, 1]))).toBe('1111');
    expect(compilar(minimizar(['A', 'B'], [0, 0, 0, 0]))).toEqual(jasmine.objectContaining({ ok: true }));
  });
});

describe('equivalência e teoremas', () => {
  it('compara expressões com variáveis diferentes', () => {
    expect(equivalentes('A & B', 'B & A').iguais).toBeTrue();
    expect(equivalentes('A | (A & B)', 'A').iguais).toBeTrue();
    expect(equivalentes('A & B', 'A | B').iguais).toBeFalse();
    expect(equivalentes('A & B', 'A &').ok).toBeFalse();
  });

  it('todos os teoremas do material são verdadeiros', () => {
    expect(TEOREMAS.length).toBeGreaterThanOrEqual(15);
    for (const t of TEOREMAS) {
      expect(equivalentes(t.esquerda, t.direita).iguais).withContext(t.nome).toBeTrue();
    }
  });

  it('De Morgan: negar a E é a OU das negadas; NAND é E negada', () => {
    expect(equivalentes('!(A & B)', 'A NAND B').iguais).toBeTrue();
    expect(equivalentes('!(A | B)', 'A NOR B').iguais).toBeTrue();
    expect(combinacoes(1).length).toBe(2);
  });
});
