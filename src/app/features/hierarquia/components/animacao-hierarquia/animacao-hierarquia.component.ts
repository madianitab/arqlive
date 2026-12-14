import { Component, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { HierarquiaService } from '../../services/hierarquia.service';

@Component({
  selector: 'app-animacao-hierarquia',
  standalone: true,
  imports: [FormsModule, AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../../ui/styles/sim-config.css', '../../../comum/styles/animacao.css'],
  styles: [`.piramide { display: flex; flex-direction: column; align-items: center; gap: 6px; } .piramide .caixa { text-align: center; }`],
  template: `
    <div class="anim">
      @if (sim.erroNiveis()) {
        <p class="dica" role="alert">{{ sim.erroNiveis() }}</p>
      } @else {
        <div class="anim-topo">
          <label class="anim-rotulo">O dado está em
            <select class="form-control" aria-label="Nível onde o dado está" [ngModel]="resolve()" (ngModelChange)="trocar($event)">
              @for (n of sim.niveis(); track $index) { <option [ngValue]="$index">{{ n.nome }}</option> }
            </select>
          </label>
        </div>
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="piramide">
          @for (n of sim.niveis(); track $index) {
            <div class="caixa" [style.width.%]="larguraNivel($index)"
                 [class.err]="$index < anim.posicao() && $index < resolve()"
                 [class.ok]="$index === anim.posicao() && $index === resolve()"
                 [class.ativa]="$index === anim.posicao() && $index < resolve()"
                 [class.dim]="$index > anim.posicao()">
              <div class="nome">{{ n.nome }} · {{ n.tempo }} ns</div>
              <div class="valor">{{ estado($index) }}</div>
            </div>
          }
        </div>
        <div class="efeito">Tempo acumulado: {{ acumulado() }} ns @if (anim.posicao() === resolve()) { (o dado foi encontrado) }</div>
        <p class="dica">A UCP consulta do nível mais rápido para o mais lento. Se tudo fosse buscado direto em {{ sim.niveis()[sim.niveis().length - 1].nome }}, cada acesso custaria {{ sim.niveis()[sim.niveis().length - 1].tempo }} ns.</p>
      }
    </div>
  `,
})
export class AnimacaoHierarquiaComponent implements OnDestroy {
  readonly sim = inject(HierarquiaService);
  readonly anim = new Animador(1000);
  readonly resolve = signal(1);

  constructor() {
    effect(() => {
      const max = this.sim.niveis().length - 1;
      if (this.resolve() > max) this.resolve.set(Math.max(0, max));
      this.anim.definirTotal(this.resolve() + 1);
    }, { allowSignalWrites: true });
  }

  trocar(i: number): void { this.resolve.set(Number(i)); this.anim.reiniciar(); }
  larguraNivel(i: number): number { const n = this.sim.niveis().length; return 40 + (60 * i) / Math.max(1, n - 1); }
  estado(i: number): string {
    const p = this.anim.posicao();
    if (i > p) return 'ainda não consultado';
    if (i === this.resolve() && i === p) return 'acerto: o dado está aqui';
    return i === p ? 'consultando...' : 'falha: desce para o próximo nível';
  }
  acumulado(): number {
    return this.sim.niveis().slice(0, this.anim.posicao() + 1).reduce((s, n) => s + n.tempo, 0);
  }
  ngOnDestroy(): void { this.anim.destruir(); }
}
