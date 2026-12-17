import React, { useState } from 'react';
import { Text, TextInput } from 'react-native';

import FormSheet, { Field, inputClassName } from '@/components/ui/FormSheet';
import { ChipPicker, confirmDelete } from '@/components/standorte/shared';
import { useLanguage } from '@/contexts/translation/LanguageContext';
import { useThemeColors } from '@/theme/colors';
import { apiErrorMessage } from '@/lib/apiErrorMessage';
import { clubLinkErrorKey, LINK_CATEGORIES, LINK_VISIBILITIES, type ClubLink, type LinkCategory, type LinkVisibility } from '@/lib/clubLinks';
import type { ClubLinkInput } from '@/hooks/useClubLinks';

interface Props {
  link?: ClubLink | null;
  onClose: () => void;
  onCreate: (input: ClubLinkInput & { title: string; url: string }) => Promise<void>;
  onUpdate: (linkId: string, input: ClubLinkInput) => Promise<void>;
  onDelete: (linkId: string) => Promise<void>;
}

/**
 * Create/edit sheet for a club-wide link. The address is sent as typed (trimmed): the server normalises a bare
 * domain to https:// and keeps mailto:/tel: (the location-link `withScheme` helper would break those two).
 */
export default function ClubLinkForm({ link, onClose, onCreate, onUpdate, onDelete }: Props) {
  const { t } = useLanguage();
  const themeColors = useThemeColors();
  const [title, setTitle] = useState(link?.title ?? '');
  const [url, setUrl] = useState(link?.url ?? '');
  const [category, setCategory] = useState<LinkCategory>(link?.category ?? 'other');
  // Default for a new link is the narrower "Mitglieder" so nothing becomes public by accident.
  const [visibility, setVisibility] = useState<LinkVisibility>(link?.visibility ?? 'mitglied');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setSaving(true);
    setError(null);
    try {
      await action();
      onClose();
    } catch (err) {
      const key = clubLinkErrorKey(err);
      setError(key ? t(key) : apiErrorMessage(err, t));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = () => {
    const input = { title: title.trim(), url: url.trim(), category, visibility };
    void run(() => (link ? onUpdate(link.id, input) : onCreate(input)));
  };

  const handleDelete = () => {
    if (!link) return;
    confirmDelete(t('verein.links.delete-confirm'), t('verein.links.delete-confirm.message'), { cancel: t('ui.cancel'), confirm: t('ui.delete') }, () => void run(() => onDelete(link.id)));
  };

  return (
    <FormSheet
      visible
      title={t(link ? 'verein.links.edit' : 'verein.links.add')}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitDisabled={!title.trim() || !url.trim()}
      saving={saving}
      onDelete={link ? handleDelete : undefined}
      error={error}
    >
      <Field label={t('verein.links.field.title')}>
        <TextInput className={inputClassName} value={title} onChangeText={setTitle} maxLength={80} placeholderTextColor={themeColors.mutedForeground} accessibilityLabel={t('verein.links.field.title')} />
      </Field>
      <Field label={t('verein.links.field.url')}>
        <TextInput
          className={inputClassName}
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder={t('verein.links.field.url.placeholder')}
          placeholderTextColor={themeColors.mutedForeground}
          accessibilityLabel={t('verein.links.field.url')}
        />
      </Field>
      <Field label={t('verein.links.field.category')}>
        <ChipPicker options={LINK_CATEGORIES.map((c) => ({ value: c, label: t(`verein.links.category.${c}`) }))} value={category} onChange={setCategory} />
      </Field>
      <Field label={t('verein.links.field.visibility')}>
        <ChipPicker options={LINK_VISIBILITIES.map((v) => ({ value: v, label: t(`verein.links.visibility.${v}`) }))} value={visibility} onChange={setVisibility} />
      </Field>
      <Text className="text-muted-foreground dark:text-muted-foreground-dark text-[13px] leading-[18px] mb-3">{t('verein.links.visibility.note')}</Text>
    </FormSheet>
  );
}
