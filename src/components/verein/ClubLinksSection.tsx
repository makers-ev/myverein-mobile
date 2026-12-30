import React, { useState } from 'react';
import { Alert, Linking, Text, TouchableOpacity, View } from 'react-native';
import { useClubReadOnly } from '@/hooks/useClubReadOnly';
import { ChevronDown, ChevronUp, Cloud, Globe, Link2, MessageCircle, Share2, ShoppingBag, Video, type LucideIcon } from 'lucide-react-native';

import ListRow from '@/components/ui/ListRow';
import ListSection from '@/components/ui/ListSection';
import Skeleton from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import Surface from '@/components/ui/Surface';
import { IconButton } from '@/components/standorte/shared';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { useThemeColors } from '@/theme/colors';
import { useClubLinks } from '@/hooks/useClubLinks';
import { useOwnMembership } from '@/hooks/useOwnMembership';
import { apiErrorMessage } from '@/lib/apiErrorMessage';
import { linkSubtitle, moveId, type ClubLink, type LinkCategory } from '@/lib/clubLinks';
import { isSafeLinkUrl } from '@/lib/safeLinkUrl';
import ClubLinkForm from './ClubLinkForm';

// Neutral symbols per category, deliberately no brand logos.
const CATEGORY_ICONS: Record<LinkCategory, LucideIcon> = {
  cloud: Cloud,
  social: Share2,
  website: Globe,
  chat: MessageCircle,
  shop: ShoppingBag,
  video: Video,
  other: Link2,
};

function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View className="flex-row items-center justify-between mb-2 px-1" style={{ minHeight: 24 }}>
      <Text accessibilityRole="header" className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium">
        {title}
      </Text>
      {action}
    </View>
  );
}

function MoveButton({ direction, label, disabled: disabledProp, onPress }: { direction: 'up' | 'down'; label: string; disabled: boolean; onPress: () => void }) {
  const ro = useClubReadOnly();
  const disabled = disabledProp || ro.readOnly;
  const colors = useThemeColors();
  const Icon = direction === 'up' ? ChevronUp : ChevronDown;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={ro.hint ?? undefined}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="items-center justify-center"
      style={{ width: 44, height: 44, opacity: disabled ? 0.35 : 1 }}
    >
      <Icon size={20} color={colors.foreground} />
    </TouchableOpacity>
  );
}

/**
 * Club-wide links (cloud, social media, website ...) in Vereinsinfo. Everybody who may see a link can open it; with
 * `club_info:write` the section also adds, edits, deletes and re-orders (up/down, no drag and drop). Nothing is stored
 * on the device: the links are loaded fresh and are deliberately not part of the offline cache.
 */
export default function ClubLinksSection({ clubId }: { clubId: string }) {
  const { t } = useLanguage();
  const { can } = useOwnMembership(clubId);
  const canWrite = can('club_info:write');
  const { links, loading, error, reload, create, update, remove, reorder } = useClubLinks(clubId);
  const [sheet, setSheet] = useState<{ link?: ClubLink } | null>(null);
  const [moving, setMoving] = useState(false);

  const open = async (url: string) => {
    if (!isSafeLinkUrl(url)) {
      Alert.alert(t('verein.links.open-error.title'), t('verein.links.open-error'));
      return;
    }
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('verein.links.open-error.title'), t('verein.links.open-error'));
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    if (!links || moving) return;
    const ids = moveId(links.map((l) => l.id), index, direction);
    if (!ids) return;
    setMoving(true);
    try {
      await reorder(ids);
    } catch (err) {
      Alert.alert(t('verein.links.reorder-error.title'), apiErrorMessage(err, t));
    } finally {
      setMoving(false);
    }
  };

  const title = t('verein.links.title');

  if (!links) {
    if (loading) {
      return (
        <View className="mb-6">
          <SectionHeader title={title} />
          <Skeleton shape="rows" lines={2} />
        </View>
      );
    }
    if (error) {
      return (
        <View className="mb-6">
          <SectionHeader title={title} />
          <Surface className="p-4" style={{ gap: 8 }}>
            <Text className="text-destructive dark:text-destructive-dark text-[15px] leading-[22px]">{t('verein.links.load-error')}</Text>
            <Button variant="secondary" size="M" label={t('verein.links.retry')} onPress={() => void reload()} />
          </Surface>
        </View>
      );
    }
    return null;
  }

  if (links.length === 0 && !canWrite) return null;

  return (
    <View className="mb-6">
      <SectionHeader title={title} action={canWrite ? <IconButton kind="add" label={t('verein.links.add')} onPress={() => setSheet({})} /> : undefined} />
      <ListSection inset={60}>
        {links.length === 0 ? (
          <ListRow key="none" title={t('verein.links.empty')} />
        ) : (
          links.map((link, index) => {
            const safe = isSafeLinkUrl(link.url);
            return (
              <View key={link.id}>
                <ListRow
                  icon={CATEGORY_ICONS[link.category]}
                  title={link.title}
                  hint={linkSubtitle(link.url)}
                  noChevron
                  onPress={safe ? () => void open(link.url) : undefined}
                  accessibilityHint={safe ? t('verein.links.open-hint', { title: link.title }) : undefined}
                />
                {canWrite ? (
                  <View className="flex-row items-center justify-end px-2" style={{ gap: 4, marginTop: -4, paddingBottom: 4 }}>
                    <MoveButton direction="up" label={t('verein.links.move-up', { title: link.title })} disabled={moving || index === 0} onPress={() => void move(index, -1)} />
                    <MoveButton direction="down" label={t('verein.links.move-down', { title: link.title })} disabled={moving || index === links.length - 1} onPress={() => void move(index, 1)} />
                    <IconButton kind="edit" label={t('verein.links.edit.item', { title: link.title })} onPress={() => setSheet({ link })} />
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ListSection>
      {sheet ? <ClubLinkForm link={sheet.link} onClose={() => setSheet(null)} onCreate={create} onUpdate={update} onDelete={remove} /> : null}
    </View>
  );
}
