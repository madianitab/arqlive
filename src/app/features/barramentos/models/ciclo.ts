/**
 * Barramento síncrono: ciclo de leitura e de escrita sinal por sinal, largura e banda.
 */

export type Operacao = 'leitura' | 'escrita';
export type Destino = 'memoria' | 'es';

export interface ParametrosCiclo {
  operacao: Operacao;
  destino: Destino;
  /** Endereço (0 a 255). */
  endereco: number;
  /** Dado (0 a 255). */
  dado: number;
  /** Ciclos de espera até o dispositivo responder (0 a 4). */
  esperas: number;
}

export interface Sinal {
  nome: string;
  /** Valor em cada ciclo do clock ('' = linha livre). */
  valores: string[];
}

export interface ResultadoCiclo {
  ciclos: number;
  sinais: Sinal[];
  /** O que acontece em cada ciclo. */
  passos: string[];
}

export function validarCiclo(p: ParametrosCiclo): string {
  if (!Number.isInteger(p.endereco) || p.endereco < 0 || p.endereco > 255) return 'O endereço vai de 0 a 255.';
  if (!Number.isInteger(p.dado) || p.dado < 0 || p.dado > 255) return 'O dado vai de 0 a 255.';
  if (!Number.isInteger(p.esperas) || p.esperas < 0 || p.esperas > 4) return 'Use de 0 a 4 ciclos de espera.';
  return '';
}

const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');

/**
 * Ciclo = T1 (endereço e controle), `esperas` ciclos de espera e um ciclo final em que o dado é transferido.
 * Na leitura o dispositivo coloca o dado no barramento no último ciclo; na escrita a CPU mantém o dado nas linhas
 * desde T1 e o dispositivo o captura no último ciclo.
 */
export function simularCiclo(p: ParametrosCiclo): ResultadoCiclo {
  const ciclos = 2 + p.esperas;
  const ultimo = ciclos - 1;
  const alvo = p.destino === 'memoria' ? 'a memória' : 'a porta de E/S';
  const rw = p.operacao === 'leitura' ? 'R' : 'W';
  const mk = (f: (i: number) => string): string[] => Array.from({ length: ciclos }, (_, i) => f(i));
  const sinais: Sinal[] = [
    { nome: 'Endereço', valores: mk(() => hex(p.endereco)) },
    { nome: 'Dados', valores: mk(i => (p.operacao === 'escrita' || i === ultimo ? hex(p.dado) : '')) },
    { nome: 'R/W', valores: mk(() => rw) },
    { nome: 'ME (memória)', valores: mk(() => (p.destino === 'memoria' ? '1' : '0')) },
    { nome: 'E/S', valores: mk(() => (p.destino === 'es' ? '1' : '0')) },
  ];
  const passos = mk(i => {
    if (i === 0) {
      return p.operacao === 'leitura'
        ? `A CPU coloca o endereço ${hex(p.endereco)} nas linhas de endereço, ativa ${alvo} e põe R/W em leitura.`
        : `A CPU coloca o endereço ${hex(p.endereco)} e o dado ${hex(p.dado)} no barramento, ativa ${alvo} e põe R/W em escrita.`;
    }
    if (i < ultimo) return 'Ciclo de espera: o dispositivo ainda não está pronto, e a CPU mantém os sinais.';
    return p.operacao === 'leitura'
      ? `O dispositivo coloca o dado ${hex(p.dado)} nas linhas de dados e a CPU o captura.`
      : `O dispositivo captura o dado ${hex(p.dado)} e grava.`;
  });
  return { ciclos, sinais, passos };
}

/** Acessos ao barramento de dados para buscar uma instrução. */
export const acessosPorInstrucao = (bitsInstrucao: number, larguraDados: number): number => Math.ceil(bitsInstrucao / larguraDados);

/** Banda máxima em MB/s: largura (bits) × clock (MHz) ÷ 8, com uma transferência por ciclo. */
export const bandaBarramentoMBs = (larguraDados: number, clockMHz: number): number => (larguraDados * clockMHz) / 8;

/** Endereços diferentes que um barramento de endereços de `bits` linhas distingue. */
export const posicoesEnderecaveis = (bits: number): number => 2 ** bits;
