import { Injectable, computed, signal } from '@angular/core';
import { simplificar } from '../models/simplificar';
import { converterPara } from '../models/universal';
import { Bit, MAX_VARIAVEIS, avaliarCircuito, compilar, expressaoDeTabela, layoutCircuito, nomesVariaveis } from '../models/portas';

export interface ExemploLogica { id: string; nome: string; expr: string; grupo: string }

export const EXEMPLOS_LOGICA: ExemploLogica[] = [
  { id: 'and', grupo: 'Portas', nome: 'E (AND)', expr: 'A & B' },
  { id: 'or', grupo: 'Portas', nome: 'OU (OR)', expr: 'A | B' },
  { id: 'not', grupo: 'Portas', nome: 'NÃO (NOT)', expr: '!A' },
  { id: 'nand', grupo: 'Portas', nome: 'NÃO E (NAND)', expr: 'A NAND B' },
  { id: 'nor', grupo: 'Portas', nome: 'NÃO OU (NOR)', expr: 'A NOR B' },
  { id: 'xor', grupo: 'Portas', nome: 'OU exclusivo (XOR)', expr: 'A ^ B' },
  { id: 'xnor', grupo: 'Portas', nome: 'NÃO OU exclusivo (XNOR)', expr: 'A XNOR B' },
  { id: 'xor-portas', grupo: 'Circuitos', nome: 'XOR feito com E, OU e NÃO', expr: '(A | B) & !(A & B)' },
  { id: 'alarme', grupo: 'Circuitos', nome: 'Alarme: sensor C, ou A e B juntos', expr: '(A & B) | C' },
  { id: 'maioria', grupo: 'Circuitos', nome: 'Maioria de três', expr: '(A & B) | (A & C) | (B & C)' },
  { id: 'mux', grupo: 'Circuitos', nome: 'Seletor (A ou B, escolhido por S)', expr: '(!S & A) | (S & B)' },
  { id: 'paridade', grupo: 'Circuitos', nome: 'Paridade de quatro bits', expr: 'A ^ B ^ C ^ D' },
  { id: 'semi', grupo: 'Circuitos', nome: 'Meio-somador (soma de A e B)', expr: 'A ^ B' },
];

export type ModoLogica = 'simular' | 'exercicios';

/** Estado da tela de portas lógicas (uma instância por visita). */
@Injectable()
export class PortasService {
  readonly exemplos = EXEMPLOS_LOGICA;
  readonly modo = signal<ModoLogica>('simular');
  readonly exemplo = signal('and');
  readonly expr = signal(EXEMPLOS_LOGICA[0].expr);
  /** Valores escolhidos para cada variável (as que faltam valem 0). */
  readonly valores = signal<Record<string, Bit>>({});

  readonly resultado = computed(() => compilar(this.expr()));
  readonly variaveis = computed(() => { const r = this.resultado(); return r.ok ? r.circuito.variaveis : []; });
  readonly layout = computed(() => { const r = this.resultado(); return r.ok ? layoutCircuito(r.circuito) : null; });
  /** Valor de cada nó para as entradas atuais. */
  readonly valoresNos = computed<Bit[]>(() => {
    const r = this.resultado();
    return r.ok ? avaliarCircuito(r.circuito, this.valores()) : [];
  });
  readonly saida = computed<Bit | null>(() => {
    const r = this.resultado();
    return r.ok ? this.valoresNos()[r.circuito.saida] : null;
  });
  /** Diagrama de temporização: as combinações de entrada em sequência, com a saída de cada uma. */
  readonly temporizacao = computed(() => {
    const r = this.resultado();
    if (!r.ok) return null;
    const passos = r.tabela.length;
    const sinais = [
      ...r.circuito.variaveis.map((nome, k) => ({ nome, valores: r.tabela.map(l => l.entradas[k]) })),
      { nome: 'S', valores: r.tabela.map(l => l.saida) },
    ];
    return { passos, sinais };
  });

  /** Linha da tabela-verdade que corresponde às entradas atuais. */
  readonly linhaAtual = computed(() => {
    const vars = this.variaveis();
    const v = this.valores();
    return vars.reduce((acc, nome) => acc * 2 + (v[nome] === 1 ? 1 : 0), 0);
  });

  /** Expressão mais simples equivalente (ou null se a expressão tem erro). */
  readonly simplificacao = computed(() => simplificar(this.expr()));

  usarSimplificada(): void {
    const s = this.simplificacao();
    if (s) this.definirExpr(s.texto);
  }

  /** Quantas portas o circuito tem se refeito só com NAND ou só com NOR. */
  readonly universais = computed(() => {
    const feitos = (['NAND', 'NOR'] as const).map(alvo => {
      const texto = converterPara(this.expr(), alvo);
      const r = texto ? compilar(texto) : null;
      return r && r.ok ? { alvo, texto: texto!, portas: r.portas } : null;
    });
    return feitos.filter((x): x is { alvo: 'NAND' | 'NOR'; texto: string; portas: number } => x !== null);
  });

  definirModo(m: ModoLogica): void { this.modo.set(m); }

  definirExpr(texto: string): void {
    this.expr.set(texto);
    this.exemplo.set('');
  }

  carregarExemplo(id: string): void {
    const e = this.exemplos.find(x => x.id === id);
    if (!e) return;
    this.exemplo.set(id);
    this.expr.set(e.expr);
    this.valores.set({});
  }

  alternar(nome: string): void {
    this.valores.update(v => ({ ...v, [nome]: v[nome] === 1 ? 0 : 1 }));
  }

  /** Coloca as entradas como na linha i da tabela. */
  escolherLinha(i: number): void {
    const vars = this.variaveis();
    const novo: Record<string, Bit> = {};
    vars.forEach((nome, k) => (novo[nome] = (((i >> (vars.length - 1 - k)) & 1) as Bit)));
    this.valores.set(novo);
  }

  /** Troca a saída da linha i e escreve a expressão (soma de produtos) da nova tabela. */
  alternarSaida(i: number): void {
    const r = this.resultado();
    if (!r.ok) return;
    const saidas = r.tabela.map(l => l.saida);
    saidas[i] = saidas[i] === 1 ? 0 : 1;
    this.expr.set(expressaoDeTabela(r.circuito.variaveis, saidas));
    this.exemplo.set('');
  }

  /** Começa uma tabela nova com n variáveis e saída sempre 0. */
  novaTabela(n: number): void {
    const nomes = nomesVariaveis(Math.min(MAX_VARIAVEIS, Math.max(1, n)));
    this.expr.set(expressaoDeTabela(nomes, new Array(2 ** nomes.length).fill(0)));
    this.exemplo.set('');
    this.valores.set({});
  }
}
