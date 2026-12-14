import { Injectable, computed, signal } from '@angular/core';
import { NIVEIS_PADRAO, NivelMemoria, capacidade, formatarBytes, larguraBandaMBs, tempoMedioHierarquia, tempoTransferencia, transferenciasDDR, validarCapacidade, validarNiveis } from '../models/hierarquia';

export type ModoHierarquia = 'simular' | 'exercicios' | 'animacao';

@Injectable()
export class HierarquiaService {
  readonly modo = signal<ModoHierarquia>('simular');

  /** Capacidade. */
  readonly bitsEndereco = signal(11);
  readonly bitsCelula = signal(16);
  /** Acesso não aleatório. */
  readonly tempoAcesso = signal(0.02);
  readonly megabits = signal(600);
  readonly mbps = signal(500);
  /** Níveis (acerto em %, tempo em ns). */
  readonly niveis = signal<{ nome: string; tempo: number; acertoPct: number }[]>(
    NIVEIS_PADRAO.map(n => ({ nome: n.nome, tempo: n.tempo, acertoPct: n.acerto * 100 })));
  /** DDR. */
  readonly clockMHz = signal(200);

  readonly erroCap = computed(() => validarCapacidade(this.bitsEndereco(), this.bitsCelula()));
  readonly cap = computed(() => (this.erroCap() ? null : capacidade(this.bitsEndereco(), this.bitsCelula())));
  readonly capTexto = computed(() => { const c = this.cap(); return c ? formatarBytes(c.bytes) : ''; });

  readonly erroTN = computed(() => (this.tempoAcesso() >= 0 && this.megabits() > 0 && this.mbps() > 0 ? '' : 'Use tempo ≥ 0, dados > 0 e taxa > 0.'));
  readonly tn = computed(() => (this.erroTN() ? 0 : tempoTransferencia(this.tempoAcesso(), this.megabits() * 1e6, this.mbps() * 1e6)));

  private readonly niveisModelo = computed<NivelMemoria[]>(() => this.niveis().map(n => ({ nome: n.nome, tempo: n.tempo, acerto: n.acertoPct / 100 })));
  readonly erroNiveis = computed(() => validarNiveis(this.niveisModelo()));
  readonly hierarquia = computed(() => (this.erroNiveis() ? null : tempoMedioHierarquia(this.niveisModelo())));

  readonly erroDDR = computed(() => (this.clockMHz() >= 1 && this.clockMHz() <= 5000 ? '' : 'O clock vai de 1 a 5000 MHz.'));
  readonly mts = computed(() => (this.erroDDR() ? 0 : transferenciasDDR(this.clockMHz())));
  readonly banda = computed(() => larguraBandaMBs(this.mts()));

  definirNivel(i: number, campo: 'tempo' | 'acertoPct', valor: number) {
    this.niveis.update(l => l.map((n, j) => (j === i ? { ...n, [campo]: valor } : n)));
  }
  definirModo(m: ModoHierarquia) { this.modo.set(m); }
  numero(texto: string): number { return texto.trim() === '' ? NaN : Number(texto.replace(',', '.')); }
}
