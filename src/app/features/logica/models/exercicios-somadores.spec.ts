import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_SOMADORES } from './exercicios-somadores';

describe('exercícios de somadores', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_SOMADORES.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência de cada pergunta é aceita pela conferência', () => {
    for (const p of EXERCICIOS_SOMADORES) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('respostas erradas não passam', () => {
    const cout = EXERCICIOS_SOMADORES.find(p => p.id === 'sc-cout')!;
    expect(conferirPergunta(cout, '0 0 0 0 0 0 0 0')).toBeFalse();
    const expr = EXERCICIOS_SOMADORES.find(p => p.id === 'sc-expr')!;
    expect(conferirPergunta(expr, 'A & B')).toBeFalse();
    expect(conferirPergunta(expr, 'A&B | A&C | B&C')).toBeTrue();
  });
});
