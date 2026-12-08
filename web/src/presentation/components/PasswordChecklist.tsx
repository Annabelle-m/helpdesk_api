import { PASSWORD_RULES } from "../../domain/password-policy";

/** Liste des critères du mot de passe, cochés au fil de la saisie. */
export const PasswordChecklist = ({ value }: { value: string }) => (
  <ul className="pw-rules" aria-label="Critères du mot de passe">
    {PASSWORD_RULES.map((r) => (
      <li key={r.label} className={value && r.test(value) ? "ok" : undefined}>{r.label}</li>
    ))}
  </ul>
);
