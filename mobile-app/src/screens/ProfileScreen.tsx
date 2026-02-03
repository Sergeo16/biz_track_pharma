import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import {
  Text,
  Card,
  List,
  Switch,
  Divider,
  Avatar,
  Chip,
} from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLanguageStore } from '../store/languageStore';
import { useThemeStore } from '../store/themeStore';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { language, setLanguage, loadLanguage } = useLanguageStore();
  const { theme, setTheme, loadTheme } = useThemeStore();

  useEffect(() => {
    loadLanguage();
    loadTheme();
  }, []);

  const languages = [
    { code: 'fr', label: 'Français' },
    { code: 'en', label: 'English' },
    { code: 'zh', label: '中文' },
  ];

  const themes = [
    { code: 'light', label: 'Clair' },
    { code: 'dark', label: 'Sombre' },
    { code: 'valentine', label: 'Valentine' },
    { code: 'cupcake', label: 'Cupcake' },
    { code: 'cyberpunk', label: 'Cyberpunk' },
    { code: 'synthwave', label: 'Synthwave' },
    { code: 'garden', label: 'Garden' },
    { code: 'aqua', label: 'Aqua' },
    { code: 'luxury', label: 'Luxury' },
    { code: 'caramellatte', label: 'Caramel Latte' },
    { code: 'abyss', label: 'Abyss' },
    { code: 'systeme', label: 'Système' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text
          size={64}
          label={`${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`}
          style={styles.avatar}
        />
        <Text variant="headlineSmall" style={styles.userName}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text variant="bodyMedium" style={styles.userEmail}>
          {user?.email}
        </Text>
        <Chip style={styles.roleChip}>
          {user?.role}
        </Chip>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('preferences') || 'Préférences'}
          </Text>

          <List.Item
            title={t('language') || 'Langue'}
            description={languages.find((l) => l.code === language)?.label}
            left={(props) => (
              <List.Icon {...props} icon="translate" />
            )}
            right={(props) => (
              <View style={styles.languageSelector}>
                {languages.map((lang) => (
                  <TouchableOpacity
                    key={lang.code}
                    onPress={() => setLanguage(lang.code as any)}
                    style={[
                      styles.languageOption,
                      language === lang.code && styles.languageOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.languageText,
                        language === lang.code && styles.languageTextActive,
                      ]}
                    >
                      {lang.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />

          <Divider />

          <List.Item
            title={t('theme') || 'Thème'}
            description={themes.find((t) => t.code === theme)?.label}
            left={(props) => (
              <List.Icon {...props} icon="palette" />
            )}
            right={(props) => (
              <View style={styles.themeSelector}>
                {themes.map((th) => (
                  <TouchableOpacity
                    key={th.code}
                    onPress={() => setTheme(th.code)}
                    style={[
                      styles.themeOption,
                      theme === th.code && styles.themeOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.themeText,
                        theme === th.code && styles.themeTextActive,
                      ]}
                    >
                      {th.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('account') || 'Compte'}
          </Text>

          <List.Item
            title={t('notifications') || 'Notifications'}
            left={(props) => (
              <List.Icon {...props} icon="bell" />
            )}
            right={(props) => <Switch value={true} onValueChange={() => {}} />}
          />

          <Divider />

          <List.Item
            title={t('about') || 'À propos'}
            description="BizTrack v1.0.0"
            left={(props) => (
              <List.Icon {...props} icon="information" />
            )}
          />
        </Card.Content>
      </Card>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={async () => {
          await logout();
        }}
      >
        <MaterialCommunityIcons name="logout" size={20} color="#f44336" />
        <Text style={styles.logoutText}>
          {t('logout') || 'Déconnexion'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  avatar: {
    backgroundColor: '#6200ee',
    marginBottom: 12,
  },
  userName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    color: '#757575',
    marginBottom: 8,
  },
  roleChip: {
    backgroundColor: '#e3f2fd',
  },
  card: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  languageSelector: {
    flexDirection: 'row',
    gap: 4,
  },
  languageOption: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#f5f5f5',
  },
  languageOptionActive: {
    backgroundColor: '#6200ee',
  },
  languageText: {
    fontSize: 12,
    color: '#757575',
  },
  languageTextActive: {
    color: '#fff',
  },
  themeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    maxWidth: 200,
  },
  themeOption: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#f5f5f5',
  },
  themeOptionActive: {
    backgroundColor: '#6200ee',
  },
  themeText: {
    fontSize: 10,
    color: '#757575',
  },
  themeTextActive: {
    color: '#fff',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    gap: 8,
    elevation: 2,
  },
  logoutText: {
    color: '#f44336',
    fontSize: 16,
    fontWeight: '600',
  },
});
