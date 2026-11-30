import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Produto } from '../../models/produto';
import { CatalogoApi, MovimentacaoResposta } from '../../services/catalogo-api';
import { NotificacaoService } from '../../services/notificacao.service';

@Component({
  selector: 'app-movimentacao-modal',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './movimentacao-modal.component.html',
  styleUrl: '../../pages/shared/catalogo.css',
})
export class MovimentacaoModalComponent {
  private readonly api = inject(CatalogoApi);
  private readonly notificacao = inject(NotificacaoService);
  private readonly detector = inject(ChangeDetectorRef);
  private readonly forms = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly produtos = signal<Produto[]>([]);
  protected readonly historico = signal<MovimentacaoResposta[]>([]);
  protected readonly carregandoHistorico = signal(false);
  protected readonly expandido = signal(false);
  protected readonly ocupado = signal(false);
  protected readonly erroDialogo = signal('');

  protected readonly historicoVisivel = computed(() => {
    const lista = this.historico();
    return this.expandido() ? lista : lista.slice(0, 3);
  });

  protected readonly form = this.forms.nonNullable.group({
    produtoId: this.forms.control<number | null>(null, Validators.required),
    tipo: this.forms.nonNullable.control<'ENTRADA' | 'SAIDA'>('ENTRADA', Validators.required),
    quantidade: ['1', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
    observacao: ['', [Validators.maxLength(255)]],
  });

  abrirForm() {
    this.erroDialogo.set('');
    this.expandido.set(false);
    this.form.reset({
      produtoId: null,
      tipo: 'ENTRADA',
      quantidade: '1',
      observacao: '',
    });

    this.api.listarProdutos().subscribe({
      next: lista => this.produtos.set(lista),
      error: () => {
        this.erroDialogo.set('Não foi possível carregar a lista de produtos do servidor.');
      },
    });

    this.carregarHistorico();

    this.detector.detectChanges();
    this.dialogo().nativeElement.showModal();
  }

  private carregarHistorico() {
    this.carregandoHistorico.set(true);
    this.api.listarHistorico().subscribe({
      next: lista => {
        const ordenada = [...lista].sort(
          (a, b) => new Date(b.dataMovimentacao).getTime() - new Date(a.dataMovimentacao).getTime(),
        );
        this.historico.set(ordenada);
        this.carregandoHistorico.set(false);
      },
      error: () => {
        this.carregandoHistorico.set(false);
      },
    });
  }

  alternarExpansao() {
    this.expandido.update(valor => !valor);
  }

  fechar() {
    if (!this.ocupado()) {
      this.dialogo().nativeElement.close();
    }
  }

  cancelar(event: Event) {
    if (this.ocupado()) {
      event.preventDefault();
    }
  }

  salvar() {
    if (this.ocupado()) return;
    this.form.markAllAsTouched();

    if (this.form.invalid) return;

    const { produtoId, tipo, quantidade, observacao } = this.form.getRawValue();
    if (produtoId === null) return;

    this.ocupado.set(true);
    this.erroDialogo.set('');

    const payload = {
      produtoId,
      quantidade: Number(quantidade),
      observacao: observacao.trim() || undefined,
    };

    this.api.registrarMovimentacao(tipo, payload).subscribe({
      next: resposta => {
        this.ocupado.set(false);
        this.form.reset({
          produtoId: null,
          tipo: 'ENTRADA',
          quantidade: '1',
          observacao: '',
        });
        this.carregarHistorico();
        this.notificacao.mostrar(
          `${resposta.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'} registrada. Estoque atual: ${resposta.estoqueAtual}.`,
        );
        const urlAtual = this.router.url;
        void this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
          void this.router.navigateByUrl(urlAtual);
        });
      },
      error: err => {
        this.ocupado.set(false);
        const mensagemBackend = err?.error?.message || err?.error?.erro || err?.error?.detail;
        this.erroDialogo.set(
          typeof mensagemBackend === 'string'
            ? mensagemBackend
            : 'Erro ao registrar movimentação. Verifique o estoque disponível e a conexão com o servidor.',
        );
      },
    });
  }
}