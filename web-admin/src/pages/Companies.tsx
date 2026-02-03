import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { Building2, Plus, Edit, Trash2, X } from 'lucide-react';
import { useState } from 'react';

const companySchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  slug: z.string().optional(),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  address: z.string().optional(),
  country: z.string().default('BJ'),
  city: z.string().optional(),
  isActive: z.boolean().default(true),
  logo: z.string().optional(),
  primaryColor: z.string().default('#3B82F6'),
  secondaryColor: z.string().default('#8B5CF6'),
  theme: z.string().default('light'),
  footerText: z.string().optional(),
});

type CompanyFormData = z.infer<typeof companySchema>;

export default function Companies() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState<any>(null);

  const { data: companies, isLoading } = useQuery('companies', async () => {
    const response = await api.get('/companies');
    return response.data;
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      country: 'BJ',
      isActive: true,
      primaryColor: '#3B82F6',
      secondaryColor: '#8B5CF6',
      theme: 'light',
    },
  });

  const createMutation = useMutation(
    (data: CompanyFormData) => api.post('/companies', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('companies');
        toast.success('Entreprise créée avec succès');
        setShowModal(false);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la création');
      },
    }
  );

  const updateMutation = useMutation(
    ({ id, data }: { id: string; data: Partial<CompanyFormData> }) =>
      api.patch(`/companies/${id}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('companies');
        toast.success('Entreprise mise à jour');
        setShowModal(false);
        setEditingCompany(null);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
      },
    }
  );

  const deleteMutation = useMutation(
    (id: string) => api.delete(`/companies/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('companies');
        toast.success('Entreprise supprimée');
      },
      onError: () => {
        toast.error('Erreur lors de la suppression');
      },
    }
  );

  const onSubmit = (data: CompanyFormData) => {
    // Generate slug from name if not provided
    if (!data.slug && data.name) {
      data.slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    if (editingCompany) {
      updateMutation.mutate({ id: editingCompany.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openEditModal = (company: any) => {
    setEditingCompany(company);
    reset({
      ...company,
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingCompany(null);
    reset({
      country: 'BJ',
      isActive: true,
      primaryColor: '#3B82F6',
      secondaryColor: '#8B5CF6',
      theme: 'light',
    });
    setShowModal(true);
  };

  if (user?.role !== 'SUPER_ADMIN') {
    return (
      <div className="alert alert-warning">
        Accès réservé aux Super Administrateurs
      </div>
    );
  }

  const primaryColor = watch('primaryColor');
  const secondaryColor = watch('secondaryColor');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Entreprises</h1>
          <p className="text-base-content/70">Gestion des entreprises</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus className="w-5 h-5" />
          Ajouter
        </button>
      </div>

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
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Statut</th>
                    <th>Utilisateurs</th>
                    <th>Produits</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {companies?.map((company: any) => (
                    <tr key={company.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Building2 className="w-5 h-5" />
                          {company.name}
                        </div>
                      </td>
                      <td>{company.email}</td>
                      <td>
                        <span
                          className={`badge ${
                            company.isActive ? 'badge-success' : 'badge-error'
                          }`}
                        >
                          {company.isActive ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>{company._count?.users || 0}</td>
                      <td>{company._count?.products || 0}</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => openEditModal(company)}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            className="btn btn-sm btn-ghost text-error"
                            onClick={() => {
                              if (
                                confirm(
                                  `Supprimer l'entreprise ${company.name} ?`
                                )
                              ) {
                                deleteMutation.mutate(company.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-3xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">
              {editingCompany ? 'Modifier l\'entreprise' : 'Nouvelle entreprise'}
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control md:col-span-2">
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
                    <span className="label-text">Slug</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    placeholder="Auto-généré depuis le nom"
                    {...register('slug')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Email *</span>
                  </label>
                  <input
                    type="email"
                    className={`input input-bordered ${
                      errors.email ? 'input-error' : ''
                    }`}
                    {...register('email')}
                  />
                  {errors.email && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.email.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Téléphone</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('phone')}
                  />
                </div>

                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text">Adresse</span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered"
                    {...register('address')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Pays</span>
                  </label>
                  <select className="select select-bordered" {...register('country')}>
                    <option value="BJ">Bénin</option>
                    <option value="SN">Sénégal</option>
                    <option value="CI">Côte d'Ivoire</option>
                    <option value="CM">Cameroun</option>
                    <option value="TG">Togo</option>
                    <option value="BF">Burkina Faso</option>
                    <option value="ML">Mali</option>
                    <option value="NE">Niger</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Ville</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('city')}
                  />
                </div>

                <div className="divider md:col-span-2">Branding</div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Couleur primaire</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      className="w-16 h-12"
                      {...register('primaryColor')}
                    />
                    <input
                      type="text"
                      className="input input-bordered flex-1"
                      {...register('primaryColor')}
                    />
                  </div>
                  <div
                    className="w-full h-4 rounded mt-2"
                    style={{ backgroundColor: primaryColor }}
                  ></div>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Couleur secondaire</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      className="w-16 h-12"
                      {...register('secondaryColor')}
                    />
                    <input
                      type="text"
                      className="input input-bordered flex-1"
                      {...register('secondaryColor')}
                    />
                  </div>
                  <div
                    className="w-full h-4 rounded mt-2"
                    style={{ backgroundColor: secondaryColor }}
                  ></div>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Thème</span>
                  </label>
                  <select className="select select-bordered" {...register('theme')}>
                    <option value="light">Clair</option>
                    <option value="dark">Sombre</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">URL Logo</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    placeholder="https://..."
                    {...register('logo')}
                  />
                </div>

                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text">Texte du footer</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered"
                    {...register('footerText')}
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
                    setEditingCompany(null);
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
                  ) : editingCompany ? (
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
              setEditingCompany(null);
              reset();
            }}
          ></div>
        </div>
      )}
    </div>
  );
}
