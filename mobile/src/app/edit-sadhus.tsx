// Admin page: the sadhu and sadhvi directory. Add a new one, change any detail, or hide one from the
// directory. Hidden ones are kept, so nothing anyone saved about them is lost; showing them again is one tap.
// Photos stay in the app for now: a new entry shows its first letter.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { ChoiceRow, FilterChips } from '@/components/chips';
import { Icon } from '@/components/icon';
import { FileImport } from '@/components/file-import';
import { EditorPage, useEditableList } from '@/components/list-editor';
import { Card } from '@/components/rich';
import { AppText, Button, Field } from '@/components/ui';
import { textMatches } from '@/data/search';
import { sadhuEntries, SADHUS, type SadhuEntry } from '@/data/sadhus';
import { mergeSadhus, readSadhus, SADHU_COLUMNS } from '@/data/table-file';
import { colors } from '@/theme';

type Directory = { items: SadhuEntry[] };

const KINDS = [{ key: 'sadhu' as const, label: 'साधु' }, { key: 'sadhvi' as const, label: 'साध्वी' }];
const TRAVEL = [{ key: 'staying' as const, label: 'ठहराव पर' }, { key: 'moving' as const, label: 'विहार में' }];
const SHOWN = [{ key: 'shown' as const, label: 'सूची में दिखाएँ' }, { key: 'hidden' as const, label: 'छिपाएँ' }];
const PHONE = /^\+?[0-9]{10,15}$/;
const PHOTOS = new Map(SADHUS.map((s) => [s.id, s.photo]));

// A phone number as typed, without spaces and dashes
const cleanPhone = (phone: string) => phone.replace(/[\s-]/g, '');

export function checkDirectory({ items }: Directory): string {
  if (!items.length) return 'कम से कम एक नाम होना चाहिए।';
  for (const [i, s] of items.entries()) {
    const who = s.name.trim() || `पंक्ति ${i + 1}`;
    if (!s.name.trim()) return `पंक्ति ${i + 1} में नाम लिखें।`;
    if (s.contact && (!s.contact.name.trim() || !PHONE.test(cleanPhone(s.contact.phone)))) {
      return `${who}: संपर्क का नाम और सही फ़ोन नंबर (10 से 15 अंक) दोनों लिखें, या दोनों खाली छोड़ें।`;
    }
  }
  const names = items.map((s) => s.name.trim());
  const twice = names.find((n, i) => names.indexOf(n) !== i);
  return twice ? `"${twice}" दो बार है।` : '';
}

// Before saving: trimmed, and an empty contact is no contact
const tidy = (s: SadhuEntry): SadhuEntry => {
  const contact = s.contact ? { name: s.contact.name.trim(), phone: cleanPhone(s.contact.phone) } : null;
  return { ...s, name: s.name.trim(), city: s.city.trim(), contact: contact && (contact.name || contact.phone) ? contact : null };
};

