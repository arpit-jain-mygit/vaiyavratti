// Sadhus offered in the request form. Temporary: copied from the prototype until the directory comes from the API.
import type { ImageSource } from 'expo-image';

export interface Sadhu {
  name: string;
  photo?: ImageSource | number;
}

export const SADHUS: Sadhu[] = [
  { name: 'आचार्य श्री समयसागर जी महाराज', photo: require('@/assets/photos/s1.jpg') },
  { name: 'मुनि श्री योगसागर जी महाराज', photo: require('@/assets/photos/s2.jpg') },
  { name: 'मुनि श्री नियमसागर जी महाराज', photo: require('@/assets/photos/s3.jpg') },
  { name: 'मुनि श्री गुप्तिसागर जी महाराज', photo: require('@/assets/photos/s7.jpg') },
  { name: 'आचार्य श्री प्रमुख सागर जी महाराज', photo: require('@/assets/photos/s23.jpg') },
  { name: 'आर्यिका श्री गुरुमती माताजी', photo: require('@/assets/photos/s11.jpg') },
  { name: 'आर्यिका श्री मृदुमती माताजी', photo: require('@/assets/photos/s13.jpg') },
  { name: 'आर्यिका श्री परीक्षा माताजी', photo: require('@/assets/photos/s21.jpg') },
  { name: 'आर्यिका श्री प्रेक्षा माताजी', photo: require('@/assets/photos/s22.jpg') },
  { name: 'मुनि श्री चेतनसागर जी महाराज' },
  { name: 'मुनि श्री ओमसागर जी महाराज' },
  { name: 'मुनि श्री संयमसागर जी महाराज' },
  { name: 'मुनि श्री सुधासागर जी महाराज' },
  { name: 'मुनि श्री प्रमाणसागर जी महाराज' },
  { name: 'आर्यिका श्री दृढ़मती माताजी' },
  { name: 'आर्यिका श्री ऋजुमती माताजी' },
  { name: 'आर्यिका श्री तपोमती माताजी' },
  { name: 'आर्यिका श्री सत्यमती माताजी' },
  { name: 'आर्यिका श्री गुणमती माताजी' },
  { name: 'आर्यिका श्री जिनमती माताजी' },
  { name: 'आर्यिका श्री निर्णयमती माताजी' },
  { name: 'आर्यिका श्री उज्ज्वलमती माताजी' },
];
