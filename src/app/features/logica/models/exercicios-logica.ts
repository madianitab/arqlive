import { Pergunta } from '../../comum/models/quiz';
import { Bit, TipoPorta, calcularPorta, combinacoes, compilar, expressaoDeTabela, infoPorta, tiposDePortas, valorDe } from './portas';
import { compararExpressoes } from './simplificar';
import { converterPara } from './universal';

/** Coluna de saída da tabela-verdade de uma expressão (variáveis em ordem alfabética). */
const coluna = (expr: string): string => {
  const r = compilar(expr);
  if (!r.ok) throw new Error(`Expressão inválida no exercício: ${expr}`);
  return r.tabela.map(l => l.saida).join('');
};

const portas = (expr: string): number => {
  const r = compilar(expr);
  if (!r.ok) throw new Error(`Expressão inválida no exercício: ${expr}`);
  return r.portas;
};

/** Texto de uma combinação, ex.: "A=1, B=0". */
const textoValores = (v: Record<string, Bit>) => Object.entries(v).map(([k, x]) => `${k}=${x}`).join(', ');

/**
 * Pergunta em que o aluno escreve a expressão: vale qualquer expressão equivalente à de referência.
 * Se errar, a mensagem mostra uma combinação de entradas em que a resposta dele difere do esperado.
 */
const expressaoEquivalente = (
  id: string, tema: string, enunciado: string, contexto: string, referencia: string, explicacao: string, dica?: string,
): Pergunta => ({
  id, tema, enunciado, contexto, dica, explicacao, tipo: 'verificada', exemplo: referencia,
  placeholder: 'escreva a expressão, ex.: A & !B | C',
  verificar: resposta => {
    const c = compararExpressoes(resposta, referencia);
    if (!c.ok) return { ok: false, mensagem: c.erro };
    if (c.iguais) return { ok: true };
    const ce = c.contraexemplo!;
    return { ok: false, mensagem: `Com ${textoValores(ce.valores)}, a sua expressão dá ${ce.a} e o problema pede ${ce.b}.` };
  },
});

/** Pergunta de simplificação: equivalente à de referência, com no máximo as mesmas portas e só os tipos de portas permitidos. */
const simplificarExpressao = (
  id: string, enunciado: string, original: string, referencia: string, explicacao: string, dica?: string, permitidas?: TipoPorta[],
): Pergunta => ({
  id, tema: 'Simplificação e De Morgan', enunciado, contexto: `S = ${original}`, dica, explicacao, tipo: 'verificada', exemplo: referencia,
  placeholder: 'sua expressão simplificada',
  verificar: resposta => {
    const c = compararExpressoes(resposta, original);
    if (!c.ok) return { ok: false, mensagem: c.erro };
    if (!c.iguais) {
      const ce = c.contraexemplo!;
      return { ok: false, mensagem: `Não é equivalente: com ${textoValores(ce.valores)} a sua dá ${ce.a} e a original dá ${ce.b}.` };
    }
    const nova = compilar(resposta), ref = compilar(referencia);
    if (!nova.ok || !ref.ok) return { ok: false };
    if (permitidas) {
      const fora = [...(tiposDePortas(resposta) ?? [])].filter(t => !permitidas.includes(t));
      if (fora.length) return { ok: false, mensagem: `É equivalente, mas usa a porta ${fora.map(t => infoPorta(t).nome).join(', ')}, que não vale neste exercício.` };
    }
    if (nova.portas > ref.portas) return { ok: false, mensagem: `É equivalente, mas ainda dá para simplificar: o circuito pode ter só ${ref.portas} porta(s) e o seu tem ${nova.portas}.` };
    return { ok: true };
  },
});

const ctx2 = 'A B\n0 0\n0 1\n1 0\n1 1';

