import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { ESService } from '../../services/es.service';
import { LateralESComponent } from '../lateral-es/lateral-es.component';
import { AreaESComponent } from '../area-es/area-es.component';

@Component({
  selector: 'app-home-es',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralESComponent, AreaESComponent],
  providers: [ESService],
  template: `
    <os-sim-shell
      title="Entrada e saída"
      subtitle="E/S programada, por interrupção e DMA lado a lado, e o quadro da transmissão serial."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-bars-progress"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'animacao'" (click)="sim.definirModo('animacao')">
            <i class="fa-solid fa-play"></i> Animação
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-es slot="config"></app-lateral-es>
      <app-area-es></app-area-es>
    </os-sim-shell>
  `,
})
export class HomeESComponent {
  constructor(public sim: ESService) {}
}
