import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { GpuService } from '../../services/gpu.service';
import { LateralGpuComponent } from '../lateral-gpu/lateral-gpu.component';
import { AreaGpuComponent } from '../area-gpu/area-gpu.component';

@Component({
  selector: 'app-home-gpu',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralGpuComponent, AreaGpuComponent],
  providers: [GpuService],
  template: `
    <os-sim-shell
      title="GPU e CUDA"
      subtitle="Grid, bloco, thread e warp; divergência; quando a GPU compensa e como ela esconde a latência."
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
      <app-lateral-gpu slot="config"></app-lateral-gpu>
      <app-area-gpu></app-area-gpu>
    </os-sim-shell>
  `,
})
export class HomeGpuComponent {
  constructor(public sim: GpuService) {}
}
