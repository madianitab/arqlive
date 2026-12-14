import { Pergunta } from '../../comum/models/quiz';
import { compararExpressoes } from './simplificar';
import { maquinaDe, pulsar } from './sequenciais';

const equivalente = (referencia: string, rotulo: string) => (resposta: string) => {
  const c = compararExpressoes(resposta, referencia);
  if (!c.ok) return { ok: false, mensagem: c.erro };
  if (c.iguais) return { ok: true };
  const ce = c.contraexemplo!;
  const valores = Object.entries(ce.valores).map(([k, v]) => `${k}=${v}`).join(', ');
  return { ok: false, mensagem: `Com ${valores}, a sua expressão dá ${ce.a} e ${rotulo} vale ${ce.b}.` };
};

/** Estado final depois de uma sequência de entradas (índices), a partir do estado inicial. */
const rodar = (id: Parameters<typeof maquinaDe>[0], entradas: number[]): string => {
  const m = maquinaDe(id);
  return m.estados[entradas.reduce((s, e) => pulsar(m, s, e), m.inicial)];
};

const lampada5 = rodar('lampada', Array(5).fill(0)); // Acesa
const cont5 = rodar('contador', Array(5).fill(1)); // 01
const cont7 = rodar('contador', Array(7).fill(1)); // 11
const fech = rodar('fechadura', [0, 2, 1]); // Aberta
const fechErro = rodar('fechadura', [0, 2, 2]); // Início
const est = rodar('estacionamento', [1, 1, 1, 2]); // 2 carros
const est2 = rodar('estacionamento', [2, 2, 1]); // 1 carro

