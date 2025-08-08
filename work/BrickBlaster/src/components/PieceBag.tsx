import React from 'react';
import { View, Pressable } from 'react-native';
import type { Shape } from '@/game/pieces';

interface PieceBagProps {
  pieces: Shape[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

export default function PieceBag({ pieces, selectedIndex, onSelect }: PieceBagProps) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
      {pieces.map((shape, idx) => (
        <Pressable
          key={idx}
          onPress={() => onSelect(idx)}
          style={{
            padding: 8,
            borderRadius: 10,
            backgroundColor: selectedIndex === idx ? '#0EA5B7' : '#111827',
            borderWidth: 1,
            borderColor: '#1F2A37',
            marginHorizontal: 6,
          }}
        >
          <ShapePreview shape={shape} />
        </Pressable>
      ))}
    </View>
  );
}

function ShapePreview({ shape }: { shape: Shape }) {
  const cell = 12;
  const gap = 1;
  return (
    <View>
      {shape.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.map((v, x) => (
            <View
              key={x}
              style={{
                width: cell,
                height: cell,
                margin: gap,
                borderRadius: 3,
                backgroundColor: v ? '#22D3EE' : 'transparent',
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

