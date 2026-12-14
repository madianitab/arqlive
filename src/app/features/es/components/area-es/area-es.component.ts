import { AnimacaoEsComponent } from '../animacao-es/animacao-es.component';
import { Component } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { ANALOGIAS, NOMES_METODO, TipoSegmento } from '../../models/es';
import { EXERCICIOS_ES } from '../../models/exercicios-es';
import { ESService } from '../../services/es.service';

@Component({
  selector: 'app-area-es',
  standalone: true,
  imports: [AnimacaoEsComponent, OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-es.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-es.component.css'],
})
export class AreaESComponent {
  constructor(public sim: ESService) {}
  readonly perguntas = EXERCICIOS_ES;
  readonly analogias = ANALOGIAS;
  readonly nomes = NOMES_METODO;
  readonly legenda: { tipo: TipoSegmento; nome: string }[] = [
    { tipo: 'util', nome: 'UCP no programa' },
    { tipo: 'espera', nome: 'UCP esperando o dispositivo' },
    { tipo: 'es', nome: 'comando e transferência' },
    { tipo: 'interrupcao', nome: 'atendimento da interrupção' },
    { tipo: 'setup', nome: 'preparação do DMA' },
    { tipo: 'roubo', nome: 'roubo de ciclo' },
  ];
  pct(x: number): string { return Math.round(x * 100) + '%'; }
  fmt(n: number): string { return n.toFixed(1).replace('.', ','); }
}
