import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_CACHE } from './exercicios-cache';

describe('exercícios de cache', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_CACHE.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência de cada pergunta é aceita', () => {
    for (const p of EXERCICIOS_CACHE) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('as respostas calculadas pelo simulador batem com as do enunciado', () => {
    const get = (id: string) => EXERCICIOS_CACHE.find(p => p.id === id)!;
    expect(respostaDe(get('ch-seq-falhas'))).toBe('2');
    expect(respostaDe(get('ch-seq'))).toBe('fffaaff');
    expect(respostaDe(get('ch-conflito'))).toBe('0');
    expect(respostaDe(get('ch-duas-vias'))).toBe('2');
    expect(respostaDe(get('ch-campos'))).toBe('3');
  });
});
