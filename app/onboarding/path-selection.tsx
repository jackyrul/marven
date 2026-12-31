import { useRouter, type Href } from 'expo-router';
import { View } from 'react-native';

import type { IconName } from '@/components/iconPaths';
import { Heading, LinkRow, Screen, useGoBack } from '@/components/ui';
import { methodHref } from '@/lib/guide';
import { t } from '@/lib/i18n';

/** Each answer opens a real practice: the first result comes before any explanation. */
const paths = (): { icon: IconName; title: string; note: string; href: string }[] => [
  { icon: 'heart', title: t('I feel bad right now'), note: t('Let’s release it first. About 3 minutes'), href: '/flow/emotional-support' },
  { icon: 'star', title: t('I know what I want'), note: t('Shape it, and find what stands in the way'), href: methodHref('conscious-creation') },
  { icon: 'search', title: t('I don’t know what I want'), note: t('Six questions to hear your own desire'), href: methodHref('desire-clarity') },
];

export default function PathSelectionScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  return (
    <Screen onBack={goBack}>
      <Heading title={t('Where are you today?')} />
      <View style={{ gap: 12 }}>
        {paths().map((path) => (
          <LinkRow key={path.href} icon={path.icon} title={path.title} note={path.note} onPress={() => router.push(path.href as Href)} />
        ))}
      </View>
    </Screen>
  );
}
