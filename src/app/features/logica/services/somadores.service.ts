import { Injectable, computed, signal } from '@angular/core';
import { Bit, Circuito, avaliarCircuito, compilar } from '../models/portas';
import { EXPRESSOES_SOMADOR, SOMADORES, TipoSomador, bitsParaNumero, numeroParaBits, somar } from '../models/somadores';

export type ModoSomador = 'simular' | 'exercicios';

export interface CircuitoSomador { titulo: string; expr: string; circuito: Circuito; valores: Bit[] }

@Injectable()
export class SomadoresService {
  readonly tipo = signal<TipoSomador>('completo');
  readonly modo = signal<ModoSomador>('simular');
  /** Bits de A e de B (índice 0 = menos significativo) e o vai-um de entrada. */
  readonly a = signal<Bit[]>([1, 0, 0, 0]);
  readonly b = signal<Bit[]>([1, 0, 0, 0]);
  readonly cin = signal<Bit>(0);

  readonly info = computed(() => SOMADORES.find(s => s.tipo === this.tipo())!);
  readonly largura = computed(() => this.info().bits);
  readonly bitsA = computed(() => this.a().slice(0, this.largura()));
  readonly bitsB = computed(() => this.b().slice(0, this.largura()));
  /** Só o somador completo avulso tem entrada de vai-um; o de vários bits começa com um meio somador. */
  readonly temCin = computed(() => this.tipo() === 'completo');
  readonly cinEfetivo = computed<Bit>(() => (this.temCin() ? this.cin() : 0));

  readonly resultado = computed(() => somar(this.bitsA(), this.bitsB(), this.cinEfetivo()));
  readonly valorA = computed(() => bitsParaNumero(this.bitsA()));
  readonly valorB = computed(() => bitsParaNumero(this.bitsB()));
  /** Soma completa (com o vai-um final como bit mais significativo). */
  readonly total = computed(() => bitsParaNumero(this.resultado().soma) + this.resultado().vaiUm * 2 ** this.largura());

  /** Circuitos de portas (só para meio somador e somador completo): um para a soma e um para o vai-um. */
  readonly circuitos = computed<CircuitoSomador[]>(() => {
    const t = this.tipo();
    if (t !== 'meio' && t !== 'completo') return [];
    const ex = EXPRESSOES_SOMADOR[t];
    const valores: Record<string, Bit> = { A: this.a()[0], B: this.b()[0], C: this.cinEfetivo() };
    return ([['Soma (S)', ex.soma], ['Vai-um (Cout)', ex.vaiUm]] as const).map(([titulo, expr]) => {
      const r = compilar(expr);
      if (!r.ok) throw new Error(r.erro);
      return { titulo, expr, circuito: r.circuito, valores: avaliarCircuito(r.circuito, valores) };
    });
  });

  definirTipo(t: TipoSomador) { this.tipo.set(t); }
  definirModo(m: ModoSomador) { this.modo.set(m); }

  alternarA(i: number) { this.a.update(v => v.map((x, k) => (k === i ? ((1 - x) as Bit) : x))); }
  alternarB(i: number) { this.b.update(v => v.map((x, k) => (k === i ? ((1 - x) as Bit) : x))); }
  alternarCin() { this.cin.update(c => (1 - c) as Bit); }
  /** Nas telas de portas, as entradas se chamam A, B e C (Cin). */
  alternarPorNome(nome: string) {
    if (nome === 'A') this.alternarA(0);
    else if (nome === 'B') this.alternarB(0);
    else if (nome === 'C') this.alternarCin();
  }
  /** Coloca valores decimais nos bits de A e de B (limitados à largura atual). */
  definirValores(x: number, y: number) {
    const n = this.largura();
    this.a.set(numeroParaBits(x % 2 ** n, 4));
    this.b.set(numeroParaBits(y % 2 ** n, 4));
  }
}
