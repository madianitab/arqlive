import { ARQUITETURAS, ErroExpressao, avaliar, executar, lerAtribuicao, nomesDaAtribuicao, valoresIniciais, tempoExecucaoUs, traduzir, traduzirTodas, validarMaquina } from './arquiteturas';

const texto = (e: string, arq: Parameters<typeof traduzir>[1]) => traduzir(lerAtribuicao(e), arq).instrucoes.map(i => i.texto);

describe('arquiteturas de processador', () => {
  it('C = A + B nas cinco arquiteturas (exemplos da aula)', () => {
    expect(texto('C = A + B', 'pilha')).toEqual(['PUSH A', 'PUSH B', 'ADD', 'POP C']);
    expect(texto('C = A + B', 'acumulador')).toEqual(['LOAD A', 'ADD B', 'STORE C']);
    expect(texto('C = A + B', 'memoria-memoria')).toEqual(['ADD C, A, B']);
    expect(texto('C = A + B', 'registrador-memoria')).toEqual(['LOAD R1,A', 'ADD R1,B', 'STORE C,R1']);
    expect(texto('C = A + B', 'registrador-registrador')).toEqual(['LOAD R1,A', 'LOAD R2,B', 'ADD R3,R1,R2', 'STORE C,R3']);
  });

  it('contagem de instruções e de acessos à memória em C = A + B', () => {
    const r = Object.fromEntries(traduzirTodas(lerAtribuicao('C = A + B')).map(p => [p.arquitetura, p]));
    expect(r['pilha']?.total).toBe(4);
    expect(r['pilha']?.acessosMemoria).toBe(3);
    expect(r['acumulador']?.acessosMemoria).toBe(3);
    expect(r['memoria-memoria']?.total).toBe(1);
    expect(r['memoria-memoria']?.acessosMemoria).toBe(3);
    expect(r['registrador-registrador']?.total).toBe(4);
    expect(r['registrador-registrador']?.acessosMemoria).toBe(3);
  });

  it('precedência: * antes de +', () => {
    expect(texto('D = A + B * C', 'pilha')).toEqual(['PUSH A', 'PUSH B', 'PUSH C', 'MUL', 'ADD', 'POP D']);
    expect(texto('D = (A + B) * C', 'pilha')).toEqual(['PUSH A', 'PUSH B', 'ADD', 'PUSH C', 'MUL', 'POP D']);
  });

  it('acumulador usa temporário quando os dois lados são expressões', () => {
    expect(texto('E = (A + B) * (C - D)', 'acumulador')).toEqual(['LOAD C', 'SUB D', 'STORE T1', 'LOAD A', 'ADD B', 'MUL T1', 'STORE E']);
  });

  it('memória–memória usa temporários em memória', () => {
    expect(texto('E = (A + B) * (C - D)', 'memoria-memoria')).toEqual(['ADD T1, A, B', 'SUB T2, C, D', 'MUL E, T1, T2']);
  });

  it('registrador–memória reaproveita registradores', () => {
    expect(texto('E = (A + B) * (C - D)', 'registrador-memoria')).toEqual(['LOAD R1,A', 'ADD R1,B', 'LOAD R2,C', 'SUB R2,D', 'MUL R1,R2', 'STORE E,R1']);
  });

  it('subtração com a variável à esquerda e expressão à direita no acumulador', () => {
    expect(texto('X = A - (B + C)', 'acumulador')).toEqual(['LOAD B', 'ADD C', 'STORE T1', 'LOAD A', 'SUB T1', 'STORE X']);
  });

  it('atribuição simples', () => {
    expect(texto('B = A', 'acumulador')).toEqual(['LOAD A', 'STORE B']);
    expect(texto('B = A', 'memoria-memoria')).toEqual(['MOVE B, A']);
  });

  it('rejeita expressões inválidas', () => {
    for (const e of ['', 'A + B', 'C = A +', 'C = (A + B', 'C = A + 3', 'C = A $ B', '1 = A', 'C = A = B']) {
      expect(() => lerAtribuicao(e)).withContext(e).toThrowError(ErroExpressao);
    }
  });

  it('T = N × CPI ÷ f', () => {
    // 1000 instruções, CPI 2, 500 MHz → 1000 × 2 / 500 = 4 µs
    expect(tempoExecucaoUs({ nome: 'X', instrucoes: 1000, cpi: 2, clockMHz: 500 })).toBe(4);
    expect(validarMaquina({ nome: 'X', instrucoes: 1000, cpi: 2, clockMHz: 500 })).toBe('');
    expect(validarMaquina({ nome: 'X', instrucoes: 0, cpi: 2, clockMHz: 500 })).not.toBe('');
  });

  it('a execução passo a passo chega ao mesmo valor em todas as arquiteturas', () => {
    for (const e of ['C = A + B', 'D = A + B * C', 'E = (A + B) * (C - D)', 'X = A - (B + C)', 'Y = (A - B) - (C - D)', 'Z = A * B - C * D']) {
      const a = lerAtribuicao(e);
      const ini = valoresIniciais(nomesDaAtribuicao(a));
      const esperado = avaliar(a.arvore, ini);
      for (const arq of ARQUITETURAS) {
        const est = executar(traduzir(a, arq.id), ini);
        expect(est.length).withContext(e + arq.id).toBe(traduzir(a, arq.id).total + 1);
        expect(est[est.length - 1]?.mem[a.destino]).withContext(`${e} em ${arq.nome}`).toBe(esperado);
      }
    }
  });

  it('pilha: estado após PUSH A, PUSH B', () => {
    const a = lerAtribuicao('C = A + B');
    const est = executar(traduzir(a, 'pilha'), { A: 2, B: 3 });
    expect(est[2]?.pilha).toEqual([2, 3]);
    expect(est[3]?.pilha).toEqual([5]);
    expect(est[4]?.pilha).toEqual([]);
  });

  it('valores iniciais por ordem alfabética', () => {
    expect(valoresIniciais(['B', 'A', 'B', 'C'])).toEqual({ A: 2, B: 3, C: 4 });
  });
});
