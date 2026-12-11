// Admin page: the words on the four seva tiles of the home screen. Their icons and colours stay the same.
import { StyleSheet, View } from 'react-native';
import { EditorPage, useEditableList } from '@/components/list-editor';
import { KindBanner } from '@/components/rich';
import { Field } from '@/components/ui';
import { categories, CATEGORIES, type KindText } from '@/data/categories';

type Words = { items: KindText[] };

const check = ({ items }: Words) => (items.some((k) => !k.title.trim()) ? 'हर सेवा का नाम लिखें।' : '');

export default function EditCategoriesScreen() {
  const editor = useEditableList<Words>('categories', () => ({ items: categories().map(({ key, title, subtitle }) => ({ key, title, subtitle })) }));
  const { change } = editor;
  const set = (key: KindText['key'], field: 'title' | 'subtitle') => (value: string) =>
    change((old) => {
      const known = old.items.some((k) => k.key === key);
      const items = known ? old.items : [...old.items, { key, title: '', subtitle: '' }];
      return { items: items.map((k) => (k.key === key ? { ...k, [field]: value } : k)) };
    });
  return (
    <EditorPage editor={editor} check={check} intro="होम पेज की चार सेवाओं के नाम और उनके नीचे की पंक्ति। यही नाम अनुरोध के मेनू और फ़ॉर्म में भी दिखते हैं।">
      {({ items }) => (
        <View style={styles.body}>
          {CATEGORIES.map((kind) => {
            const words = items.find((k) => k.key === kind.key) ?? { key: kind.key, title: '', subtitle: '' };
            return (
              <View key={kind.key} style={styles.kind}>
                <KindBanner icon={kind.icon} gradient={kind.gradient} shadow={kind.shadow} text={words.title || ' '} />
                <Field label={`${kind.title}: नाम`} hideLabel placeholder="सेवा का नाम" value={words.title} maxLength={60} onChangeText={set(kind.key, 'title')} />
                <Field label={`${kind.title}: पंक्ति`} hideLabel placeholder="नीचे की छोटी पंक्ति" value={words.subtitle} maxLength={100} onChangeText={set(kind.key, 'subtitle')} />
              </View>
            );
          })}
        </View>
      )}
    </EditorPage>
  );
}

const styles = StyleSheet.create({ body: { gap: 18 }, kind: { gap: 8 } });
