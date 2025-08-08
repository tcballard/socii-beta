import React from 'react';
import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

type AdsModule = typeof import('react-native-google-mobile-ads');
let Ads: AdsModule | null = null;
try {
  if (!isExpoGo) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Ads = require('react-native-google-mobile-ads');
  }
} catch {
  Ads = null;
}

export function initializeAds() {
  try {
    if (Ads) {
      Ads.default().initialize();
    }
  } catch {}
}

export function getBannerAdUnitId() {
  const showTest = !!Constants.expoConfig?.extra?.SHOW_TEST_ADS;
  return showTest ? (Ads ? Ads.TestIds.BANNER : 'TEST_BANNER') : 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
}

export function getInterstitialAdUnitId() {
  const showTest = !!Constants.expoConfig?.extra?.SHOW_TEST_ADS;
  return showTest ? (Ads ? Ads.TestIds.INTERSTITIAL : 'TEST_INTERSTITIAL') : 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
}

export function getRewardedAdUnitId() {
  const showTest = !!Constants.expoConfig?.extra?.SHOW_TEST_ADS;
  return showTest ? (Ads ? Ads.TestIds.REWARDED : 'TEST_REWARDED') : 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
}

export const createInterstitial = () => {
  if (Ads) return Ads.InterstitialAd.createForAdRequest(getInterstitialAdUnitId());
  // fallback stub
  return {
    addAdEventListener: () => () => {},
    load: () => {},
    show: async () => {},
  } as any;
};

export const createRewarded = () => {
  if (Ads) return Ads.RewardedAd.createForAdRequest(getRewardedAdUnitId());
  return {
    addAdEventListener: () => () => {},
    load: () => {},
    show: async () => {},
  } as any;
};

export const BannerAd: any = Ads ? Ads.BannerAd : (() => null);
export const BannerAdSize: any = Ads ? Ads.BannerAdSize : { ANCHORED_ADAPTIVE_BANNER: 'ANCHORED_ADAPTIVE_BANNER' };
export const AdEventType: any = Ads ? Ads.AdEventType : { CLOSED: 'closed' };
export const RewardedAdEventType: any = Ads ? Ads.RewardedAdEventType : { EARNED_REWARD: 'reward' };

