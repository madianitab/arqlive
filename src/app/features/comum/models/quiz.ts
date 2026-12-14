/**
 * Perguntas de conferência compartilhadas pelos módulos de exercícios.
 * Lógica pura (sem Angular): o componente `quiz-exercicios` só exibe e repassa as respostas.
 */

interface Base {
  id: string;
  /** Agrupamento na lista (ex.: "Tabela-verdade"). */
  tema: string;
  enunciado: string;
  /** Texto opcional abaixo do enunciado (dado do problema, tabela, código...). */
  contexto?: string;
  dica?: string;
  /** Explicação mostrada depois da conferência. */
  explicacao: string;
}

/** Resposta numérica (aceita vírgula decimal). */
export interface PerguntaNumero extends Base { tipo: 'numero'; resposta: number; unidade?: string; tolerancia?: number }
/** Resposta curta em texto; qualquer uma das `aceitas` vale (sem diferenciar maiúsculas, acentos ou espaços). */
export interface PerguntaTexto extends Base { tipo: 'texto'; aceitas: string[] }
/** Uma opção entre várias; `resposta` é o índice de `opcoes`. */
export interface PerguntaEscolha extends Base { tipo: 'escolha'; opcoes: string[]; resposta: number }
/** Sequência de bits (ex.: coluna de saída de uma tabela-verdade): "0 0 0 1" ou "0001". */
export interface PerguntaBits extends Base { tipo: 'bits'; resposta: string }

/**
 * Resposta digitada conferida por uma função do módulo (ex.: "esta expressão é equivalente à esperada?").
 * `exemplo` é uma resposta certa, mostrada em "Ver resposta".
 */
export interface PerguntaVerificada extends Base {
  tipo: 'verificada';
  exemplo: string;
  placeholder?: string;
  verificar: (resposta: string) => { ok: boolean; mensagem?: string };
}

export type Pergunta = PerguntaNumero | PerguntaTexto | PerguntaEscolha | PerguntaBits | PerguntaVerificada;

/** Resposta do aluno: texto digitado ou índice da opção. */
export type Resposta = string | number | null | undefined;

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Minúsculas, sem acentos e sem espaços. */
export function normalizar(s: string): string {
  return semAcento(s).toLowerCase().replace(/\s+/g, '');
}

/** Lê um número digitado (vírgula decimal, espaços e separador de milhar com ponto são aceitos). */
export function lerNumero(s: string): number | null {
  const t = s.trim().replace(/\s/g, '');
  if (!t) return null;
  const semMilhar = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) ? t.replace(/\./g, '') : t;
  const n = Number(semMilhar.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/** Texto da resposta de referência, para "Ver resposta". */
export function respostaDe(p: Pergunta): string {
  switch (p.tipo) {
    case 'numero': return p.resposta + (p.unidade ? ' ' + p.unidade : '');
    case 'texto': return p.aceitas[0];
    case 'escolha': return p.opcoes[p.resposta];
    case 'bits': return p.resposta.split('').join(' ');
    case 'verificada': return p.exemplo;
  }
}

/** Mensagem de ajuda da conferência (só nas perguntas verificadas). */
export function mensagemDe(p: Pergunta, r: Resposta): string {
  if (p.tipo !== 'verificada' || r === null || r === undefined || r === '') return '';
  return p.verificar(String(r)).mensagem ?? '';
}

/** A resposta do aluno está certa? Resposta vazia nunca está certa. */
export function conferirPergunta(p: Pergunta, r: Resposta): boolean {
  if (r === null || r === undefined || r === '') return false;
  switch (p.tipo) {
    case 'numero': {
      const n = typeof r === 'number' ? r : lerNumero(String(r));
      return n !== null && Math.abs(n - p.resposta) <= (p.tolerancia ?? 1e-9);
    }
    case 'texto': return p.aceitas.some(a => normalizar(a) === normalizar(String(r)));
    case 'escolha': return Number(r) === p.resposta;
    case 'bits': return normalizar(String(r)) === normalizar(p.resposta);
    case 'verificada': return p.verificar(String(r)).ok;
  }
}

/** Placar de uma lista de perguntas. */
export function placar(perguntas: Pergunta[], respostas: Record<string, Resposta>) {
  const certas = perguntas.filter(p => conferirPergunta(p, respostas[p.id])).length;
  return { certas, total: perguntas.length };
}

/** Temas na ordem em que aparecem. */
export function temasDe(perguntas: Pergunta[]): string[] {
  return perguntas.map(p => p.tema).filter((t, i, a) => a.indexOf(t) === i);
}
