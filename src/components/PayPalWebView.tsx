// src/components/PayPalWebView.tsx
import React, { useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, ActivityIndicator, StyleSheet, Modal } from 'react-native';
import { PayPalConfig } from '@/config/paypal';

interface PayPalWebViewProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentData: any) => void;
  onError: (error: any) => void;
  orderId: string;
  amount: number;
  currency?: string;
}

export default function PayPalWebView({
  visible,
  onClose,
  onSuccess,
  onError,
  orderId,
  amount,
  currency = 'ZAR'
}: PayPalWebViewProps) {
  const [loading, setLoading] = useState(true);

  const config = PayPalConfig.currentConfig;

  const getPayPalUrl = () => {
    const baseUrl = config.baseUrl.replace('api.', 'www.');
    const returnUrl = `meglabrestaurant://payment-success`;
    const cancelUrl = `meglabrestaurant://payment-cancel`;

    console.log('Processing PayPal payment:', { amount, currency });

    return `${baseUrl}/checkoutnow?token=${orderId}&returnUrl=${encodeURIComponent(returnUrl)}&cancelUrl=${encodeURIComponent(cancelUrl)}`;
  };

  const handleNavigationStateChange = (navState: any) => {
    const { url } = navState;

    if (url.includes('payment-success')) {
      onSuccess({ orderId, status: 'COMPLETED', amount, currency });
      onClose();
    } else if (url.includes('payment-cancel')) {
      onError({ orderId, status: 'CANCELLED' });
      onClose();
    }

    if (!navState.loading) {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ec7f13" />
          </View>
        )}

        <WebView
          source={{ uri: getPayPalUrl() }}
          style={styles.webview}
          onNavigationStateChange={handleNavigationStateChange}
          startInLoadingState={true}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          scalesPageToFit={true}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#221910',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
});