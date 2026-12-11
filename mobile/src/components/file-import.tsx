// "फ़ाइल से जोड़ें" on the list editors: download a sample, choose a CSV file, see what was found,
// then add it to the list or replace the list. Nothing is saved until the admin presses सहेजें.
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { parseCsv, sampleRows, toCsv, type Column, type Mode, type Read } from '@/data/table-file';
import { colors } from '@/theme';
import { Icon } from './icon';
import { Card } from './rich';
import { AppText, Button } from './ui';

const CSV_TYPES = ['text/csv', 'text/comma-separated-values', 'application/csv', 'application/vnd.ms-excel', 'text/plain'];

async function readText(asset: DocumentPicker.DocumentPickerAsset): Promise<string> {
  // The web picker hands over the file itself
  if (asset.file) return asset.file.text();
  if (Platform.OS === 'web') return (await fetch(asset.uri)).text();
  return new File(asset.uri).text();
}

async function saveSample(name: string, text: string): Promise<void> {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const file = new File(Paths.cache, name);
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: name });
}

interface Props<T> {
  columns: Column[];
  sampleName: string;
  read: (rows: string[][]) => Read<T>;
  apply: (items: T[], mode: Mode) => void;
  // What "add" does, in a line
  addNote: string;
}

export function FileImport<T>({ columns, sampleName, read, apply, addNote }: Props<T>) {
  const [found, setFound] = useState<{ file: string; result: Read<T> } | null>(null);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState('');

  async function choose() {
    setProblem('');
    setDone('');
    try {
      const picked = await DocumentPicker.getDocumentAsync({ type: CSV_TYPES, copyToCacheDirectory: true });
      if (picked.canceled || !picked.assets[0]) return;
      const asset = picked.assets[0];
      if (!/\.csv$/i.test(asset.name)) {
        setProblem('अभी केवल CSV फ़ाइल चलती है। Excel में फ़ाइल खोलकर "Save As → CSV UTF-8" से सहेजें।');
        return;
      }
      setFound({ file: asset.name, result: read(parseCsv(await readText(asset))) });
    } catch {
      setProblem('फ़ाइल पढ़ी नहीं जा सकी। फिर कोशिश करें।');
    }
  }

  function use(mode: Mode) {
    if (!found) return;
    apply(found.result.items, mode);
    const n = found.result.items.length;
    setDone(`${mode === 'add' ? `फ़ाइल की ${n} पंक्तियाँ सूची में जोड़ी गईं` : `सूची फ़ाइल की ${n} पंक्तियों से बदली गई`}। जाँचकर नीचे सहेजें दबाएँ।`);
    setFound(null);
  }

  const items = found?.result.items ?? [];
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Icon name="list" color={colors.green} size={18} />
        <AppText weight="bold">फ़ाइल से जोड़ें</AppText>
      </View>
      <AppText style={styles.small}>
        CSV फ़ाइल में पहली पंक्ति में ये कॉलम हों: {columns.map((c) => c.heading).join(', ')}। अंग्रेज़ी नाम भी चलेंगे।
      </AppText>
      <Pressable accessibilityRole="link" accessibilityLabel="नमूना फ़ाइल (CSV)" onPress={() => void saveSample(sampleName, toCsv(sampleRows(columns)))}>
        <AppText weight="semibold" style={styles.link}>नमूना फ़ाइल (CSV) डाउनलोड करें</AppText>
      </Pressable>
      {found ? (
        <View style={styles.found}>
          <AppText weight="semibold">{found.file}: {items.length} पंक्तियाँ मिलीं</AppText>
          {found.result.problems.slice(0, 5).map((p) => <AppText key={p} style={styles.warn}>{p}</AppText>)}
          {found.result.problems.length > 5 ? <AppText style={styles.warn}>और {found.result.problems.length - 5} बातें…</AppText> : null}
          {items.length ? (
            <>
              <AppText style={styles.small}>{addNote}</AppText>
              <Button label="सूची में जोड़ें" onPress={() => use('add')} />
              <Button label="पूरी सूची बदलें" kind="outline" onPress={() => use('replace')} />
            </>
          ) : null}
          <Button label="रहने दें" kind="small" onPress={() => setFound(null)} />
        </View>
      ) : (
        <Button label="फ़ाइल चुनें" kind="outline" onPress={() => void choose()} />
      )}
      {problem ? <AppText style={styles.warn}>{problem}</AppText> : null}
      {done ? <AppText style={styles.ok}>{done}</AppText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  small: { color: colors.muted, fontSize: 13 },
  link: { color: colors.green, textDecorationLine: 'underline', fontSize: 14 },
  found: { gap: 8 },
  warn: { color: colors.errorText, fontSize: 13 },
  ok: { color: colors.green, fontSize: 13 },
});
