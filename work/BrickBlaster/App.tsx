import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, View } from 'react-native';
import GameScreen from './src/screens/GameScreen';
import { initializeRevenueCat } from './src/services/revenuecat';
import { initializeAds } from './src/services/ads';

export default function App() {
  useEffect(() => {
    initializeRevenueCat();
    initializeAds();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0B0F14' }}>
      <StatusBar barStyle="light-content" />
      <View style={{ flex: 1 }}>
        <GameScreen />
      </View>
    </SafeAreaView>
  );
}