export default function EditSadhusScreen() {
  const editor = useEditableList<Directory>('sadhus', () => ({ items: sadhuEntries() }));
  const { change } = editor;
  const [query, setQuery] = useState('');
  const [show, setShow] = useState<'all' | 'hidden'>('all');
  const [open, setOpen] = useState<string | null>(null);

  const update = (id: string, next: Partial<SadhuEntry>) =>
    change((old) => ({ items: old.items.map((s) => (s.id === id ? { ...s, ...next } : s)) }));
  function addNew() {
    const id = `n${Date.now().toString(36)}`;
    change((old) => ({ items: [{ id, name: '', kind: 'sadhu', city: '', travelling: false, contact: null, hidden: false }, ...old.items] }));
    setQuery('');
    setShow('all');
    setOpen(id);
  }

  return (
    <EditorPage
      editor={editor}
      check={checkDirectory}
      prepare={(d) => ({ items: d.items.map(tidy) })}
      intro="साधु सूची में दिखने वाले नाम, शहर, विहार की स्थिति और संपर्क। किसी को हटाने के बजाय छिपाएँ, ताकि उनकी जानकारी बनी रहे।"
    >
      {({ items }) => {
        const found = items.filter(
          (s) => (show === 'all' || s.hidden) && (!query.trim() || [s.name, s.city, s.contact?.name].some((t) => t && textMatches(t, query))),
        );
        return (
          <View style={styles.body}>
            <Button label="नया नाम जोड़ें" kind="outline" onPress={addNew} />
            <FileImport
              columns={SADHU_COLUMNS} sampleName="sadhu-suchi-namuna.csv" read={readSadhus}
              addNote="जोड़ें: जिस नाम वाले साधु पहले से हैं, उनकी जानकारी फ़ाइल से बदलेगी; बाकी नए जुड़ेंगे। बदलें: सूची में केवल फ़ाइल वाले नाम रहेंगे।"
              apply={(rows, mode) => {
                const stamp = Date.now().toString(36);
                change((old) => ({ items: mergeSadhus(old.items, rows, mode, (i) => `n${stamp}${i.toString(36)}`) }));
                setShow('all');
                setQuery('');
              }}
            />
            <Field label="खोजें" hideLabel placeholder="नाम, शहर या संपर्क से खोजें" value={query} onChangeText={setQuery} autoCorrect={false} />
            <FilterChips
              label="कौन से दिखाएँ" value={show} onChange={setShow}
              options={[{ key: 'all', label: 'सभी', count: items.length }, { key: 'hidden', label: 'छिपे हुए', count: items.filter((s) => s.hidden).length }]}
            />
            {found.map((s) => (
              <SadhuRow key={s.id} entry={s} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} onChange={(next) => update(s.id, next)} />
            ))}
          </View>
        );
      }}
    </EditorPage>
  );
}

function SadhuRow({ entry: s, open, onToggle, onChange }: { entry: SadhuEntry; open: boolean; onToggle: () => void; onChange: (next: Partial<SadhuEntry>) => void }) {
  const contact = s.contact ?? { name: '', phone: '' };
  const letter = s.name.match(/^.\p{M}*/u)?.[0] ?? '?';
  return (
    <Card style={[styles.card, s.hidden && styles.hiddenCard]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${s.name || 'नया नाम'} बदलें`} accessibilityState={{ expanded: open }} onPress={onToggle} style={styles.summary}>
        <Avatar letter={letter} photo={PHOTOS.get(s.id)} size={40} />
        <View style={styles.fill}>
          <AppText weight="bold">{s.name || 'नया नाम'}</AppText>
          <AppText style={styles.small}>
            {[s.city || 'शहर नहीं लिखा', s.travelling ? 'विहार में' : 'ठहराव पर', s.hidden ? 'छिपा हुआ' : ''].filter(Boolean).join(' · ')}
          </AppText>
        </View>
        <Icon name={open ? 'up' : 'down'} color={colors.muted} size={18} />
      </Pressable>
      {open ? (
        <View style={styles.form}>
          <Field label="नाम" placeholder="जैसे मुनि श्री ... जी महाराज" value={s.name} maxLength={200} onChangeText={(name) => onChange({ name })} />
          <ChoiceRow label="साधु या साध्वी" options={KINDS} value={s.kind} onChange={(kind) => onChange({ kind })} />
          <Field label="शहर" placeholder="अभी कहाँ हैं (पता न हो तो खाली)" value={s.city} maxLength={100} onChangeText={(city) => onChange({ city })} />
          <ChoiceRow label="विहार की स्थिति" options={TRAVEL} value={s.travelling ? 'moving' : 'staying'} onChange={(k) => onChange({ travelling: k === 'moving' })} />
          <Field label="संपर्क का नाम" placeholder="श्रावक या प्रतिनिधि का नाम" value={contact.name} maxLength={200} onChangeText={(name) => onChange({ contact: { ...contact, name } })} />
          <Field label="संपर्क का फ़ोन" placeholder="+91 98765 43210" value={contact.phone} maxLength={20} keyboardType="phone-pad" onChangeText={(phone) => onChange({ contact: { ...contact, phone } })} />
          <ChoiceRow label="सूची में" options={SHOWN} value={s.hidden ? 'hidden' : 'shown'} onChange={(k) => onChange({ hidden: k === 'hidden' })} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  card: { paddingVertical: 10 },
  hiddenCard: { opacity: 0.7, borderStyle: 'dashed' },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fill: { flex: 1 },
  small: { fontSize: 13, color: colors.muted },
  form: { marginTop: 12, paddingTop: 12, gap: 10, borderTopWidth: 1, borderTopColor: colors.cardLine },
});
