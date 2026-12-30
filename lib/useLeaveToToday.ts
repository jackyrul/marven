import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

import { useAppState, type OnboardingPath } from '@/state/AppState';

/**
 * Ends a flow on Today. The first flow a person finishes also completes onboarding; the tabs only
 * become reachable once that is saved, hence the effect.
 */
export function useLeaveToToday() {
  const router = useRouter();
  const { onboarding, completeOnboarding } = useAppState();
  const leaving = useRef(false);

  useEffect(() => {
    if (leaving.current && onboarding.completed) {
      leaving.current = false;
      router.dismissTo('/today');
    }
  }, [onboarding.completed, router]);

  return useCallback(
    (path?: OnboardingPath) => {
      if (onboarding.completed) {
        router.dismissTo('/today');
        return;
      }
      leaving.current = true;
      completeOnboarding(path);
    },
    [onboarding.completed, completeOnboarding, router]
  );
}
