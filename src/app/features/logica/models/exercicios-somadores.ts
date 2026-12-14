import { Pergunta } from '../../comum/models/quiz';
import { Bit } from './portas';
import { compararExpressoes } from './simplificar';
import { bitsParaNumero, meioSomador, numeroParaBits, somadorCompleto, somar, textoBits } from './somadores';

/** Coluna de uma saída do somador completo, com A B Cin de 000 a 111. */
const colunaCompleta = (campo: 'soma' | 'vaiUm'): string => {
  let s = '';
  for (const a of [0, 1] as Bit[]) for (const b of [0, 1] as Bit[]) for (const c of [0, 1] as Bit[]) s += somadorCompleto(a, b, c)[campo];
  return s;
};
const colunaMeio = (campo: 'soma' | 'vaiUm'): string => {
  let s = '';
  for (const a of [0, 1] as Bit[]) for (const b of [0, 1] as Bit[]) s += meioSomador(a, b)[campo];
  return s;
};

/** Soma em n bits: devolve o vetor da soma (texto) e o vai-um final. */
const soma = (x: number, y: number, n = 4, cin: Bit = 0) => {
  const r = somar(numeroParaBits(x, n), numeroParaBits(y, n), cin);
  return { texto: textoBits(r.soma), vaiUm: r.vaiUm, valor: bitsParaNumero(r.soma) };
};

const equivalente = (referencia: string, rotulo: string) => (resposta: string) => {
  const c = compararExpressoes(resposta, referencia);
  if (!c.ok) return { ok: false, mensagem: c.erro };
  if (c.iguais) return { ok: true };
  const ce = c.contraexemplo!;
  const valores = Object.entries(ce.valores).map(([k, v]) => `${k}=${v}`).join(', ');
  return { ok: false, mensagem: `Com ${valores}, a sua expressão dá ${ce.a} e ${rotulo} vale ${ce.b}.` };
};

const s1 = soma(5, 3), s2 = soma(7, 1), s3 = soma(9, 9), s4 = soma(15, 1), s5 = soma(6, 7);

