import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { CacheService } from '../../services/cache.service';
import { LateralCacheComponent } from '../lateral-cache/lateral-cache.component';
import { AreaCacheComponent } from '../area-cache/area-cache.component';

@Component({
  selector: 'app-home-cache',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralCacheComponent, AreaCacheComponent],
  providers: [CacheService],
  template: `
    <os-sim-shell
      title="Memória cache"
      subtitle="A CPU pede um endereço: acerto ou falha, o bloco subindo da memória e o mapeamento da cache."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-memory"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-cache slot="config"></app-lateral-cache>
      <app-area-cache></app-area-cache>
    </os-sim-shell>
  `,
})
export class HomeCacheComponent {
  constructor(public sim: CacheService) {}
}
