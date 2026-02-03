import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { ShoppingCart, Plus, X, Eye } from 'lucide-react';
import { useState } from 'react';

const saleItemSchema = z.object({
  productId: z.string().min(1, 'Produit requis'),
  quantity: z.number().min(1, 'Quantité minimale: 1'),
  unitPrice: z.number().min(0).optional(),
  discount: z.number().min(0).default(0),
});

const saleSchema = z.object({
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  items: z.array(saleItemSchema).min(1, 'Au moins un article requis'),
  discount: z.number().min(0).default(0),
  tax: z.number().min(0).default(0),
  notes: z.string().optional(),
});

type SaleFormData = z.infer<typeof saleSchema>;

export default function Sales() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<any>(null);

  const { data: products } = useQuery('products', async () => {
    const response = await api.get('/products?isActive=true');
    return response.data;
  });

  const { data: sales, isLoading } = useQuery('sales', async () => {
    const response = await api.get('/sales');
    return response.data;
  });

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<SaleFormData>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      items: [],
      discount: 0,
      tax: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const createMutation = useMutation(
    (data: SaleFormData) => api.post('/sales', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('sales');
        queryClient.invalidateQueries('products');
        queryClient.invalidateQueries('dashboard-stats');
        toast.success('Vente créée avec succès');
        setShowModal(false);
        reset();
      },
      onError: (error: any) => {
        toast.error(
          error.response?.data?.message || 'Erreur lors de la création'
        );
      },
    }
  );

  const watchedItems = watch('items');
  const watchedDiscount = watch('discount') || 0;
  const watchedTax = watch('tax') || 0;

  const calculateTotals = () => {
    let subtotal = 0;
    watchedItems.forEach((item: any, index: number) => {
      const product = products?.find((p: any) => p.id === item.productId);
      const unitPrice = item.unitPrice || product?.sellingPrice || 0;
      const itemTotal = unitPrice * (item.quantity || 0) - (item.discount || 0);
      subtotal += itemTotal;
    });
    const total = subtotal - watchedDiscount + watchedTax;
    return { subtotal, total };
  };

  const { subtotal, total } = calculateTotals();

  const onSubmit = (data: SaleFormData) => {
    // Map items with product prices
    const itemsWithPrices = data.items.map((item) => {
      const product = products?.find((p: any) => p.id === item.productId);
      return {
        ...item,
        unitPrice: item.unitPrice || product?.sellingPrice || 0,
      };
    });
    createMutation.mutate({ ...data, items: itemsWithPrices });
  };

  const addProductItem = () => {
    append({
      productId: '',
      quantity: 1,
      discount: 0,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Ventes</h1>
          <p className="text-base-content/70">Historique des ventes</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus className="w-5 h-5" />
          Nouvelle vente
        </button>
      </div>

      {/* Liste des ventes */}
      {isLoading ? (
        <div className="flex justify-center">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      ) : (
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Numéro</th>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Articles</th>
                    <th>Montant</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sales?.map((sale: any) => (
                    <tr key={sale.id}>
                      <td className="font-mono">{sale.saleNumber}</td>
                      <td>
                        {new Date(sale.createdAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td>{sale.customerName || '-'}</td>
                      <td>{sale.items?.length || 0}</td>
                      <td className="font-semibold">
                        {sale.finalAmount.toLocaleString()} FCFA
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-ghost"
                          onClick={() => setSelectedSale(sale)}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal de création */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">Nouvelle vente</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Nom du client</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('customerName')}
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Téléphone</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('customerPhone')}
                  />
                </div>
              </div>

              <div className="divider">Articles</div>

              {fields.map((field, index) => {
                const productId = watch(`items.${index}.productId`);
                const selectedProduct = products?.find(
                  (p: any) => p.id === productId
                );
                const item = watchedItems[index];

                return (
                  <div
                    key={field.id}
                    className="card bg-base-200 p-4 space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">Article {index + 1}</h4>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => remove(index)}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                      <div className="form-control md:col-span-2">
                        <label className="label">
                          <span className="label-text">Produit *</span>
                        </label>
                        <select
                          className={`select select-bordered ${
                            errors.items?.[index]?.productId
                              ? 'select-error'
                              : ''
                          }`}
                          {...register(`items.${index}.productId`)}
                        >
                          <option value="">Sélectionner...</option>
                          {products?.map((product: any) => (
                            <option key={product.id} value={product.id}>
                              {product.name} (Stock: {product.currentStock}{' '}
                              {product.unit})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-control">
                        <label className="label">
                          <span className="label-text">Quantité *</span>
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={selectedProduct?.currentStock || 9999}
                          className={`input input-bordered ${
                            errors.items?.[index]?.quantity ? 'input-error' : ''
                          }`}
                          {...register(`items.${index}.quantity`, {
                            valueAsNumber: true,
                          })}
                        />
                      </div>
                      <div className="form-control">
                        <label className="label">
                          <span className="label-text">Prix unitaire</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          className="input input-bordered"
                          placeholder={
                            selectedProduct?.sellingPrice?.toLocaleString() ||
                            '0'
                          }
                          {...register(`items.${index}.unitPrice`, {
                            valueAsNumber: true,
                          })}
                        />
                      </div>
                    </div>
                    {selectedProduct && (
                      <div className="text-sm text-base-content/70">
                        Prix suggéré: {selectedProduct.sellingPrice.toLocaleString()}{' '}
                        FCFA | Stock disponible: {selectedProduct.currentStock}{' '}
                        {selectedProduct.unit}
                      </div>
                    )}
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">Remise (FCFA)</span>
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="input input-bordered"
                        {...register(`items.${index}.discount`, {
                          valueAsNumber: true,
                        })}
                      />
                    </div>
                  </div>
                );
              })}

              {errors.items && (
                <div className="alert alert-error">
                  <span>{errors.items.message}</span>
                </div>
              )}

              <button
                type="button"
                className="btn btn-outline w-full"
                onClick={addProductItem}
              >
                <Plus className="w-4 h-4" />
                Ajouter un article
              </button>

              <div className="divider">Totaux</div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Sous-total:</span>
                  <span className="font-semibold">
                    {subtotal.toLocaleString()} FCFA
                  </span>
                </div>
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Remise globale (FCFA)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input input-bordered"
                    {...register('discount', { valueAsNumber: true })}
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Taxe (FCFA)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input input-bordered"
                    {...register('tax', { valueAsNumber: true })}
                  />
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>{total.toLocaleString()} FCFA</span>
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Notes</span>
                </label>
                <textarea
                  className="textarea textarea-bordered"
                  {...register('notes')}
                />
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setShowModal(false);
                    reset();
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={createMutation.isLoading}
                >
                  {createMutation.isLoading ? (
                    <span className="loading loading-spinner"></span>
                  ) : (
                    'Enregistrer la vente'
                  )}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => {
              setShowModal(false);
              reset();
            }}
          ></div>
        </div>
      )}

      {/* Modal de détails */}
      {selectedSale && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-lg mb-4">
              Détails de la vente {selectedSale.saleNumber}
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-base-content/70">Date</p>
                <p>
                  {new Date(selectedSale.createdAt).toLocaleString('fr-FR')}
                </p>
              </div>
              {selectedSale.customerName && (
                <div>
                  <p className="text-sm text-base-content/70">Client</p>
                  <p>{selectedSale.customerName}</p>
                  {selectedSale.customerPhone && (
                    <p className="text-sm">{selectedSale.customerPhone}</p>
                  )}
                </div>
              )}
              <div>
                <p className="text-sm text-base-content/70 mb-2">Articles</p>
                <div className="space-y-2">
                  {selectedSale.items?.map((item: any, index: number) => (
                    <div
                      key={index}
                      className="flex justify-between p-2 bg-base-200 rounded"
                    >
                      <div>
                        <p className="font-semibold">
                          {item.product?.name || 'Produit supprimé'}
                        </p>
                        <p className="text-sm">
                          {item.quantity} × {item.unitPrice.toLocaleString()}{' '}
                          FCFA
                          {item.discount > 0 && (
                            <span className="text-error">
                              {' '}
                              - {item.discount.toLocaleString()} FCFA
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {item.totalPrice.toLocaleString()} FCFA
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="divider"></div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Sous-total:</span>
                  <span>{selectedSale.totalAmount.toLocaleString()} FCFA</span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-error">
                    <span>Remise:</span>
                    <span>-{selectedSale.discount.toLocaleString()} FCFA</span>
                  </div>
                )}
                {selectedSale.tax > 0 && (
                  <div className="flex justify-between">
                    <span>Taxe:</span>
                    <span>+{selectedSale.tax.toLocaleString()} FCFA</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>{selectedSale.finalAmount.toLocaleString()} FCFA</span>
                </div>
              </div>
              {selectedSale.notes && (
                <div>
                  <p className="text-sm text-base-content/70">Notes</p>
                  <p>{selectedSale.notes}</p>
                </div>
              )}
            </div>
            <div className="modal-action">
              <button
                className="btn"
                onClick={() => setSelectedSale(null)}
              >
                Fermer
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => setSelectedSale(null)}
          ></div>
        </div>
      )}
    </div>
  );
}
