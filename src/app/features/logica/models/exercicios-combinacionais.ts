import { Pergunta } from '../../comum/models/quiz';
import { segmentosDoBcd } from './combinacionais';
import { compararExpressoes } from './simplificar';

const equivalente = (referencia: string, rotulo: string) => (resposta: string) => {
  const c = compararExpressoes(resposta, referencia);
  if (!c.ok) return { ok: false, mensagem: c.erro };
  if (c.iguais) return { ok: true };
  const ce = c.contraexemplo!;
  const valores = Object.entries(ce.valores).map(([k, v]) => `${k}=${v}`).join(', ');
  return { ok: false, mensagem: `Com ${valores}, a sua expressão dá ${ce.a} e ${rotulo} vale ${ce.b}.` };
};

/** Coluna de um segmento para os dígitos 0 a 9. */
const colunaSegmento = (seg: string): string =>
  Array.from({ length: 10 }, (_, d) => (segmentosDoBcd(d).includes(seg) ? '1' : '0')).join('');

export const EXERCICIOS_COMBINACIONAIS: Pergunta[] = [
  // ───────────── multiplexador ─────────────
  {
    id: 'mux-s1', tipo: 'texto', tema: 'Multiplexador', aceitas: ['i1', 'i 1', '1'],
    enunciado: 'Num MUX 2:1 com I0 = 0, I1 = 1 e S = 1, qual entrada aparece na saída Y? (I0 ou I1)',
    dica: 'S = 0 escolhe I0 e S = 1 escolhe I1.',
    explicacao: 'Com S = 1 o MUX escolhe I1; como I1 = 1, a saída Y é 1.',
  },
  {
    id: 'mux-valor', tipo: 'numero', tema: 'Multiplexador', resposta: 1,
    enunciado: 'Num MUX 4:1 com I0 I1 I2 I3 = 0 1 0 1 e S1 S0 = 11, quanto vale a saída Y?',
    dica: 'S1 S0 = 11 é o número 3: Y = I3.',
    explicacao: 'S1 S0 = 11 escolhe I3, que vale 1. Logo Y = 1.',
  },
  {
    id: 'mux-sel', tipo: 'numero', tema: 'Multiplexador', resposta: 3,
    enunciado: 'Quantas entradas de seleção tem um multiplexador de 8 entradas de dados?',
    dica: 'Com n entradas de seleção você escolhe entre 2ⁿ entradas.',
    explicacao: '2³ = 8, então são 3 entradas de seleção.',
  },
  {
    id: 'mux-16', tipo: 'numero', tema: 'Multiplexador', resposta: 4,
    enunciado: 'E para um multiplexador de 16 entradas de dados?',
    explicacao: '2⁴ = 16, então são 4 entradas de seleção.',
  },
  {
    id: 'mux-expr', tipo: 'verificada', tema: 'Multiplexador', exemplo: '(!S & I0) | (S & I1)', placeholder: 'Y = ...',
    enunciado: 'Escreva a expressão da saída Y de um MUX 2:1 (entradas I0, I1 e S). Vale qualquer expressão equivalente.',
    dica: 'Quando S = 0, passa I0; quando S = 1, passa I1.',
    explicacao: 'Y = S̅ · I0 + S · I1.',
    verificar: equivalente('(!S & I0) | (S & I1)', 'o MUX'),
  },
  // ───────────── demultiplexador ─────────────
  {
    id: 'demux-sel', tipo: 'numero', tema: 'Demultiplexador', resposta: 3,
    enunciado: 'Quantas entradas de seleção tem um demultiplexador 1→8?',
    explicacao: '8 saídas = 2³, então 3 entradas de seleção.',
  },
  {
    id: 'demux-sai', tipo: 'texto', tema: 'Demultiplexador', aceitas: ['y2', 'y 2', '2'],
    enunciado: 'Num DEMUX 1:4 com D = 1 e S1 S0 = 10, qual saída recebe o dado? (Y0, Y1, Y2 ou Y3)',
    dica: 'S1 S0 = 10 é o número 2.',
    explicacao: '10 em binário é 2: a entrada D vai para Y2; as outras saídas ficam em 0.',
  },
  {
    id: 'demux-expr', tipo: 'verificada', tema: 'Demultiplexador', exemplo: 'D & !S1 & S0', placeholder: 'Y1 = ...',
    enunciado: 'Escreva a expressão da saída Y1 do DEMUX 1:4 (entradas D, S1 e S0).',
    dica: 'Y1 recebe D só quando S1 S0 = 01.',
    explicacao: 'Y1 = D · S̅1 · S0.',
    verificar: equivalente('D & !S1 & S0', 'o Y1 esperado'),
  },
  // ───────────── decodificador ─────────────
  {
    id: 'dec-sai', tipo: 'numero', tema: 'Decodificador', resposta: 8,
    enunciado: 'Quantas saídas tem um decodificador 3→8?',
    explicacao: '3 entradas formam 2³ = 8 combinações, uma para cada saída.',
  },
  {
    id: 'dec-ativa', tipo: 'texto', tema: 'Decodificador', aceitas: ['y5', 'y 5', '5'],
    enunciado: 'Num decodificador 3→8 com A2 A1 A0 = 101, qual saída fica ativa? (ex.: Y3)',
    dica: '101 em binário é o número 5.',
    explicacao: '101 = 5, então só Y5 vale 1.',
  },
  {
    id: 'dec-expr', tipo: 'verificada', tema: 'Decodificador', exemplo: 'A1 & !A0', placeholder: 'Y2 = ...',
    enunciado: 'Escreva a expressão da saída Y2 do decodificador 2→4 (entradas A1 e A0).',
    dica: 'Y2 vale 1 só quando A1 A0 = 10.',
    explicacao: 'Y2 = A1 · A̅0.',
    verificar: equivalente('A1 & !A0', 'o Y2 esperado'),
  },
  // ───────────── display de 7 segmentos ─────────────
  {
    id: 'bcd-bits', tipo: 'numero', tema: 'Display de 7 segmentos', resposta: 4,
    enunciado: 'Quantos bits são necessários para representar um dígito decimal (0 a 9) em BCD?',
    explicacao: 'Dez valores precisam de 4 bits (3 bits só chegam a 8 valores). O BCD usa 0000 a 1001.',
  },
  {
    id: 'seg-7', tipo: 'numero', tema: 'Display de 7 segmentos', resposta: segmentosDoBcd(7).length,
    enunciado: 'Quantos segmentos acendem para mostrar o dígito 7?',
    explicacao: `O 7 acende os segmentos ${segmentosDoBcd(7).split('').join(', ')}.`,
  },
  {
    id: 'seg-8', tipo: 'numero', tema: 'Display de 7 segmentos', resposta: 7,
    enunciado: 'Quantos segmentos acendem para mostrar o dígito 8?',
    explicacao: 'O 8 acende todos os sete segmentos (a até g).',
  },
  {
    id: 'seg-1', tipo: 'texto', tema: 'Display de 7 segmentos', aceitas: ['b c', 'bc', 'b,c', 'b e c', 'cb', 'c b'],
    enunciado: 'Quais segmentos acendem para o dígito 1? (use as letras do display, ex.: a, b)',
    explicacao: 'O 1 usa só os dois segmentos da direita: b e c.',
  },
  {
    id: 'seg-a', tipo: 'bits', tema: 'Display de 7 segmentos', resposta: colunaSegmento('a'),
    enunciado: 'Qual é a coluna do segmento a (o de cima) para os dígitos 0, 1, 2… 9, nesta ordem? (1 = aceso)',
    dica: 'O segmento a fica apagado só no 1 e no 4.',
    explicacao: `Segmento a: ${colunaSegmento('a').split('').join(' ')}. Só o 1 e o 4 não usam o segmento de cima.`,
  },
  {
    id: 'seg-g', tipo: 'bits', tema: 'Display de 7 segmentos', resposta: colunaSegmento('g'),
    enunciado: 'Qual é a coluna do segmento g (o do meio) para os dígitos 0, 1, 2… 9, nesta ordem?',
    dica: 'O g fica apagado no 0, no 1 e no 7.',
    explicacao: `Segmento g: ${colunaSegmento('g').split('').join(' ')}.`,
  },
  {
    id: 'seg-invalido', tipo: 'escolha', tema: 'Display de 7 segmentos',
    opcoes: ['Nada na tabela do projeto: valores de 10 a 15 não são BCD, então o display fica apagado.', 'O dígito 10 aparece com dois displays.', 'O display mostra 9.', 'O circuito entra em erro e trava.'],
    resposta: 0,
    enunciado: 'O que acontece neste projeto se a entrada BCD for 1010 (10)?',
    explicacao: 'BCD só vai de 0000 a 1001. Os valores 1010 a 1111 são "não usados": neste conversor, todos os segmentos ficam apagados.',
  },
];

