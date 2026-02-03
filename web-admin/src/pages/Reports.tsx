import { useQuery, useMutation } from 'react-query';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { FileText, Download, Calendar } from 'lucide-react';
import { useState } from 'react';

export default function Reports() {
  const [reportType, setReportType] = useState<'daily' | 'monthly'>('daily');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: reports } = useQuery('reports', async () => {
    const response = await api.get('/reports');
    return response.data;
  });

  const generateReportMutation = useMutation(
    () => {
      if (reportType === 'daily') {
        return api.post(`/reports/daily-sales?date=${date}`);
      } else {
        const [year, month] = date.split('-');
        return api.post(`/reports/monthly?year=${year}&month=${month}`);
      }
    },
    {
      onSuccess: () => {
        toast.success('Rapport généré avec succès');
      },
      onError: () => {
        toast.error('Erreur lors de la génération');
      },
    }
  );

  const downloadPDF = async (reportId: string) => {
    try {
      const response = await api.get(`/reports/${reportId}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${reportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Rapports</h1>
        <p className="text-base-content/70">Génération et consultation des rapports</p>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">Générer un rapport</h2>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Type de rapport</span>
            </label>
            <select
              className="select select-bordered"
              value={reportType}
              onChange={(e) =>
                setReportType(e.target.value as 'daily' | 'monthly')
              }
            >
              <option value="daily">Ventes quotidiennes</option>
              <option value="monthly">Résumé mensuel</option>
            </select>
          </div>
          <div className="form-control mt-4">
            <label className="label">
              <span className="label-text">Date</span>
            </label>
            <input
              type="date"
              className="input input-bordered"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary mt-4"
            onClick={() => generateReportMutation.mutate()}
            disabled={generateReportMutation.isLoading}
          >
            {generateReportMutation.isLoading ? (
              <span className="loading loading-spinner"></span>
            ) : (
              'Générer'
            )}
          </button>
        </div>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">Rapports disponibles</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Titre</th>
                  <th>Date de création</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports?.map((report: any) => (
                  <tr key={report.id}>
                    <td>
                      <span className="badge">{report.type}</span>
                    </td>
                    <td>{report.title}</td>
                    <td>
                      {new Date(report.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => downloadPDF(report.id)}
                      >
                        <Download className="w-4 h-4" />
                        PDF
                      </button>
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
