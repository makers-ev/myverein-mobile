import React, { useCallback, useState } from 'react';
import { BackHandler, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useActiveClub } from '@/clubs/ActiveClubProvider';
import { FolderOpen } from 'lucide-react-native';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import ArchiveBrowser from '@/components/documents/ArchiveBrowser';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import DocsLink from '@/components/ui/DocsLink';
import { DOCS_PATHS } from '@/lib/docsUrl';

/**
 * "Archiv" (Wave 13 M8), read-only: folders and documents of the active club the member may read, search, download.
 * Reached from Verein > Vereinsinfo; the entry only shows when `GET /documents/folders` offers a folder or root level.
 * Android back first walks up the folder tree. Uploading and managing stay on the website.
 */
export default function ArchivScreen() {
  const { t } = useLanguage();
  const { activeClub, loading } = useActiveClub();
  const clubId = activeClub?.clubId ?? null;
  // The folder belongs to a club: a club switch must not carry the id over (the browser is keyed by club too).
  const [state, setState] = useState<{ clubId: string | null; folderId: string | null }>({ clubId: null, folderId: null });
  const folderId = state.clubId === clubId ? state.folderId : null;
  const setFolder = useCallback((id: string | null) => setState({ clubId, folderId: id }), [clubId]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!folderId) return false;
        setFolder(null);
        return true;
      });
      return () => sub.remove();
    }, [folderId, setFolder]),
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 120 }}>
        {/* The stack header names the screen (no second large title). */}
        {activeClub?.clubName ? <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] font-medium mb-4 px-1">{activeClub.clubName}</Text> : <View className="mb-4" />}
        {clubId ? <DocsLink path={DOCS_PATHS.archive} /> : null}
        {loading ? (
          <Skeleton shape="rows" lines={4} />
        ) : !clubId ? (
          <EmptyState icon={FolderOpen} title={t('archive.no-club')} />
        ) : (
          <ArchiveBrowser key={clubId} clubId={clubId} folderId={folderId} onFolderChange={setFolder} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
