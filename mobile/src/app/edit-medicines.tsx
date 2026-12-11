// Admin page: the medicine suggestions, the quantity choices and the default place in the medicine form.
// "अन्य (खुद लिखें)" always stays last in the form and is not part of this list.
import { View, StyleSheet } from 'react-native';
import { SectionTitle } from '@/components/rich';
import { checkTexts, EditorPage, TextRows, useEditableList } from '@/components/list-editor';
import { Field } from '@/components/ui';
import { medicineList, type MedicineList } from '@/data/medicines';

const check = (d: MedicineList) => checkTexts(d.medicines, 'दवा') || checkTexts(d.quantities, 'मात्रा');
const tidy = (d: MedicineList): MedicineList => ({
  medicines: d.medicines.map((m) => m.trim()), quantities: d.quantities.map((q) => q.trim()), defaultPlace: d.defaultPlace.trim(),
});

export default function EditMedicinesScreen() {
  const editor = useEditableList<MedicineList>('medicines', medicineList);
  const { change } = editor;
  return (
    <EditorPage editor={editor} check={check} prepare={tidy} intro="औषधि अनुरोध के फ़ॉर्म में यही दवाएँ और मात्राएँ सुझाई जाती हैं। लोग इनके अलावा कोई और नाम भी लिख सकते हैं।">
      {(d) => (
        <View style={styles.body}>
          <SectionTitle>दवाएँ</SectionTitle>
          <TextRows name="दवा" values={d.medicines} maxLength={100} placeholder="नई दवा का नाम" onChange={(medicines) => change((old) => ({ ...old, medicines }))} />
          <SectionTitle>मात्राएँ</SectionTitle>
          <TextRows name="मात्रा" values={d.quantities} maxLength={30} placeholder="नई मात्रा, जैसे 300 gms" onChange={(quantities) => change((old) => ({ ...old, quantities }))} />
          <SectionTitle>पहुँचाने का स्थान (पहले से भरा)</SectionTitle>
          <Field label="पहुँचाने का स्थान" hideLabel value={d.defaultPlace} maxLength={300} onChangeText={(defaultPlace) => change((old) => ({ ...old, defaultPlace }))} />
        </View>
      )}
    </EditorPage>
  );
}

const styles = StyleSheet.create({ body: { gap: 10 } });
