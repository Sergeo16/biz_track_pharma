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
  Searchbar,
  FAB,
  Chip,
  ActivityIndicator,
} from 'react-native-paper';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';

export default function ProductsScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  const { data: products, isLoading, refetch } = useQuery({
    queryKey: ['products', searchQuery, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (categoryFilter) params.append('category', categoryFilter);
      const response = await api.get(`/products?${params.toString()}`);
      return response.data;
    },
  });

  const categories = Array.from(
    new Set(products?.map((p: any) => p.category).filter(Boolean))
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          {t('products')}
        </Text>
      </View>

      <Searchbar
        placeholder={t('search') || 'Rechercher...'}
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />

      {categories.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsContainer}
          contentContainerStyle={styles.chipsContent}
        >
          <Chip
            selected={categoryFilter === ''}
            onPress={() => setCategoryFilter('')}
            style={styles.chip}
          >
            {t('all') || 'Tous'}
          </Chip>
          {categories.map((cat: any) => (
            <Chip
              key={cat}
              selected={categoryFilter === cat}
              onPress={() =>
                setCategoryFilter(categoryFilter === cat ? '' : cat)
              }
              style={styles.chip}
            >
              {cat}
            </Chip>
          ))}
        </ScrollView>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
        >
          <View style={styles.productsGrid}>
            {products?.map((product: any) => (
              <TouchableOpacity
                key={product.id}
                onPress={() => {
                  // Navigate to product details
                }}
              >
                <Card style={styles.productCard}>
                  <Card.Content>
                    <View style={styles.productHeader}>
                      <View style={styles.productInfo}>
                        <Text variant="titleMedium">{product.name}</Text>
                        <Text variant="bodySmall" style={styles.productCode}>
                          {product.code}
                        </Text>
                      </View>
                      <MaterialCommunityIcons
                        name="package-variant"
                        size={24}
                        color="#6200ee"
                      />
                    </View>

                    {product.category && (
                      <Chip
                        style={styles.categoryChip}
                        textStyle={styles.categoryChipText}
                      >
                        {product.category}
                      </Chip>
                    )}

                    <View style={styles.productDetails}>
                      <View style={styles.detailRow}>
                        <Text variant="bodySmall" style={styles.detailLabel}>
                          Stock:
                        </Text>
                        <Text
                          variant="bodyMedium"
                          style={[
                            styles.stockValue,
                            product.currentStock <= product.minStock &&
                              styles.lowStock,
                          ]}
                        >
                          {product.currentStock} {product.unit}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text variant="bodySmall" style={styles.detailLabel}>
                          Prix:
                        </Text>
                        <Text variant="bodyMedium" style={styles.priceValue}>
                          {product.sellingPrice.toLocaleString()} FCFA
                        </Text>
                      </View>
                    </View>

                    {product.currentStock <= product.minStock && (
                      <View style={styles.alertContainer}>
                        <MaterialCommunityIcons
                          name="alert"
                          size={16}
                          color="#f44336"
                        />
                        <Text variant="bodySmall" style={styles.alertText}>
                          Stock faible
                        </Text>
                      </View>
                    )}
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            ))}
          </View>

          {(!products || products.length === 0) && (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="package-variant-closed"
                size={64}
                color="#9e9e9e"
              />
              <Text variant="bodyLarge" style={styles.emptyText}>
                {t('noProducts') || 'Aucun produit'}
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => {
          // Navigate to create product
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
  searchbar: {
    margin: 16,
    elevation: 2,
  },
  chipsContainer: {
    maxHeight: 60,
  },
  chipsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    marginRight: 8,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productsGrid: {
    padding: 16,
    gap: 16,
  },
  productCard: {
    marginBottom: 8,
    elevation: 2,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productInfo: {
    flex: 1,
  },
  productCode: {
    color: '#757575',
    marginTop: 4,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  categoryChipText: {
    fontSize: 12,
  },
  productDetails: {
    marginTop: 8,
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
  stockValue: {
    fontWeight: '600',
  },
  lowStock: {
    color: '#f44336',
  },
  priceValue: {
    fontWeight: '600',
    color: '#6200ee',
  },
  alertContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#ffebee',
    borderRadius: 4,
    gap: 4,
  },
  alertText: {
    color: '#f44336',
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
