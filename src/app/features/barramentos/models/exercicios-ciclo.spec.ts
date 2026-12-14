import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_CICLO } from './exercicios-ciclo';

describe('exercícios do ciclo de barramento', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_CICLO.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência é aceita', () => {
    for (const p of EXERCICIOS_CICLO) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores do material', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_CICLO.find(p => p.id === id)!);
    expect(get('bc-posicoes')).toBe('65536');
    expect(get('bc-ciclos')).toBe('4');
    expect(get('bc-acessos')).toBe('2');
    expect(get('bc-banda')).toBe('800');
  });
});
