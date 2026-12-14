import { compilar, tiposDePortas } from './portas';
import { equivalentes } from './simplificar';
import { converterPara } from './universal';

describe('portas universais (só NAND / só NOR)', () => {
  const casos = ['!A', 'A & B', 'A | B', 'A NAND B', 'A NOR B', 'A ^ B', 'A XNOR B', 'A & B & C', 'A | B | C', '(A & B) | !C',
    '(A | B) & !(A & B)', 'A ^ B ^ C', '!(A & B & C)'];

  it('a conversão é equivalente à original e usa só a porta escolhida', () => {
    for (const e of casos) {
      for (const alvo of ['NAND', 'NOR'] as const) {
        const novo = converterPara(e, alvo)!;
        expect(novo).withContext(`${e} → ${alvo}`).toBeTruthy();
        expect(equivalentes(e, novo).iguais).withContext(`${e} → ${novo}`).toBeTrue();
        const tipos = tiposDePortas(novo)!;
        expect([...tipos].every(t => t === alvo)).withContext(`${novo}`).toBeTrue();
      }
    }
  });

  it('resultados conhecidos: NÃO com 1 porta, E com 2, OU com 3', () => {
    const portas = (e: string | null) => { const r = compilar(e!); return r.ok ? r.portas : -1; };
    expect(portas(converterPara('!A', 'NAND'))).toBe(1);
    expect(portas(converterPara('A & B', 'NAND'))).toBe(2);
    expect(portas(converterPara('A | B', 'NAND'))).toBe(3);
    expect(portas(converterPara('!A', 'NOR'))).toBe(1);
    expect(portas(converterPara('A | B', 'NOR'))).toBe(2);
    expect(portas(converterPara('A & B', 'NOR'))).toBe(3);
  });

  it('devolve null quando a expressão tem erro', () => {
    expect(converterPara('A &', 'NAND')).toBeNull();
  });
});
