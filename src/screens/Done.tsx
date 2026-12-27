import type { Lang } from '../content/types';
import { t } from '../i18n';

export function Done({ lang, minutes, onBack }: { lang: Lang; minutes: number; onBack: () => void }) {
  return (
    <section className="card done">
      <span className="check-badge" aria-hidden="true">✓</span>
      <h1>{t(lang, 'doneTitle')}</h1>
      <p className="lead">{t(lang, 'doneBody', { m: minutes })}</p>
      <button className="primary" onClick={onBack}>{t(lang, 'backToCatalog')}</button>
    </section>
  );
}
