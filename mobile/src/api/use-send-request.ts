// Sends a new request and keeps what the form shows meanwhile: waiting, or why it failed
import { useState } from 'react';
import { ApiError } from './client';
import { newRequestId, saveRequest, type NewRequest } from './requests';

const MSG = {
  // The request may have been saved even though the answer did not arrive
  noAnswer: 'सर्वर से जवाब नहीं मिला। दोबारा भेजने से पहले “मेरे अनुरोध” में देख लें कि अनुरोध दर्ज हुआ या नहीं।',
  refused: 'अनुरोध दर्ज नहीं हुआ। कुछ देर बाद फिर कोशिश करें।',
};

// onSaved gets the request's ID, only after the server has saved it
export function useSendRequest(onSaved: (id: string) => void) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  async function send(request: Omit<NewRequest, 'id' | 'sent'>) {
    if (busy) return;
    setBusy(true);
    setFailure('');
    try {
      const sent = new Date().toLocaleString('hi-IN', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
      const saved = await saveRequest({ ...request, id: newRequestId(), sent });
      onSaved(saved.id);
    } catch (err) {
      setFailure(err instanceof ApiError && err.status === 0 ? MSG.noAnswer : MSG.refused);
    }
    setBusy(false);
  }

  return { busy, failure, send };
}
