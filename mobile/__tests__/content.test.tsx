import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { fetchContent, saveContent } from '@/api/content';
import EditMedicinesScreen from '@/app/edit-medicines';
import EditSadhusScreen, { checkDirectory } from '@/app/edit-sadhus';
import { categories, categoryTitle, generalKind } from '@/data/categories';
import { clearSavedContent, setSavedContent } from '@/data/content-store';
import { medicineList, MEDICINES } from '@/data/medicines';
import { quotes, QUOTES } from '@/data/quotes';
import { sadhuEntries, sadhus, SADHUS, type SadhuEntry } from '@/data/sadhus';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('@/api/content', () => ({ fetchContent: jest.fn(), saveContent: jest.fn() }));
const fetchMock = jest.mocked(fetchContent);
const saveMock = jest.mocked(saveContent);

const entry = (id: string, name: string, more: Partial<SadhuEntry> = {}): SadhuEntry =>
  ({ id, name, kind: 'sadhu', city: '', travelling: false, contact: null, hidden: false, ...more });

beforeEach(() => {
  jest.clearAllMocks();
  clearSavedContent();
});

describe('the lists people see', () => {
  it('are the built-in ones until something is saved', () => {
    expect(medicineList().medicines).toEqual(MEDICINES);
    expect(quotes()).toBe(QUOTES);
    expect(sadhus()).toBe(SADHUS);
    expect(categoryTitle('medicine')).toBe('औषधि और स्वास्थ्य');
  });

  it('use the saved ones once loaded', () => {
    setSavedContent({
      medicines: { version: 2, data: { medicines: ['सौंफ'], quantities: ['1 kg'], defaultPlace: 'मंदिर' } },
      quotes: { version: 1, data: { items: [{ text: 'जियो और जीने दो', meaning: '' }] } },
      categories: { version: 1, data: { items: [{ key: 'medicine', title: 'दवा', subtitle: 'नई पंक्ति' }] } },
    });
    expect(medicineList()).toEqual({ medicines: ['सौंफ'], quantities: ['1 kg'], defaultPlace: 'मंदिर' });
    expect(quotes()).toEqual([{ text: 'जियो और जीने दो', meaning: '' }]);
    // Only the words change; the icon and colours stay
    const medicine = categories().find((c) => c.key === 'medicine')!;
    expect([medicine.title, medicine.subtitle, medicine.icon]).toEqual(['दवा', 'नई पंक्ति', 'leaf']);
    expect(categoryTitle('shastra')).toBe('शास्त्र और सामग्री');
    expect(generalKind('other').title).toBe('अन्य वैयावृत्य');
  });

  it('leave hidden sadhus out of the directory, keep photos by id, and drop empty details', () => {
    setSavedContent({ sadhus: { version: 1, data: { items: [entry('1', 'आचार्य श्री', { city: 'भोपाल' }), entry('x', 'छिपे हुए', { hidden: true })] } } });
    const [shown, ...rest] = sadhus();
    expect(rest).toEqual([]);
    expect(shown).toMatchObject({ id: '1', city: 'भोपाल', photo: SADHUS.find((s) => s.id === '1')!.photo });
    expect('contact' in shown).toBe(false);
    expect(sadhuEntries()).toHaveLength(2);
  });
});

describe('checking the directory before saving', () => {
  it('needs names, whole contacts and no repeats', () => {
    expect(checkDirectory({ items: [entry('1', 'क')] })).toBe('');
    expect(checkDirectory({ items: [] })).toMatch('कम से कम');
    expect(checkDirectory({ items: [entry('1', '  ')] })).toMatch('पंक्ति 1 में नाम');
    expect(checkDirectory({ items: [entry('1', 'क', { contact: { name: 'रमेश', phone: '12' } })] })).toMatch('सही फ़ोन');
    expect(checkDirectory({ items: [entry('1', 'क', { contact: { name: 'रमेश', phone: '+91 98210 45367' } })] })).toBe('');
    expect(checkDirectory({ items: [entry('1', 'क'), entry('2', 'क ')] })).toBe('"क" दो बार है।');
  });
});

