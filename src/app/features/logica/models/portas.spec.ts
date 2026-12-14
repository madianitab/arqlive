import {
  Bit, PORTAS, calcularPorta, combinacoes, compilar, expressaoDeTabela, layoutCircuito, lerExpressao,
  montarCircuito, paraTexto, tabelaPorta, tabelaVerdade, tiposDePortas, valorDe,
} from './portas';

const saidas = (expr: string): string => {
  const r = compilar(expr);
  if (!r.ok) throw new Error(r.erro);
  return r.tabela.map(l => l.saida).join('');
};

describe('portas lógicas', () => {
  it('tabelas das sete portas (duas entradas)', () => {
    const esperado: Record<string, string> = { AND: '0001', OR: '0111', NAND: '1110', NOR: '1000', XOR: '0110', XNOR: '1001' };
    for (const [tipo, bits] of Object.entries(esperado)) {
      expect(tabelaPorta(tipo as any).map(l => l.saida).join('')).withContext(tipo).toBe(bits);
    }
    expect(tabelaPorta('NOT').map(l => l.saida).join('')).toBe('10');
    expect(PORTAS.length).toBe(7);
  });

  it('portas com N entradas (como nos slides de NAND e NOR)', () => {
    expect(calcularPorta('NAND', [1, 1, 1, 1])).toBe(0);
    expect(calcularPorta('NAND', [1, 1, 0, 1])).toBe(1);
    expect(calcularPorta('NOR', [0, 0, 0])).toBe(1);
    expect(calcularPorta('NOR', [0, 1, 0])).toBe(0);
    expect(calcularPorta('XOR', [1, 1, 1])).toBe(1);
  });

  it('combinações: A muda mais devagar', () => {
    expect(combinacoes(2)).toEqual([[0, 0], [0, 1], [1, 0], [1, 1]]);
    expect(combinacoes(3).length).toBe(8);
  });
});

describe('compilador de expressões', () => {
  it('aceita símbolos, operadores por extenso e apóstrofo', () => {
    expect(saidas('A & B')).toBe('0001');
    expect(saidas('A AND B')).toBe('0001');
    expect(saidas('A & E')).toBe('0001');          // "E" é só um nome de variável
    expect(saidas('A + B')).toBe('0111');
    expect(saidas('A OR B')).toBe('0111');
    expect(saidas("A'")).toBe('10');
    expect(saidas('NOT A')).toBe('10');
    expect(saidas('A NAND B')).toBe('1110');
    expect(saidas('A NOR B')).toBe('1000');
    expect(saidas('A ^ B')).toBe('0110');
    expect(saidas('A XNOR B')).toBe('1001');
    expect(saidas('A · B')).toBe('0001');
  });

  it('respeita a precedência: NÃO, depois E, depois OU exclusivo, depois OU', () => {
    expect(saidas('A | B & C')).toBe(saidas('A | (B & C)'));
    expect(saidas('A | B & C')).not.toBe(saidas('(A | B) & C'));
    expect(saidas('!A & B')).toBe('0100');
    expect(saidas('!(A & B)')).toBe(saidas('A NAND B'));
    expect(saidas('A ^ B & C')).toBe(saidas('A ^ (B & C)'));
  });

  it('uma sequência de E (ou OU) vira uma porta só com N entradas', () => {
    const r = compilar('A & B & C & D');
    expect(r.ok).toBeTrue();
    if (r.ok) {
      expect(r.portas).toBe(1);
      expect(r.circuito.nos[r.circuito.saida].de.length).toBe(4);
      expect(r.tabela.filter(l => l.saida === 1).length).toBe(1);
    }
  });

  it('partes iguais viram uma só porta e variáveis iguais uma só entrada', () => {
    const r = compilar('(A & B) | (A & B)');
    expect(r.ok).toBeTrue();
    if (r.ok) {
      expect(r.portas).toBe(2);
      expect(r.circuito.variaveis).toEqual(['A', 'B']);
    }
  });

  it('calcula portas e atraso (camadas)', () => {
    const r = compilar('!A & B | C');
    expect(r.ok).toBeTrue();
    if (r.ok) { expect(r.portas).toBe(3); expect(r.atraso).toBe(3); }
    const s = compilar('A XOR B');
    if (s.ok) { expect(s.portas).toBe(1); expect(s.atraso).toBe(1); }
  });

  it('mostra erros em português, com a posição', () => {
    for (const ruim of ['', 'A &', '(A | B', 'A B', 'A $ B', '& A', 'A | | B']) {
      const r = compilar(ruim);
      expect(r.ok).withContext(ruim).toBeFalse();
      if (!r.ok) expect(r.erro.length).toBeGreaterThan(5);
    }
    const r = compilar('A B');
    if (!r.ok) expect(r.posicao).toBe(2);
  });

  it('limita o número de variáveis', () => {
    expect(compilar('A & B & C & D & E & F').ok).toBeTrue();
    expect(compilar('A & B & C & D & E & F & G').ok).toBeFalse();
  });

  it('escreve a expressão de volta, com parênteses só onde precisa', () => {
    expect(paraTexto(lerExpressao('(A & B) | C'))).toBe('A & B | C');
    expect(paraTexto(lerExpressao('A & (B | C)'))).toBe('A & (B | C)');
    expect(paraTexto(lerExpressao('!(A & B)'))).toBe('!(A & B)');
    expect(paraTexto(lerExpressao("A'"))).toBe('!A');
    const volta = compilar('A & (B | C) ^ D');
    expect(volta.ok && compilar(volta.texto).ok).toBeTrue();
    if (volta.ok) expect(saidas(volta.texto)).toBe(saidas('A & (B | C) ^ D'));
  });

  it('constantes 0 e 1', () => {
    expect(saidas('A & 1')).toBe('01');
    expect(saidas('A | 0')).toBe('01');
    expect(saidas('A & 0')).toBe('00');
  });
});

