import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_COMBINACIONAIS } from './exercicios-combinacionais';

describe('exercícios de circuitos combinacionais', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_COMBINACIONAIS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência de cada pergunta é aceita', () => {
    for (const p of EXERCICIOS_COMBINACIONAIS) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('expressões erradas são recusadas e equivalentes são aceitas', () => {
    const mux = EXERCICIOS_COMBINACIONAIS.find(p => p.id === 'mux-expr')!;
    expect(conferirPergunta(mux, 'S & I0 | !S & I1')).toBeFalse();
    expect(conferirPergunta(mux, 'S & I1 | !S & I0')).toBeTrue();
    const dec = EXERCICIOS_COMBINACIONAIS.find(p => p.id === 'dec-expr')!;
    expect(conferirPergunta(dec, '!A0 & A1')).toBeTrue();
  });
});
