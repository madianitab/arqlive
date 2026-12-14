import { AnimacaoArquiteturasComponent } from '../animacao-arquiteturas/animacao-arquiteturas.component';
import { Component } from '@angular/core';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_ARQUITETURAS } from '../../models/exercicios-arquiteturas';
import { ArquiteturasService } from '../../services/arquiteturas.service';

@Component({
  selector: 'app-area-arquiteturas',
  standalone: true,
  imports: [AnimacaoArquiteturasComponent, QuizExerciciosComponent],
  templateUrl: './area-arquiteturas.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-arquiteturas.component.css'],
})
export class AreaArquiteturasComponent {
  constructor(public sim: ArquiteturasService) {}
  readonly perguntas = EXERCICIOS_ARQUITETURAS;
  tempo(us: number): string {
    if (us >= 1e6) return (us / 1e6).toFixed(2).replace('.', ',') + ' s';
    if (us >= 1e3) return (us / 1e3).toFixed(2).replace('.', ',') + ' ms';
    return us.toFixed(2).replace('.', ',') + ' µs';
  }
}
