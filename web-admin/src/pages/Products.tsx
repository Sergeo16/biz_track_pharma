import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { Package, Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { useState } from 'react';

const productSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  code: z.string().min(1, 'Le code est requis'),
  description: z.string().optional(),
  category: z.string().optional(),
  unit: z.string().default('unité'),
  purchasePrice: z.number().min(0, 'Le prix doit être positif'),
  sellingPrice: z.number().min(0, 'Le prix doit être positif'),
  minStock: z.number().min(0).default(0),
  maxStock: z.number().min(0).optional(),
  currentStock: z.number().min(0).default(0),
  expiryDate: z.string().optional(),
  batchNumber: z.string().optional(),
  isActive: z.boolean().default(true),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function Products() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  const { data: products, isLoading } = useQuery(
    ['products', searchTerm, categoryFilter],
    async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter) params.append('category', categoryFilter);
      const response = await api.get(`/products?${params.toString()}`);
      return response.data;
    }
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      unit: 'unité',
      minStock: 0,
      currentStock: 0,
      isActive: true,
    },
  });

  const createMutation = useMutation(
    (data: ProductFormData) => api.post('/products', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        toast.success('Produit créé avec succès');
        setShowModal(false);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la création');
      },
    }
  );

  const updateMutation = useMutation(
    ({ id, data }: { id: string; data: Partial<ProductFormData> }) =>
      api.patch(`/products/${id}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        toast.success('Produit mis à jour');
        setShowModal(false);
        setEditingProduct(null);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
      },
    }
  );

  const deleteMutation = useMutation(
    (id: string) => api.delete(`/products/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        toast.success('Produit supprimé');
      },
      onError: () => {
        toast.error('Erreur lors de la suppression');
      },
    }
  );

  const onSubmit = (data: ProductFormData) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openEditModal = (product: any) => {
    setEditingProduct(product);
    reset({
      ...product,
      expiryDate: product.expiryDate
        ? new Date(product.expiryDate).toISOString().split('T')[0]
        : undefined,
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    reset({
      unit: 'unité',
      minStock: 0,
      currentStock: 0,
      isActive: true,
    });
    setShowModal(true);
  };

  const categories = Array.from(
    new Set(products?.map((p: any) => p.category).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Produits</h1>
          <p className="text-base-content/70">Gestion des produits</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus className="w-5 h-5" />
          Ajouter
        </button>
      </div>

      {/* Filtres */}
      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <div className="flex flex-wrap gap-4">
            <div className="form-control flex-1 min-w-[200px]">
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="input input-bordered flex-1"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    className="btn btn-square"
                    onClick={() => setSearchTerm('')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <div className="form-control">
              <select
                className="select select-bordered"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat: any) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des produits */}
      {isLoading ? (
        <div className="flex justify-center">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products?.map((product: any) => (
            <div key={product.id} className="card bg-base-100 shadow">
              <div className="card-body">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="card-title">{product.name}</h2>
                    <p className="text-sm text-base-content/70">
                      Code: {product.code}
                    </p>
                    {product.category && (
                      <span className="badge badge-outline mt-1">
                        {product.category}
                      </span>
                    )}
                  </div>
                  <Package className="w-6 h-6" />
                </div>
                {product.description && (
                  <p className="text-sm text-base-content/70 mt-2">
                    {product.description}
                  </p>
                )}
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Stock:</span>
                    <span
                      className={`font-bold ${
                        product.currentStock <= product.minStock
                          ? 'text-error'
                          : ''
                      }`}
                    >
                      {product.currentStock} {product.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prix d'achat:</span>
                    <span>{product.purchasePrice.toLocaleString()} FCFA</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prix de vente:</span>
                    <span className="font-semibold">
                      {product.sellingPrice.toLocaleString()} FCFA
                    </span>
                  </div>
                  {product.currentStock <= product.minStock && (
                    <div className="alert alert-warning mt-2">
                      <span>Stock faible</span>
                    </div>
                  )}
                </div>
                <div className="card-actions justify-end mt-4">
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => openEditModal(product)}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    className="btn btn-sm btn-ghost text-error"
                    onClick={() => {
                      if (
                        confirm(
                          `Supprimer le produit ${product.name} ?`
                        )
                      ) {
                        deleteMutation.mutate(product.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(!products || products.length === 0) && !isLoading && (
        <div className="card bg-base-100 shadow">
          <div className="card-body text-center">
            <Package className="w-12 h-12 mx-auto text-base-content/30 mb-4" />
            <p className="text-base-content/70">Aucun produit</p>
          </div>
        </div>
      )}

      {/* Modal de création/édition */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-lg mb-4">
              {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Nom *</span>
                  </label>
                  <input
                    type="text"
                    className={`input input-bordered ${
                      errors.name ? 'input-error' : ''
                    }`}
                    {...register('name')}
                  />
                  {errors.name && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.name.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Code *</span>
                  </label>
                  <input
                    type="text"
                    className={`input input-bordered ${
                      errors.code ? 'input-error' : ''
                    }`}
                    {...register('code')}
                  />
                  {errors.code && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.code.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text">Description</span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered"
                    {...register('description')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Catégorie</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('category')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Unité</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('unit')}
                    placeholder="unité"
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Prix d'achat (FCFA) *</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className={`input input-bordered ${
                      errors.purchasePrice ? 'input-error' : ''
                    }`}
                    {...register('purchasePrice', { valueAsNumber: true })}
                  />
                  {errors.purchasePrice && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.purchasePrice.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Prix de vente (FCFA) *</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className={`input input-bordered ${
                      errors.sellingPrice ? 'input-error' : ''
                    }`}
                    {...register('sellingPrice', { valueAsNumber: true })}
                  />
                  {errors.sellingPrice && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.sellingPrice.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Stock actuel</span>
                  </label>
                  <input
                    type="number"
                    className="input input-bordered"
                    {...register('currentStock', { valueAsNumber: true })}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Stock minimum</span>
                  </label>
                  <input
                    type="number"
                    className="input input-bordered"
                    {...register('minStock', { valueAsNumber: true })}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Stock maximum</span>
                  </label>
                  <input
                    type="number"
                    className="input input-bordered"
                    {...register('maxStock', { valueAsNumber: true })}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Date d'expiration</span>
                  </label>
                  <input
                    type="date"
                    className="input input-bordered"
                    {...register('expiryDate')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Numéro de lot</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('batchNumber')}
                  />
                </div>

                <div className="form-control">
                  <label className="cursor-pointer label">
                    <span className="label-text">Actif</span>
                    <input
                      type="checkbox"
                      className="toggle toggle-primary"
                      {...register('isActive')}
                    />
                  </label>
                </div>
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setShowModal(false);
                    setEditingProduct(null);
                    reset();
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    createMutation.isLoading || updateMutation.isLoading
                  }
                >
                  {createMutation.isLoading || updateMutation.isLoading ? (
                    <span className="loading loading-spinner"></span>
                  ) : editingProduct ? (
                    'Modifier'
                  ) : (
                    'Créer'
                  )}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => {
              setShowModal(false);
              setEditingProduct(null);
              reset();
            }}
          ></div>
        </div>
      )}
    </div>
  );
}
