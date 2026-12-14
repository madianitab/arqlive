import { Component, computed } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_SOMADORES } from '../../models/exercicios-somadores';
import { Bit } from '../../models/portas';
import { textoBits } from '../../models/somadores';
import { SomadoresService } from '../../services/somadores.service';
import { DesenhoCircuitoComponent } from '../desenho-circuito/desenho-circuito.component';

const LARG = 96, GAP = 44, TOPO = 40, ALT = 64;

@Component({
  selector: 'app-area-somadores',
  standalone: true,
  imports: [OsStatComponent, DesenhoCircuitoComponent, QuizExerciciosComponent],
  templateUrl: './area-somadores.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-somadores.component.css'],
})
export class AreaSomadoresComponent {
  constructor(public sim: SomadoresService) {}

  readonly perguntas = EXERCICIOS_SOMADORES;
  readonly r = this.sim.resultado;
  readonly somaTexto = computed(() => textoBits(this.r().soma));
  readonly textoA = computed(() => textoBits(this.sim.bitsA()));
  readonly textoB = computed(() => textoBits(this.sim.bitsB()));
  /** Índices do mais para o menos significativo, para a linha de botões. */
  readonly indices = computed(() => Array.from({ length: this.sim.largura() }, (_, i) => this.sim.largura() - 1 - i));
  readonly semCascata = computed(() => this.sim.tipo() === 'meio' || this.sim.tipo() === 'completo');

  /** Diagrama de blocos em cascata: o bit menos significativo fica à direita, como no papel. */
  readonly blocos = computed(() => {
    const n = this.sim.largura();
    const est = this.r().estagios;
    const largura = n * LARG + (n + 1) * GAP;
    const itens = est.map(e => {
      const x = GAP + (n - 1 - e.posicao) * (LARG + GAP);
      return { ...e, x, meio: e.posicao === 0 };
    });
    return { itens, largura, altura: TOPO + ALT + 56, LARG, GAP, TOPO, ALT, vaiUm: this.r().vaiUm, cin: this.sim.cinEfetivo() };
  });

  bit(v: Bit) { return v; }
}
