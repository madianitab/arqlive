import { conferirPergunta, mensagemDe, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_LOGICA } from './exercicios-logica';

describe('exercícios de lógica digital', () => {
  it('a resposta de referência de cada exercício passa na conferência', () => {
    for (const p of EXERCICIOS_LOGICA) {
      const ref = p.tipo === 'escolha' ? p.resposta : p.tipo === 'numero' ? String(p.resposta) : respostaDe(p).replace(/ /g, p.tipo === 'bits' ? '' : ' ');
      expect(conferirPergunta(p, ref)).withContext(p.id).toBeTrue();
    }
  });

  it('ids únicos e todos com explicação', () => {
    const ids = EXERCICIOS_LOGICA.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    EXERCICIOS_LOGICA.forEach(p => expect(p.explicacao.length).withContext(p.id).toBeGreaterThan(10));
    expect(EXERCICIOS_LOGICA.length).toBeGreaterThanOrEqual(30);
  });

  it('aceita outra expressão equivalente e mostra um contraexemplo quando erra', () => {
    const p = EXERCICIOS_LOGICA.find(x => x.id === 'ctx-ventilador')!;
    expect(conferirPergunta(p, '!N & (M | T & P)')).toBeTrue();
    expect(conferirPergunta(p, '(T & P) | M')).toBeFalse();
    expect(mensagemDe(p, '(T & P) | M')).toContain('N=1');
    expect(mensagemDe(p, 'T &')).toContain('operando');
  });

  it('simplificação: exige equivalência, menos portas e respeita as portas permitidas', () => {
    const abs = EXERCICIOS_LOGICA.find(x => x.id === 'simp-absorcao')!;
    expect(conferirPergunta(abs, 'A')).toBeTrue();
    expect(conferirPergunta(abs, 'A | (A & B)')).toBeFalse();
    expect(mensagemDe(abs, 'A | (A & B)')).toContain('simplificar');
    expect(mensagemDe(abs, 'B')).toContain('equivalente');
    const dm = EXERCICIOS_LOGICA.find(x => x.id === 'simp-demorgan-e')!;
    expect(conferirPergunta(dm, '!A | !B')).toBeTrue();
    expect(conferirPergunta(dm, 'A NAND B')).toBeFalse();
    expect(mensagemDe(dm, 'A NAND B')).toContain('não vale');
  });
});
