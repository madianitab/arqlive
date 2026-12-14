import { Component, computed } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_LOGICA } from '../../models/exercicios-logica';
import { PortasService } from '../../services/portas.service';
import { DesenhoCircuitoComponent } from '../desenho-circuito/desenho-circuito.component';

@Component({
  selector: 'app-area-portas',
  standalone: true,
  imports: [OsStatComponent, DesenhoCircuitoComponent, QuizExerciciosComponent],
  templateUrl: './area-portas.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-portas.component.css'],
})
export class AreaPortasComponent {
  constructor(public sim: PortasService) {}

  readonly perguntas = EXERCICIOS_LOGICA;
  readonly ok = computed(() => { const r = this.sim.resultado(); return r.ok ? r : null; });
  /** Ondas do diagrama de temporização (SVG): uma por variável e a saída. */
  readonly ondas = computed(() => {
    const t = this.sim.temporizacao();
    if (!t) return null;
    const W = 34, H = 22, G = 16, X0 = 46, TOPO = 8;
    const sinais = t.sinais.map((s, i) => {
      const alto = TOPO + i * (H + G), baixo = alto + H;
      let d = '';
      s.valores.forEach((v, k) => {
        const y = v === 1 ? alto : baixo;
        d += (k === 0 ? `M${X0} ${y}` : `V${y}`) + ` H${X0 + (k + 1) * W}`;
      });
      return { nome: s.nome, d, yTexto: alto + H / 2 + 4, saida: i === t.sinais.length - 1 };
    });
    return {
      sinais, passos: t.passos, W, X0, TOPO,
      largura: X0 + t.passos * W + 8, altura: TOPO + t.sinais.length * (H + G),
      grade: Array.from({ length: t.passos + 1 }, (_, k) => X0 + k * W),
    };
  });
  readonly dica = computed(() => this.sim.resultado().ok ? '' : 'Corrija a expressão na lateral para ver o circuito.');
}