export const EXERCICIOS_SEQUENCIAIS: Pergunta[] = [
  // ───────────── conceitos ─────────────
  {
    id: 'seq-memoria', tipo: 'escolha', tema: 'Sequencial × combinacional',
    opcoes: [
      'No sequencial a saída depende também do estado guardado (memória); no combinacional só das entradas atuais.',
      'O sequencial não usa portas lógicas.',
      'O combinacional usa clock e o sequencial não.',
      'Não há diferença: os dois guardam o último valor.',
    ],
    resposta: 0,
    enunciado: 'Qual é a diferença entre um circuito combinacional e um sequencial?',
    explicacao: 'O circuito sequencial tem memória (flip-flops): a saída depende das entradas e do que foi guardado antes. O combinacional não guarda nada.',
  },
  {
    id: 'seq-ff-bits', tipo: 'numero', tema: 'Flip-flop D', resposta: 1,
    enunciado: 'Quantos bits um flip-flop D guarda?',
    explicacao: 'Um bit: Q = 0 ou Q = 1.',
  },
  {
    id: 'seq-ff-pulso', tipo: 'numero', tema: 'Flip-flop D', resposta: 1,
    enunciado: 'Um flip-flop D está com Q = 0. Com D = 1, quanto vale Q logo depois do pulso do clock?',
    dica: 'No pulso, Q copia D.',
    explicacao: 'No pulso do clock, Q recebe o valor de D. Como D = 1, Q passa a 1.',
  },
  {
    id: 'seq-ff-sem-pulso', tipo: 'escolha', tema: 'Flip-flop D',
    opcoes: ['Q continua com o valor antigo.', 'Q passa a valer D na hora.', 'Q vira 0.', 'Q vira 1.'],
    resposta: 0,
    enunciado: 'O flip-flop D está com Q = 1 e a entrada D muda para 0, mas o clock ainda não pulsou. O que acontece com Q?',
    explicacao: 'O flip-flop só copia D no pulso (na borda) do clock. Entre os pulsos ele mantém o valor guardado.',
  },
  // ───────────── lâmpada ─────────────
  {
    id: 'seq-lamp', tipo: 'texto', tema: 'Lâmpada (Q\' em D)', aceitas: [lampada5.toLowerCase(), 'acesa', 'ligada', '1'],
    enunciado: "A lâmpada começa apagada, com o Q' ligado na entrada D. Depois de 5 pulsos do clock, ela está acesa ou apagada?",
    dica: 'A cada pulso ela troca de estado.',
    explicacao: `Pulsos ímpares acendem e pulsos pares apagam: depois de 5 pulsos ela está ${lampada5.toLowerCase()}.`,
  },
  {
    id: 'seq-lamp-freq', tipo: 'numero', tema: "Lâmpada (Q' em D)", resposta: 5,
    enunciado: "Com o clock a 10 Hz, com que frequência (em Hz, só o número) a saída Q desse circuito (Q' em D) oscila?",
    dica: 'A lâmpada leva dois pulsos para completar um ciclo (acende e apaga).',
    explicacao: 'Cada ciclo da saída gasta 2 pulsos do clock: a frequência cai à metade, 5 Hz. Por isso o circuito é um divisor de frequência por 2.',
  },
  {
    id: 'seq-lamp-eq', tipo: 'verificada', tema: "Lâmpada (Q' em D)", exemplo: '!Q0', placeholder: 'D0 = ...',
    enunciado: 'Escreva a equação da entrada D do flip-flop da lâmpada, em função do Q atual (chame de Q0).',
    dica: "É o Q barrado ligado em D.",
    explicacao: 'D0 = Q̅0: o próximo valor é o contrário do atual.',
    verificar: equivalente('!Q0', 'o D esperado'),
  },
  // ───────────── contador ─────────────
  {
    id: 'seq-cont5', tipo: 'texto', tema: 'Contador de 2 bits', aceitas: [cont5],
    enunciado: 'O contador de 2 bits começa em 00. Com EN = 1, qual é o valor (Q1 Q0) depois de 5 pulsos?',
    dica: 'Conta 00, 01, 10, 11, 00, 01…',
    explicacao: `Depois de 4 pulsos ele volta a 00; o quinto leva a ${cont5}.`,
  },
  {
    id: 'seq-cont7', tipo: 'texto', tema: 'Contador de 2 bits', aceitas: [cont7],
    enunciado: 'E depois de 7 pulsos com EN = 1?',
    explicacao: `7 = 4 + 3: uma volta completa e mais 3 pulsos → ${cont7}.`,
  },
  {
    id: 'seq-cont-ff', tipo: 'numero', tema: 'Contador de 2 bits', resposta: 3,
    enunciado: 'Quantos flip-flops são necessários para um contador que conta de 0 até 7?',
    dica: 'Com n flip-flops são 2ⁿ valores.',
    explicacao: '8 valores = 2³, então 3 flip-flops.',
  },
  {
    id: 'seq-cont-en', tipo: 'texto', tema: 'Contador de 2 bits', aceitas: ['00', '0 0'],
    enunciado: 'O contador está em 00 e recebe 3 pulsos com EN = 0. Quanto ele marca?',
    explicacao: 'Com EN = 0 o contador não conta: o estado se mantém em 00.',
  },
  {
    id: 'seq-cont-eq', tipo: 'verificada', tema: 'Contador de 2 bits', exemplo: 'Q0 ^ EN', placeholder: 'D0 = ...',
    enunciado: 'Escreva a equação da entrada D0 do contador de 2 bits (em função de Q0 e EN).',
    dica: 'Com EN = 1, o bit menos significativo troca a cada pulso; com EN = 0, fica como está.',
    explicacao: 'D0 = Q0 ⊕ EN: troca quando EN = 1 e mantém quando EN = 0.',
    verificar: equivalente('Q0 ^ EN', 'o D0 esperado'),
  },
  // ───────────── registrador ─────────────
  {
    id: 'seq-reg-manter', tipo: 'texto', tema: 'Registrador de 4 bits', aceitas: ['0101'],
    enunciado: 'O registrador guarda 0101. Com LOAD = 0 e D = 1111, qual valor ele guarda depois do pulso?',
    explicacao: 'Com LOAD = 0 o MUX realimenta a saída do próprio flip-flop: o valor 0101 é mantido.',
  },
  {
    id: 'seq-reg-load', tipo: 'texto', tema: 'Registrador de 4 bits', aceitas: ['1111'],
    enunciado: 'E com LOAD = 1 e D = 1111?',
    explicacao: 'Com LOAD = 1 o MUX escolhe o dado D: o registrador carrega 1111 no pulso.',
  },
  {
    id: 'seq-reg-mux', tipo: 'numero', tema: 'Registrador de 4 bits', resposta: 4,
    enunciado: 'Quantos multiplexadores 2:1 (um por bit) o registrador de 4 bits com load usa?',
    dica: 'Cada flip-flop precisa escolher entre o dado novo e o valor atual.',
    explicacao: 'Um MUX 2:1 na entrada D de cada flip-flop: 4 multiplexadores.',
  },
  // ───────────── máquinas de estados ─────────────
  {
    id: 'seq-sem-ff', tipo: 'numero', tema: 'Semáforo', resposta: 2,
    enunciado: 'Quantos flip-flops são necessários para guardar os 3 estados do semáforo (verde, amarelo, vermelho)?',
    explicacao: '3 estados precisam de 2 bits (1 bit só distingue 2 estados). Um dos 4 códigos fica sem uso.',
  },
  {
    id: 'seq-sem-seq', tipo: 'texto', tema: 'Semáforo', aceitas: ['verde'],
    enunciado: 'O semáforo está vermelho. Depois de um pulso, qual cor acende?',
    explicacao: 'A sequência é verde → amarelo → vermelho → verde.',
  },
  {
    id: 'seq-fech-abre', tipo: 'texto', tema: 'Fechadura', aceitas: ['132', '1 3 2', '1,3,2', '1-3-2', '1 , 3 , 2'],
    enunciado: 'Qual sequência de teclas abre a fechadura?',
    explicacao: `A fechadura precisa de 1, depois 3, depois 2 (estado final: ${fech.toLowerCase()}).`,
  },
  {
    id: 'seq-fech-erro', tipo: 'texto', tema: 'Fechadura', aceitas: [fechErro.toLowerCase(), 'inicio', 'início'],
    enunciado: 'Apertando 1, 3 e depois 3, em que estado a fechadura fica?',
    dica: 'Depois de 1 e 3, ela espera um 2.',
    explicacao: `A terceira tecla errada volta a fechadura para o ${fechErro.toLowerCase()}.`,
  },
  {
    id: 'seq-fech-min', tipo: 'numero', tema: 'Fechadura', resposta: 3,
    enunciado: 'Qual é o menor número de pulsos (teclas) que abre a fechadura 1 → 3 → 2?',
    explicacao: 'São três teclas, uma por pulso, na ordem 1, 3, 2.',
  },
  {
    id: 'seq-est', tipo: 'numero', tema: 'Contador de estacionamento', resposta: 2,
    enunciado: 'No estacionamento (começa vazio), entram 3 carros e sai 1. Quantos carros há?',
    explicacao: `3 − 1 = 2 carros (estado: ${est}).`,
  },
  {
    id: 'seq-est-zero', tipo: 'numero', tema: 'Contador de estacionamento', resposta: 1,
    enunciado: 'Começando vazio, saem 2 carros (sensor de saída disparado 2 vezes) e depois entra 1. Quantos carros o contador mostra?',
    dica: 'O contador não passa abaixo de 0.',
    explicacao: `O contador fica em 0 nas saídas (não existe número negativo de carros) e depois sobe para 1 (estado: ${est2}).`,
  },
  {
    id: 'seq-est-ff', tipo: 'numero', tema: 'Contador de estacionamento', resposta: 3,
    enunciado: 'O estacionamento tem 5 estados (0 a 4 carros). Quantos flip-flops guardam o estado?',
    explicacao: '5 estados exigem 3 bits (2² = 4 não bastam, 2³ = 8 sobram).',
  },
];
