import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_ES } from './exercicios-es';

describe('exercícios de E/S', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_ES.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência é aceita', () => {
    for (const p of EXERCICIOS_ES) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores do material', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_ES.find(p => p.id === id)!);
    expect(get('es-prog-total')).toBe('84');
    expect(get('es-int-total')).toBe('128');
    expect(get('es-int-livre')).toBe('80');
    expect(get('es-dma-total')).toBe('106');
    expect(get('es-dma-sep')).toBe('110');
    expect(get('es-serial-bits')).toBe('11');
    expect(get('es-serial-tempo')).toBe('1000');
  });
});
