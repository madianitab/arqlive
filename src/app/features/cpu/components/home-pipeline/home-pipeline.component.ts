import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { PipelineService } from '../../services/pipeline.service';
import { LateralPipelineComponent } from '../lateral-pipeline/lateral-pipeline.component';
import { AreaPipelineComponent } from '../area-pipeline/area-pipeline.component';

@Component({
  selector: 'app-home-pipeline',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralPipelineComponent, AreaPipelineComponent],
  providers: [PipelineService],
  template: `
    <os-sim-shell
      title="Pipeline e paralelismo"
      subtitle="Cinco estágios, hazards de dados e de controle, forwarding, e as fórmulas de pipeline e multicore."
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
      <app-lateral-pipeline slot="config"></app-lateral-pipeline>
      <app-area-pipeline></app-area-pipeline>
    </os-sim-shell>
  `,
})
export class HomePipelineComponent {
  constructor(public sim: PipelineService) {}
}
