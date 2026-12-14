import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { ConfigDMA } from '../../models/es';
import { ESService } from '../../services/es.service';

@Component({
  selector: 'app-lateral-es',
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
        <label class="campo">Palavras a transferir
          <input class="form-control" type="number" min="1" max="16" aria-label="Palavras" [ngModel]="sim.palavras()" (ngModelChange)="sim.palavras.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Latência do dispositivo (ciclos por palavra)
          <input class="form-control" type="number" min="1" max="100" aria-label="Latência" [ngModel]="sim.latencia()" (ngModelChange)="sim.latencia.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Custo de uma interrupção (ciclos)
          <input class="form-control" type="number" min="0" max="100" aria-label="Custo da interrupção" [ngModel]="sim.custoInterrupcao()" (ngModelChange)="sim.custoInterrupcao.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Preparação do DMA (ciclos)
          <input class="form-control" type="number" min="0" max="100" aria-label="Preparação do DMA" [ngModel]="sim.setupDMA()" (ngModelChange)="sim.setupDMA.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Configuração do DMA
          <select class="form-control" aria-label="Configuração do DMA" [ngModel]="sim.dma()" (ngModelChange)="sim.dma.set($event)">
            @for (c of configs; track c.id) { <option [value]="c.id">{{ c.nome }}</option> }
          </select>
        </label>
        @if (sim.erro()) { <p class="erro" role="alert">{{ sim.erro() }}</p> }
      </os-panel>
      <os-panel title="Serial assíncrona">
        <label class="campo">Byte (0 a 255)
          <input class="form-control" type="number" min="0" max="255" aria-label="Byte" [ngModel]="sim.byte()" (ngModelChange)="sim.byte.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Bits de parada
          <select class="form-control" aria-label="Bits de parada" [ngModel]="sim.paradas()" (ngModelChange)="sim.paradas.set(+$event === 1 ? 1 : 2)">
            <option [ngValue]="1">1</option>
            <option [ngValue]="2">2</option>
          </select>
        </label>
        <label class="campo">Velocidade (bits por segundo)
          <input class="form-control" type="number" min="1" aria-label="Velocidade" [ngModel]="sim.bps()" (ngModelChange)="sim.bps.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Bytes a enviar
          <input class="form-control" type="number" min="1" aria-label="Bytes a enviar" [ngModel]="sim.bytesEnviados()" (ngModelChange)="sim.bytesEnviados.set(sim.inteiro($event))" />
        </label>
      </os-panel>
    }
    <os-panel title="Roteiro" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint">Na E/S programada a UCP espera. Na interrupção, ela trabalha e é avisada. No DMA, um controlador move o bloco e avisa só no fim.</p>
    </os-panel>
  `,
})
export class LateralESComponent {
  constructor(public sim: ESService) {}
  readonly configs: { id: ConfigDMA; nome: string }[] = [
    { id: 'integrado', nome: 'Controlador integrado ao dispositivo' },
    { id: 'barramento-es', nome: 'Barramento de E/S separado' },
    { id: 'separado', nome: 'Controlador separado (2 usos do barramento)' },
  ];
}
