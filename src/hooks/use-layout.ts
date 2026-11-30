import { useWindowDimensions } from 'react-native';

/** From this width (PC, tablet in landscape) the app uses a sidebar and two-pane screens. */
export const WIDE_MIN = 960;
/** From this width the sidebar shows labels; below it is a narrow icon rail. */
export const SIDEBAR_FULL_MIN = 1200;

export function useIsWide(): boolean {
  return useWindowDimensions().width >= WIDE_MIN;
}

export function useSidebarFull(): boolean {
  return useWindowDimensions().width >= SIDEBAR_FULL_MIN;
}
