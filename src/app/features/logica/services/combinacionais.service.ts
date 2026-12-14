import { Injectable, computed, signal } from '@angular/core';
import { BLOCOS, Bloco, TipoBloco, blocoDe, segmentosDoBcd } from '../models/combinacionais';
import { Bit, Circuito, avaliarCircuito, compilar } from '../models/portas';

export type ModoCombinacional = 'simular' | 'exercicios';

export interface SaidaCalculada { nome: string; expr: string; circuito: Circuito; valores: Bit[]; valor: Bit }

@Injectable()
export class CombinacionaisService {
  readonly blocos = BLOCOS;
  readonly tipo = signal<TipoBloco>('mux4');
  readonly modo = signal<ModoCombinacional>('simular');
  readonly valores = signal<Record<string, Bit>>({});
  /** Saída cujo circuito de portas está na tela. */
  readonly saidaSel = signal(0);

  readonly bloco = computed<Bloco>(() => blocoDe(this.tipo()));
  readonly entradaValor = (nome: string): Bit => this.valores()[nome] ?? 0;

  /** Todas as entradas, com valor 0 quando ainda não foram mexidas. */
  readonly entradas = computed(() => this.bloco().entradas.map(nome => ({ nome, valor: this.entradaValor(nome) })));

  readonly saidas = computed<SaidaCalculada[]>(() => {
    const v: Record<string, Bit> = Object.fromEntries(this.bloco().entradas.map(n => [n, this.entradaValor(n)]));
    return this.bloco().saidas.map(s => {
      const r = compilar(s.expr);
      if (!r.ok) throw new Error(`${s.nome}: ${r.erro}`);
      const valores = avaliarCircuito(r.circuito, v);
      return { nome: s.nome, expr: s.expr, circuito: r.circuito, valores, valor: valores[r.circuito.saida] };
    });
  });

  readonly saidaAtual = computed(() => this.saidas()[Math.min(this.saidaSel(), this.saidas().length - 1)]);
  readonly linha = computed(() => this.bloco().linha(Object.fromEntries(this.entradas().map(e => [e.nome, e.valor]))));
  /** Valor das entradas lido como número binário (da primeira à última, a primeira é a mais significativa). */
  readonly numeroEntradas = computed(() => this.entradas().reduce((t, e) => t * 2 + e.valor, 0));
  /** Segmentos acesos (só no display de 7 segmentos). */
  readonly segmentos = computed(() => (this.tipo() === 'bcd7' ? segmentosDoBcd(this.numeroEntradas()) : ''));
  readonly acesas = computed(() => this.saidas().filter(s => s.valor === 1).map(s => s.nome));

  definirTipo(t: TipoBloco) { this.tipo.set(t); this.valores.set({}); this.saidaSel.set(0); }
  definirModo(m: ModoCombinacional) { this.modo.set(m); }
  alternar(nome: string) { this.valores.update(v => ({ ...v, [nome]: (1 - (v[nome] ?? 0)) as Bit })); }
  escolherSaida(i: number) { this.saidaSel.set(i); }
  /** Coloca o número `x` nas entradas de seleção/endereço (as últimas entradas do bloco). */
  definirNumero(x: number) {
    const nomes = this.bloco().entradas;
    this.valores.set(Object.fromEntries(nomes.map((n, i) => [n, ((x >> (nomes.length - 1 - i)) & 1) as Bit])));
  }
}
