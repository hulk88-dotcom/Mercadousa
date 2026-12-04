export function normalizePhone(input) {
  const phone = input.trim().replace(/[\s().-]/g, '');
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

export function isSmsCode(code) {
  return /^\d{6}$/.test(code);
}