describe('the medicine list page', () => {
  it('starts from the built-in list, saves a change and says so', async () => {
    fetchMock.mockResolvedValue({});
    saveMock.mockImplementation(async (_kind, version, data) => ({ version: version + 1, data }));
    await render(<EditMedicinesScreen />);
    expect(await screen.findByDisplayValue('अर्जुन की छाल')).toBeTruthy();
    // Always the latest version from the server, never the browser's kept copy
    expect(fetchMock).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'कोई बदलाव नहीं' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'दवा 1 हटाएँ' }));
    await fireEvent.changeText(screen.getByLabelText('नया दवा'), ' मुलेठी ');
    await fireEvent.press(screen.getAllByRole('button', { name: 'जोड़ें' })[0]);
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    const [kind, version, data] = saveMock.mock.calls[0];
    expect([kind, version]).toEqual(['medicines', 0]);
    expect((data as { medicines: string[] }).medicines).toEqual([...MEDICINES.slice(1), 'मुलेठी']);
    expect(await screen.findByText(/सहेज लिया गया/)).toBeTruthy();
  });

  it('moves a medicine up', async () => {
    fetchMock.mockResolvedValue({ medicines: { version: 3, data: { medicines: ['क', 'ख'], quantities: ['1 kg'], defaultPlace: '' } } });
    saveMock.mockImplementation(async (_kind, version, data) => ({ version: version + 1, data }));
    await render(<EditMedicinesScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'दवा 2 ऊपर' }));
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    expect(saveMock).toHaveBeenCalledWith('medicines', 3, { medicines: ['ख', 'क'], quantities: ['1 kg'], defaultPlace: '' });
  });

  it('refuses an empty medicine before asking the server', async () => {
    fetchMock.mockResolvedValue({ medicines: { version: 1, data: { medicines: ['क'], quantities: ['1 kg'], defaultPlace: '' } } });
    await render(<EditMedicinesScreen />);
    await fireEvent.changeText(await screen.findByLabelText('दवा 1'), '  ');
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    expect(screen.getByText('कोई दवा खाली है। उसे भरें या हटाएँ।')).toBeTruthy();
    expect(saveMock).not.toHaveBeenCalled();
  });

  it('asks to load again when another admin saved first', async () => {
    fetchMock.mockResolvedValue({ medicines: { version: 1, data: { medicines: ['क'], quantities: ['1 kg'], defaultPlace: '' } } });
    saveMock.mockRejectedValue(new ApiError(409));
    await render(<EditMedicinesScreen />);
    await fireEvent.changeText(await screen.findByLabelText('दवा 1'), 'ख');
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    expect(await screen.findByText(/किसी और एडमिन ने यह सूची सहेजी है/)).toBeTruthy();
    fetchMock.mockResolvedValue({ medicines: { version: 2, data: { medicines: ['ग'], quantities: ['1 kg'], defaultPlace: '' } } });
    await fireEvent.press(screen.getByRole('button', { name: 'नई सूची लोड करें' }));
    expect(await screen.findByDisplayValue('ग')).toBeTruthy();
  });

  it('offers to try again when the list cannot be loaded', async () => {
    fetchMock.mockRejectedValueOnce(new ApiError(0)).mockResolvedValue({});
    await render(<EditMedicinesScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'फिर कोशिश करें' }));
    expect(await screen.findByDisplayValue('अर्जुन की छाल')).toBeTruthy();
  });
});

describe('the sadhu list page', () => {
  it('adds a new sadhu, hides another, and saves tidied entries', async () => {
    fetchMock.mockResolvedValue({ sadhus: { version: 4, data: { items: [entry('1', 'आचार्य श्री समयसागर जी महाराज')] } } });
    saveMock.mockImplementation(async (_kind, version, data) => ({ version: version + 1, data }));
    await render(<EditSadhusScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'नया नाम जोड़ें' }));
    await fireEvent.changeText(screen.getByLabelText('नाम'), ' मुनि श्री नए जी महाराज ');
    await fireEvent.press(screen.getByRole('radio', { name: 'विहार में' }));
    await fireEvent.changeText(screen.getByLabelText('संपर्क का नाम'), 'रमेश');
    await fireEvent.changeText(screen.getByLabelText('संपर्क का फ़ोन'), '+91 98210 45367');
    // Open the older one and hide it
    await fireEvent.press(screen.getByRole('button', { name: 'आचार्य श्री समयसागर जी महाराज बदलें' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'छिपाएँ' }));
    await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
    const items = (saveMock.mock.calls[0][2] as { items: SadhuEntry[] }).items;
    expect(saveMock.mock.calls[0][1]).toBe(4);
    expect(items[0]).toMatchObject({ name: 'मुनि श्री नए जी महाराज', travelling: true, contact: { name: 'रमेश', phone: '+919821045367' }, hidden: false });
    expect(items[0].id).toMatch(/^n/);
    expect(items[1]).toMatchObject({ id: '1', hidden: true });
  });

  it('filters to the hidden ones', async () => {
    fetchMock.mockResolvedValue({ sadhus: { version: 1, data: { items: [entry('1', 'दिखते'), entry('2', 'छिपे', { hidden: true })] } } });
    await render(<EditSadhusScreen />);
    await fireEvent.press(await screen.findByRole('radio', { name: 'छिपे हुए 1' }));
    expect(screen.queryByText('दिखते')).toBeNull();
    expect(screen.getByText('छिपे')).toBeTruthy();
  });
});

it('a screen using a list draws again when the list changes', async () => {
  const { Text } = jest.requireActual('react-native');
  const { useQuotes } = jest.requireActual('@/data/quotes');
  function First() {
    return <Text>{useQuotes()[0].text}</Text>;
  }
  await render(<First />);
  expect(screen.getByText(QUOTES[0].text)).toBeTruthy();
  await act(async () => setSavedContent({ quotes: { version: 1, data: { items: [{ text: 'नया सुविचार', meaning: '' }] } } }));
  expect(screen.getByText('नया सुविचार')).toBeTruthy();
});
