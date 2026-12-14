import { Component, OnDestroy, effect, inject } from '@angular/core';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { CicloService } from '../../services/ciclo.service';

@Component({
  selector: 'app-animacao-ciclo',
  standalone: true,
  imports: [AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../comum/styles/animacao.css'],
  styles: [`.barras { display: flex; flex-direction: column; gap: 6px; min-width: 200px; flex: 1; } .linhaB { display: flex; align-items: center; gap: 8px; } .linhaB .rot { width: 78px; font-size: 11px; font-family: var(--f-mono); color: var(--text-3); text-transform: uppercase; } .linhaB .bus { flex: 1; height: 26px; border: 1px solid var(--line); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-family: var(--f-mono); font-size: 13px; background: var(--surface); transition: all .3s; } .linhaB .bus.on { border-color: var(--a); background: var(--a-soft); } .linhaB .dir { width: 26px; text-align: center; color: var(--a); font-weight: 700; }`],
  template: `
    <div class="anim">
      @if (sim.erro()) {
        <p class="dica" role="alert">{{ sim.erro() }}</p>
      }
      @if (sim.ciclo(); as c) {
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="anim-rotulo">Ciclo T{{ anim.posicao() + 1 }} de {{ c.ciclos }}</div>
        <div class="anim-linha">
          <div class="caixa ativa"><div class="nome">UCP</div><div class="valor">{{ sim.operacao() === 'leitura' ? 'lê' : 'escreve' }}</div></div>
          <div class="barras">
            @for (s of c.sinais; track s.nome) {
              <div class="linhaB">
                <span class="rot">{{ s.nome }}</span>
                <div class="bus" [class.on]="valor(s.valores) !== '' && valor(s.valores) !== '0'">{{ valor(s.valores) || '—' }}</div>
                <span class="dir">{{ seta(s.nome, valor(s.valores)) }}</span>
              </div>
            }
          </div>
          <div class="caixa" [class.ativa]="anim.posicao() === c.ciclos - 1">
            <div class="nome">{{ sim.destino() === 'memoria' ? 'Memória' : 'Porta de E/S' }}</div>
            <div class="valor">{{ anim.posicao() === c.ciclos - 1 ? 'transfere o dado' : anim.posicao() === 0 ? 'recebe o endereço' : 'preparando' }}</div>
          </div>
        </div>
        <div class="efeito">{{ c.passos[anim.posicao()] }}</div>
        <p class="dica">Os três grupos de linhas do barramento: endereço (sai da UCP), dados (nos dois sentidos) e controle (R/W e seleção do destino).</p>
      }
    </div>
  `,
})
export class AnimacaoCicloComponent implements OnDestroy {
  readonly sim = inject(CicloService);
  readonly anim = new Animador(1000);

  constructor() {
    effect(() => this.anim.definirTotal(this.sim.ciclo()?.ciclos ?? 1), { allowSignalWrites: true });
  }

  valor(v: string[]): string { return v[this.anim.posicao()] ?? ''; }
  seta(nome: string, v: string): string {
    if (nome === 'Dados') return v === '' ? '' : this.sim.operacao() === 'leitura' ? '←' : '→';
    if (nome === 'Endereço') return '→';
    return '';
  }
  ngOnDestroy(): void { this.anim.destruir(); }
}
