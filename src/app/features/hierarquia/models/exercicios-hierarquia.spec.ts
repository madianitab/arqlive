import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_HIERARQUIA } from './exercicios-hierarquia';

describe('exercícios de hierarquia de memória', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_HIERARQUIA.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência é aceita', () => {
    for (const p of EXERCICIOS_HIERARQUIA) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores do material', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_HIERARQUIA.find(p => p.id === id)!);
    expect(get('hm-cap-bytes')).toBe('4096');
    expect(get('hm-bits-end')).toBe('16');
    expect(get('hm-32bits')).toBe('4');
    expect(get('hm-tn1')).toBe('1.22');
    expect(get('hm-tn2')).toBe('0.51');
    expect(get('hm-ddr-banda')).toBe('3200');
  });
});
