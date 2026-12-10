import { respectfulName } from '@/data/respectful-name';

it('writes the name with जी, without a title for now', () => {
  expect(respectfulName(' अपूर्व जैन ', 'male')).toBe('अपूर्व जैन जी');
  expect(respectfulName('कीर्ति जैन', 'female')).toBe('कीर्ति जैन जी');
  expect(respectfulName('रमेश', '')).toBe('रमेश जी');
});

it('with the titles on: प्रज्ञ श्री for a man, श्री for a woman, and only जी without a gender', () => {
  expect(respectfulName(' अपूर्व जैन ', 'male', true)).toBe('प्रज्ञ श्री अपूर्व जैन जी');
  expect(respectfulName('कीर्ति जैन', 'female', true)).toBe('श्री कीर्ति जैन जी');
  expect(respectfulName('रमेश', '', true)).toBe('रमेश जी');
  expect(respectfulName('रमेश', undefined, true)).toBe('रमेश जी');
});
