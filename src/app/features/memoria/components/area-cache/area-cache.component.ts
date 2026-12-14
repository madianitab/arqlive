import { Component, computed } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { nomeMapeamento } from '../../models/cache';
import { EXERCICIOS_CACHE } from '../../models/exercicios-cache';
import { CacheService } from '../../services/cache.service';

const bin = (n: number, bits: number) => (bits > 0 ? n.toString(2).padStart(bits, '0') : '');

@Component({
  selector: 'app-area-cache',
  standalone: true,
  imports: [OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-cache.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-cache.component.css'],
})
export class AreaCacheComponent {
  constructor(public sim: CacheService) {}

  readonly perguntas = EXERCICIOS_CACHE;
  readonly mapeamento = computed(() => nomeMapeamento(this.sim.config()));
  readonly taxa = computed(() => `${(this.sim.stats().taxaAcerto * 100).toFixed(0)}%`);
  readonly tma = computed(() => this.sim.tma().toFixed(2).replace('.', ','));

  /** Campos do último endereço, em binário. */
  readonly campos = computed(() => {
    const a = this.sim.atual();
    const c = this.sim.config();
    if (!a) return null;
    const f = a.campos;
    return {
      endereco: a.endereco, binario: bin(a.endereco, c.enderecoBits),
      tag: bin(f.tag, f.tagBits), indice: bin(f.indice, f.indiceBits), offset: bin(f.offset, f.offsetBits),
      tagBits: f.tagBits, indiceBits: f.indiceBits, offsetBits: f.offsetBits, bloco: f.bloco,
    };
  });

  /** Linhas da tabela da cache. */
  readonly tabela = computed(() => {
    const a = this.sim.atual();
    const c = this.sim.config();
    return this.sim.linhasCache().flatMap((conj, ci) => conj.map((l, vi) => ({
      conjunto: ci, via: vi, valida: l.valida, tag: l.valida ? l.tag : null, bloco: l.valida ? l.bloco : null,
      faixa: l.valida ? `${l.bloco * c.blocoBytes} a ${l.bloco * c.blocoBytes + c.blocoBytes - 1}` : '',
      destaque: !!a && a.conjunto === ci && a.via === vi,
    })));
  });
  readonly muitasVias = computed(() => this.sim.config().vias > 1);
}
