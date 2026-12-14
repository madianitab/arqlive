import { Component } from '@angular/core';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { SequenciaisService } from '../../services/sequenciais.service';

@Component({
  selector: 'app-lateral-sequenciais',
  standalone: true,
  imports: [OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css', '../lateral-somadores/lateral-somadores.component.css'],
  template: `
    <div class="sim-config">
      <os-panel title="Circuito">
        <div class="opcoes" role="group" aria-label="Circuito sequencial">
          @for (m of sim.maquinas; track m.id) {
            <button type="button" class="op" [class.on]="sim.id() === m.id" (click)="sim.definirMaquina(m.id)">
              <span class="n">{{ m.nome }}</span>
              <span class="d">{{ m.descricao }}</span>
            </button>
          }
        </div>
      </os-panel>
      <os-panel title="Dica" [collapsible]="true" [openInit]="false">
        <p class="hint">Num circuito sequencial a saída depende das entradas <b>e do estado guardado</b> nos flip-flops. O estado só muda quando o clock pulsa.</p>
      </os-panel>
    </div>
  `,
})
export class LateralSequenciaisComponent {
  constructor(public sim: SequenciaisService) {}
}