export const EXERCICIOS_SOMADORES: Pergunta[] = [
  // ───────────── meio somador ─────────────
  {
    id: 'ms-soma', tipo: 'bits', tema: 'Meio somador', resposta: colunaMeio('soma'),
    enunciado: 'Qual é a coluna da soma S de um meio somador para A B = 00, 01, 10, 11 (nesta ordem)?',
    dica: 'S é 1 quando só uma das entradas é 1 (XOR).',
    explicacao: 'S = A ⊕ B → 0 1 1 0. Em binário, 1 + 1 dá 0 e "vai um".',
  },
  {
    id: 'ms-cout', tipo: 'bits', tema: 'Meio somador', resposta: colunaMeio('vaiUm'),
    enunciado: 'Qual é a coluna do vai-um (Cout) de um meio somador para A B = 00, 01, 10, 11 (nesta ordem)?',
    dica: 'O vai-um só acontece quando os dois bits valem 1.',
    explicacao: 'Cout = A · B → 0 0 0 1.',
  },
  {
    id: 'ms-portas', tipo: 'texto', tema: 'Meio somador', aceitas: ['xor e and', 'and e xor', 'xor and', 'and xor', 'xor,and', 'and,xor'],
    enunciado: 'Que duas portas formam um meio somador (uma para a soma e outra para o vai-um)?',
    dica: 'A soma é o "ou exclusivo"; o vai-um é o "e".',
    explicacao: 'Uma XOR gera a soma e uma AND gera o vai-um.',
  },
  {
    id: 'ms-expr', tipo: 'verificada', tema: 'Meio somador', exemplo: 'A ^ B', placeholder: 'escreva S',
    enunciado: 'Escreva a expressão da soma S de um meio somador. Vale qualquer expressão equivalente.',
    explicacao: 'S = A ⊕ B, que também pode ser escrita como A · B̅ + A̅ · B.',
    verificar: equivalente('A ^ B', 'a soma esperada'),
  },
  // ───────────── somador completo ─────────────
  {
    id: 'sc-soma', tipo: 'bits', tema: 'Somador completo', resposta: colunaCompleta('soma'),
    enunciado: 'Qual é a coluna da soma S de um somador completo para A B Cin = 000, 001, 010… 111 (nesta ordem)?',
    dica: 'S = 1 quando o número de entradas em 1 é ímpar.',
    explicacao: 'S = A ⊕ B ⊕ Cin → 0 1 1 0 1 0 0 1.',
  },
  {
    id: 'sc-cout', tipo: 'bits', tema: 'Somador completo', resposta: colunaCompleta('vaiUm'),
    enunciado: 'Qual é a coluna do vai-um Cout de um somador completo para A B Cin = 000, 001, 010… 111 (nesta ordem)?',
    dica: 'Cout = 1 quando pelo menos duas entradas valem 1.',
    explicacao: 'Cout vale 1 quando a soma das três entradas é 2 ou 3 → 0 0 0 1 0 1 1 1.',
  },
  {
    id: 'sc-1+1+1', tipo: 'texto', tema: 'Somador completo', aceitas: ['s=1,cout=1', 's=1 cout=1', '11', '1 1', 's1cout1', '1,1'],
    enunciado: 'Num somador completo, com A = 1, B = 1 e Cin = 1, quanto valem S e Cout? (ex.: S=0, Cout=1)',
    dica: '1 + 1 + 1 = 3, que em binário é 11.',
    explicacao: '1 + 1 + 1 = 11 em binário: S = 1 e Cout = 1.',
  },
  {
    id: 'sc-portas', tipo: 'numero', tema: 'Somador completo', resposta: 5,
    enunciado: 'Um somador completo feito com dois meios somadores e uma porta OU usa quantas portas lógicas no total? (conte XOR, AND e OR)',
    dica: 'Cada meio somador tem 2 portas; some a porta OU que junta os dois vai-uns.',
    explicacao: '2 meios somadores × 2 portas (XOR + AND) + 1 OR = 5 portas.',
  },
  {
    id: 'sc-expr', tipo: 'verificada', tema: 'Somador completo', exemplo: '(A & B) | (C & (A ^ B))', placeholder: 'Cout, com C = Cin',
    enunciado: 'Escreva a expressão do vai-um Cout do somador completo (use C para o Cin). Vale qualquer expressão equivalente.',
    dica: 'Cout = 1 quando A e B são 1, ou quando Cin é 1 e A, B diferem.',
    explicacao: 'Cout = A · B + Cin · (A ⊕ B) — também vale A·B + A·Cin + B·Cin (maioria).',
    verificar: equivalente('(A & B) | (C & (A ^ B))', 'o Cout esperado'),
  },
  // ───────────── somadores em cascata ─────────────
  {
    id: 'rc-n', tipo: 'numero', tema: 'Somador em cascata', resposta: 8,
    enunciado: 'Quantos somadores completos (ligados em cascata) são necessários para somar dois números de 8 bits, contando o primeiro, que também recebe o vai-um de entrada?',
    dica: 'Um somador por coluna de bits.',
    explicacao: 'Um por bit: 8 somadores completos (o primeiro vira um meio somador se não houver vai-um de entrada).',
  },
  {
    id: 'rc-5+3', tipo: 'numero', tema: 'Somador em cascata', resposta: s1.valor,
    enunciado: 'Num somador de 4 bits, A = 0101 e B = 0011. Qual é o resultado, em decimal?',
    dica: '0101 é 5 e 0011 é 3.',
    explicacao: `0101 + 0011 = ${s1.texto} (${s1.valor}).`,
  },
  {
    id: 'rc-7+1', tipo: 'texto', tema: 'Somador em cascata', aceitas: [s2.texto],
    enunciado: 'Num somador de 4 bits, A = 0111 e B = 0001. Qual é a soma (4 bits)?',
    dica: 'O vai-um é gerado na coluna 0 e passa por todas as colunas até a 3.',
    explicacao: `0111 + 0001 = ${s2.texto}: o vai-um percorre as colunas 0, 1 e 2 em cascata.`,
  },
  {
    id: 'rc-cin', tipo: 'numero', tema: 'Somador em cascata', resposta: soma(6, 7).valor,
    enunciado: 'Num somador de 4 bits, A = 0110 e B = 0111, com Cin = 0. Qual é o resultado em decimal?',
    explicacao: `6 + 7 = 13, que em 4 bits é ${s5.texto}.`,
  },
  {
    id: 'rc-estouro', tipo: 'escolha', tema: 'Somador em cascata',
    opcoes: [
      `0010 com vai-um final 1 (o resultado não coube em 4 bits)`,
      `1001 com vai-um final 0`,
      `0010 com vai-um final 0`,
      `1010 com vai-um final 1`,
    ],
    resposta: 0,
    enunciado: 'Num somador de 4 bits, A = 1001 e B = 1001. O que o somador entrega?',
    dica: '9 + 9 = 18, e o maior número de 4 bits é 15.',
    explicacao: `9 + 9 = 18 = 1 0010. O vai-um final fica "perdido": S = ${s3.texto} e Cout = ${s3.vaiUm} (estouro, ou overflow, para números sem sinal).`,
  },
  {
    id: 'rc-1111', tipo: 'texto', tema: 'Somador em cascata', aceitas: [s4.texto],
    enunciado: 'Num somador de 4 bits, A = 1111 e B = 0001. Quais são os 4 bits de S?',
    dica: 'O vai-um passa pelas quatro colunas.',
    explicacao: `15 + 1 = 16 = 1 0000: S = ${s4.texto} e o vai-um final vale ${s4.vaiUm}.`,
  },
  {
    id: 'rc-atraso', tipo: 'escolha', tema: 'Somador em cascata',
    opcoes: [
      'O vai-um de cada coluna só fica pronto depois do da coluna anterior.',
      'Todas as colunas usam o mesmo vai-um.',
      'O meio somador atrasa o sinal de clock.',
      'A soma é feita da coluna mais significativa para a menos.',
    ],
    resposta: 0,
    enunciado: 'Por que o somador ripple-carry fica mais lento quanto mais bits ele tem?',
    dica: 'Pense no caminho do vai-um de uma ponta a outra.',
    explicacao: 'O vai-um "escorre" de coluna em coluna (ripple): o atraso cresce com o número de bits. Existem somadores com vai-um antecipado (carry-lookahead) para reduzir isso.',
  },
];
