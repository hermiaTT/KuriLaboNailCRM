import { t, useLanguage } from '../lib/i18n';
import { useEffect, useState, type FormEvent } from 'react';

import { EmptyState, PageHeading, PaperCard, StatusBadge } from '../components/UI';
import { api, ApiError } from '../lib/api';
import type { InspirationTag, ServiceDefinition } from '../types';

export function ServicesPage() {
  useLanguage();
  const [services, setServices] = useState<ServiceDefinition[]>([]);
  const [tags, setTags] = useState<InspirationTag[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ServiceDefinition | null>(null);
  const [tagName, setTagName] = useState('');
  const [editingTag, setEditingTag] = useState<InspirationTag | null>(null);
  const [savingTag, setSavingTag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const durationOptions = Array.from({ length: 10 }, (_, index) => (index + 1) * 30);
  const durationLabel = (minutes: number) => minutes < 60 ? t("{count} min", { count: minutes }) : t("{count} hr", { count: minutes / 60 });

  function load() {
    Promise.all([api<ServiceDefinition[]>('/api/v1/admin/services'), api<InspirationTag[]>('/api/v1/admin/inspiration-tags')])
      .then(([nextServices, nextTags]) => { setServices(nextServices); setTags(nextTags); })
      .catch(() => setError("Unable to load management settings."));
  }
  useEffect(load, []);

  function toggleServiceForm() {
    if (showForm) {
      setShowForm(false);
      setEditing(null);
      return;
    }
    setEditing(null);
    setShowForm(true);
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      await api(editing ? `/api/v1/admin/services/${editing.id}` : '/api/v1/admin/services', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ name: String(data.get('name')), description: String(data.get('description') || ''), durationMinutes: Number(data.get('duration')), price: Number(data.get('price')), displayOrder: editing?.displayOrder ?? services.length + 1, active: data.get('active') === 'on' }) });
      setShowForm(false); setEditing(null); load();
    } catch { setError("Unable to save this service. Duration must be 30 minutes to 5 hours."); }
  }

  async function saveTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tagName.trim()) return;
    setSavingTag(true); setError(null);
    try {
      const saved = await api<InspirationTag>(editingTag ? `/api/v1/admin/inspiration-tags/${editingTag.id}` : '/api/v1/admin/inspiration-tags', { method: editingTag ? 'PUT' : 'POST', body: JSON.stringify({ name: tagName.trim(), active: editingTag?.active ?? true }) });
      setTags((current) => editingTag ? current.map((tag) => tag.id === saved.id ? saved : tag) : [...current, saved].sort((a, b) => a.name.localeCompare(b.name)));
      setTagName(''); setEditingTag(null);
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Unable to save this tag."); }
    finally { setSavingTag(false); }
  }

  async function toggleTag(tag: InspirationTag) {
    setError(null);
    try {
      const updated = await api<InspirationTag>(`/api/v1/admin/inspiration-tags/${tag.id}`, { method: 'PUT', body: JSON.stringify({ name: tag.name, active: !tag.active }) });
      setTags((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Unable to update this tag."); }
  }

  return <div className="page management-page">
    <PageHeading eyebrow={t("STUDIO SETTINGS")} title={t("Management")} />
    {error && <div className="form-notice">{t(error)}</div>}
    <section className="management-section">
      <div className="management-heading"><div><p className="eyebrow">{t("SERVICE MENU")}</p><h2>{t("Treatments")}</h2></div><button className={showForm ? "secondary-button compact" : "primary-button compact"} aria-expanded={showForm} onClick={toggleServiceForm}>{showForm ? t("Close") : t("+ Add service")}</button></div>
      {showForm && <PaperCard className="service-form"><form key={editing?.id ?? 'new'} onSubmit={saveService}><label>{t("Name")}<input name="name" defaultValue={editing?.name} placeholder={t("Gel manicure")} maxLength={120} required /></label><label>{t("Duration")}<select name="duration" defaultValue={editing?.durationMinutes ?? 60}>{durationOptions.map((minutes) => <option value={minutes} key={minutes}>{durationLabel(minutes)}</option>)}</select></label><label>{t("Price (CAD)")}<input name="price" type="number" min="0" step="0.01" defaultValue={editing?.price ?? 0} required /></label><label className="wide">{t("Description")}<input name="description" defaultValue={editing?.description ?? ''} placeholder={t("A short description for clients")} /></label><label className="check-label"><input name="active" type="checkbox" defaultChecked={editing?.active ?? true} /><span><strong>{t("Available to clients")}</strong><small>{t("Inactive services remain in appointment history.")}</small></span></label><button className="primary-button">{editing ? t("Save changes") : t("Save service")}</button></form></PaperCard>}
      <div className="service-grid">{services.length === 0 ? <PaperCard><EmptyState>{t("No services yet.")}</EmptyState></PaperCard> : services.map((service, index) => <PaperCard className={`service-card tilt-${index % 2}`} key={service.id}><div className="service-top"><span className="service-number">0{index + 1}</span><StatusBadge status={service.active ? 'active' : 'disabled'} /></div><h2>{service.name}</h2><p>{service.description || t("A Kuri Labo studio service.")}</p><div className="service-meta"><strong>{durationLabel(service.durationMinutes)}</strong><span>${Number(service.price).toFixed(2)}</span></div><button className="manage-set-button" onClick={() => { setEditing(service); setShowForm(true); }}>{t("Edit service")}</button></PaperCard>)}</div>
    </section>
    <section className="management-section tag-management-section">
      <div className="management-heading"><div><p className="eyebrow">{t("INSPIRATION")}</p><h2>{t("Tag management")}</h2><span>{t("Create reusable tags for inspiration sets.")}</span></div></div>
      <PaperCard className="tag-manager-card">
        <form className="tag-create-form" onSubmit={saveTag}><label>{editingTag ? t("Rename tag") : t("New tag")}<input value={tagName} onChange={(event) => setTagName(event.target.value)} maxLength={60} placeholder={t("Chrome, French, floral…")} required /></label><button className="primary-button compact" disabled={savingTag}>{savingTag ? t("Saving…") : editingTag ? t("Save changes") : t("+ Add tag")}</button>{editingTag && <button className="secondary-button compact" type="button" onClick={() => { setEditingTag(null); setTagName(''); }}>{t("Cancel")}</button>}</form>
        <div className="tag-management-list">{tags.map((tag) => <article className={!tag.active ? 'archived' : ''} key={tag.id}><div><strong>#{tag.name}</strong><small>{t("Used by {count} sets", { count: tag.usageCount })}{!tag.active ? ` · ${t("archived")}` : ''}</small></div><div><button className="manage-set-button" onClick={() => { setEditingTag(tag); setTagName(tag.name); }}>{t("Rename")}</button><button className="manage-set-button" onClick={() => void toggleTag(tag)}>{tag.active ? t("Archive") : t("Restore")}</button></div></article>)}</div>
        {tags.length === 0 && <EmptyState>{t("No tags yet.")}</EmptyState>}
      </PaperCard>
    </section>
  </div>;
}
