import { Component } from '@angular/core';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { CombinacionaisService } from '../../services/combinacionais.service';

@Component({
  selector: 'app-lateral-combinacionais',
  standalone: true,
  imports: [OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css', '../lateral-somadores/lateral-somadores.component.css'],
  template: `
    <div class="sim-config">
      <os-panel title="Circuito">
        <div class="opcoes" role="group" aria-label="Circuito combinacional">
          @for (b of sim.blocos; track b.tipo) {
            <button type="button" class="op" [class.on]="sim.tipo() === b.tipo" (click)="sim.definirTipo(b.tipo)">
              <span class="n">{{ b.nome }}</span>
              <span class="d">{{ b.descricao }}</span>
            </button>
          }
        </div>
      </os-panel>
      <os-panel title="Dica" [collapsible]="true" [openInit]="false">
        <p class="hint">Um circuito combinacional não tem memória: a saída depende só das entradas de agora. Clique em uma saída do circuito de portas para ver como ela é construída.</p>
      </os-panel>
    </div>
  `,
})
export class LateralCombinacionaisComponent {
  constructor(public sim: CombinacionaisService) {}
}
