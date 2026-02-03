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
  ActivityIndicator,
  Chip,
  Button,
} from 'react-native-paper';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';

export default function AlertsScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data: alerts, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: async () => {
      const response = await api.get('/alerts?read=false');
      return response.data;
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/alerts/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => api.patch('/alerts/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['alerts'] });
    setRefreshing(false);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return '#f44336';
      case 'warning':
        return '#ff9800';
      default:
        return '#2196f3';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert';
      default:
        return 'information';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          {t('alerts')}
        </Text>
        {alerts && alerts.length > 0 && (
          <Button
            mode="text"
            onPress={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isLoading}
          >
            {t('markAllRead') || 'Tout marquer comme lu'}
          </Button>
        )}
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
          {alerts?.map((alert: any) => (
            <Card
              key={alert.id}
              style={[
                styles.alertCard,
                {
                  borderLeftWidth: 4,
                  borderLeftColor: getSeverityColor(alert.severity),
                },
              ]}
            >
              <Card.Content>
                <View style={styles.alertHeader}>
                  <View style={styles.alertIconContainer}>
                    <MaterialCommunityIcons
                      name={getSeverityIcon(alert.severity)}
                      size={24}
                      color={getSeverityColor(alert.severity)}
                    />
                  </View>
                  <View style={styles.alertContent}>
                    <Text variant="titleMedium" style={styles.alertTitle}>
                      {alert.title}
                    </Text>
                    <Text variant="bodyMedium" style={styles.alertMessage}>
                      {alert.message}
                    </Text>
                    <View style={styles.alertFooter}>
                      <Chip
                        style={styles.severityChip}
                        textStyle={{
                          color: getSeverityColor(alert.severity),
                          fontSize: 10,
                        }}
                      >
                        {alert.severity}
                      </Chip>
                      <Text variant="bodySmall" style={styles.alertDate}>
                        {new Date(alert.createdAt).toLocaleString('fr-FR')}
                      </Text>
                    </View>
                  </View>
                </View>
                {!alert.read && (
                  <Button
                    mode="outlined"
                    compact
                    onPress={() => markAsReadMutation.mutate(alert.id)}
                    style={styles.markReadButton}
                  >
                    {t('markAsRead') || 'Marquer comme lu'}
                  </Button>
                )}
              </Card.Content>
            </Card>
          ))}

          {(!alerts || alerts.length === 0) && (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="bell-off"
                size={64}
                color="#9e9e9e"
              />
              <Text variant="bodyLarge" style={styles.emptyText}>
                {t('noAlerts') || 'Aucune alerte'}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  alertCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  alertHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  alertIconContainer: {
    paddingTop: 4,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  alertMessage: {
    color: '#757575',
    marginBottom: 8,
  },
  alertFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  severityChip: {
    height: 20,
  },
  alertDate: {
    color: '#9e9e9e',
  },
  markReadButton: {
    marginTop: 8,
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
});
