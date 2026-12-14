import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { HierarquiaService } from '../../services/hierarquia.service';

@Component({
  selector: 'app-lateral-hierarquia',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
    .nivel { border-top: 1px solid var(--line); padding-top: 8px; margin-top: 4px; }
    .nivel b { font-size: 13px; }
  `],
  template: `
    @if (sim.modo() !== 'exercicios') {
      <os-panel title="Capacidade">
        <label class="campo">Bits de endereço (A)
          <input class="form-control" type="number" min="1" max="48" aria-label="Bits de endereço" [ngModel]="sim.bitsEndereco()" (ngModelChange)="sim.bitsEndereco.set(sim.numero('' + $event))" />
        </label>
        <label class="campo">Bits por célula (M)
          <input class="form-control" type="number" min="1" max="512" aria-label="Bits por célula" [ngModel]="sim.bitsCelula()" (ngModelChange)="sim.bitsCelula.set(sim.numero('' + $event))" />
        </label>
        @if (sim.erroCap()) { <p class="erro" role="alert">{{ sim.erroCap() }}</p> }
      </os-panel>
      <os-panel title="Acesso não aleatório">
        <label class="campo">Tempo médio de acesso TA (s)
          <input class="form-control" type="number" step="0.01" min="0" aria-label="Tempo de acesso" [ngModel]="sim.tempoAcesso()" (ngModelChange)="sim.tempoAcesso.set(sim.numero('' + $event))" />
        </label>
        <label class="campo">Dados N (megabits)
          <input class="form-control" type="number" min="1" aria-label="Megabits" [ngModel]="sim.megabits()" (ngModelChange)="sim.megabits.set(sim.numero('' + $event))" />
        </label>
        <label class="campo">Taxa de transferência R (Mbps)
          <input class="form-control" type="number" min="1" aria-label="Taxa em Mbps" [ngModel]="sim.mbps()" (ngModelChange)="sim.mbps.set(sim.numero('' + $event))" />
        </label>
        @if (sim.erroTN()) { <p class="erro" role="alert">{{ sim.erroTN() }}</p> }
      </os-panel>
      <os-panel title="Níveis da hierarquia">
        @for (n of sim.niveis(); track n.nome; let i = $index; let ult = $last) {
          <div class="nivel">
            <b>{{ n.nome }}</b>
            <label class="campo">Tempo de acesso (ns)
              <input class="form-control" type="number" min="0" [attr.aria-label]="'Tempo de ' + n.nome" [ngModel]="n.tempo" (ngModelChange)="sim.definirNivel(i, 'tempo', sim.numero('' + $event))" />
            </label>
            @if (!ult) {
              <label class="campo">Taxa de acerto (%)
                <input class="form-control" type="number" min="0" max="100" [attr.aria-label]="'Acerto de ' + n.nome" [ngModel]="n.acertoPct" (ngModelChange)="sim.definirNivel(i, 'acertoPct', sim.numero('' + $event))" />
              </label>
            }
          </div>
        }
        @if (sim.erroNiveis()) { <p class="erro" role="alert">{{ sim.erroNiveis() }}</p> }
      </os-panel>
      <os-panel title="Memória DDR">
        <label class="campo">Clock do barramento (MHz)
          <input class="form-control" type="number" min="1" max="5000" aria-label="Clock em MHz" [ngModel]="sim.clockMHz()" (ngModelChange)="sim.clockMHz.set(sim.numero('' + $event))" />
        </label>
        @if (sim.erroDDR()) { <p class="erro" role="alert">{{ sim.erroDDR() }}</p> }
      </os-panel>
    }
    <os-panel title="Resumo" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint">Mais perto da CPU: mais rápido, mais caro e menor. Mais longe: mais lento, mais barato e muito maior. A cache funciona por causa da localidade temporal e da espacial.</p>
    </os-panel>
  `,
})
export class LateralHierarquiaComponent {
  constructor(public sim: HierarquiaService) {}
}
