import { signal } from '@angular/core';

/**
 * Controle de reprodução passo a passo das animações: posição, play/pausa, velocidade.
 * Não depende de Angular além de signals; o intervalo é limpo em `destruir()`.
 */
export class Animador {
  readonly total = signal(1);
  readonly posicao = signal(0);
  readonly tocando = signal(false);
  readonly velocidade = signal(1);
  private id: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly baseMs = 900) {}

  definirTotal(n: number): void {
    const t = Math.max(1, Math.floor(n) || 1);
    this.total.set(t);
    if (this.posicao() > t - 1) this.posicao.set(t - 1);
    if (t === 1) this.pausar();
  }

  tocar(): void {
    if (this.tocando() || this.total() <= 1) return;
    if (this.posicao() >= this.total() - 1) this.posicao.set(0);
    this.tocando.set(true);
    this.agendar();
  }

  pausar(): void {
    this.tocando.set(false);
    this.limpar();
  }

  passo(d: 1 | -1): void {
    this.pausar();
    this.ir(this.posicao() + d);
  }

  ir(n: number): void {
    this.posicao.set(Math.min(this.total() - 1, Math.max(0, Math.floor(n) || 0)));
  }

  reiniciar(): void {
    this.pausar();
    this.posicao.set(0);
  }

  mudarVelocidade(v: number): void {
    this.velocidade.set(v > 0 ? v : 1);
    if (this.tocando()) this.agendar();
  }

  /** Avança uma posição; usado pelo intervalo e testável sem relógio. */
  avancar(): void {
    if (this.posicao() >= this.total() - 1) { this.pausar(); return; }
    this.posicao.update(p => p + 1);
    if (this.posicao() >= this.total() - 1) this.pausar();
  }

  destruir(): void {
    this.limpar();
  }

  private agendar(): void {
    this.limpar();
    this.id = setInterval(() => this.avancar(), this.baseMs / this.velocidade());
  }

  private limpar(): void {
    if (this.id !== null) { clearInterval(this.id); this.id = null; }
  }
}
