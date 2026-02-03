import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Card,
  FAB,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';

export default function SalesScreen() {
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);

  const { data: sales, isLoading, refetch } = useQuery({
    queryKey: ['sales'],
    queryFn: async () => {
      const response = await api.get('/sales');
      return response.data;
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          {t('sales')}
        </Text>
      </View>

      {isLoading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {sales?.map((sale: any) => (
            <TouchableOpacity key={sale.id}>
              <Card style={styles.saleCard}>
                <Card.Content>
                  <View style={styles.saleHeader}>
                    <View style={styles.saleInfo}>
                      <Text variant="titleMedium" style={styles.saleNumber}>
                        {sale.saleNumber}
                      </Text>
                      <Text variant="bodySmall" style={styles.saleDate}>
                        {new Date(sale.createdAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name="cart"
                      size={24}
                      color="#6200ee"
                    />
                  </View>

                  {sale.customerName && (
                    <View style={styles.customerInfo}>
                      <MaterialCommunityIcons
                        name="account"
                        size={16}
                        color="#757575"
                      />
                      <Text variant="bodySmall" style={styles.customerName}>
                        {sale.customerName}
                      </Text>
                    </View>
                  )}

                  <View style={styles.saleDetails}>
                    <View style={styles.detailRow}>
                      <Text variant="bodySmall" style={styles.detailLabel}>
                        Articles:
                      </Text>
                      <Chip style={styles.itemsChip}>
                        {sale.items?.length || 0}
                      </Chip>
                    </View>
                    <View style={styles.detailRow}>
                      <Text variant="bodySmall" style={styles.detailLabel}>
                        Total:
                      </Text>
                      <Text variant="titleMedium" style={styles.totalAmount}>
                        {sale.finalAmount.toLocaleString()} FCFA
                      </Text>
                    </View>
                  </View>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))}

          {(!sales || sales.length === 0) && (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="cart-off"
                size={64}
                color="#9e9e9e"
              />
              <Text variant="bodyLarge" style={styles.emptyText}>
                {t('noSales') || 'Aucune vente'}
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => {
          // Navigate to create sale
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saleCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  saleInfo: {
    flex: 1,
  },
  saleNumber: {
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  saleDate: {
    color: '#757575',
    marginTop: 4,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  customerName: {
    color: '#757575',
  },
  saleDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    color: '#757575',
  },
  itemsChip: {
    height: 24,
  },
  totalAmount: {
    fontWeight: 'bold',
    color: '#6200ee',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    color: '#9e9e9e',
    marginTop: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200ee',
  },
});
