// Seed data for the `messages` collection. Production reads these from Firestore at runtime
// (run `npm run seed:messages`); the in-memory store loads them directly for tests and local dev.
// `{name}` placeholders are filled by server/lib/envelope.mjs.
const entries = {
  REQ201: {
    en: ['Report recorded.', 'Your anonymous report has been counted for today.', 'To get the issue fixed, also contact the municipal water department.'],
    mr: ['नोंद झाली.', 'तुमची निनावी नोंद आजच्या आकडेवारीत जोडली आहे.', 'समस्या सोडवण्यासाठी महापालिकेच्या पाणीपुरवठा विभागाशीही संपर्क साधा.'],
  },
  REQ400: {
    en: ['Invalid request.', 'The {field} value is not allowed.', 'Correct the request and retry.'],
    mr: ['विनंती अवैध आहे.', '{field} चे मूल्य स्वीकारता येत नाही.', 'विनंती दुरुस्त करून पुन्हा प्रयत्न करा.'],
  },
  REQ403: {
    en: ['Too many reports.', 'This connection has sent too many reports in the last hour.', 'Wait an hour before reporting again.'],
    mr: ['खूप जास्त नोंदी.', 'या कनेक्शनवरून गेल्या तासात खूप जास्त नोंदी पाठवल्या गेल्या.', 'पुन्हा नोंद करण्यापूर्वी एक तास थांबा.'],
  },
  REQ404: {
    en: ['Resource not found.', 'Nothing exists at {path}.', 'Verify the locality ID and retry.'],
    mr: ['माहिती सापडली नाही.', '{path} येथे कोणतीही माहिती नाही.', 'परिसराचा आयडी तपासून पुन्हा प्रयत्न करा.'],
  },
  REQ408: {
    en: ['Request timeout.', 'The server did not finish the request in time.', 'Retry the request.'],
    mr: ['विनंतीला जास्त वेळ लागला.', 'सर्व्हरने विनंती वेळेत पूर्ण केली नाही.', 'पुन्हा प्रयत्न करा.'],
  },
  REQ500: {
    en: ['Internal server error.', 'An unexpected error occurred.', 'Retry later.'],
    mr: ['सर्व्हरमध्ये त्रुटी.', 'अनपेक्षित त्रुटी आली.', 'थोड्या वेळाने पुन्हा प्रयत्न करा.'],
  },
}

export const seedMessages = Object.fromEntries(Object.entries(entries).flatMap(([code, locales]) =>
  Object.entries(locales).map(([locale, [text, description, userAction]]) =>
    [`${code}_${locale}`, { text, description, userAction }])))
