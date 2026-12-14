import { Component, OnDestroy, computed, effect, inject } from '@angular/core';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { TAMANHO_WARP, ThreadCuda } from '../../models/gpu';
import { GpuService } from '../../services/gpu.service';

interface WarpExec { bloco: number; warp: number; threads: ThreadCuda[] }

@Component({
  selector: 'app-animacao-gpu',
  standalone: true,
  imports: [AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../comum/styles/animacao.css'],
  styles: [`.bloco { min-width: 90px; } .warps { display: flex; flex-direction: column; gap: 4px; } .w { height: 18px; border: 1px solid var(--line); border-radius: 4px; background: var(--surface); font-size: 10px; font-family: var(--f-mono); display: flex; align-items: center; justify-content: center; transition: all .3s; } .w.feito { background: color-mix(in srgb, var(--ok) 25%, var(--surface)); } .w.atual { border-color: var(--a); background: var(--a-soft); }`],
  template: `
    <div class="anim">
      @if (sim.erroKernel()) {
        <p class="dica" role="alert">{{ sim.erroKernel() }}</p>
      }
      @if (atual(); as w) {
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="anim-rotulo">kernel soma&lt;&lt;&lt;{{ sim.lancamento()!.blocos }}, {{ sim.tpb() }}&gt;&gt;&gt;: cada warp de até {{ tamanhoWarp }} threads executa junto</div>
        <div class="anim-linha">
          @for (b of blocos(); track b) {
            <div class="caixa bloco">
              <div class="nome">Bloco {{ b }}</div>
              <div class="warps">
                @for (x of warpsDoBloco(b); track x.warp) {
                  <div class="w" [class.feito]="indice(x) < anim.posicao()" [class.atual]="indice(x) === anim.posicao()">warp {{ x.warp }}</div>
                }
              </div>
            </div>
          }
        </div>
        <div class="anim-rotulo">Bloco {{ w.bloco }}, warp {{ w.warp }}: i = blockIdx.x × blockDim.x + threadIdx.x</div>
        <div class="celulas">
          @for (t of w.threads; track t.local) {
            <div class="celula" [class.ok]="t.ativa" [class.err]="!t.ativa">
              <span>i={{ t.global }}</span>
              <b>{{ t.ativa ? valorC(t.global) : '—' }}</b>
            </div>
          }
        </div>
        <div class="efeito">{{ textoAtivas(w) }}</div>
        <p class="dica">Cada célula é uma thread e o número em destaque é C[i] = A[i] + B[i]. Threads com i ≥ n existem, mas o <code>if (i &lt; n)</code> as deixa sem trabalho.</p>
      }
    </div>
  `,
})
export class AnimacaoGpuComponent implements OnDestroy {
  readonly sim = inject(GpuService);
  readonly anim = new Animador(800);
  readonly tamanhoWarp = TAMANHO_WARP;

  readonly warps = computed<WarpExec[]>(() => {
    const l = this.sim.lancamento();
    if (!l) return [];
    const out: WarpExec[] = [];
    for (let b = 0; b < l.blocos; b++) {
      for (let w = 0; w < l.warpsPorBloco; w++) {
        out.push({ bloco: b, warp: w, threads: l.threads.filter(t => t.bloco === b && t.warp === w) });
      }
    }
    return out;
  });
  readonly atual = computed(() => this.warps()[this.anim.posicao()] ?? null);

  constructor() {
    effect(() => this.anim.definirTotal(this.warps().length || 1), { allowSignalWrites: true });
  }

  blocos(): number[] { return Array.from({ length: this.sim.lancamento()?.blocos ?? 0 }, (_, i) => i); }
  warpsDoBloco(b: number): WarpExec[] { return this.warps().filter(w => w.bloco === b); }
  indice(w: WarpExec): number { return this.warps().indexOf(w); }
  valorC(i: number): number { return this.sim.c()[i] ?? 0; }
  textoAtivas(w: WarpExec): string {
    const ativas = w.threads.filter(t => t.ativa).length;
    return `${ativas} de ${w.threads.length} threads fazem a soma; ${w.threads.length - ativas} ficam ociosas.`;
  }
  ngOnDestroy(): void { this.anim.destruir(); }
}
