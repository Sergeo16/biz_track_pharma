import React, { useState } from 'react';
import { View, StyleSheet, Alert, ScrollView, TouchableOpacity, Text as RNText } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

export default function AuthScreen() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    console.log('🔵 handleLogin appelé');
    console.log('📧 Email:', email);
    console.log('🔒 Password length:', password.length);
    
    // Validation des champs
    if (!email.trim()) {
      console.log('❌ Email vide');
      setError(t('error.emailRequired') || 'L\'email est requis');
      return;
    }

    if (!password.trim()) {
      console.log('❌ Password vide');
      setError(t('error.passwordRequired') || 'Le mot de passe est requis');
      return;
    }

    // Validation basique de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('❌ Email invalide:', email);
      setError(t('error.invalidEmail') || 'Email invalide');
      return;
    }

    console.log('✅ Validation OK, démarrage de la connexion...');
    setError(null);
    setLoading(true);

    try {
      console.log('🌐 Appel authService.login...');
      await login(email.trim(), password);
      console.log('✅ Connexion réussie!');
      // La navigation est gérée automatiquement par App.tsx en fonction de l'état user
    } catch (error: any) {
      console.error('❌ Login error:', error);
      
      let errorMessage = t('error.loginFailed') || 'Échec de la connexion';
      
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
          errorMessage = t('error.networkError') || 'Erreur de connexion. Vérifiez votre connexion internet et que le serveur est démarré.';
        } else if (error.response) {
          // Erreur HTTP avec réponse
          const status = error.response.status;
          const data = error.response.data;
          
          if (status === 401) {
            errorMessage = t('error.invalidCredentials') || 'Email ou mot de passe incorrect';
          } else if (status === 404) {
            errorMessage = t('error.serverNotFound') || 'Serveur introuvable. Vérifiez l\'URL de l\'API.';
          } else if (data?.message) {
            errorMessage = data.message;
          } else {
            errorMessage = t('error.serverError') || `Erreur serveur (${status})`;
          }
        } else if (error.request) {
          errorMessage = t('error.noResponse') || 'Aucune réponse du serveur. Vérifiez que le backend est démarré.';
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      Alert.alert(
        t('error.loginError') || 'Erreur de connexion',
        errorMessage,
        [{ text: t('ok') || 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container} onStartShouldSetResponder={() => true}>
        <Text variant="headlineLarge" style={styles.title}>
          {t('welcome')}
        </Text>
        
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <TextInput
          label={t('email')}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError(null);
          }}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!loading}
          error={!!error && !email.trim()}
        />
        
        <TextInput
          label={t('password')}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError(null);
          }}
          mode="outlined"
          style={styles.input}
          secureTextEntry
          autoComplete="password"
          editable={!loading}
          error={!!error && !password.trim()}
        />
        
        {/* Bouton Paper */}
        <Button
          mode="contained"
          onPress={() => {
            console.log('🔘 Bouton Paper pressé!');
            handleLogin();
          }}
          loading={loading}
          disabled={loading}
          style={styles.button}
          contentStyle={styles.buttonContent}
          testID="login-button"
        >
          {loading ? (t('loggingIn') || 'Connexion...') : t('login')}
        </Button>
        
        {/* Bouton alternatif React Native standard pour test */}
        <TouchableOpacity
          style={[styles.buttonNative, loading && styles.buttonDisabled]}
          onPress={() => {
            console.log('🔘 Bouton TouchableOpacity pressé!');
            if (!loading) {
              handleLogin();
            }
          }}
          disabled={loading}
          activeOpacity={0.7}
        >
          <RNText style={styles.buttonNativeText}>
            {loading ? (t('loggingIn') || 'Connexion...') : `${t('login')} (Alt)`}
          </RNText>
        </TouchableOpacity>
        
        {/* Bouton de test simple */}
        {__DEV__ && (
          <TouchableOpacity
            style={[styles.buttonNative, { backgroundColor: '#4CAF50', marginTop: 10 }]}
            onPress={() => {
              console.log('🔘 Bouton test pressé');
              Alert.alert('Test', 'Le bouton fonctionne!');
            }}
          >
            <RNText style={styles.buttonNativeText}>Test Bouton</RNText>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    marginBottom: 30,
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonNative: {
    backgroundColor: '#6200ee',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 4,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
    opacity: 0.6,
  },
  buttonNativeText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
