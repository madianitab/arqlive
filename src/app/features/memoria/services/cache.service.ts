import { Injectable, computed, signal } from '@angular/core';
import { CONFIG_PADRAO, ConfigCache, EXEMPLOS_CACHE, Passo, estatisticas, lerEndereco, simular, tempoMedioDeAcesso, validarConfig } from '../models/cache';

export type ModoCache = 'simular' | 'exercicios';

@Injectable()
export class CacheService {
  readonly exemplos = EXEMPLOS_CACHE;
  readonly modo = signal<ModoCache>('simular');
  readonly config = signal<ConfigCache>({ ...CONFIG_PADRAO });
  readonly sequencia = signal<number[]>([...EXEMPLOS_CACHE[0].sequencia]);
  readonly exemplo = signal<string>(EXEMPLOS_CACHE[0].id);
  /** Quantos acessos da sequência já foram executados. */
  readonly executados = signal(0);
  /** Tempos para o tempo médio de acesso (em ciclos). */
  readonly tempoCache = signal(1);
  readonly penalidade = signal(20);
  readonly erroEndereco = signal('');

  readonly erroConfig = computed(() => validarConfig(this.config()));
  /** Todos os passos da sequência (a tela mostra até `executados`). */
  readonly passos = computed<Passo[]>(() => (this.erroConfig() ? [] : simular(this.config(), this.sequencia())));
  readonly feitos = computed(() => this.passos().slice(0, this.executados()));
  readonly atual = computed<Passo | null>(() => this.feitos()[this.feitos().length - 1] ?? null);
  readonly stats = computed(() => estatisticas(this.feitos()));
  readonly tma = computed(() => tempoMedioDeAcesso(this.stats().taxaAcerto, this.tempoCache(), this.penalidade()));
  readonly terminou = computed(() => this.executados() >= this.sequencia().length);
  readonly conjuntos = computed(() => this.config().linhas / this.config().vias);

  /** Estado da cache a mostrar: depois do último acesso executado, ou vazia. */
  readonly linhasCache = computed(() => {
    const a = this.atual();
    if (a) return a.cache;
    return Array.from({ length: this.conjuntos() }, () => Array.from({ length: this.config().vias }, () => ({ valida: false, tag: 0, bloco: -1 })));
  });

  alterarConfig(parcial: Partial<ConfigCache>) {
    this.config.update(c => ({ ...c, ...parcial }));
    this.executados.set(0);
  }
  /** Escolhe o mapeamento: 'direto', 'conjunto' (2 vias) ou 'associativo'. */
  escolherMapeamento(m: 'direto' | 'conjunto' | 'associativo') {
    const l = this.config().linhas;
    this.alterarConfig({ vias: m === 'direto' ? 1 : m === 'conjunto' ? Math.min(2, l) : l });
  }
  mapeamento(): 'direto' | 'conjunto' | 'associativo' {
    const c = this.config();
    return c.vias === 1 ? 'direto' : c.vias === c.linhas ? 'associativo' : 'conjunto';
  }
  /** Muda o número de linhas mantendo o tipo de mapeamento. */
  alterarLinhas(l: number) {
    const m = this.mapeamento();
    this.config.update(c => ({ ...c, linhas: l, vias: m === 'direto' ? 1 : m === 'associativo' ? l : Math.min(c.vias, l) }));
    this.executados.set(0);
  }

  carregarExemplo(id: string) {
    const e = EXEMPLOS_CACHE.find(x => x.id === id);
    if (!e) return;
    this.exemplo.set(id);
    this.sequencia.set([...e.sequencia]);
    this.executados.set(0);
    this.erroEndereco.set('');
  }

  /** Acrescenta um endereço digitado ao fim da sequência e já o executa. */
  acessar(texto: string) {
    const n = lerEndereco(texto, this.config().enderecoBits);
    if (n === null) {
      this.erroEndereco.set(`Digite um endereço de 0 a ${2 ** this.config().enderecoBits - 1} (decimal, 0x… ou 0b…).`);
      return;
    }
    this.erroEndereco.set('');
    this.exemplo.set('');
    const executadosTudo = this.terminou();
    this.sequencia.update(s => [...s, n]);
    if (executadosTudo) this.executados.set(this.sequencia().length);
  }

  avancar() { if (!this.terminou()) this.executados.update(n => n + 1); }
  executarTudo() { this.executados.set(this.sequencia().length); }
  reiniciar() { this.executados.set(0); }
  limparSequencia() { this.sequencia.set([]); this.exemplo.set(''); this.executados.set(0); }
  definirModo(m: ModoCache) { this.modo.set(m); }
}
