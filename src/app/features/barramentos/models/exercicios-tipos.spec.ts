import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_TIPOS } from './exercicios-tipos';

describe('exercícios de tipos de barramento', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_TIPOS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência é aceita', () => {
    for (const p of EXERCICIOS_TIPOS) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores conhecidos', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_TIPOS.find(p => p.id === id)!);
    expect(get('tb-linhas')).toBe('32');
    expect(get('tb-palavra')).toBe('24');
    expect(get('tb-bloco')).toBe('10');
    expect(get('tb-mux-bloco')).toBe('11');
    expect(get('tb-central')).toBe('D1');
    expect(get('tb-distrib')).toBe('D1');
    expect(get('tb-sinc-tempo')).toBe('40');
    expect(get('tb-assinc-tempo')).toBe('29');
  });
});
