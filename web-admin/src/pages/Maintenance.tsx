import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Wrench, ToggleLeft, ToggleRight } from 'lucide-react';
import { useState } from 'react';

export default function Maintenance() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  const { data: maintenance } = useQuery('maintenance', async () => {
    const response = await api.get('/maintenance');
    return response.data;
  });

  const enableMutation = useMutation(
    () => api.post('/maintenance/enable', { message }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('maintenance');
        toast.success('Mode maintenance activé');
      },
    }
  );

  const disableMutation = useMutation(
    () => api.post('/maintenance/disable'),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('maintenance');
        toast.success('Mode maintenance désactivé');
      },
    }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mode Maintenance</h1>
        <p className="text-base-content/70">
          Gérer le mode maintenance de la plateforme
        </p>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <div className="flex items-center justify-between mb-4">
            <h2 className="card-title">Statut</h2>
            <span
              className={`badge badge-lg ${
                maintenance?.status === 'ENABLED'
                  ? 'badge-error'
                  : 'badge-success'
              }`}
            >
              {maintenance?.status === 'ENABLED'
                ? 'ACTIVÉ'
                : 'DÉSACTIVÉ'}
            </span>
          </div>

          {maintenance?.status === 'ENABLED' && maintenance?.message && (
            <div className="alert alert-warning mb-4">
              <Wrench className="w-5 h-5" />
              <span>{maintenance.message}</span>
            </div>
          )}

          <div className="form-control mb-4">
            <label className="label">
              <span className="label-text">Message de maintenance</span>
            </label>
            <textarea
              className="textarea textarea-bordered"
              placeholder="Le système est en maintenance..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="flex gap-4">
            <button
              className="btn btn-error"
              onClick={() => enableMutation.mutate()}
              disabled={enableMutation.isLoading}
            >
              {enableMutation.isLoading ? (
                <span className="loading loading-spinner"></span>
              ) : (
                <>
                  <ToggleRight className="w-5 h-5" />
                  Activer
                </>
              )}
            </button>
            <button
              className="btn btn-success"
              onClick={() => disableMutation.mutate()}
              disabled={disableMutation.isLoading}
            >
              {disableMutation.isLoading ? (
                <span className="loading loading-spinner"></span>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5" />
                  Désactiver
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
