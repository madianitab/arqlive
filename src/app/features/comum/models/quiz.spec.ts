import { Pergunta, conferirPergunta, lerNumero, mensagemDe, normalizar, placar, respostaDe, temasDe } from './quiz';

const base = { id: 'x', tema: 'T', enunciado: 'e', explicacao: 'x' };

describe('quiz', () => {
  it('normaliza texto sem acento, caixa e espaços', () => {
    expect(normalizar(' Não  E ')).toBe('naoe');
  });

  it('lê números com vírgula e milhar', () => {
    expect(lerNumero('3,5')).toBe(3.5);
    expect(lerNumero('1.024')).toBe(1024);
    expect(lerNumero('1.024,5')).toBe(1024.5);
    expect(lerNumero('abc')).toBeNull();
    expect(lerNumero('')).toBeNull();
  });

  it('confere número com tolerância', () => {
    const p: Pergunta = { ...base, tipo: 'numero', resposta: 13, tolerancia: 0.01 };
    expect(conferirPergunta(p, '13')).toBeTrue();
    expect(conferirPergunta(p, '13,005')).toBeTrue();
    expect(conferirPergunta(p, '14')).toBeFalse();
    expect(conferirPergunta(p, '')).toBeFalse();
  });

  it('confere texto, escolha e bits', () => {
    const t: Pergunta = { ...base, tipo: 'texto', aceitas: ['NAND', 'NÃO E'] };
    expect(conferirPergunta(t, 'nao e')).toBeTrue();
    expect(conferirPergunta(t, 'nor')).toBeFalse();
    const e: Pergunta = { ...base, tipo: 'escolha', opcoes: ['a', 'b'], resposta: 1 };
    expect(conferirPergunta(e, 1)).toBeTrue();
    expect(conferirPergunta(e, '1')).toBeTrue();
    expect(conferirPergunta(e, 0)).toBeFalse();
    const b: Pergunta = { ...base, tipo: 'bits', resposta: '0110' };
    expect(conferirPergunta(b, '0 1 1 0')).toBeTrue();
    expect(conferirPergunta(b, '0111')).toBeFalse();
  });

  it('confere resposta verificada por função e devolve a mensagem', () => {
    const p: Pergunta = {
      ...base, tipo: 'verificada', exemplo: 'ok',
      verificar: r => (r === 'ok' ? { ok: true } : { ok: false, mensagem: 'tente de novo' }),
    };
    expect(conferirPergunta(p, 'ok')).toBeTrue();
    expect(conferirPergunta(p, 'x')).toBeFalse();
    expect(conferirPergunta(p, '')).toBeFalse();
    expect(mensagemDe(p, 'x')).toBe('tente de novo');
    expect(mensagemDe(p, 'ok')).toBe('');
    expect(respostaDe(p)).toBe('ok');
  });

  it('mostra a resposta de referência e calcula o placar', () => {
    const ps: Pergunta[] = [
      { ...base, id: 'a', tipo: 'bits', resposta: '0110' },
      { ...base, id: 'b', tipo: 'numero', resposta: 8, unidade: 'bits' },
    ];
    expect(respostaDe(ps[0])).toBe('0 1 1 0');
    expect(respostaDe(ps[1])).toBe('8 bits');
    expect(placar(ps, { a: '0110', b: '7' })).toEqual({ certas: 1, total: 2 });
    expect(temasDe(ps)).toEqual(['T']);
  });
});
