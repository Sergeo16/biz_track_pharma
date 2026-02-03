import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import api from '../services/api';

const screenWidth = Dimensions.get('window').width;

export default function DashboardScreen() {
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = React.useState(false);

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      try {
        const [sales, products, alerts] = await Promise.all([
          api.get('/sales/dashboard?period=day').catch(() => ({ data: { totalSales: 0, totalRevenue: 0 } })),
          api.get('/products').catch(() => ({ data: [] })),
          api.get('/alerts?read=false').catch(() => ({ data: [] })),
        ]);

        return {
          sales: sales.data || { totalSales: 0, totalRevenue: 0 },
          products: products.data || [],
          alerts: alerts.data || [],
        };
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return {
          sales: { totalSales: 0, totalRevenue: 0 },
          products: [],
          alerts: [],
        };
      }
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const chartData = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [
      {
        data: [12, 19, 15, 22, 18, 25, 20],
        color: (opacity = 1) => `rgba(98, 0, 238, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          {t('dashboard')}
        </Text>
      </View>

      {/* KPIs */}
      <View style={styles.kpiContainer}>
        <Card style={styles.kpiCard}>
          <Card.Content>
            <View style={styles.kpiContent}>
              <MaterialCommunityIcons
                name="currency-usd"
                size={32}
                color="#4caf50"
              />
              <View style={styles.kpiText}>
                <Text variant="bodySmall" style={styles.kpiLabel}>
                  {t('dailyRevenue') || 'Revenu du jour'}
                </Text>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {stats?.sales?.totalRevenue?.toLocaleString() || 0} FCFA
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.kpiCard}>
          <Card.Content>
            <View style={styles.kpiContent}>
              <MaterialCommunityIcons
                name="cart"
                size={32}
                color="#2196f3"
              />
              <View style={styles.kpiText}>
                <Text variant="bodySmall" style={styles.kpiLabel}>
                  {t('dailySales') || 'Ventes du jour'}
                </Text>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {stats?.sales?.totalSales || 0}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.kpiCard}>
          <Card.Content>
            <View style={styles.kpiContent}>
              <MaterialCommunityIcons
                name="package-variant"
                size={32}
                color="#ff9800"
              />
              <View style={styles.kpiText}>
                <Text variant="bodySmall" style={styles.kpiLabel}>
                  {t('productsInStock') || 'Produits en stock'}
                </Text>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {stats?.products?.length || 0}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.kpiCard}>
          <Card.Content>
            <View style={styles.kpiContent}>
              <MaterialCommunityIcons
                name="bell-alert"
                size={32}
                color="#f44336"
              />
              <View style={styles.kpiText}>
                <Text variant="bodySmall" style={styles.kpiLabel}>
                  {t('unreadAlerts') || 'Alertes non lues'}
                </Text>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {stats?.alerts?.length || 0}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </View>

      {/* Chart */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.chartTitle}>
            {t('weeklySales') || 'Ventes hebdomadaires'}
          </Text>
          <LineChart
            data={chartData}
            width={screenWidth - 64}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(98, 0, 238, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#6200ee',
              },
            }}
            bezier
            style={styles.chart}
          />
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontWeight: 'bold',
  },
  kpiContainer: {
    padding: 16,
    gap: 12,
  },
  kpiCard: {
    elevation: 2,
  },
  kpiContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  kpiText: {
    flex: 1,
  },
  kpiLabel: {
    color: '#757575',
    marginBottom: 4,
  },
  kpiValue: {
    fontWeight: 'bold',
  },
  chartCard: {
    margin: 16,
    marginTop: 0,
    elevation: 2,
  },
  chartTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
});
