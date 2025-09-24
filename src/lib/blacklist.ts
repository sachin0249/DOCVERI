const blacklist = [
  'malicious.com',
  'phishing-site.net',
  'scam-alert.org',
  'bad-actor',
  'free-money',
  'virus-download',
];

export function checkBlacklist(content: string): boolean {
  if (!content) return false;
  const lowerCaseContent = content.toLowerCase();
  return blacklist.some(item => lowerCaseContent.includes(item));
}
