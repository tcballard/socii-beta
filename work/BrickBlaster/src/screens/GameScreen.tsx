import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, Modal, Alert } from 'react-native';
import Board from '@/components/Board';
import PieceBag from '@/components/PieceBag';
import ScoreBar from '@/components/ScoreBar';
import { BannerAd, BannerAdSize, createInterstitial, AdEventType, createRewarded, RewardedAdEventType, getBannerAdUnitId } from '@/services/ads';
import { createBoard, canPlace, place, hasAnyMove, type BoardState } from '@/game/engine';
import { randomShape, type Shape } from '@/game/pieces';
import { isProEntitled } from '@/services/revenuecat';

export default function GameScreen() {
  const [board, setBoard] = useState<BoardState>(() => createBoard());
  const [bag, setBag] = useState<Shape[]>(() => [randomShape(), randomShape(), randomShape()]);
  const [selected, setSelected] = useState<number | null>(null);
  const [best, setBest] = useState(0);
  const [pro, setPro] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);

  const interstitialRef = useRef(createInterstitial());
  const rewardedRef = useRef(createRewarded());

  useEffect(() => {
    isProEntitled().then(setPro).catch(() => setPro(false));
  }, []);

  useEffect(() => {
    const unsubI = interstitialRef.current.addAdEventListener(AdEventType.CLOSED, () => {
      interstitialRef.current.load();
    });
    interstitialRef.current.load();
    const unsubR = rewardedRef.current.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      // grant a reshuffle
      setBag([randomShape(), randomShape(), randomShape()]);
    });
    rewardedRef.current.load();
    return () => {
      unsubI();
      unsubR();
    };
  }, []);

  const onCellPress = useCallback(
    (x: number, y: number) => {
      if (selected == null) return;
      const shape = bag[selected];
      if (!shape) return;
      if (!canPlace(board, shape, x, y)) return;
      const next = place(board, shape, x, y);
      const nextBag = bag.slice();
      nextBag.splice(selected, 1);
      setBoard(next);
      setBest(Math.max(best, next.bestScore));
      setSelected(null);
      if (nextBag.length === 0) {
        setBag([randomShape(), randomShape(), randomShape()]);
      } else {
        setBag(nextBag);
      }
    },
    [board, bag, selected, best]
  );

  const gameOver = useMemo(() => !hasAnyMove(board, bag), [board, bag]);

  useEffect(() => {
    if (gameOver) {
      if (!pro) {
        interstitialRef.current.show().catch(() => {});
      }
      Alert.alert(
        'Game Over',
        `Score: ${board.score}`,
        [
          { text: 'Restart', onPress: () => restart() },
          !pro
            ? {
                text: 'Go Ad‑Free',
                onPress: () => setShowPaywall(true),
              }
            : undefined,
          !pro
            ? {
                text: 'Get a reshuffle (Ad)',
                onPress: () => rewardedRef.current.show().catch(() => {}),
              }
            : undefined,
        ].filter(Boolean) as any
      );
    }
  }, [gameOver]);

  const restart = () => {
    setBoard(createBoard());
    setBag([randomShape(), randomShape(), randomShape()]);
    setSelected(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0B0F14' }}>
      <ScoreBar score={board.score} best={best} />
      <Board board={board} onCellPress={onCellPress} />

      <View style={{ height: 16 }} />
      <PieceBag pieces={bag} selectedIndex={selected} onSelect={setSelected} />

      <View style={{ flex: 1 }} />

      {!pro && BannerAd && (
        <BannerAd unitId={getBannerAdUnitId()} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
      )}

      <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', padding: 16 }}>
        <Pressable onPress={restart} style={{ padding: 12, backgroundColor: '#111827', borderRadius: 10 }}>
          <Text style={{ color: '#E6F1FF' }}>Restart</Text>
        </Pressable>
        {!pro && (
          <Pressable onPress={() => setShowPaywall(true)} style={{ padding: 12, backgroundColor: '#22D3EE', borderRadius: 10 }}>
            <Text style={{ color: '#0B0F14', fontWeight: '800' }}>Go Ad‑Free</Text>
          </Pressable>
        )}
      </View>

      <Modal visible={showPaywall} animationType="slide" onRequestClose={() => setShowPaywall(false)}>
        {/** Lazy import to avoid circulars */}
        {/* @ts-ignore */}
        <Paywall onClose={() => setShowPaywall(false)} onPurchased={() => { setShowPaywall(false); setPro(true); }} />
      </Modal>
    </View>
  );
}

function Paywall(props: any) {
  const PaywallScreen = require('./PaywallScreen').default;
  return <PaywallScreen {...props} />;
}

