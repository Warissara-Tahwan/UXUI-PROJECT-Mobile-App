export function checks(password) {
  return [
    ["อย่างน้อย 10 ตัวอักษร", Array.from(password).length >= 10],
    ["พิมพ์เล็ก (a–z) อย่างน้อย 1 ตัว", /[a-z]/.test(password)],
    ["พิมพ์ใหญ่ (A–Z) อย่างน้อย 1 ตัว", /[A-Z]/.test(password)],
    ["ตัวเลข (0–9) อย่างน้อย 1 ตัว", /[0-9]/.test(password)],
    ["อักขระพิเศษอย่างน้อย 1 ตัว เช่น ! @ #", /[!-\/:-@[-`{-~]/.test(password)],
  ];
}

export function validPair(password, confirmation) {
  return password === confirmation && checks(password).every(([, ok]) => ok);
}
