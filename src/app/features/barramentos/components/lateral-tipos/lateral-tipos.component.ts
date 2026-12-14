import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { TiposService } from '../../services/tipos.service';

@Component({
  selector: 'app-lateral-tipos',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
    .linha { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 13px; }
    .linha .nome { width: 28px; font-family: var(--f-mono); font-weight: 700; }
    .linha input[type=number] { width: 70px; }
    .linha label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
  `],
  template: `
    @if (sim.modo() !== 'exercicios') {
      <os-panel title="Arbitração">
        <label class="campo">Método
          <select class="form-control" aria-label="Método de arbitração" [ngModel]="sim.metodo()" (ngModelChange)="sim.metodo.set($event)">
            <option value="centralizada">Centralizada (árbitro, cadeia)</option>
            <option value="distribuida">Distribuída (linha por dispositivo)</option>
          </select>
        </label>
        @for (d of sim.dispositivos(); track d.nome; let i = $index) {
          <div class="linha">
            <span class="nome">{{ d.nome }}</span>
            <label><input type="checkbox" [attr.aria-label]="'Requisição de ' + d.nome" [checked]="d.requisita" (change)="sim.alternarRequisicao(i)" /> pede</label>
            @if (sim.metodo() === 'distribuida') {
              <input class="form-control" type="number" min="1" [max]="sim.dispositivos().length" [attr.aria-label]="'Prioridade de ' + d.nome" [ngModel]="d.prioridade" (ngModelChange)="sim.definirPrioridade(i, sim.inteiro('' + $event))" />
            }
          </div>
        }
        @if (sim.erroPrioridades()) { <p class="erro" role="alert">{{ sim.erroPrioridades() }}</p> }
      </os-panel>
      <os-panel title="Transferência">
        <label class="campo">Palavras
          <input class="form-control" type="number" min="1" max="1024" aria-label="Palavras" [ngModel]="sim.palavras()" (ngModelChange)="sim.palavras.set(sim.inteiro('' + $event))" />
        </label>
        <label class="campo">Ciclos de espera do escravo
          <input class="form-control" type="number" min="0" max="20" aria-label="Ciclos de espera" [ngModel]="sim.esperas()" (ngModelChange)="sim.esperas.set(sim.inteiro('' + $event))" />
        </label>
        <label class="campo">Linhas de endereço
          <input class="form-control" type="number" min="1" max="64" aria-label="Linhas de endereço" [ngModel]="sim.linhasEndereco()" (ngModelChange)="sim.linhasEndereco.set(sim.inteiro('' + $event))" />
        </label>
        <label class="campo">Linhas de dados
          <input class="form-control" type="number" min="1" max="64" aria-label="Linhas de dados" [ngModel]="sim.linhasDados()" (ngModelChange)="sim.linhasDados.set(sim.inteiro('' + $event))" />
        </label>
        @if (sim.erroTransf()) { <p class="erro" role="alert">{{ sim.erroTransf() }}</p> }
      </os-panel>
      <os-panel title="Temporização">
        <label class="campo">Ciclo do barramento (ns)
          <input class="form-control" type="number" min="1" aria-label="Ciclo do barramento" [ngModel]="sim.cicloNs()" (ngModelChange)="sim.cicloNs.set(sim.inteiro('' + $event))" />
        </label>
        <label class="campo">Handshake assíncrono (ns)
          <input class="form-control" type="number" min="0" aria-label="Handshake" [ngModel]="sim.handshakeNs()" (ngModelChange)="sim.handshakeNs.set(sim.inteiro('' + $event))" />
        </label>
        @for (e of sim.escravos(); track e.nome; let i = $index) {
          <label class="campo">Escravo {{ e.nome }} responde em (ns)
            <input class="form-control" type="number" min="1" [attr.aria-label]="'Tempo do escravo ' + e.nome" [ngModel]="e.tempo" (ngModelChange)="sim.definirTempoEscravo(i, sim.inteiro('' + $event))" />
          </label>
        }
        @if (sim.erroTemp()) { <p class="erro" role="alert">{{ sim.erroTemp() }}</p> }
      </os-panel>
    }
    <os-panel title="Mestre e escravo" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint">O <b>mestre</b> inicia a transferência e o <b>escravo</b> responde. Quando dois dispositivos querem o barramento ao mesmo tempo, a arbitração escolhe o mestre.</p>
    </os-panel>
  `,
})
export class LateralTiposComponent {
  constructor(public sim: TiposService) {}
}
