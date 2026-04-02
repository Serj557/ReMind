export type ValidationResult = {
  ok: boolean;
  issues: string[];
};

export function validateEmail(emailRaw: string): ValidationResult {
  const email = emailRaw.trim();
  const issues: string[] = [];

  if (!email) issues.push("Введите email");
  // Требование: есть @, точка и доменная зона (.com/.ru/и т.д.)
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  if (email && !re.test(email)) issues.push("Email должен быть вида name@domain.tld");

  return { ok: issues.length === 0, issues };
}

export function validatePassword(password: string): ValidationResult {
  const issues: string[] = [];

  if (!password) issues.push("Введите пароль");
  if (password && password.length < 8) issues.push("Минимум 8 символов");
  if (password && !/[A-ZА-Я]/.test(password))
    issues.push("Добавьте хотя бы 1 заглавную букву");

  return { ok: issues.length === 0, issues };
}

