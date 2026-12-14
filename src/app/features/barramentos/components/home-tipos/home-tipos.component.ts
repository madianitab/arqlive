import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { TiposService } from '../../services/tipos.service';
import { LateralTiposComponent } from '../lateral-tipos/lateral-tipos.component';
import { AreaTiposComponent } from '../area-tipos/area-tipos.component';

@Component({
  selector: 'app-home-tipos',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralTiposComponent, AreaTiposComponent],
  providers: [TiposService],
  template: `
    <os-sim-shell
      title="Tipos de barramento"
      subtitle="Arbitração, dedicado × multiplexado, transferência em bloco e temporização síncrona × assíncrona."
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
      <app-lateral-tipos slot="config"></app-lateral-tipos>
      <app-area-tipos></app-area-tipos>
    </os-sim-shell>
  `,
})
export class HomeTiposComponent {
  constructor(public sim: TiposService) {}
}
