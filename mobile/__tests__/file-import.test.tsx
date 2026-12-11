import { fireEvent, render, screen } from '@testing-library/react-native';
import * as DocumentPicker from 'expo-document-picker';
import { fetchContent, saveContent } from '@/api/content';
import EditMedicinesScreen from '@/app/edit-medicines';
import EditSadhusScreen from '@/app/edit-sadhus';
import { clearSavedContent } from '@/data/content-store';
import { MEDICINES } from '@/data/medicines';
import type { SadhuEntry } from '@/data/sadhus';
import { mergeMedicines, mergeSadhus, parseCsv, readMedicines, readSadhus, sampleRows, SADHU_COLUMNS, toCsv } from '@/data/table-file';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('@/api/content', () => ({ fetchContent: jest.fn(), saveContent: jest.fn() }));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({ File: jest.fn(), Paths: {} }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
const pick = jest.mocked(DocumentPicker.getDocumentAsync);
const saveMock = jest.mocked(saveContent);

const entry = (id: string, name: string, more: Partial<SadhuEntry> = {}): SadhuEntry =>
  ({ id, name, kind: 'sadhu', city: '', travelling: false, contact: null, hidden: false, ...more });

// A picked CSV file, as the picker gives it on the web
function picked(name: string, text: string) {
  const asset = { name, uri: 'blob:x', file: { text: async () => text } };
  pick.mockResolvedValue({ canceled: false, assets: [asset] } as unknown as DocumentPicker.DocumentPickerResult);
}

beforeEach(() => {
  jest.clearAllMocks();
  clearSavedContent();
  jest.mocked(fetchContent).mockResolvedValue({});
  saveMock.mockImplementation(async (_kind, version, data) => ({ version: version + 1, data, updatedAt: 'now' }));
});

describe('reading CSV', () => {
  it('handles quotes, commas, line breaks, a byte-order mark and blank lines', () => {
    expect(parseCsv('﻿नाम,शहर\r\n"मुनि श्री, ""क"" जी",भोपाल\n\n"दो\nपंक्ति",\n')).toEqual([
      ['नाम', 'शहर'], ['मुनि श्री, "क" जी', 'भोपाल'], ['दो\nपंक्ति', ''],
    ]);
  });

  it('writes what it reads', () => {
    const rows = sampleRows(SADHU_COLUMNS);
    expect(toCsv(rows).startsWith('﻿नाम,साधु या साध्वी,')).toBe(true);
    expect(parseCsv(toCsv([['a,b', 'c"d'], ['e', '']]))).toEqual([['a,b', 'c"d'], ['e', '']]);
  });

  it('finds medicine names under a Hindi or English heading, skipping blanks and repeats', () => {
    expect(readMedicines([['Medicine'], ['सौंफ'], [''], ['सौंफ'], ['अजवाइन']])).toEqual({
      items: ['सौंफ', 'अजवाइन'], problems: ['पंक्ति 3: दवा का नाम खाली है, छोड़ दी गई।'],
    });
    expect(readMedicines([['कुछ और'], ['सौंफ']]).problems[0]).toMatch(/"दवा" कॉलम नहीं मिला/);
    expect(readMedicines([]).problems).toEqual(['फ़ाइल खाली है।']);
  });

  it('reads sadhus with columns in any order and says what it could not use', () => {
    const { items, problems } = readSadhus([
      ['City', 'Name', 'Kind', 'Travelling', 'Contact Name', 'Contact Phone', 'Hidden'],
      ['भोपाल', 'मुनि श्री क जी', 'साधु', 'हाँ', 'रमेश', '+91 98765-43210', 'नहीं'],
      ['', 'आर्यिका श्री ख माताजी', 'साध्वी', '', 'सुनीता', '123', 'हाँ'],
      ['', '', '', '', '', '', ''],
      ['इंदौर', 'मुनि श्री ग जी', 'आचार्य', 'शायद', '', '', ''],
    ]);
    expect(items).toEqual([
      { name: 'मुनि श्री क जी', kind: 'sadhu', city: 'भोपाल', travelling: true, contact: { name: 'रमेश', phone: '+919876543210' }, hidden: false },
      { name: 'आर्यिका श्री ख माताजी', kind: 'sadhvi', city: '', travelling: false, contact: null, hidden: true },
      { name: 'मुनि श्री ग जी', kind: 'sadhu', city: 'इंदौर', travelling: false, contact: null, hidden: false },
    ]);
    expect(problems).toEqual([
      'पंक्ति 3: संपर्क का नाम और सही फ़ोन दोनों चाहिए, संपर्क छोड़ दिया गया।',
      'पंक्ति 4: नाम खाली है, छोड़ दी गई।',
      'पंक्ति 5: "आचार्य" समझ नहीं आया, साधु माना गया।',
      'पंक्ति 5: "विहार में" में हाँ या नहीं लिखें; नहीं माना गया।',
    ]);
  });
});

describe('adding or replacing', () => {
  it('adds only new medicines, or replaces the list', () => {
    expect(mergeMedicines(['सौंफ', 'अजवाइन'], ['अजवाइन', 'मुलेठी'], 'add')).toEqual(['सौंफ', 'अजवाइन', 'मुलेठी']);
    expect(mergeMedicines(['सौंफ'], ['मुलेठी'], 'replace')).toEqual(['मुलेठी']);
  });

  it('updates a sadhu with the same name and keeps their id', () => {
    const current = [entry('1', 'क', { city: 'भोपाल' }), entry('2', 'ख')];
    const file = [{ ...entry('', 'क', { city: 'सागर' }) }, { ...entry('', 'ग') }].map(({ id: _id, ...rest }) => rest);
    expect(mergeSadhus(current, file, 'add', (i) => `new${i}`)).toEqual([
      entry('new1', 'ग'), entry('1', 'क', { city: 'सागर' }), entry('2', 'ख'),
    ]);
    expect(mergeSadhus(current, file, 'replace', (i) => `new${i}`)).toEqual([entry('1', 'क', { city: 'सागर' }), entry('new1', 'ग')]);
  });
});

describe('the upload on the editors', () => {
  it('adds medicines from a file, and saves them only on सहेजें', async () => {
    picked('dawa.csv', 'दवा\nमुलेठी चूर्ण\nसौंफ\n');
    await render(<EditMedicinesScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'फ़ाइल चुनें' }));
    expect(await screen.findByText('dawa.csv: 2 पंक्तियाँ मिलीं')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'सूची में जोड़ें' }));
    expect(screen.getByText(/फ़ाइल की 2 पंक्तियाँ सूची में जोड़ी गईं/)).toBeTruthy();
    expect(screen.getByDisplayValue('मुलेठी चूर्ण')).toBeTruthy();
    expect(saveMock).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    expect(saveMock.mock.calls[0][2]).toMatchObject({ medicines: [...MEDICINES, 'मुलेठी चूर्ण'] });
  });

  it('replaces the sadhu list from a file', async () => {
    picked('sadhu.csv', 'नाम,शहर\nमुनि श्री नए जी,सागर\n');
    await render(<EditSadhusScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'फ़ाइल चुनें' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'पूरी सूची बदलें' }));
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    expect(saveMock.mock.calls[0][2]).toEqual({ items: [expect.objectContaining({ name: 'मुनि श्री नए जी', city: 'सागर' })] });
  });

  it('asks for CSV when given another file, and lets the admin back out', async () => {
    picked('list.xlsx', '');
    await render(<EditMedicinesScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'फ़ाइल चुनें' }));
    expect(await screen.findByText(/अभी केवल CSV फ़ाइल चलती है/)).toBeTruthy();

    picked('dawa.csv', 'कुछ और\nसौंफ\n');
    await fireEvent.press(screen.getByRole('button', { name: 'फ़ाइल चुनें' }));
    expect(await screen.findByText(/"दवा" कॉलम नहीं मिला/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'सूची में जोड़ें' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'रहने दें' }));
    expect(screen.getByRole('button', { name: 'फ़ाइल चुनें' })).toBeTruthy();
  });
});
