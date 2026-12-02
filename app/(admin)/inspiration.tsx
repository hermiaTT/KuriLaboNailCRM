import { t, getLocale, useLanguage } from '../../shared/i18n';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Doodle, EyebrowTitle, Field, HandButton, HandChip, HandRect, NailCardModal, Screen, ScreenHeader } from '../../components/ui';
import { colors, fonts, radius, spacing } from '../../constants/theme';
import { api, ApiError, mediaUrl } from '../../lib/api';
import type { AdminAppointment, AdminNailSet, AdminUser, InspirationTag } from '../../types/api';

export default function AdminGalleryScreen() {
  useLanguage();
  const router = useRouter();
  const [items, setItems] = useState<AdminNailSet[]>([]);
  const [tags, setTags] = useState<InspirationTag[]>([]);
  const [clients, setClients] = useState<AdminUser[]>([]);
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<AdminNailSet | null>(null);
  const [editing, setEditing] = useState<AdminNailSet | null>(null);
  const [title, setTitle] = useState('');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [clientId, setClientId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [standalonePrice, setStandalonePrice] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completedClientAppointments = useMemo(() => appointments.filter((item) => item.status === 'COMPLETED' && item.customerId === clientId), [appointments, clientId]);
  const selectedAppointment = useMemo(() => appointments.find((item) => item.id === appointmentId) ?? null, [appointmentId, appointments]);
  const load = useCallback(() => { setLoading(true); Promise.all([api<AdminNailSet[]>('/api/v1/admin/nail-sets'), api<AdminUser[]>('/api/v1/admin/users'), api<AdminAppointment[]>('/api/v1/admin/appointments'), api<InspirationTag[]>('/api/v1/admin/inspiration-tags')]).then(([sets, users, visits, nextTags]) => { setItems(sets); setClients(users.filter((item) => item.role === 'USER')); setAppointments(visits); setTags(nextTags); }).catch(() => setError("Unable to load the inspiration studio.")).finally(() => setLoading(false)); }, []);
  useFocusEffect(load);
  function openEdit(item: AdminNailSet) { setEditing(item); setTitle(item.title); setTagIds(item.tags.map((tag) => tag.id)); setClientId(item.clientId ?? ''); setAppointmentId(item.appointmentId ?? ''); setStandalonePrice(item.priceSource === 'NAIL_SET' && item.displayedPrice != null ? String(item.displayedPrice) : ''); setError(null); }
  async function save() { if (!editing || !title.trim()) return; setSaving(true); setError(null); try { const updated = await api<AdminNailSet>(`/api/v1/admin/nail-sets/${editing.id}`, { method: 'PUT', body: JSON.stringify({ title: title.trim(), tagIds, clientId: clientId || null, appointmentId: appointmentId || null, standalonePrice: !appointmentId && standalonePrice.trim() ? Number(standalonePrice) : null }) }); setItems((current) => current.map((item) => item.id === updated.id ? updated : item)); setEditing(null); } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Unable to update this nail set."); } finally { setSaving(false); } }
  const left = items.filter((_, index) => index % 2 === 0);
  const right = items.filter((_, index) => index % 2 === 1);
  return <Screen><ScreenHeader /><EyebrowTitle eyebrow={t("admin · gallery")} title={t("Uploads")} trailing={<Doodle kind="flower" size={22} color={colors.lilac} />} />
    <View style={styles.row}><HandRect padding={14} radius={radius.lg} fill={colors.blueSoft} stroke={colors.blueInk}><View style={styles.cta}><View><Text style={styles.ctaTitle}>{t("Inspiration library")}</Text><Text style={styles.meta}>{items.length} {t("nail sets")}</Text></View><HandButton size="sm" color={colors.blueInk} onPress={() => router.push('/(admin)/upload')}>{t("+ Upload")}</HandButton></View></HandRect></View>
    {error && !editing && <Text style={styles.error}>{t(error)}</Text>}
    {loading ? <ActivityIndicator color={colors.pinkInk} style={{ marginTop: 40 }} /> : <View style={styles.masonry}>{[left, right].map((column, ci) => <View key={ci} style={[styles.column, ci === 1 && { marginTop: 20 }]}>{column.map((item) => <Pressable key={item.id} onPress={() => setViewing(item)}><HandRect padding={0} radius={radius.md} style={{ overflow: 'hidden' }}>{item.images[0] ? <Image source={{ uri: mediaUrl(item.images[0].url) }} style={styles.image} /> : <View style={styles.image} />}<View style={styles.cardMeta}><Text style={styles.title} numberOfLines={1}>{item.title}</Text><Text style={styles.meta}>{item.images.length} {t("photo")}{getLocale() === 'en-US' && item.images.length !== 1 ? 's' : ''}{item.clientId ? t(" · client") : t(" · gallery")}</Text><Pressable onPress={() => openEdit(item)}><Text style={styles.manage}>{t("manage set")}</Text></Pressable></View></HandRect></Pressable>)}</View>)}</View>}
    <NailCardModal visible={Boolean(viewing)} onClose={() => setViewing(null)} images={(viewing?.images ?? []).map((image) => ({ id: image.id, image_url: mediaUrl(image.url) }))} />
    <Modal transparent visible={Boolean(editing)} animationType="fade" onRequestClose={() => setEditing(null)}>
      <Pressable style={styles.backdrop} onPress={() => setEditing(null)}><Pressable style={styles.modal} onPress={() => undefined}><HandRect padding={20} radius={radius.xl}>
        <Text style={styles.modalTitle}>{t("Manage nail set")}</Text><Text style={styles.modalText}>{t("Choose a client first, then optionally link one of their completed appointments.")}</Text>
        <ScrollView style={styles.form} contentContainerStyle={styles.formContent}><Field placeholder={t("Set title")} value={title} onChangeText={setTitle} />
          <Text style={styles.label}>{t("Tags · optional")}</Text><View style={styles.chips}>{tags.filter((tag) => tag.active || tagIds.includes(tag.id)).map((tag) => <HandChip key={tag.id} active={tagIds.includes(tag.id)} onPress={() => setTagIds((current) => current.includes(tag.id) ? current.filter((id) => id !== tag.id) : current.length < 8 ? [...current, tag.id] : current)}>#{tag.name}</HandChip>)}</View>
          <Text style={styles.label}>{t("Client · optional")}</Text><View style={styles.chips}><HandChip active={!clientId} onPress={() => { setClientId(''); setAppointmentId(''); }}>{t("No client")}</HandChip>{clients.map((client) => <HandChip key={client.id} active={clientId === client.id} onPress={() => { setClientId(client.id); setAppointmentId(''); }}>{client.name}</HandChip>)}</View>
          <Text style={styles.label}>{t("Completed appointment · optional")}</Text>{!clientId ? <Text style={styles.meta}>{t("Select a client first")}</Text> : <View style={styles.chips}><HandChip active={!appointmentId} onPress={() => setAppointmentId('')}>{t("No appointment")}</HandChip>{completedClientAppointments.map((item) => <HandChip key={item.id} active={appointmentId === item.id} onPress={() => { setAppointmentId(item.id); setStandalonePrice(''); }}>{item.serviceName} · {new Date(item.startAt).toLocaleDateString(getLocale(), { month: 'short', day: 'numeric', timeZone: 'America/Vancouver' })}</HandChip>)}</View>}
          {selectedAppointment ? <View style={styles.priceBox}><Text style={styles.label}>{t("Final price")}</Text><Text style={styles.price}>{selectedAppointment.finalPrice == null ? t("Not recorded") : `$${Number(selectedAppointment.finalPrice).toFixed(2)}`}</Text><Text style={styles.meta}>{t("This price comes from the completed appointment and cannot be changed here.")}</Text></View> : <><Text style={styles.label}>{t("Price (CAD) · optional")}</Text><Field placeholder="0.00" value={standalonePrice} onChangeText={setStandalonePrice} keyboardType="decimal-pad" /></>}
          {error && <Text style={styles.error}>{t(error)}</Text>}<HandButton full color={colors.pinkInk} disabled={saving} onPress={save}>{saving ? t("Saving…") : t("Save nail set")}</HandButton>
        </ScrollView>
      </HandRect></Pressable></Pressable>
    </Modal>
  </Screen>;
}
const styles = StyleSheet.create({ row: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }, cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, ctaTitle: { fontFamily: fonts.display, fontSize: 15, color: colors.ink }, meta: { marginTop: 3, fontFamily: fonts.body, fontSize: 11, color: colors.inkSoft }, priceBox: { padding: 12, borderRadius: radius.md, backgroundColor: colors.creamHair }, price: { fontFamily: fonts.display, fontSize: 18, color: colors.ink }, masonry: { flexDirection: 'row', gap: 12, paddingHorizontal: spacing.lg }, column: { flex: 1, gap: 12 }, image: { width: '100%', height: 190, backgroundColor: colors.creamHair }, cardMeta: { padding: 12 }, title: { fontFamily: fonts.display, fontSize: 13, color: colors.ink }, manage: { marginTop: 8, fontFamily: fonts.mono, fontSize: 8, color: colors.pinkInk, textTransform: 'uppercase' }, error: { paddingHorizontal: spacing.lg, textAlign: 'center', fontFamily: fonts.body, fontSize: 12, color: '#c0554f' }, backdrop: { flex: 1, backgroundColor: 'rgba(40,28,15,.55)', justifyContent: 'center', padding: 20 }, modal: { width: '100%', maxWidth: 390, alignSelf: 'center' }, modalTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.ink }, modalText: { marginTop: 4, fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft }, form: { maxHeight: 620, marginTop: 14 }, formContent: { gap: 10 }, label: { fontFamily: fonts.mono, fontSize: 9, color: colors.inkSoft, textTransform: 'uppercase' }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 } });
