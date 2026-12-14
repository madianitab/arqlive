import { Component, Input } from '@angular/core';
import { OsSimPlayerComponent } from 'src/app/ui/sim-player/sim-player.component';
import { Animador } from '../../models/animador';

/** Barra de reprodução das animações (anterior, play/pausa, próximo, posição e velocidade). */
@Component({
  selector: 'app-animacao-controles',
  standalone: true,
  imports: [OsSimPlayerComponent],
  template: `
    <os-sim-player
      [total]="anim.total()" [atual]="anim.posicao()" [tocando]="anim.tocando()" [velocidade]="anim.velocidade()"
      (play)="anim.tocar()" (pause)="anim.pausar()" (passo)="anim.passo($event)" (seek)="anim.ir($event)"
      (velocidadeChange)="anim.mudarVelocidade($event)"></os-sim-player>
  `,
})
export class AnimacaoControlesComponent {
  @Input({ required: true }) anim!: Animador;
}
