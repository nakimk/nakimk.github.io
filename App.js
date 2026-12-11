import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as SplashScreen from 'expo-splash-screen';

const START_URL = 'https://nakimk.github.io/parkshare/';
const APP_HOSTS = ['nakimk.github.io', 'parkshare-ch.firebaseapp.com'];

SplashScreen.preventAutoHideAsync().catch(() => {});

function isInternal(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'about:' || u.protocol === 'blob:' || u.protocol === 'data:') return true;
    return APP_HOSTS.includes(u.host) && (u.host !== 'nakimk.github.io' || u.pathname.startsWith('/parkshare'));
  } catch {
    return true;
  }
}

function Offline({ onRetry }) {
  return (
    <View style={styles.center}>
      <Text style={styles.logo}>P</Text>
      <Text style={styles.title}>Keine Verbindung</Text>
      <Text style={styles.text}>ParkShare braucht eine Internetverbindung. Bitte prüfen Sie Ihr WLAN oder Ihre mobilen Daten.</Text>
      <Pressable style={styles.button} onPress={onRetry}><Text style={styles.buttonText}>Erneut versuchen</Text></Pressable>
    </View>
  );
}

export default function App() {
  const ref = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [error, setError] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    // Standort für "Parkplätze in meiner Nähe" anfragen (bleibt auf dem Gerät)
    Location.requestForegroundPermissionsAsync().catch(() => {});
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && ref.current) { ref.current.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const onShouldStart = useCallback((req) => {
    const { url } = req;
    if (/^(tel|mailto|sms|geo|maps|comgooglemaps|whatsapp):/i.test(url)) { Linking.openURL(url).catch(() => {}); return false; }
    if (/^https?:/i.test(url) && !isInternal(url) && req.isTopFrame !== false) { Linking.openURL(url).catch(() => {}); return false; }
    return true;
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        {error ? (
          <Offline onRetry={() => { setError(false); setKey((k) => k + 1); }} />
        ) : (
          <WebView
            key={key}
            ref={ref}
            source={{ uri: START_URL }}
            applicationNameForUserAgent="ParkShareApp/1.0"
            javaScriptEnabled
            domStorageEnabled
            geolocationEnabled
            sharedCookiesEnabled
            allowsBackForwardNavigationGestures
            pullToRefreshEnabled
            setSupportMultipleWindows={false}
            startInLoadingState
            renderLoading={() => <View style={styles.loading}><ActivityIndicator size="large" color="#0ea5e9" /></View>}
            onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})}
            onNavigationStateChange={(s) => setCanGoBack(s.canGoBack)}
            onShouldStartLoadWithRequest={onShouldStart}
            onError={() => { setError(true); SplashScreen.hideAsync().catch(() => {}); }}
            onHttpError={(e) => { if (e.nativeEvent.statusCode >= 500) setError(true); }}
            style={styles.web}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#ffffff' },
  web: { flex: 1, backgroundColor: '#ffffff' },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#ffffff' },
  logo: { width: 72, height: 72, borderRadius: 20, backgroundColor: '#0f172a', color: '#38bdf8', fontSize: 40, fontWeight: '800', textAlign: 'center', lineHeight: 72, overflow: 'hidden', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  text: { fontSize: 15, color: '#475569', textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  button: { backgroundColor: '#0ea5e9', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
