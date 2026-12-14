import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_SEQUENCIAIS } from './exercicios-sequenciais';

describe('exercícios de circuitos sequenciais', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_SEQUENCIAIS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência de cada pergunta é aceita', () => {
    for (const p of EXERCICIOS_SEQUENCIAIS) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('respostas erradas são recusadas', () => {
    const eq = EXERCICIOS_SEQUENCIAIS.find(p => p.id === 'seq-cont-eq')!;
    expect(conferirPergunta(eq, 'Q0 & EN')).toBeFalse();
    expect(conferirPergunta(eq, 'Q0 & !EN | !Q0 & EN')).toBeTrue();
    const c = EXERCICIOS_SEQUENCIAIS.find(p => p.id === 'seq-cont5')!;
    expect(conferirPergunta(c, '10')).toBeFalse();
  });
});
