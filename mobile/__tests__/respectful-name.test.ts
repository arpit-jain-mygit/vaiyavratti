import { respectfulName } from '@/data/respectful-name';

it('writes प्रज्ञा श्री for a man, श्री for a woman, and only जी without a gender', () => {
  expect(respectfulName(' अपूर्व जैन ', 'male')).toBe('प्रज्ञा श्री अपूर्व जैन जी');
  expect(respectfulName('कीर्ति जैन', 'female')).toBe('श्री कीर्ति जैन जी');
  expect(respectfulName('रमेश', '')).toBe('रमेश जी');
  expect(respectfulName('रमेश', undefined)).toBe('रमेश जी');
});
