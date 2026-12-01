import { HttpClient } from '@angular/common/http';
import { InjectionToken, inject, Injectable, signal } from '@angular/core';
import { map, tap } from 'rxjs';
import { Categoria, CategoriaDados } from '../models/categoria';
import { ProdutoDados, ProdutoResposta } from '../models/produto';

export interface MovimentacaoDados {
  produtoId: number;
  quantidade: number;
  observacao?: string;
}

export interface MovimentacaoResposta {
  id: number;
  produtoId: number;
  produtoNome: string;
  tipo: 'ENTRADA' | 'SAIDA';
  quantidade: number;
  estoqueAtual: number;
  dataMovimentacao: string;
  observacao: string | null;
}

export const CATALOGO_API_URL = new InjectionToken<string>('URL da API do catálogo', {
  providedIn: 'root',
  factory: () => 'https://estoqueup-backend.onrender.com/api',
});

@Injectable({ providedIn: 'root' })
export class CatalogoApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(CATALOGO_API_URL).replace(/\/$/, '');

  readonly movimentacaoRegistrada = signal(0);

  listarProdutos() {
    return this.http.get<ProdutoResposta[]>(`${this.base}/produtos`).pipe(
      map(produtos => produtos.map(produto => {
        const categoriaId = produto.categoriaId ?? produto.categoria?.id;
        if (categoriaId == null) {
          throw new Error('O produto retornado pela API não tem uma categoria identificável.');
        }
        return { ...produto, categoriaId };
      })),
    );
  }

  salvarProduto(id: number | null, dados: ProdutoDados) {
    const url = `${this.base}/produtos`;
    return id === null
      ? this.http.post<unknown>(url, dados)
      : this.http.put<unknown>(`${url}/${id}`, dados);
  }

  excluirProduto(id: number) {
    return this.http.delete<void>(`${this.base}/produtos/${id}`);
  }

  listarCategorias() {
    return this.http.get<Categoria[]>(`${this.base}/categorias`);
  }

  salvarCategoria(id: number | null, dados: CategoriaDados) {
    const url = `${this.base}/categorias`;
    return id === null
      ? this.http.post<unknown>(url, dados)
      : this.http.put<unknown>(`${url}/${id}`, dados);
  }

  excluirCategoria(id: number) {
    return this.http.delete<void>(`${this.base}/categorias/${id}`);
  }

  listarHistorico() {
    return this.http.get<MovimentacaoResposta[]>(`${this.base}/movimentacoes`);
  }

  registrarMovimentacao(tipo: 'ENTRADA' | 'SAIDA', dados: MovimentacaoDados) {
    const rota = tipo === 'ENTRADA' ? 'entrada' : 'saida';

    return this.http.post<MovimentacaoResposta>(
      `${this.base}/movimentacoes/${rota}`,
      dados
    ).pipe(
      tap(() => this.movimentacaoRegistrada.update(contador => contador + 1)),
    );
  }
}
