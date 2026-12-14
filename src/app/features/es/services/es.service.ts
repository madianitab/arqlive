import { Injectable, computed, signal } from '@angular/core';
import { ConfigDMA, PADRAO_ES, ParametrosES, lerQuadro, quadroAssincrono, simularES, tempoSerialMs, validarES } from '../models/es';

export type ModoES = 'simular' | 'exercicios' | 'animacao';

@Injectable()
export class ESService {
  readonly modo = signal<ModoES>('simular');
  readonly palavras = signal(PADRAO_ES.palavras);
  readonly latencia = signal(PADRAO_ES.latencia);
  readonly custoInterrupcao = signal(PADRAO_ES.custoInterrupcao);
  readonly setupDMA = signal(PADRAO_ES.setupDMA);
  readonly dma = signal<ConfigDMA>(PADRAO_ES.dma);

  /** Transmissão serial. */
  readonly byte = signal(65);
  readonly paradas = signal<1 | 2>(2);
  readonly bps = signal(9600);
  readonly bytesEnviados = signal(100);

  readonly parametros = computed<ParametrosES>(() => ({
    palavras: this.palavras(), latencia: this.latencia(), custoInterrupcao: this.custoInterrupcao(), setupDMA: this.setupDMA(), dma: this.dma(),
  }));
  readonly erro = computed(() => validarES(this.parametros()));
  readonly metodos = computed(() => (this.erro() ? [] : simularES(this.parametros())));
  /** Maior tempo total, que define a escala das barras. */
  readonly escala = computed(() => Math.max(1, ...this.metodos().map(m => m.total)));

  readonly byteValido = computed(() => Number.isInteger(this.byte()) && this.byte() >= 0 && this.byte() <= 255);
  readonly quadro = computed(() => (this.byteValido() ? quadroAssincrono(this.byte(), this.paradas()) : null));
  readonly lido = computed(() => { const q = this.quadro(); return q ? lerQuadro(q.bits) : null; });
  readonly tempoMs = computed(() => {
    const q = this.quadro();
    return q ? tempoSerialMs(this.bytesEnviados(), q.bits.length, Math.max(1, this.bps())) : 0;
  });

  definirModo(m: ModoES) { this.modo.set(m); }
  /** Lê um inteiro digitado; texto inválido vira NaN para o erro aparecer. */
  inteiro(texto: string): number { return texto.trim() === '' ? NaN : Number(texto); }
}
