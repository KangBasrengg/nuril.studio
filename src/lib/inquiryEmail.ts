interface InquiryCopy {
  emailSubject: string;
  emailIntro: string;
  emailFields: { location: string; currency: string; budget: string; deadline: string };
  emailDetected: string;
}

function countryName(code: string, lang: string): string {
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Email draft with the visitor's questions and the details Nuril needs for a quote. */
export function buildInquiryMailto(
  email: string,
  copy: InquiryCopy,
  lang: string,
  questions: string[],
  country: string | null
): string {
  const f = copy.emailFields;
  const location = country ? ` ${countryName(country, lang)} ${copy.emailDetected}` : "";
  const currency = country ? ` ${country === "ID" ? "IDR" : "USD"}` : "";
  const asked = questions.length
    ? `${copy.emailIntro}\n\n${questions.map((q) => `- ${q}`).join("\n").slice(-1200)}\n\n`
    : "";
  const body = `${asked}${f.location}:${location}\n${f.currency}:${currency}\n${f.budget}: \n${f.deadline}: \n`;
  // Mail clients expect CRLF line breaks
  return `mailto:${email}?subject=${encodeURIComponent(copy.emailSubject)}&body=${encodeURIComponent(
    body.replace(/\n/g, "\r\n")
  )}`;
}
