import { useQuery } from 'react-query';
import api from '../services/api';
import { CreditCard, CheckCircle, XCircle } from 'lucide-react';

export default function Subscriptions() {
  const { data: subscription } = useQuery('subscription', async () => {
    const response = await api.get('/subscriptions');
    return response.data;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Abonnement</h1>
        <p className="text-base-content/70">Gestion de votre abonnement</p>
      </div>

      {subscription && (
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <div className="flex items-center justify-between mb-4">
              <h2 className="card-title">Statut de l'abonnement</h2>
              <span
                className={`badge badge-lg ${
                  subscription.status === 'ACTIVE'
                    ? 'badge-success'
                    : subscription.status === 'TRIAL'
                    ? 'badge-info'
                    : 'badge-error'
                }`}
              >
                {subscription.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-base-content/70">Type de plan</p>
                <p className="text-lg font-semibold">
                  {subscription.planType}
                </p>
              </div>
              <div>
                <p className="text-sm text-base-content/70">Période actuelle</p>
                <p className="text-lg font-semibold">
                  {subscription.currentPeriodStart &&
                    new Date(
                      subscription.currentPeriodStart
                    ).toLocaleDateString()}{' '}
                  -{' '}
                  {subscription.currentPeriodEnd &&
                    new Date(
                      subscription.currentPeriodEnd
                    ).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="divider">Modules activés</div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(subscription.modules || {}).map(
                ([module, enabled]: [string, any]) => (
                  <div key={module} className="flex items-center gap-2">
                    {enabled ? (
                      <CheckCircle className="w-5 h-5 text-success" />
                    ) : (
                      <XCircle className="w-5 h-5 text-error" />
                    )}
                    <span>{module}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
