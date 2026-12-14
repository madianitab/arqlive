import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_PARALELISMO } from './exercicios-paralelismo';

describe('exercícios de paralelismo', () => {
  it('ids únicos e respostas de referência aceitas', () => {
    const ids = EXERCICIOS_PARALELISMO.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of EXERCICIOS_PARALELISMO) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores conhecidos', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_PARALELISMO.find(p => p.id === id)!);
    expect(get('pa-corrida-2')).toBe('1');
    expect(get('pa-corrida-3')).toBe('1');
    expect(get('pa-gran-grossa')).toBe('255');
    expect(get('pa-gran-fina')).toBe('1500');
    expect(get('pa-gran-desb')).toBe('400');
  });
});
