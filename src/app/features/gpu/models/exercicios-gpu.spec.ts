import { conferirPergunta, respostaDe } from '../../comum/models/quiz';
import { EXERCICIOS_GPU } from './exercicios-gpu';

describe('exercícios de GPU', () => {
  it('ids únicos', () => {
    const ids = EXERCICIOS_GPU.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a resposta de referência é aceita', () => {
    for (const p of EXERCICIOS_GPU) {
      const resp = p.tipo === 'escolha' ? p.resposta : respostaDe(p);
      expect(conferirPergunta(p, resp)).withContext(p.id).toBeTrue();
    }
  });

  it('valores do material', () => {
    const get = (id: string) => respostaDe(EXERCICIOS_GPU.find(p => p.id === id)!);
    expect(get('gpu-indice')).toBe('11');
    expect(get('gpu-blocos')).toBe('4');
    expect(get('gpu-ociosas')).toBe('24');
    expect(get('gpu-warps-bloco')).toBe('2');
    expect(get('gpu-diverge')).toBe('2');
    expect(get('gpu-diverge-ef')).toBe('50');
    expect(get('gpu-warps-esconder')).toBe('4');
  });
});
