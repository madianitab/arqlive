import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_PIPELINE } from './exercicios-pipeline';

describe('exercícios de pipeline', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_PIPELINE.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência de cada pergunta é aceita', () => {
    for (const p of EXERCICIOS_PIPELINE) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores conhecidos do material da aula', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_PIPELINE.find(p => p.id === id)!);
    expect(get('pl-lavajato')).toBe('300');
    expect(get('pl-lavajato-pipe')).toBe('120');
    expect(get('pl-formula')).toBe('2008');
    expect(get('pl-dados')).toBe('2');
    expect(get('pl-fwd')).toBe('0');
    expect(get('pl-loaduso')).toBe('1');
    expect(get('pl-total')).toBe('8');
    expect(get('pl-flush')).toBe('2');
  });
});
