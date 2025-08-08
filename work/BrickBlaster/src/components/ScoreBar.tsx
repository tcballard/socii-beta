import React from 'react';
import { View, Text } from 'react-native';

export default function ScoreBar({ score, best }: { score: number; best: number }) {
  return (
    <View style={{
      paddingHorizontal: 16,
      paddingVertical: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <Text style={{ color: '#A8C1D8', fontSize: 16 }}>Best: <Text style={{ color: '#E6F1FF', fontWeight: '700' }}>{best}</Text></Text>
      <Text style={{ color: '#E6F1FF', fontSize: 22, fontWeight: '800' }}>{score}</Text>
    </View>
  );
}


