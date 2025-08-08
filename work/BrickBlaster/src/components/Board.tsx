import React from 'react';
import { View, Pressable } from 'react-native';
import type { BoardState } from '@/game/engine';

interface BoardProps {
  board: BoardState;
  onCellPress: (x: number, y: number) => void;
}

export default function Board({ board, onCellPress }: BoardProps) {
  const cellSize = 32;
  const gap = 2;

  return (
    <View style={{
      alignSelf: 'center',
      backgroundColor: '#111827',
      padding: 8,
      borderRadius: 12,
    }}>
      {Array.from({ length: board.height }).map((_, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {Array.from({ length: board.width }).map((__, x) => {
            const idx = y * board.width + x;
            const filled = board.cells[idx] === 1;
            return (
              <Pressable
                key={x}
                onPress={() => onCellPress(x, y)}
                style={{
                  width: cellSize,
                  height: cellSize,
                  margin: gap,
                  borderRadius: 6,
                  backgroundColor: filled ? '#22D3EE' : '#1F2A37',
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}


