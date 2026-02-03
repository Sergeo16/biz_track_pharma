import { useQuery } from 'react-query';
import api from '../services/api';
import { CreditCard } from 'lucide-react';

export default function Payments() {
  const { data: payments } = useQuery('payments', async () => {
    const response = await api.get('/payments');
    return response.data;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Paiements</h1>
        <p className="text-base-content/70">Historique des paiements</p>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>Provider</th>
                  <th>Statut</th>
                  <th>Période</th>
                </tr>
              </thead>
              <tbody>
                {payments?.map((payment: any) => (
                  <tr key={payment.id}>
                    <td>
                      {new Date(payment.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="font-semibold">
                      {payment.amount.toLocaleString()} {payment.currency}
                    </td>
                    <td>
                      <span className="badge">{payment.provider}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          payment.status === 'COMPLETED'
                            ? 'badge-success'
                            : payment.status === 'PENDING'
                            ? 'badge-warning'
                            : 'badge-error'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      {new Date(payment.periodStart).toLocaleDateString()} -{' '}
                      {new Date(payment.periodEnd).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
