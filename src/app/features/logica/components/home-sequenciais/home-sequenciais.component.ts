import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { SequenciaisService } from '../../services/sequenciais.service';
import { LateralSequenciaisComponent } from '../lateral-sequenciais/lateral-sequenciais.component';
import { AreaSequenciaisComponent } from '../area-sequenciais/area-sequenciais.component';

@Component({
  selector: 'app-home-sequenciais',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralSequenciaisComponent, AreaSequenciaisComponent],
  providers: [SequenciaisService],
  template: `
    <os-sim-shell
      title="Circuitos sequenciais"
      subtitle="Flip-flops, contadores, registrador e máquinas de estados: dê pulsos de clock e veja o estado mudar."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-clock"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-sequenciais slot="config"></app-lateral-sequenciais>
      <app-area-sequenciais></app-area-sequenciais>
    </os-sim-shell>
  `,
})
export class HomeSequenciaisComponent {
  constructor(public sim: SequenciaisService) {}
}
