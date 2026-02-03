import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { Users as UsersIcon, Plus, Edit, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

const userSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Minimum 6 caractères').optional(),
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  role: z.enum(['COMPANY_OWNER', 'STAFF']),
  isActive: z.boolean().default(true),
});

type UserFormData = z.infer<typeof userSchema>;

export default function Users() {
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const { data: users, isLoading } = useQuery('users', async () => {
    const response = await api.get('/users');
    return response.data;
  });

  const { data: companies } = useQuery('companies', async () => {
    const response = await api.get('/companies');
    return response.data;
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: 'STAFF',
      isActive: true,
    },
  });

  const createMutation = useMutation(
    (data: UserFormData) => api.post('/users', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('Utilisateur créé avec succès');
        setShowModal(false);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la création');
      },
    }
  );

  const updateMutation = useMutation(
    ({ id, data }: { id: string; data: Partial<UserFormData> }) =>
      api.patch(`/users/${id}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('Utilisateur mis à jour');
        setShowModal(false);
        setEditingUser(null);
        reset();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
      },
    }
  );

  const deleteMutation = useMutation(
    (id: string) => api.delete(`/users/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('Utilisateur supprimé');
      },
      onError: () => {
        toast.error('Erreur lors de la suppression');
      },
    }
  );

  const onSubmit = (data: UserFormData) => {
    // Remove password if empty (for updates)
    if (editingUser && !data.password) {
      const { password, ...updateData } = data;
      updateMutation.mutate({ id: editingUser.id, data: updateData });
    } else if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    reset({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      password: undefined, // Don't pre-fill password
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    reset({
      role: 'STAFF',
      isActive: true,
    });
    setShowModal(true);
  };

  // Filter users based on role
  const canManageUsers = currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'COMPANY_OWNER';
  const filteredUsers = currentUser?.role === 'SUPER_ADMIN' 
    ? users 
    : users?.filter((u: any) => u.companyId === currentUser?.companyId);

  if (!canManageUsers) {
    return (
      <div className="alert alert-warning">
        Accès réservé aux administrateurs
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Utilisateurs</h1>
          <p className="text-base-content/70">Gestion des utilisateurs</p>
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
                    <th>Rôle</th>
                    {currentUser?.role === 'SUPER_ADMIN' && <th>Entreprise</th>}
                    <th>Statut</th>
                    <th>Dernière connexion</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers?.map((user: any) => (
                    <tr key={user.id}>
                      <td>
                        {user.firstName} {user.lastName}
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className="badge badge-info">{user.role}</span>
                      </td>
                      {currentUser?.role === 'SUPER_ADMIN' && (
                        <td>{user.company?.name || '-'}</td>
                      )}
                      <td>
                        <span
                          className={`badge ${
                            user.isActive ? 'badge-success' : 'badge-error'
                          }`}
                        >
                          {user.isActive ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>
                        {user.lastLogin
                          ? new Date(user.lastLogin).toLocaleDateString('fr-FR')
                          : '-'}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => openEditModal(user)}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {user.id !== currentUser?.id && (
                            <button
                              className="btn btn-sm btn-ghost text-error"
                              onClick={() => {
                                if (
                                  confirm(
                                    `Supprimer l'utilisateur ${user.firstName} ${user.lastName} ?`
                                  )
                                ) {
                                  deleteMutation.mutate(user.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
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
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-lg mb-4">
              {editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Prénom *</span>
                  </label>
                  <input
                    type="text"
                    className={`input input-bordered ${
                      errors.firstName ? 'input-error' : ''
                    }`}
                    {...register('firstName')}
                  />
                  {errors.firstName && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.firstName.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Nom *</span>
                  </label>
                  <input
                    type="text"
                    className={`input input-bordered ${
                      errors.lastName ? 'input-error' : ''
                    }`}
                    {...register('lastName')}
                  />
                  {errors.lastName && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.lastName.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control md:col-span-2">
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

                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text">
                      Mot de passe {editingUser ? '(laisser vide pour ne pas changer)' : '*'}
                    </span>
                  </label>
                  <input
                    type="password"
                    className={`input input-bordered ${
                      errors.password ? 'input-error' : ''
                    }`}
                    {...register('password')}
                  />
                  {errors.password && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.password.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Rôle *</span>
                  </label>
                  <select
                    className={`select select-bordered ${
                      errors.role ? 'select-error' : ''
                    }`}
                    {...register('role')}
                  >
                    <option value="STAFF">Staff</option>
                    {currentUser?.role === 'SUPER_ADMIN' && (
                      <option value="COMPANY_OWNER">Company Owner</option>
                    )}
                  </select>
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
                    setEditingUser(null);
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
                  ) : editingUser ? (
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
              setEditingUser(null);
              reset();
            }}
          ></div>
        </div>
      )}
    </div>
  );
}
