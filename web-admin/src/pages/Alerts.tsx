import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Bell, AlertTriangle, Info, XCircle } from 'lucide-react';

export default function Alerts() {
  const queryClient = useQueryClient();

  const { data: alerts } = useQuery('alerts', async () => {
    const response = await api.get('/alerts?read=false');
    return response.data;
  });

  const markAsReadMutation = useMutation(
    (id: string) => api.patch(`/alerts/${id}/read`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('alerts');
        toast.success('Alerte marquée comme lue');
      },
    }
  );

  const markAllAsReadMutation = useMutation(
    () => api.patch('/alerts/read-all'),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('alerts');
        toast.success('Toutes les alertes marquées comme lues');
      },
    }
  );

  const getIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return <XCircle className="w-5 h-5 text-error" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      default:
        return <Info className="w-5 h-5 text-info" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Alertes</h1>
          <p className="text-base-content/70">
            {alerts?.length || 0} alertes non lues
          </p>
        </div>
        {alerts?.length > 0 && (
          <button
            className="btn btn-sm"
            onClick={() => markAllAsReadMutation.mutate()}
          >
            Tout marquer comme lu
          </button>
        )}
      </div>

      <div className="space-y-4">
        {alerts?.map((alert: any) => (
          <div
            key={alert.id}
            className={`card shadow ${
              alert.severity === 'critical' || alert.severity === 'error'
                ? 'bg-error/10 border-error'
                : alert.severity === 'warning'
                ? 'bg-warning/10 border-warning'
                : 'bg-base-100'
            }`}
          >
            <div className="card-body">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  {getIcon(alert.severity)}
                  <div className="flex-1">
                    <h3 className="card-title text-lg">{alert.title}</h3>
                    <p className="text-base-content/70">{alert.message}</p>
                    <p className="text-xs text-base-content/50 mt-2">
                      {new Date(alert.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                </div>
                {!alert.read && (
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => markAsReadMutation.mutate(alert.id)}
                  >
                    Marquer comme lu
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {(!alerts || alerts.length === 0) && (
          <div className="card bg-base-100 shadow">
            <div className="card-body text-center">
              <Bell className="w-12 h-12 mx-auto text-base-content/30 mb-4" />
              <p className="text-base-content/70">Aucune alerte</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
