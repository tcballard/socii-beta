import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getNumber(key: string, fallback = 0) {
  const v = await AsyncStorage.getItem(key);
  if (v === null) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export async function setNumber(key: string, value: number) {
  await AsyncStorage.setItem(key, String(value));
}


