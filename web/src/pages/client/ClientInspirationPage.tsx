import { t, useLanguage } from '../../lib/i18n';
import { useEffect, useMemo, useState } from 'react';

import { NailSetGallery } from '../../components/NailSetGallery';
import { PageHeading } from '../../components/UI';
import { api } from '../../lib/api';
import type { NailSet } from '../../types';

export function ClientInspirationPage() {
  useLanguage();
  const [items, setItems] = useState<NailSet[]>([]);
  const [selectedTagId, setSelectedTagId] = useState('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<NailSet[]>('/api/v1/inspiration')
      .then(setItems)
      .catch(() => setError("Unable to load inspiration right now."));
  }, []);

  async function toggleFavorite(item: NailSet) {
    const method = item.favorited ? 'DELETE' : 'POST';
    try {
      const updated = await api<NailSet>(`/api/v1/inspiration/${item.id}/favorite`, { method });
      setItems((current) => current.map((candidate) => candidate.id === updated.id ? updated : candidate));
    } catch {
      setError("Unable to update your saved inspiration.");
    }
  }

  const tags = useMemo(() => {
    const byId = new Map(items.flatMap((item) => item.tags).map((tag) => [tag.id, tag]));
    return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);
  const filteredItems = selectedTagId === 'all'
    ? items
    : selectedTagId === 'saved'
      ? items.filter((item) => item.favorited)
      : items.filter((item) => item.tags.some((tag) => tag.id === selectedTagId));

  return (
    <div className="client-page inspiration-page">
      <PageHeading eyebrow={t("FIND YOUR NEXT LOOK")} title={t("Inspiration")} />
      <div className="client-inspiration-intro"><span>✿</span><p>{t("Browse full nail sets and save the ones you want to remember.")}</p></div>
      {error && <div className="form-notice">{t(error)}</div>}
      <div className="inspiration-tag-filters"><button className={selectedTagId === 'all' ? 'selected' : ''} onClick={() => setSelectedTagId('all')}>{t("All")}</button><button className={selectedTagId === 'saved' ? 'selected' : ''} onClick={() => setSelectedTagId('saved')}>♡ {t("Saved")}</button>{tags.map((tag) => <button className={selectedTagId === tag.id ? 'selected' : ''} onClick={() => setSelectedTagId(tag.id)} key={tag.id}>#{tag.name}</button>)}</div>
      <NailSetGallery items={filteredItems} onFavorite={(item) => void toggleFavorite(item)} emptyMessage={selectedTagId === 'saved' ? t("No saved inspiration yet.") : undefined} />
    </div>
  );
}
