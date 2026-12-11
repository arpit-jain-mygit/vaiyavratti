import { currentSaved, savedList, useSavedContent, type SavedContent } from './content-store';

export interface Quote {
  text: string;
  meaning: string;
}

// Quotes shown one after another on the home screen
export const QUOTES: Quote[] = [
  { text: 'परस्परोपग्रहो जीवानाम्', meaning: 'जीवों का परस्पर उपकार — तत्त्वार्थ सूत्र' },
  { text: 'सम्यग्दर्शनज्ञानचारित्राणि मोक्षमार्गः', meaning: 'दर्शन, ज्ञान और चारित्र ही मोक्ष का मार्ग है — तत्त्वार्थ सूत्र 1.1' },
  { text: 'सत्त्वेषु मैत्रीप्रमोदकारुण्यमाध्यस्थ्यानि', meaning: 'सब जीवों के प्रति मैत्री, प्रमोद, करुणा और माध्यस्थ्य — तत्त्वार्थ सूत्र 7.11' },
  { text: 'जियो और जीने दो', meaning: 'जैन जीवन का मूल संदेश' },
  { text: 'उपयोगो लक्षणम्', meaning: 'चेतना (उपयोग) ही जीव की पहचान है — तत्त्वार्थ सूत्र 2.8' },
  { text: 'अहिंसा परमो धर्मः', meaning: 'अहिंसा ही परम धर्म है — जैन सिद्धांत' },
  { text: 'वैयावृत्य', meaning: 'सेवा करना आभ्यंतर तप है — तत्त्वार्थ सूत्र 9.20' },
  { text: 'साधुसमाधिर्वैयावृत्यकरणम्', meaning: 'साधु की समाधि में सहयोग और सेवा — तत्त्वार्थ सूत्र 6.24' },
  { text: 'चौका व मार्ग में सहयोग भी वैयावृत्य है', meaning: 'छोटी-सी सेवा भी धर्म है' },
  { text: 'साधर्मी वात्सल्य', meaning: 'अपने साधर्मी बंधु की सेवा जैन जीवन का मूल भाव है' },
];

// The quotes the admins saved, or the built-in ones
export const quotes = (from: SavedContent = currentSaved()): Quote[] => savedList<{ items: Quote[] }>('quotes', from)?.data.items ?? QUOTES;

export const useQuotes = (): Quote[] => quotes(useSavedContent());
