import { Injectable, computed, signal } from '@angular/core';
import { Destino, Operacao, acessosPorInstrucao, bandaBarramentoMBs, simularCiclo, validarCiclo } from '../models/ciclo';

export type ModoCiclo = 'simular' | 'exercicios' | 'animacao';

@Injectable()
export class CicloService {
  readonly modo = signal<ModoCiclo>('simular');
  readonly operacao = signal<Operacao>('leitura');
  readonly destino = signal<Destino>('memoria');
  readonly endereco = signal(42);
  readonly dado = signal(127);
  readonly esperas = signal(1);
  readonly clockMHz = signal(100);
  readonly larguraDados = signal(8);
  readonly bitsInstrucao = signal(16);

  readonly erro = computed(() => validarCiclo({ operacao: this.operacao(), destino: this.destino(), endereco: this.endereco(), dado: this.dado(), esperas: this.esperas() }));
  readonly ciclo = computed(() => (this.erro() ? null : simularCiclo({ operacao: this.operacao(), destino: this.destino(), endereco: this.endereco(), dado: this.dado(), esperas: this.esperas() })));
  readonly colunas = computed(() => Array.from({ length: this.ciclo()?.ciclos ?? 0 }, (_, i) => i + 1));

  readonly erroLargura = computed(() => {
    const ok = [8, 16, 32, 64].includes(this.larguraDados()) && this.bitsInstrucao() >= 1 && this.bitsInstrucao() <= 128 && this.clockMHz() >= 1 && this.clockMHz() <= 10000;
    return ok ? '' : 'Largura 8, 16, 32 ou 64; instrução de 1 a 128 bits; clock de 1 a 10000 MHz.';
  });
  readonly acessos = computed(() => (this.erroLargura() ? 0 : acessosPorInstrucao(this.bitsInstrucao(), this.larguraDados())));
  readonly banda = computed(() => (this.erroLargura() ? 0 : bandaBarramentoMBs(this.larguraDados(), this.clockMHz())));
  /** Duração de um ciclo de barramento em ns. */
  readonly nsPorCiclo = computed(() => 1000 / Math.max(1, this.clockMHz()));

  definirModo(m: ModoCiclo) { this.modo.set(m); }
  inteiro(texto: string): number { return texto.trim() === '' ? NaN : Number(texto); }
}
