// What the login and sign-up pages say, and which message fits each answer from the server
import { ApiError } from '@/api/client';

export const MSG = {
  sent: 'कोड आपके ईमेल पर भेज दिया गया है।',
  badEmail: 'कृपया सही ईमेल लिखें।',
  wait: 'कृपया एक मिनट बाद फिर से कोड माँगें।',
  wrongCode: 'कोड सही नहीं है या उसकी समय सीमा खत्म हो गई है।',
  locked: 'बहुत बार गलत कोड डाला गया। नया कोड माँगें।',
  badCode: 'कृपया 6 अंकों का कोड लिखें।',
  network: 'इंटरनेट में दिक्कत है। कुछ देर बाद फिर कोशिश करें।',
  server: 'अभी लॉगिन नहीं हो पा रहा है। कुछ देर बाद फिर कोशिश करें।',
  deleted: 'आपका खाता और उससे जुड़ी जानकारी हटा दी गई है।',
  expired: 'आपका लॉगिन समाप्त हो गया है। फिर से लॉगिन करें। अगर आप अनुरोध भेज रहे थे, तो उसे दोबारा भेजें।',
  notSaved: 'आपकी जानकारी दर्ज नहीं हुई। फिर कोशिश करें।',
  alreadyJoined: 'इस ईमेल से पहले ही जुड़ चुके हैं। कृपया लॉगिन करें।',
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function messageFor(err: unknown): string {
  const byStatus: Record<number, string> = { 0: MSG.network, 401: MSG.wrongCode, 422: MSG.badEmail, 423: MSG.locked, 429: MSG.wait };
  return (err instanceof ApiError && byStatus[err.status]) || MSG.server;
}