const tabelaDePorta = (id: string, tipo: TipoPorta, dica: string): Pergunta => {
  const n = tipo === 'NOT' ? 1 : 2;
  const linhas = combinacoes(n);
  const nome = infoPorta(tipo).nome;
  return {
    id, tipo: 'bits', tema: 'Tabela-verdade das portas',
    enunciado: n === 1
      ? `Qual é a saída da porta ${nome} (NOT) para A = 0 e A = 1, nesta ordem?`
      : `Qual é a saída da porta ${nome} (${tipo}) nas quatro combinações de A e B, nesta ordem?`,
    contexto: n === 1 ? 'A\n0\n1' : ctx2,
    resposta: linhas.map(l => calcularPorta(tipo, l)).join(''),
    dica,
    explicacao: `A saída é 1 quando ${infoPorta(tipo).quando}.`,
  };
};

export const EXERCICIOS_LOGICA: Pergunta[] = [
  tabelaDePorta('and', 'AND', 'A porta E só dá 1 se todas as entradas forem 1.'),
  tabelaDePorta('or', 'OR', 'A porta OU só dá 0 se todas as entradas forem 0.'),
  tabelaDePorta('not', 'NOT', 'O inversor troca 0 por 1 e 1 por 0.'),
  tabelaDePorta('nand', 'NAND', 'É a porta E com a saída invertida.'),
  tabelaDePorta('nor', 'NOR', 'É a porta OU com a saída invertida.'),
  tabelaDePorta('xor', 'XOR', 'Dá 1 quando as entradas são diferentes.'),
  tabelaDePorta('xnor', 'XNOR', 'É a porta OU exclusivo com a saída invertida.'),

  {
    id: 'linhas4', tipo: 'numero', tema: 'Entradas e saída', resposta: 2 ** 4,
    enunciado: 'Quantas linhas tem a tabela-verdade de uma função com 4 variáveis de entrada?',
    dica: 'Cada variável dobra o número de combinações.',
    explicacao: 'Com n variáveis são 2ⁿ combinações: 2⁴ = 16.',
  },
  {
    id: 'nand4', tipo: 'numero', tema: 'Entradas e saída',
    resposta: combinacoes(4).filter(l => calcularPorta('NAND', l) === 0).length,
    enunciado: 'Uma porta NAND tem 4 entradas. Em quantas das 16 combinações a saída vale 0?',
    dica: 'A saída da NAND é 0 só quando todas as entradas são 1.',
    explicacao: 'Só na combinação 1 1 1 1. Nas outras 15, a saída é 1.',
  },
  {
    id: 'nor3', tipo: 'escolha', tema: 'Entradas e saída', resposta: 0,
    enunciado: 'Uma porta NOR tem 3 entradas. Quando a saída vale 1?',
    opcoes: ['Somente quando as 3 entradas são 0', 'Quando pelo menos uma entrada é 1', 'Somente quando as 3 entradas são 1', 'Quando as entradas são diferentes'],
    explicacao: 'A NOR é a OU invertida: a OU só dá 0 quando todas as entradas são 0, então a NOR só dá 1 nesse caso.',
  },
  {
    id: 'qual-xor', tipo: 'texto', tema: 'Entradas e saída', aceitas: ['XOR', 'OU exclusivo', 'ouex'],
    enunciado: 'Qual porta tem saída 1 quando as entradas são diferentes entre si?',
    explicacao: 'É a porta OU exclusivo (XOR).',
  },

  {
    id: 'a-nao-b', tipo: 'bits', tema: 'Expressões', resposta: coluna('A & !B'),
    enunciado: 'Qual é a saída de S = A · B̅ (A e não B) nas combinações de A e B, nesta ordem?',
    contexto: ctx2, dica: 'S só vale 1 quando A = 1 e B = 0.',
    explicacao: 'A · B̅ = 1 apenas em A = 1, B = 0 (terceira linha).',
  },
  {
    id: 'nor-eq', tipo: 'texto', tema: 'Expressões', aceitas: ['NOR', 'NÃO OU', 'NAO OU'],
    enunciado: 'A expressão S = !(A | B) é a mesma função de qual porta?',
    dica: 'Compare as tabelas: a saída de A | B invertida.',
    explicacao: 'Negar a saída de uma OU é exatamente a porta NOR.',
  },
  {
    id: 'xor-eq', tipo: 'texto', tema: 'Expressões', aceitas: ['XOR', 'OU exclusivo'],
    enunciado: 'A expressão S = (A | B) & !(A & B) é a mesma função de qual porta?',
    dica: 'Monte a tabela: S vale 1 quando A ou B vale 1, mas não os dois.',
    explicacao: '"Um ou outro, mas não os dois" é o OU exclusivo (XOR).',
  },
  {
    id: 'ab-ou-c', tipo: 'bits', tema: 'Expressões', resposta: coluna('(A & B) | C'),
    enunciado: 'Qual é a saída de S = (A · B) + C nas 8 combinações de A, B e C, nesta ordem?',
    contexto: 'A B C\n0 0 0\n0 0 1\n0 1 0\n0 1 1\n1 0 0\n1 0 1\n1 1 0\n1 1 1',
    dica: 'S vale 1 quando C = 1, ou quando A e B valem 1 juntos.',
    explicacao: 'S = 1 em C = 1 (linhas 2, 4, 6 e 8) e em A = B = 1 (linha 7).',
  },
  {
    id: 'qtd-portas', tipo: 'numero', tema: 'Expressões', resposta: portas('!A & B | C'),
    enunciado: 'Quantas portas lógicas (NÃO, E e OU) tem o circuito de S = Ā · B + C?',
    dica: 'Conte uma porta para cada operador.',
    explicacao: 'Uma porta NÃO (Ā), uma E (Ā · B) e uma OU (… + C): 3 portas.',
  },

  {
    id: 'sop-xnor', tipo: 'escolha', tema: 'Da tabela para a expressão', resposta: 0,
    enunciado: 'A saída de uma função é 1 só quando A e B são iguais (A B → S: 00→1, 01→0, 10→0, 11→1). Qual expressão a descreve?',
    opcoes: [expressaoDeTabela(['A', 'B'], [1, 0, 0, 1] as Bit[]), expressaoDeTabela(['A', 'B'], [0, 1, 1, 0] as Bit[]), 'A & B', 'A | B'],
    dica: 'Monte um termo E para cada linha em que S = 1 e ligue os termos com OU.',
    explicacao: 'Uma linha em que S = 1 gera um termo E; a função é a soma (OU) dos termos. É a porta XNOR.',
  },
  // ───────────── do circuito para a expressão e para o valor ─────────────
  {
    id: 'tab-xy', tipo: 'bits', tema: 'Avaliar expressões', resposta: coluna('!X & !Y | !(X & Y)'),
    enunciado: 'Qual é a saída de S = X̅ · Y̅ + (X · Y)̅ nas combinações de X e Y, nesta ordem?',
    contexto: 'X Y\n0 0\n0 1\n1 0\n1 1', dica: 'Calcule X̅ · Y̅, depois (X · Y)̅, e some (OU) os dois.',
    explicacao: 'Só em X = 1 e Y = 1 os dois termos são 0, então S = 0. Nas outras linhas, (X · Y)̅ já vale 1.',
  },
  {
    id: 'valor1', tipo: 'numero', tema: 'Avaliar expressões', resposta: valorDe('((A & B) XNOR B) | (A ^ !C)', { A: 1, B: 0, C: 1 })!,
    enunciado: 'Qual é a saída (0 ou 1) de S = (A · B ʘ B) + (A ⊕ C̅) para A = 1, B = 0 e C = 1?',
    dica: 'Faça passo a passo: A · B = 0; 0 ʘ B (XNOR com B = 0) vale 1; C̅ = 0; A ⊕ 0 = 1; 1 + 1 = 1.',
    explicacao: 'A · B = 0 e 0 ʘ 0 = 1, então o primeiro termo vale 1; como é uma soma (OU), S = 1.',
  },
  {
    id: 'valor2', tipo: 'numero', tema: 'Avaliar expressões', resposta: valorDe('!(A & B & B) | A | (C ^ D)', { A: 0, B: 0, C: 1, D: 1 })!,
    enunciado: 'Qual é a saída (0 ou 1) de S = (A · B · B)̅ + A + (C ⊕ D) para A = 0, B = 0, C = 1 e D = 1?',
    dica: 'Comece pelos parênteses: A · B · B = 0, e a negação dele é 1.',
    explicacao: '(0)̅ = 1; como há uma soma (OU) com um termo igual a 1, S = 1.',
  },
  {
    id: 'f-errada', tipo: 'escolha', tema: 'Avaliar expressões', resposta: 3,
    enunciado: 'Dois módulos A e B devem dar o mesmo sinal; o indicador de falha F deve ser 1 quando eles forem diferentes. Um aluno escreveu F = A + B. Em qual combinação (A, B) a expressão dele está errada?',
    opcoes: ['A = 0, B = 0', 'A = 0, B = 1', 'A = 1, B = 0', 'A = 1, B = 1'],
    dica: 'Compare F = A + B com "falha quando diferentes" em cada linha da tabela.',
    explicacao: 'Com A = 1 e B = 1 os módulos são iguais (não há falha, F deve ser 0), mas A + B dá 1. A expressão correta é F = A ⊕ B.',
  },

  // ───────────── contextos: escreva a expressão ─────────────
  expressaoEquivalente('ctx-ventilador', 'Contextos: escreva a expressão',
    'O ventilador do laboratório liga (S = 1) se a temperatura estiver alta (T) e houver pessoas (P), ou se o botão manual (M) estiver pressionado. Em manutenção (N), nunca liga.',
    'Variáveis: T, P, M, N', '((T & P) | M) & !N',
    'Duas condições ligadas por OU, e a manutenção bloqueia tudo: ((T · P) + M) · N̅.',
    'Primeiro a parte que liga (T e P, ou M); depois multiplique por NÃO N.'),
  expressaoEquivalente('ctx-servidores', 'Contextos: escreva a expressão',
    'A porta da sala de servidores libera (S = 1) se o cartão do administrador (Ca) foi lido e a biometria (Bi) confirmada; ou se há incêndio (Fu), desde que a chave de cancelamento manual (Cm) não esteja acionada.',
    'Variáveis: Ca, Bi, Fu, Cm', '(Ca & Bi) | (Fu & !Cm)',
    'Duas situações, ligadas por OU: (Ca · Bi) + (Fu · Cm̅).'),
  expressaoEquivalente('ctx-seguranca', 'Contextos: escreva a expressão',
    'O sistema de segurança (S = 1) ativa quando o sistema geral (Sg) está ligado, não há falha elétrica (Fe), há invasão (movimento Mv ou janela Ja aberta) e o modo de manutenção (Mn) não está ativo.',
    'Variáveis: Sg, Fe, Mv, Ja, Mn', 'Sg & !Fe & (Mv | Ja) & !Mn',
    'Todas as condições valem ao mesmo tempo (E); a invasão é a soma (OU) de Mv e Ja.',
    'A invasão é Mv OU Ja; todo o resto é E.'),
  expressaoEquivalente('ctx-backup', 'Contextos: escreva a expressão',
    'O backup começa (S = 1) se a nuvem (Nu) está ativa, é madrugada (Md) e o servidor está ocioso (Oc); ou se o botão "Backup agora" (Bt) foi apertado e o armazenamento não está cheio (Ac). Com a economia de bateria (Eb) ativada, nunca começa.',
    'Variáveis: Nu, Md, Oc, Bt, Ac, Eb', '((Nu & Md & Oc) | (Bt & !Ac)) & !Eb',
    '((Nu · Md · Oc) + (Bt · Ac̅)) · Eb̅.'),
  expressaoEquivalente('ctx-motores', 'Contextos: escreva a expressão',
    'Dois motores (M1 e M2) não podem funcionar juntos: se ambos estiverem ligados a saída S desliga (0). Se o sensor de calor (T) estiver ligado, S também desliga, qualquer que seja o estado dos motores.',
    'Variáveis: M1, M2, T. Tente usar a porta NAND.', '(M1 NAND M2) & !T',
    'A NAND detecta "os dois ao mesmo tempo": S = (M1 · M2)̅ · T̅.'),
  expressaoEquivalente('ctx-irrigacao', 'Contextos: escreva a expressão',
    'A irrigação desliga (S = 0) se o sensor de chuva (C) ou o de umidade (U) estiver ligado, e também se o reservatório (R) estiver vazio (R = 0). Caso contrário, liga.',
    'Variáveis: C, U, R. Tente usar a porta NOR.', '(C NOR U) & R',
    'A NOR detecta ausência de eventos: S = (C + U)̅ · R.'),
  expressaoEquivalente('ctx-camara', 'Contextos: escreva a expressão',
    'Na câmara de refrigeração, o alarme (S = 1) soa quando os dois sensores de temperatura (T1 e T2) divergem, ou quando nenhum dos dois responde (R1 e R2 desligados), desde que o sistema de teste (Te) não esteja em execução.',
    'Variáveis: T1, T2, R1, R2, Te. Tente usar XOR e NOR.', '((T1 ^ T2) | (R1 NOR R2)) & !Te',
    'Divergência é o XOR; "nenhum respondendo" é a NOR; o teste bloqueia tudo.'),
  expressaoEquivalente('ctx-cofre', 'Contextos: escreva a expressão',
    'O cofre abre (S = 1) quando exatamente um dos gerentes (G1 ou G2) digita a senha, a fechadura mecânica (Fm) está destravada (0), o horário comercial (Hc) é válido e não há vibração anormal (Vi) nem porta forçada (Pf).',
    'Variáveis: G1, G2, Fm, Hc, Vi, Pf', '(G1 ^ G2) & !Fm & Hc & (Vi NOR Pf)',
    '"Exatamente um" é o XOR; as outras condições entram com E; "nenhuma das duas" é NOR.'),
  expressaoEquivalente('ctx-senha3', 'Contextos: escreva a expressão',
    'Um cofre compara 3 bits digitados (D1, D2, D3) com 3 bits gravados (M1, M2, M3). Libera (S = 1) só se todos os pares forem iguais.',
    'Variáveis: D1, D2, D3, M1, M2, M3. Use a porta XNOR.', '(D1 XNOR M1) & (D2 XNOR M2) & (D3 XNOR M3)',
    'A XNOR dá 1 quando os bits são iguais; a AND final exige que todos os pares sejam iguais.'),

  // ───────────── simplificação e De Morgan ─────────────
  simplificarExpressao('simp-absorcao', 'Simplifique a expressão (teorema da absorção).', 'A | (A & B)', 'A',
    'A + A · B = A · (1 + B) = A: se A vale 1 a saída é 1; se A vale 0, A · B também vale 0.',
    'Compare as tabelas de A + A · B e de A.'),
  simplificarExpressao('simp-negada', 'Simplifique a expressão (elimine a variável negada).', 'A | (!A & B)', 'A | B',
    'A + A̅ · B = A + B: quando A = 1 já basta; quando A = 0, sobra B.'),
  simplificarExpressao('simp-fatora', 'Simplifique a expressão.', '(A & B) | (A & !B)', 'A',
    'A · B + A · B̅ = A · (B + B̅) = A · 1 = A.',
    'Coloque A em evidência: B + B̅ = 1.'),
  simplificarExpressao('simp-demorgan-e', 'Reescreva usando só as portas OU e NÃO (De Morgan).', '!(A & B)', '!A | !B',
    'De Morgan: negar uma E é a OU das variáveis negadas: (A · B)̅ = A̅ + B̅.',
    'Negue cada variável e troque E por OU.', ['OR', 'NOT']),
  simplificarExpressao('simp-demorgan-ou', 'Reescreva usando só as portas E e NÃO (De Morgan).', '!(A | B)', '!A & !B',
    'De Morgan: negar uma OU é a E das variáveis negadas: (A + B)̅ = A̅ · B̅.',
    'Negue cada variável e troque OU por E.', ['AND', 'NOT']),
  simplificarExpressao('simp-demorgan-3', 'Simplifique, usando De Morgan, e escreva sem negar parênteses.', '!(!A | !B)', 'A & B',
    '(A̅ + B̅)̅ = A̅̅ · B̅̅ = A · B (De Morgan e dupla negação).',
    'Aplique De Morgan e depois elimine as duas negações.', ['AND']),

  // ───────────── portas universais ─────────────
  {
    id: 'uni-not', tipo: 'numero', tema: 'Portas universais', resposta: 1,
    enunciado: 'Quantas portas NAND são necessárias para fazer uma porta NÃO?',
    dica: 'Ligue as duas entradas de uma NAND no mesmo sinal: A NAND A.',
    explicacao: 'A NAND A = (A · A)̅ = A̅. Uma só porta, com as entradas ligadas juntas.',
  },
  {
    id: 'uni-and', tipo: 'numero', tema: 'Portas universais', resposta: 2,
    enunciado: 'Quantas portas NAND são necessárias para fazer uma porta E (AND) de duas entradas?',
    dica: 'A NAND é uma E seguida de uma NÃO. Como desfazer a negação?',
    explicacao: 'Uma NAND faz (A · B)̅ e a segunda, ligada nas duas entradas, inverte o resultado: A · B.',
  },
  {
    id: 'uni-or', tipo: 'verificada', tema: 'Portas universais', exemplo: converterPara('A | B', 'NAND')!, placeholder: 'só com NAND',
    enunciado: 'Escreva A + B usando somente portas NAND.',
    dica: 'Pela lei de De Morgan, A + B = (A̅ · B̅)̅. Faça A̅ e B̅ com NAND e junte com outra NAND.',
    explicacao: 'A + B = (A̅ · B̅)̅ = (A NAND A) NAND (B NAND B): três portas NAND.',
    verificar: r => {
      const c = compararExpressoes(r, 'A | B');
      if (!c.ok) return { ok: false, mensagem: c.erro };
      if (!c.iguais) return { ok: false, mensagem: 'Não é equivalente a A + B.' };
      const fora = [...(tiposDePortas(r) ?? [])].filter(t => t !== 'NAND');
      return fora.length ? { ok: false, mensagem: 'É equivalente, mas só vale usar a porta NAND.' } : { ok: true };
    },
  },
  {
    id: 'uni-nor-and', tipo: 'verificada', tema: 'Portas universais', exemplo: converterPara('A & B', 'NOR')!, placeholder: 'só com NOR',
    enunciado: 'Escreva A · B usando somente portas NOR.',
    dica: 'A · B = (A̅ + B̅)̅. Faça A̅ e B̅ com NOR e junte com outra NOR.',
    explicacao: 'A · B = (A̅ + B̅)̅ = (A NOR A) NOR (B NOR B): três portas NOR.',
    verificar: r => {
      const c = compararExpressoes(r, 'A & B');
      if (!c.ok) return { ok: false, mensagem: c.erro };
      if (!c.iguais) return { ok: false, mensagem: 'Não é equivalente a A · B.' };
      const fora = [...(tiposDePortas(r) ?? [])].filter(t => t !== 'NOR');
      return fora.length ? { ok: false, mensagem: 'É equivalente, mas só vale usar a porta NOR.' } : { ok: true };
    },
  },
  {
    id: 'prop-dist', tipo: 'verificada', tema: 'Simplificação e De Morgan', exemplo: '(A | B) & (A | C)', placeholder: 'forma de produto de somas',
    enunciado: 'A propriedade distributiva também vale da OU sobre a E. Reescreva A + B · C como um produto de somas.',
    dica: 'Distribua a OU: A + B · C = (A + B) · (A + C).',
    explicacao: 'A + B · C = (A + B) · (A + C). Confira montando a tabela-verdade das duas.',
    verificar: r => {
      const c = compararExpressoes(r, 'A | (B & C)');
      if (!c.ok) return { ok: false, mensagem: c.erro };
      return c.iguais ? { ok: true } : { ok: false, mensagem: 'Não é equivalente a A + B · C.' };
    },
  },

  {
    id: 'sop-maioria', tipo: 'numero', tema: 'Da tabela para a expressão', resposta: 4,
    enunciado: 'A função "maioria" de A, B e C vale 1 quando pelo menos duas entradas valem 1. Quantas linhas da tabela têm S = 1?',
    dica: 'Conte as combinações com dois 1 e a combinação com três 1.',
    explicacao: 'Com dois 1: 3 combinações (011, 101, 110); com três 1: 1 (111). Total: 4.',
  },
];
