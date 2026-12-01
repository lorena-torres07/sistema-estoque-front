import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CatalogoApi, MovimentacaoResposta } from '../../services/catalogo-api';
import { compararNomes, mensagemErro, normalizarNome } from '../shared/catalogo-ui';
import { MovimentacaoModalComponent } from '../shared/movimentacao-modal.component';

@Component({
  selector: 'app-movimentacoes',
  imports: [DatePipe, MovimentacaoModalComponent],
  templateUrl: './movimentacoes.page.html',
  styleUrls: ['../shared/catalogo.css', './movimentacoes.page.css'],
})
export class MovimentacoesPage {
  private readonly api = inject(CatalogoApi);
  private readonly detector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialogoDetalhes = viewChild.required<ElementRef<HTMLDialogElement>>('dialogoDetalhes');
  private ultimaMovimentacao = this.api.movimentacaoRegistrada();
  private readonly datas = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

  protected readonly historico = signal<MovimentacaoResposta[]>([]);
  protected readonly busca = signal('');
  protected readonly tipo = signal<'TODOS' | 'ENTRADA' | 'SAIDA'>('TODOS');
  protected readonly produtoId = signal<number | null>(null);
  protected readonly pagina = signal(1);
  protected readonly tamanhoPagina = 8;
  protected readonly carregando = signal(true);
  protected readonly erro = signal('');
  protected readonly detalhando = signal<MovimentacaoResposta | null>(null);

  protected readonly produtos = computed(() => {
    const nomes = new Map<number, string>();
    for (const item of this.historico()) nomes.set(item.produtoId, item.produtoNome);
    return [...nomes].map(([id, nome]) => ({ id, nome })).toSorted((a, b) => compararNomes(a.nome, b.nome));
  });
  protected readonly visiveis = computed(() => {
    const termo = normalizarNome(this.busca());
    return this.historico().filter(item =>
      (this.tipo() === 'TODOS' || item.tipo === this.tipo()) &&
      (this.produtoId() === null || item.produtoId === this.produtoId()) &&
      (!termo || normalizarNome(`${item.produtoNome} ${item.observacao ?? ''} ${this.dataBusca(item.dataMovimentacao)}`).includes(termo)),
    );
  });
  protected readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.visiveis().length / this.tamanhoPagina)));
  protected readonly paginaAtual = computed(() => Math.min(this.pagina(), this.totalPaginas()));
  protected readonly paginasVisiveis = computed(() => {
    const atual = this.paginaAtual();
    const total = this.totalPaginas();
    const inicio = Math.max(1, Math.min(atual - 1, total - 2));
    return Array.from({ length: Math.min(3, total - inicio + 1) }, (_, indice) => inicio + indice);
  });
  protected readonly itensPagina = computed(() => this.visiveis().slice(
    (this.paginaAtual() - 1) * this.tamanhoPagina,
    this.paginaAtual() * this.tamanhoPagina,
  ));
  protected readonly primeiroItem = computed(() => this.visiveis().length ? (this.paginaAtual() - 1) * this.tamanhoPagina + 1 : 0);
  protected readonly ultimoItem = computed(() => Math.min(this.paginaAtual() * this.tamanhoPagina, this.visiveis().length));

  constructor() {
    effect(() => {
      const versao = this.api.movimentacaoRegistrada();
      if (versao !== this.ultimaMovimentacao) {
        this.ultimaMovimentacao = versao;
        this.carregar();
      }
    });
    this.carregar();
  }

  protected carregar() {
    this.carregando.set(true);
    this.erro.set('');
    this.api.listarHistorico().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: itens => {
        this.historico.set(itens.toSorted((a, b) =>
          new Date(b.dataMovimentacao).getTime() - new Date(a.dataMovimentacao).getTime() || b.id - a.id,
        ));
        this.carregando.set(false);
      },
      error: erro => {
        this.erro.set(mensagemErro(erro, 'Não foi possível carregar as movimentações.'));
        this.carregando.set(false);
      },
    });
  }

  protected buscar(valor: string) { this.busca.set(valor); this.pagina.set(1); }
  protected filtrarTipo(valor: string) {
    this.tipo.set(valor === 'ENTRADA' || valor === 'SAIDA' ? valor : 'TODOS');
    this.pagina.set(1);
  }
  protected filtrarProduto(valor: string) { this.produtoId.set(valor ? Number(valor) : null); this.pagina.set(1); }
  protected limparFiltros() { this.busca.set(''); this.tipo.set('TODOS'); this.produtoId.set(null); this.pagina.set(1); }
  protected irParaPagina(numero: number) { this.pagina.set(Math.max(1, Math.min(numero, this.totalPaginas()))); }
  protected abrirDetalhes(item: MovimentacaoResposta) {
    this.detalhando.set(item);
    this.detector.detectChanges();
    this.dialogoDetalhes().nativeElement.showModal();
  }
  protected fecharDetalhes() { this.dialogoDetalhes().nativeElement.close(); }

  private dataBusca(valor: string) {
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? '' : this.datas.format(data);
  }
}
