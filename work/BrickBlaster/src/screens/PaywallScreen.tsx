import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { getOfferings, purchaseNoAds, isProEntitled } from '@/services/revenuecat';

export default function PaywallScreen({ onClose, onPurchased }: { onClose: () => void; onPurchased: () => void }) {
  const [loading, setLoading] = useState(true);
  const [price, setPrice] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    (async () => {
      const { priceString } = await getOfferings();
      setPrice(priceString);
      setLoading(false);
    })();
  }, []);

  const onBuy = async () => {
    setProcessing(true);
    try {
      await purchaseNoAds();
      const pro = await isProEntitled();
      if (pro) onPurchased();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0B0F14', padding: 20, justifyContent: 'center' }}>
      <View style={{ backgroundColor: '#111827', borderRadius: 16, padding: 20, gap: 12 }}>
        <Text style={{ color: '#E6F1FF', fontSize: 22, fontWeight: '800' }}>Go Ad‑Free</Text>
        <Text style={{ color: '#A8C1D8', fontSize: 16 }}>Remove all ads and support BrickBlaster. One‑time unlock.</Text>
        {loading ? (
          <ActivityIndicator color="#22D3EE" />
        ) : (
          <Pressable
            onPress={onBuy}
            disabled={processing}
            style={{ backgroundColor: '#22D3EE', borderRadius: 12, padding: 14, alignItems: 'center' }}
          >
            <Text style={{ color: '#0B0F14', fontWeight: '800', fontSize: 18 }}>Unlock Ad‑Free {price ? `· ${price}` : ''}</Text>
          </Pressable>
        )}
        <Pressable onPress={onClose} style={{ padding: 12, alignItems: 'center' }}>
          <Text style={{ color: '#A8C1D8' }}>Not now</Text>
        </Pressable>
      </View>
    </View>
  );
}


