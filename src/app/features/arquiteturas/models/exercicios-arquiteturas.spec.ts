import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_ARQUITETURAS } from './exercicios-arquiteturas';

describe('exercícios de arquiteturas de processador', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_ARQUITETURAS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência é aceita', () => {
    for (const p of EXERCICIOS_ARQUITETURAS) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores conhecidos', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_ARQUITETURAS.find(p => p.id === id)!);
    expect(get('ar-acum')).toBe('3');
    expect(get('ar-memmem')).toBe('1');
    expect(get('ar-regreg')).toBe('4');
    expect(get('ar-comp-pilha')).toBe('8');
    expect(get('ar-comp-acum')).toBe('7');
    expect(get('ar-comp-memmem')).toBe('3');
    expect(get('ar-comp-acessos')).toBe('9');
    expect(get('ar-comp-regreg')).toBe('8');
    expect(get('ar-cisc-tempo')).toBe('6');
    expect(get('ar-risc-tempo')).toBe('6');
  });
});
