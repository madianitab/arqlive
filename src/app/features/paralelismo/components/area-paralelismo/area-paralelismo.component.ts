import { AnimacaoParalelismoComponent } from '../animacao-paralelismo/animacao-paralelismo.component';
import { Component } from '@angular/core';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_PARALELISMO } from '../../models/exercicios-paralelismo';
import { ParalelismoService } from '../../services/paralelismo.service';

@Component({
  selector: 'app-area-paralelismo',
  standalone: true,
  imports: [AnimacaoParalelismoComponent, QuizExerciciosComponent],
  templateUrl: './area-paralelismo.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-paralelismo.component.css'],
})
export class AreaParalelismoComponent {
  constructor(public sim: ParalelismoService) {}
  readonly perguntas = EXERCICIOS_PARALELISMO;
  num(v: number): string { return v.toFixed(2).replace('.', ','); }
}
