import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { SomadoresService } from '../../services/somadores.service';
import { LateralSomadoresComponent } from '../lateral-somadores/lateral-somadores.component';
import { AreaSomadoresComponent } from '../area-somadores/area-somadores.component';

@Component({
  selector: 'app-home-somadores',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralSomadoresComponent, AreaSomadoresComponent],
  providers: [SomadoresService],
  template: `
    <os-sim-shell
      title="Somadores"
      subtitle="Do meio somador ao somador de 4 bits: clique nos bits e acompanhe o vai-um."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-plus"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-somadores slot="config"></app-lateral-somadores>
      <app-area-somadores></app-area-somadores>
    </os-sim-shell>
  `,
})
export class HomeSomadoresComponent {
  constructor(public sim: SomadoresService) {}
}
