import { useQuery } from 'react-query';
import api from '../services/api';
import { useTranslation, useLanguageStore } from '../store/languageStore';
import {
  DollarSign,
  ShoppingCart,
  Package,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function Dashboard() {
  const t = useTranslation();
  const { language } = useLanguageStore();
  const { data: stats } = useQuery('dashboard-stats', async () => {
    const [sales, products, alerts] = await Promise.all([
      api.get('/sales/dashboard?period=day'),
      api.get('/products'),
      api.get('/alerts?read=false'),
    ]);

    return {
      sales: sales.data,
      products: products.data,
      alerts: alerts.data,
    };
  });

  const kpiData = [
    {
      title: t('dailyRevenue'),
      value: `${stats?.sales?.totalRevenue?.toLocaleString() || 0} FCFA`,
      icon: DollarSign,
      change: '+12%',
      trend: 'up',
    },
    {
      title: t('dailySales'),
      value: stats?.sales?.totalSales || 0,
      icon: ShoppingCart,
      change: '+5%',
      trend: 'up',
    },
    {
      title: t('productsInStock'),
      value: stats?.products?.length || 0,
      icon: Package,
      change: '-2%',
      trend: 'down',
    },
    {
      title: t('unreadAlerts'),
      value: stats?.alerts?.length || 0,
      icon: AlertTriangle,
      change: '+3',
      trend: 'up',
    },
  ];

  const salesData = [
    { name: 'Lun', ventes: 12, revenu: 45000 },
    { name: 'Mar', ventes: 19, revenu: 72000 },
    { name: 'Mer', ventes: 15, revenu: 58000 },
    { name: 'Jeu', ventes: 22, revenu: 89000 },
    { name: 'Ven', ventes: 18, revenu: 67000 },
    { name: 'Sam', ventes: 25, revenu: 95000 },
    { name: 'Dim', ventes: 20, revenu: 78000 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard')}</h1>
        <p className="text-base-content/70">
          {language === 'fr'
            ? "Vue d'ensemble de votre activité"
            : language === 'en'
            ? 'Overview of your activity'
            : '活动概览'}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.title} className="card bg-base-100 shadow">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-base-content/70">{kpi.title}</p>
                    <p className="text-2xl font-bold">{kpi.value}</p>
                    <p
                      className={`text-xs ${
                        kpi.trend === 'up' ? 'text-success' : 'text-error'
                      }`}
                    >
                      {kpi.change} vs hier
                    </p>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <h2 className="card-title">{t('weeklySales')}</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="ventes"
                  stroke="#3b82f6"
                  name="Nombre de ventes"
                />
                <Line
                  type="monotone"
                  dataKey="revenu"
                  stroke="#8b5cf6"
                  name="Revenu (FCFA)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <h2 className="card-title">{t('revenueByDay')}</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenu" fill="#3b82f6" name="Revenu (FCFA)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
