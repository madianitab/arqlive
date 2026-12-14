import { Component, OnDestroy, computed, effect, inject } from '@angular/core';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { TiposService } from '../../services/tipos.service';

@Component({
  selector: 'app-animacao-tipos',
  standalone: true,
  imports: [AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../comum/styles/animacao.css'],
  styles: [`.barramento { height: 10px; border-radius: 5px; background: var(--line); transition: background .3s; } .barramento.ocupado { background: var(--a); }`],
  template: `
    <div class="anim">
      @if (sim.erroPrioridades()) {
        <p class="dica" role="alert">{{ sim.erroPrioridades() }}</p>
      }
      @if (sim.arbitragem(); as a) {
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="anim-rotulo">Arbitragem {{ sim.metodo() === 'centralizada' ? 'centralizada (árbitro)' : 'distribuída (sem árbitro)' }}</div>
        @if (sim.metodo() === 'centralizada') {
          <div class="caixa" [class.ativa]="anim.posicao() > 0 && !!mestre()"><div class="nome">Árbitro</div><div class="valor">{{ mestre() ? 'concede o barramento a ' + mestre() : anim.posicao() === 0 ? 'recebe as requisições' : 'barramento livre' }}</div></div>
        }
        <div class="anim-linha">
          @for (d of sim.dispositivos(); track d.nome) {
            <div class="caixa" [class.ok]="mestre() === d.nome" [class.warn]="espera(d.nome)" [class.dim]="!d.requisita || jaFoi(d.nome)">
              <div class="nome">{{ d.nome }}@if (sim.metodo() === 'distribuida') { · prioridade {{ d.prioridade }} }</div>
              <div class="valor">{{ estado(d.nome, d.requisita) }}</div>
            </div>
          }
        </div>
        <div class="barramento" [class.ocupado]="!!mestre()"></div>
        <div class="efeito">{{ texto(a.ordem.length) }}</div>
        <p class="dica">{{ sim.metodo() === 'centralizada' ? 'O árbitro decide, com uma linha de requisição compartilhada.' : 'Cada dispositivo compara a própria prioridade com as dos outros; o de menor número vence.' }}</p>
      }
    </div>
  `,
})
export class AnimacaoTiposComponent implements OnDestroy {
  readonly sim = inject(TiposService);
  readonly anim = new Animador(1100);

  readonly mestre = computed(() => {
    const ordem = this.sim.arbitragem()?.ordem ?? [];
    const p = this.anim.posicao();
    return p === 0 ? null : ordem[p - 1] ?? null;
  });

  constructor() {
    effect(() => this.anim.definirTotal((this.sim.arbitragem()?.ordem.length ?? 0) + 1), { allowSignalWrites: true });
  }

  jaFoi(nome: string): boolean {
    const ordem = this.sim.arbitragem()?.ordem ?? [];
    const i = ordem.indexOf(nome);
    return i !== -1 && i < this.anim.posicao() - 1;
  }
  espera(nome: string): boolean {
    const ordem = this.sim.arbitragem()?.ordem ?? [];
    const i = ordem.indexOf(nome);
    return i !== -1 && i >= Math.max(0, this.anim.posicao() - 1) && this.mestre() !== nome;
  }
  estado(nome: string, requisita: boolean): string {
    if (this.mestre() === nome) return 'usa o barramento';
    if (!requisita) return 'não precisa';
    return this.jaFoi(nome) ? 'já transferiu' : 'requisitou, aguarda';
  }
  texto(n: number): string {
    if (n === 0) return 'Nenhum dispositivo requisitou o barramento.';
    return this.anim.posicao() === 0 ? `${n} dispositivo(s) requisitam o barramento ao mesmo tempo.` : `${this.mestre()} é o mestre do barramento (${this.anim.posicao()}º a ser atendido).`;
  }
  ngOnDestroy(): void { this.anim.destruir(); }
}
