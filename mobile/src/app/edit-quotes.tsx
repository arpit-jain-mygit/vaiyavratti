// Admin page: the quotes that turn one after another in the green header of the home screen
import { StyleSheet, View } from 'react-native';
import { Card } from '@/components/rich';
import { EditorPage, moveItem, RowButton, useEditableList } from '@/components/list-editor';
import { AppText, Button, Field } from '@/components/ui';
import { quotes, type Quote } from '@/data/quotes';
import { colors } from '@/theme';

type Quotes = { items: Quote[] };

function check({ items }: Quotes): string {
  if (!items.length) return 'कम से कम एक सुविचार होना चाहिए।';
  return items.some((q) => !q.text.trim()) ? 'किसी सुविचार की पंक्ति खाली है। उसे भरें या हटाएँ।' : '';
}

export default function EditQuotesScreen() {
  const editor = useEditableList<Quotes>('quotes', () => ({ items: quotes() }));
  const { change } = editor;
  const set = (i: number, key: keyof Quote) => (value: string) =>
    change((old) => ({ items: old.items.map((q, j) => (j === i ? { ...q, [key]: value } : q)) }));
  return (
    <EditorPage editor={editor} check={check} intro="होम पेज के हरे हिस्से में ये सुविचार एक के बाद एक आते हैं।">
      {({ items }) => (
        <View style={styles.body}>
          {items.map((q, i) => (
            <Card key={i} style={styles.card}>
              <View style={styles.head}>
                <AppText weight="bold" style={styles.number}>सुविचार {i + 1}</AppText>
                <RowButton icon="up" label={`सुविचार ${i + 1} ऊपर`} disabled={i === 0} onPress={() => change((old) => ({ items: moveItem(old.items, i, i - 1) }))} />
                <RowButton icon="down" label={`सुविचार ${i + 1} नीचे`} disabled={i === items.length - 1} onPress={() => change((old) => ({ items: moveItem(old.items, i, i + 1) }))} />
                <RowButton icon="clear" label={`सुविचार ${i + 1} हटाएँ`} onPress={() => change((old) => ({ items: old.items.filter((_, j) => j !== i) }))} />
              </View>
              <Field label={`सुविचार ${i + 1}`} hideLabel placeholder="सुविचार" value={q.text} maxLength={200} onChangeText={set(i, 'text')} />
              <Field label={`सुविचार ${i + 1} का अर्थ`} hideLabel placeholder="अर्थ और स्रोत (वैकल्पिक)" value={q.meaning} maxLength={300} onChangeText={set(i, 'meaning')} />
            </Card>
          ))}
          <Button label="नया सुविचार जोड़ें" kind="outline" onPress={() => change((old) => ({ items: [...old.items, { text: '', meaning: '' }] }))} />
        </View>
      )}
    </EditorPage>
  );
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  card: { gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  number: { flex: 1, color: colors.heading },
});
