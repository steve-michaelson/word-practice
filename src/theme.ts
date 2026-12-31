import { useColorScheme } from 'react-native';

const light = {
  bg: '#EDF2EF', card: '#FFFFFF', ink: '#14302A', soft: '#54706A', line: '#D3DEDA',
  accent: '#0E6A5B', onAccent: '#FFFFFF', tile: '#F3DCA6', tileEdge: '#D8B76C', tileInk: '#2B2416',
  bad: '#B23A24', badBg: '#F8E3DE', good: '#0E6A5B', goodBg: '#DCEEE8',
};
const dark: typeof light = {
  bg: '#0E1C19', card: '#182B27', ink: '#EAF3F0', soft: '#9DB7B0', line: '#2A423C',
  accent: '#5CC7B0', onAccent: '#08211C', tile: '#E9CF95', tileEdge: '#B4934B', tileInk: '#2B2416',
  bad: '#F0907C', badBg: '#40221C', good: '#5CC7B0', goodBg: '#173B33',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const themes = { light, dark };
