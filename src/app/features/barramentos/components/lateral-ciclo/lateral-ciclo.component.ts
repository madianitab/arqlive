import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { CicloService } from '../../services/ciclo.service';

@Component({
  selector: 'app-lateral-barramento-ciclo',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
  `],
  template: `
    @if (sim.modo() !== 'exercicios') {
      <os-panel title="Transferência">
        <label class="campo">Operação
          <select class="form-control" aria-label="Operação" [ngModel]="sim.operacao()" (ngModelChange)="sim.operacao.set($event)">
            <option value="leitura">Leitura (CPU lê)</option>
            <option value="escrita">Escrita (CPU grava)</option>
          </select>
        </label>
        <label class="campo">Dispositivo
          <select class="form-control" aria-label="Dispositivo" [ngModel]="sim.destino()" (ngModelChange)="sim.destino.set($event)">
            <option value="memoria">Memória</option>
            <option value="es">Porta de E/S</option>
          </select>
        </label>
        <label class="campo">Endereço (0 a 255)
          <input class="form-control" type="number" min="0" max="255" aria-label="Endereço" [ngModel]="sim.endereco()" (ngModelChange)="sim.endereco.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Dado (0 a 255)
          <input class="form-control" type="number" min="0" max="255" aria-label="Dado" [ngModel]="sim.dado()" (ngModelChange)="sim.dado.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Ciclos de espera (0 a 4)
          <input class="form-control" type="number" min="0" max="4" aria-label="Ciclos de espera" [ngModel]="sim.esperas()" (ngModelChange)="sim.esperas.set(sim.inteiro($event))" />
        </label>
        @if (sim.erro()) { <p class="erro" role="alert">{{ sim.erro() }}</p> }
      </os-panel>
      <os-panel title="Largura e velocidade">
        <label class="campo">Largura do barramento de dados
          <select class="form-control" aria-label="Largura de dados" [ngModel]="sim.larguraDados()" (ngModelChange)="sim.larguraDados.set(+$event)">
            @for (l of [8, 16, 32, 64]; track l) { <option [ngValue]="l">{{ l }} bits</option> }
          </select>
        </label>
        <label class="campo">Tamanho da instrução (bits)
          <input class="form-control" type="number" min="1" max="128" aria-label="Bits da instrução" [ngModel]="sim.bitsInstrucao()" (ngModelChange)="sim.bitsInstrucao.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Clock do barramento (MHz)
          <input class="form-control" type="number" min="1" max="10000" aria-label="Clock em MHz" [ngModel]="sim.clockMHz()" (ngModelChange)="sim.clockMHz.set(sim.inteiro($event))" />
        </label>
        @if (sim.erroLargura()) { <p class="erro" role="alert">{{ sim.erroLargura() }}</p> }
      </os-panel>
    }
    <os-panel title="Sinais" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint"><b>Endereço</b>: qual posição. <b>Dados</b>: o conteúdo. <b>Controle</b>: leitura ou escrita, memória ou E/S, relógio, interrupção, reset e pedido de barramento.</p>
    </os-panel>
  `,
})
export class LateralBarramentoCicloComponent {
  constructor(public sim: CicloService) {}
}