describe('tabela-verdade → expressão (soma de produtos)', () => {
  it('volta para a mesma função (todas as funções de 2 variáveis)', () => {
    for (let f = 0; f < 16; f++) {
      const bits = [0, 1, 2, 3].map(i => ((f >> (3 - i)) & 1) as Bit);
      const expr = expressaoDeTabela(['A', 'B'], bits);
      expect(saidas(expr)).withContext(`${f} → ${expr}`).toBe(bits.join(''));
    }
  });

  it('funciona com 3 variáveis e mantém as variáveis mesmo com saída constante', () => {
    const bits: Bit[] = [0, 0, 0, 1, 0, 1, 1, 1];   // maioria
    expect(saidas(expressaoDeTabela(['A', 'B', 'C'], bits))).toBe('00010111');
    const zeros = expressaoDeTabela(['A', 'B'], [0, 0, 0, 0]);
    expect(saidas(zeros)).toBe('0000');
    const uns = expressaoDeTabela(['A', 'B'], [1, 1, 1, 1]);
    expect(saidas(uns)).toBe('1111');
  });

  it('exemplo: XOR vira A\'B + AB\'', () => {
    expect(expressaoDeTabela(['A', 'B'], [0, 1, 1, 0])).toBe('(!A & B) | (A & !B)');
  });
});

describe('apoio aos exercícios', () => {
  it('lista os tipos de portas e avalia com valores dados', () => {
    expect([...tiposDePortas('!A | B')!].sort()).toEqual(['NOT', 'OR']);
    expect(tiposDePortas('A')!.size).toBe(0);
    expect(tiposDePortas('A &')).toBeNull();
    expect(valorDe('A & !B', { A: 1, B: 0 })).toBe(1);
    expect(valorDe('A & !B', { A: 1, B: 1 })).toBe(0);
    expect(valorDe('(', {})).toBeNull();
  });
});

describe('desenho do circuito', () => {
  it('as portas de uma mesma coluna não se sobrepõem', () => {
    for (const expr of ['(A & B) | (C & D)', 'A ^ B ^ C', '!(A | B) & (B NAND C) | D', 'A & B & C & D & E']) {
      const r = compilar(expr);
      if (!r.ok) throw new Error(r.erro);
      const { pos } = layoutCircuito(r.circuito);
      const porColuna = new Map<number, typeof pos>();
      pos.forEach(p => porColuna.set(p.x, [...(porColuna.get(p.x) ?? []), p]));
      porColuna.forEach(col => {
        const ordem = [...col].sort((a, b) => a.y - b.y);
        for (let i = 1; i < ordem.length; i++) expect(ordem[i].y).withContext(expr).toBeGreaterThanOrEqual(ordem[i - 1].y + ordem[i - 1].h);
      });
    }
  });

  it('cada porta tem um pino de entrada por fio', () => {
    const r = compilar('A & B & C');
    if (!r.ok) throw new Error(r.erro);
    const { pos } = layoutCircuito(r.circuito);
    expect(pos[r.circuito.saida].entradasY.length).toBe(3);
    expect(tabelaVerdade(montarCircuito(lerExpressao('A')))).toEqual([{ entradas: [0], saida: 0 }, { entradas: [1], saida: 1 }]);
  });
});
