import { t, getLocale, useLanguage } from '../lib/i18n';
import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';

import { NailSetGallery } from '../components/NailSetGallery';
import { PageHeading, PaperCard } from '../components/UI';
import { api, ApiError } from '../lib/api';
import { formatSalonTime } from '../lib/dates';
import type { AdminAppointment, AdminNailSet, AdminUser, InspirationTag, NailSet } from '../types';

export function InspirationPage() {
  useLanguage();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<AdminNailSet[]>([]);
  const [tags, setTags] = useState<InspirationTag[]>([]);
  const [clients, setClients] = useState<AdminUser[]>([]);
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [clientId, setClientId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [title, setTitle] = useState('');
  const [standalonePrice, setStandalonePrice] = useState('');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [manageItem, setManageItem] = useState<AdminNailSet | null>(null);
  const [editClientId, setEditClientId] = useState('');
  const [editAppointmentId, setEditAppointmentId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editStandalonePrice, setEditStandalonePrice] = useState('');
  const [editTagIds, setEditTagIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<AdminNailSet[]>('/api/v1/admin/nail-sets'),
      api<InspirationTag[]>('/api/v1/admin/inspiration-tags'),
      api<AdminUser[]>('/api/v1/admin/users'),
      api<AdminAppointment[]>('/api/v1/admin/appointments'),
    ])
      .then(([nextItems, nextTags, users, nextAppointments]) => {
        setItems(nextItems);
        setTags(nextTags);
        setClients(users.filter((user) => user.role === 'USER'));
        setAppointments(nextAppointments);
        const requestedAppointment = searchParams.get('appointmentId');
        const linkedAppointment = nextAppointments.find((appointment) => appointment.id === requestedAppointment && appointment.status === 'COMPLETED');
        if (linkedAppointment) {
          setClientId(linkedAppointment.customerId);
          setAppointmentId(linkedAppointment.id);
        }
      })
      .catch(() => setError("Unable to load the inspiration studio."));
  }, [searchParams]);

  const completedAppointments = useMemo(() => appointments.filter((appointment) => appointment.status === 'COMPLETED'), [appointments]);
  const clientAppointments = useMemo(() => completedAppointments.filter((appointment) => appointment.customerId === clientId), [clientId, completedAppointments]);
  const editClientAppointments = useMemo(() => completedAppointments.filter((appointment) => appointment.customerId === editClientId), [completedAppointments, editClientId]);
  const selectedAppointment = useMemo(() => appointments.find((appointment) => appointment.id === appointmentId) ?? null, [appointmentId, appointments]);
  const selectedEditAppointment = useMemo(() => appointments.find((appointment) => appointment.id === editAppointmentId) ?? null, [editAppointmentId, appointments]);
  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);

  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)), [previews]);

  function chooseAppointment(value: string) {
    setAppointmentId(value);
    if (value) setStandalonePrice('');
  }

  function chooseClient(value: string) {
    setClientId(value);
    setAppointmentId('');
  }

  function addFiles(nextFiles: FileList | File[]) {
    const images = Array.from(nextFiles).filter((file) => file.type.startsWith('image/'));
    setFiles((current) => {
      const seen = new Set(current.map((file) => `${file.name}:${file.size}:${file.lastModified}`));
      const additions = images.filter((file) => {
        const key = `${file.name}:${file.size}:${file.lastModified}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return [...current, ...additions].slice(0, 12);
    });
  }

  function removeFile(fileToRemove: File) {
    setFiles((current) => current.filter((file) => file !== fileToRemove));
  }

  function dropFiles(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDraggingFiles(false);
    addFiles(event.dataTransfer.files);
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (files.length === 0) {
      setError("Choose at least one image for this set.");
      return;
    }
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    if (title.trim()) body.append('title', title.trim());
    tagIds.forEach((tagId) => body.append('tagIds', tagId));
    if (clientId) body.append('clientId', clientId);
    if (appointmentId) body.append('appointmentId', appointmentId);
    else if (standalonePrice.trim()) body.append('standalonePrice', standalonePrice.trim());
    setUploading(true);
    setError(null);
    try {
      const created = await api<AdminNailSet>('/api/v1/admin/nail-sets', { method: 'POST', body });
      setItems((current) => [created, ...current]);
      setFiles([]);
      setClientId('');
      setAppointmentId('');
      setTitle('');
      setStandalonePrice('');
      setTagIds([]);
      setFileInputKey((current) => current + 1);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to upload this nail set.");
    } finally {
      setUploading(false);
    }
  }

  function openManage(item: NailSet) {
    const adminItem = item as AdminNailSet;
    setManageItem(adminItem);
    setEditClientId(adminItem.clientId ?? '');
    setEditAppointmentId(adminItem.appointmentId ?? '');
    setEditTitle(adminItem.title);
    setEditStandalonePrice(adminItem.priceSource === 'NAIL_SET' && adminItem.displayedPrice != null ? String(adminItem.displayedPrice) : '');
    setEditTagIds(adminItem.tags.map((tag) => tag.id));
    setError(null);
  }

  function chooseEditAppointment(value: string) {
    setEditAppointmentId(value);
    if (value) setEditStandalonePrice('');
  }

  function chooseEditClient(value: string) {
    setEditClientId(value);
    setEditAppointmentId('');
  }

  async function saveManagement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!manageItem) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await api<AdminNailSet>(`/api/v1/admin/nail-sets/${manageItem.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editTitle.trim(),
          tagIds: editTagIds,
          clientId: editClientId || null,
          appointmentId: editAppointmentId || null,
          standalonePrice: !editAppointmentId && editStandalonePrice.trim() ? Number(editStandalonePrice) : null,
        }),
      });
      setItems((current) => current.map((item) => item.id === updated.id ? updated : item));
      setManageItem(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to update this nail set.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page inspiration-page">
      <PageHeading eyebrow={""} title={t("Inspiration studio")} />
      {error && <div className="form-notice">{t(error)}</div>}
      <PaperCard className="upload-studio-card">
        <form className="upload-studio-form" onSubmit={upload}>
          <div className="upload-photo-panel">
            <label
              className={`upload-dropzone${draggingFiles ? ' is-dragging' : ''}`}
              onDragEnter={(event) => { event.preventDefault(); setDraggingFiles(true); }}
              onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDraggingFiles(false); }}
              onDrop={dropFiles}
            >
              <input key={fileInputKey} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => { addFiles(event.currentTarget.files ?? []); event.currentTarget.value = ''; }} />
              <span>{draggingFiles ? '↓' : '＋'}</span><strong>{draggingFiles ? t("Drop photos here") : t("Drag photos here or click to choose")}</strong><small>{t("JPEG, PNG, WebP or GIF · up to 12")}</small>
            </label>
            {previews.length > 0 && <div className="upload-preview-strip">{previews.map((preview, index) => <div key={`${preview.file.name}-${preview.file.size}-${preview.file.lastModified}`}><img src={preview.url} alt="" /><button type="button" onClick={() => removeFile(preview.file)} aria-label={t("Remove photo")}>×</button><span>{index === 0 ? 'cover' : index + 1}</span></div>)}</div>}
          </div>
          <div className="upload-details-panel">
            <div className="form-pair"><label>{t("Client")}<span className="optional">{t("optional")}</span><select value={clientId} onChange={(event) => chooseClient(event.target.value)}><option value="">{t("No client")}</option>{clients.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}</select></label><label>{t("Completed appointment")}<span className="optional">{t("optional")}</span><select value={appointmentId} onChange={(event) => chooseAppointment(event.target.value)} disabled={!clientId}><option value="">{clientId ? t("No appointment") : t("Select a client first")}</option>{clientAppointments.map((appointment) => { const start = new Date(appointment.startAt); return <option value={appointment.id} key={appointment.id}>{appointment.serviceName} · {new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Vancouver' }).format(start)} {formatSalonTime(start)}</option>; })}</select></label></div>
            <label>{t("Set title")}<span className="optional">{t("optional")}</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} /></label>
            {selectedAppointment ? (
              <div className="link-behavior-note"><strong>{t("Final price")}: </strong>{selectedAppointment.finalPrice == null ? t("Not recorded") : `$${Number(selectedAppointment.finalPrice).toFixed(2)}`}<br /><small>{t("This price comes from the completed appointment and cannot be changed here.")}</small></div>
            ) : (
              <label>{t("Price (CAD)")}<span className="optional">{t("optional")}</span><div className="money-input"><span>$</span><input type="number" min="0" max="99999999.99" step="0.01" inputMode="decimal" value={standalonePrice} onChange={(event) => setStandalonePrice(event.target.value)} placeholder="0.00" /></div></label>
            )}
            <fieldset className="tag-picker"><legend>{t("Tags")}<span className="optional">{t("optional")}</span></legend><div>{tags.filter((tag) => tag.active).map((tag) => <button type="button" className={tagIds.includes(tag.id) ? 'selected' : ''} onClick={() => setTagIds((current) => current.includes(tag.id) ? current.filter((id) => id !== tag.id) : current.length < 8 ? [...current, tag.id] : current)} key={tag.id}>#{tag.name}</button>)}</div>{tags.filter((tag) => tag.active).length === 0 && <small>{t("Create tags in Management first.")}</small>}</fieldset>
            <button className="primary-button upload-submit" disabled={uploading}>{uploading ? t("Uploading set…") : t("Publish {count} photos", { count: files.length })}</button>
          </div>
        </form>
      </PaperCard>
      <div className="inspiration-section-heading"><div><p className="eyebrow">{t("THE LIBRARY")}</p><h2>{t("Published sets")}</h2></div><span>{t("Click any cover to browse the full set")}</span></div>
      <NailSetGallery items={items} onManage={openManage} />
      {manageItem && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setManageItem(null); }}><PaperCard className="manage-set-modal"><button className="modal-close" onClick={() => setManageItem(null)} aria-label={t("Close")}>×</button><p className="eyebrow">{t("MANAGE NAIL SET")}</p><h2>{t("Edit details and history link")}</h2><form onSubmit={saveManagement}><label>{t("Set title")}<input value={editTitle} onChange={(event) => setEditTitle(event.target.value)} maxLength={200} required /></label><fieldset className="tag-picker"><legend>{t("Tags")}<span className="optional">{t("optional")}</span></legend><div>{tags.filter((tag) => tag.active || editTagIds.includes(tag.id)).map((tag) => <button type="button" className={editTagIds.includes(tag.id) ? 'selected' : ''} onClick={() => setEditTagIds((current) => current.includes(tag.id) ? current.filter((id) => id !== tag.id) : current.length < 8 ? [...current, tag.id] : current)} key={tag.id}>#{tag.name}{!tag.active ? ` · ${t("archived")}` : ''}</button>)}</div></fieldset><div className="form-pair"><label>{t("Client")}<span className="optional">{t("optional")}</span><select value={editClientId} onChange={(event) => chooseEditClient(event.target.value)}><option value="">{t("No client")}</option>{clients.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}</select></label><label>{t("Completed appointment")}<span className="optional">{t("optional")}</span><select value={editAppointmentId} onChange={(event) => chooseEditAppointment(event.target.value)} disabled={!editClientId}><option value="">{editClientId ? t("No appointment") : t("Select a client first")}</option>{editClientAppointments.map((appointment) => { const start = new Date(appointment.startAt); return <option value={appointment.id} key={appointment.id}>{appointment.serviceName} · {new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Vancouver' }).format(start)}</option>; })}</select></label></div>{selectedEditAppointment ? <div className="link-behavior-note"><strong>{t("Final price")}: </strong>{selectedEditAppointment.finalPrice == null ? t("Not recorded") : `$${Number(selectedEditAppointment.finalPrice).toFixed(2)}`}<br /><small>{t("This price comes from the completed appointment and cannot be changed here.")}</small></div> : <label>{t("Price (CAD)")}<span className="optional">{t("optional")}</span><div className="money-input"><span>$</span><input type="number" min="0" max="99999999.99" step="0.01" inputMode="decimal" value={editStandalonePrice} onChange={(event) => setEditStandalonePrice(event.target.value)} placeholder="0.00" /></div></label>}<button className="primary-button" disabled={saving}>{saving ? t("Saving…") : t("Save nail set")}</button></form></PaperCard></div>}
    </div>
  );
}
