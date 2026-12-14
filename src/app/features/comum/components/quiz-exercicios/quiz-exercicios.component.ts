import { Component, WritableSignal, computed, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { Pergunta, Resposta, conferirPergunta, mensagemDe, placar, respostaDe, temasDe } from '../../models/quiz';

/**
 * Lista de perguntas com conferência. Serve a todos os módulos de exercícios
 * (a lógica de conferência está em `models/quiz.ts`).
 */
@Component({
  selector: 'app-quiz-exercicios',
  standalone: true,
  imports: [FormsModule, OsStatComponent],
  templateUrl: './quiz-exercicios.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './quiz-exercicios.component.css'],
})
export class QuizExerciciosComponent {
  readonly perguntas = input.required<Pergunta[]>();

  readonly respostas = signal<Record<string, Resposta>>({});
  /** Perguntas já conferidas (id → true). */
  readonly conferidas = signal<Record<string, boolean>>({});
  /** Perguntas em que o aluno pediu a resposta ou a dica. */
  readonly reveladas = signal<Record<string, boolean>>({});
  readonly dicas = signal<Record<string, boolean>>({});

  readonly temas = computed(() => temasDe(this.perguntas()));
  readonly placar = computed(() => placar(this.perguntas(), this.respostas()));
  readonly feitas = computed(() => this.perguntas().filter(p => this.conferidas()[p.id]).length);
  /** Certas entre as conferidas. */
  readonly certasConferidas = computed(() =>
    this.perguntas().filter(p => this.conferidas()[p.id] && conferirPergunta(p, this.respostas()[p.id])).length);

  doTema(tema: string): Pergunta[] {
    return this.perguntas().filter(p => p.tema === tema);
  }

  responder(id: string, valor: Resposta): void {
    this.respostas.update(r => ({ ...r, [id]: valor }));
    this.conferidas.update(c => ({ ...c, [id]: false }));
  }

  conferir(p: Pergunta): void {
    this.conferidas.update(c => ({ ...c, [p.id]: true }));
  }

  conferirTudo(): void {
    this.conferidas.set(Object.fromEntries(this.perguntas().map(p => [p.id, true])));
  }

  estado(p: Pergunta): 'ok' | 'err' | '' {
    if (!this.conferidas()[p.id]) return '';
    return conferirPergunta(p, this.respostas()[p.id]) ? 'ok' : 'err';
  }

  alternar(mapa: WritableSignal<Record<string, boolean>>, id: string): void {
    mapa.update(m => ({ ...m, [id]: !m[id] }));
  }

  resposta = respostaDe;
  mensagem(p: Pergunta): string { return this.conferidas()[p.id] ? mensagemDe(p, this.respostas()[p.id]) : ''; }

  recomecar(): void {
    this.respostas.set({});
    this.conferidas.set({});
    this.reveladas.set({});
    this.dicas.set({});
  }
}
