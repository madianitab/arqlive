import { Injectable, computed, signal } from '@angular/core';
import { CondicaoDivergencia, compararCpuGpu, divergenciaWarp, lancarKernel, somaVetores, utilizacao, validarLancamento, warpsParaEsconder } from '../models/gpu';

export type ModoGpu = 'simular' | 'exercicios' | 'animacao';

@Injectable()
export class GpuService {
  readonly modo = signal<ModoGpu>('simular');

  readonly n = signal(10);
  readonly tpb = signal(4);
  readonly condicao = signal<CondicaoDivergencia>('par');
  readonly limite = signal(16);
  readonly elementos = signal(10_000_000);
  readonly ops = signal(20);
  readonly calculo = signal(10);
  readonly memoria = signal(30);
  readonly warps = signal(2);

  readonly erroKernel = computed(() => validarLancamento(this.n(), this.tpb()));
  readonly lancamento = computed(() => (this.erroKernel() ? null : lancarKernel(this.n(), this.tpb())));
  readonly a = computed(() => Array.from({ length: this.n() }, (_, i) => (i + 1) * 10));
  readonly b = computed(() => Array.from({ length: this.n() }, (_, i) => i + 1));
  readonly c = computed(() => (this.erroKernel() ? [] : somaVetores(this.a(), this.b(), this.tpb())));

  readonly warp = computed(() => divergenciaWarp(this.condicao(), this.limite()));

  readonly tempos = computed(() => compararCpuGpu(this.elementos(), this.ops()));
  readonly tabela = computed(() => [5, 1_000, 100_000, 10_000_000, 100_000_000].map(n => ({ n, ...compararCpuGpu(n, this.ops()) })));

  readonly erroLatencia = computed(() =>
    this.calculo() >= 1 && this.memoria() >= 0 && this.warps() >= 1 && this.warps() <= 64 ? '' : 'Use cálculo ≥ 1, memória ≥ 0 e de 1 a 64 warps.');
  readonly util = computed(() => (this.erroLatencia() ? 0 : utilizacao(this.warps(), this.calculo(), this.memoria())));
  readonly necessarios = computed(() => (this.erroLatencia() ? 0 : warpsParaEsconder(this.calculo(), this.memoria())));

  definirModo(m: ModoGpu) { this.modo.set(m); }
  inteiro(texto: string): number { return texto.trim() === '' ? NaN : Number(texto); }
}
