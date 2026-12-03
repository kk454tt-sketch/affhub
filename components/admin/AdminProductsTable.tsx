'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { COUNTRY_LIST } from '@/lib/countries';
import { getProductImageUrl } from '@/lib/storage';
import type { ProductWithLinks } from '@/lib/types';
import {
  deleteProductAction,
  toggleProductPublishedAction,
} from '@/app/actions/admin-products';
import { DeleteIcon, EditIcon, ImageIcon } from '@/components/Icons';

interface AdminProductsTableProps {
  initialProducts: ProductWithLinks[];
  loadError: boolean;
}

type OptimisticAction =
  | { type: 'toggle'; id: string; next: boolean }
  | { type: 'delete'; id: string };

export function AdminProductsTable({
  initialProducts,
  loadError,
}: AdminProductsTableProps) {
  const router = useRouter();
  const [products, applyOptimistic] = useOptimistic(
    initialProducts,
    (state: ProductWithLinks[], action: OptimisticAction) => {
      if (action.type === 'delete') {
        return state.filter((item) => item.id !== action.id);
      }
      return state.map((item) =>
        item.id === action.id ? { ...item, is_published: action.next } : item
      );
    }
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] =
    useState<ProductWithLinks | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!deletingProduct) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !isDeleting) {
        setDeletingProduct(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [deletingProduct, isDeleting]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = normalizedQuery
    ? products.filter((p) => p.name.toLowerCase().includes(normalizedQuery))
    : products;

  function handleTogglePublished(product: ProductWithLinks) {
    if (togglingId === product.id) return;

    const nextValue = !product.is_published;
    setActionError(null);
    setTogglingId(product.id);

    startTransition(async () => {
      applyOptimistic({ type: 'toggle', id: product.id, next: nextValue });
      const result = await toggleProductPublishedAction(product.id, nextValue);
      setTogglingId(null);

      if (!result.ok) {
        setActionError(result.error ?? 'Could not update published status.');
        return;
      }

      router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!deletingProduct || isDeleting) return;

    setIsDeleting(true);
    setActionError(null);
    const targetId = deletingProduct.id;

    startTransition(async () => {
      applyOptimistic({ type: 'delete', id: targetId });
      const result = await deleteProductAction(targetId);
      setIsDeleting(false);
      setDeletingProduct(null);

      if (!result.ok) {
        setActionError(result.error ?? 'Could not delete product.');
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="max-w-[1120px] mx-auto px-sm md:px-md py-lg flex flex-col gap-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <h1 className="font-headline text-headline-md text-on-surface">
          Products
        </h1>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-sm">
          <label htmlFor="search-products" className="sr-only">
            Search products
          </label>
          <input
            id="search-products"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products"
            className="w-full sm:w-[280px] h-xl min-h-[44px] px-sm bg-surface-card text-on-surface placeholder:text-on-surface-muted border border-outline rounded font-body text-body-md focus:border-on-surface focus:ring-0"
          />
          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-primary hover:bg-primary-hover text-on-primary rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
          >
            <span>+ Add product</span>
          </Link>
        </div>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="bg-surface-card border border-danger rounded-lg px-md py-sm font-body text-body-sm text-danger"
        >
          Could not load products. Please refresh and try again.
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="bg-surface-card border border-danger rounded-lg px-md py-sm font-body text-body-sm text-danger"
        >
          {actionError}
        </div>
      ) : null}

      <section
        aria-label="Products list"
        className="bg-surface-card border border-outline rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-outline">
              <tr>
                <th
                  scope="col"
                  className="py-sm pl-md pr-sm font-label text-label-sm text-on-surface-muted w-[80px]"
                >
                  Image
                </th>
                <th
                  scope="col"
                  className="py-sm px-sm font-label text-label-sm text-on-surface-muted"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="py-sm px-sm font-label text-label-sm text-on-surface-muted"
                >
                  Links
                </th>
                <th
                  scope="col"
                  className="py-sm px-sm font-label text-label-sm text-on-surface-muted w-[120px]"
                >
                  Published
                </th>
                <th
                  scope="col"
                  aria-label="Actions"
                  className="py-sm pl-sm pr-md w-[120px]"
                />
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-md py-xl text-center font-body text-body-md text-on-surface-muted"
                  >
                    {products.length === 0
                      ? 'No products yet'
                      : 'No matching products'}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const imageUrl = getProductImageUrl(product.image_path);
                  const activeCountries = new Set(
                    product.product_links.map((link) => link.country_code)
                  );
                  const isPublished = product.is_published;

                  return (
                    <tr key={product.id} className="h-topbar">
                      <td className="pl-md pr-sm py-xs align-middle">
                        <div className="relative w-xl h-xl bg-surface-placeholder rounded-sm overflow-hidden flex items-center justify-center">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-[18px] h-[18px] text-on-surface-muted" />
                          )}
                        </div>
                      </td>

                      <td className="px-sm py-xs align-middle">
                        <span className="font-body text-body-medium text-on-surface-card">
                          {product.name}
                        </span>
                      </td>

                      <td className="px-sm py-xs align-middle">
                        <div className="flex flex-wrap items-center gap-1 max-w-[340px]">
                          {COUNTRY_LIST.map((info) => {
                            const hasLink = activeCountries.has(info.code);
                            return (
                              <span
                                key={info.code}
                                title={
                                  hasLink
                                    ? `${info.code} link active`
                                    : `${info.code} link empty`
                                }
                                className={
                                  hasLink
                                    ? 'inline-flex items-center justify-center px-xs py-1 rounded-full bg-pill-surface border border-outline font-label text-label-sm'
                                    : 'inline-flex items-center justify-center px-xs py-1 rounded-full bg-surface-placeholder text-on-surface-muted border border-outline grayscale font-label text-label-sm'
                                }
                              >
                                {info.flag}
                              </span>
                            );
                          })}
                        </div>
                      </td>

                      <td className="px-sm py-xs align-middle">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPublished}
                          aria-label={`Published for ${product.name}`}
                          disabled={togglingId === product.id}
                          onClick={() => handleTogglePublished(product)}
                          className="inline-flex items-center min-h-[44px] min-w-[44px] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                        >
                          <span
                            className={`relative inline-flex items-center w-[44px] h-6 rounded-full transition-colors duration-state-change ease-state-change ${
                              isPublished ? 'bg-primary' : 'bg-disabled'
                            }`}
                          >
                            <span
                              className={`inline-block w-4 h-4 rounded-full bg-surface-card transition-transform duration-state-change ease-state-change ${
                                isPublished ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </span>
                        </button>
                      </td>

                      <td className="pl-sm pr-md py-xs align-middle">
                        <div className="flex items-center justify-end gap-xs">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex items-center justify-center w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded text-on-surface-muted hover:text-on-surface hover:bg-surface-placeholder transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                          >
                            <EditIcon className="w-5 h-5" />
                          </Link>
                          <button
                            type="button"
                            aria-label={`Delete ${product.name}`}
                            onClick={() => setDeletingProduct(product)}
                            className="inline-flex items-center justify-center w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded text-on-surface-muted hover:text-danger hover:bg-surface-placeholder transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                          >
                            <DeleteIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {deletingProduct ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-md"
        >
          <div className="w-full max-w-[400px] bg-surface-card text-on-surface-card border border-outline rounded-lg p-md flex flex-col gap-md shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex flex-col gap-xs">
              <h2
                id="delete-modal-title"
                className="font-headline text-headline-md text-on-surface"
              >
                Delete this product?
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                This cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-sm">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingProduct(null)}
                className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-surface-card hover:bg-surface-placeholder disabled:opacity-60 text-on-surface border border-outline rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
              >
                <span>Cancel</span>
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-danger disabled:opacity-60 text-on-danger rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
              >
                <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
