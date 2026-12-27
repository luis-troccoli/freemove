import type { Lang } from '../content/types';
import { t } from '../i18n';

/** Difficulty as a coloured word: Gentle, Moderate, Challenging. */
export const Level = ({ lang, n }: { lang: Lang; n: 1 | 2 | 3 }) => <span className={`level l${n}`}>{t(lang, `level_${n}`)}</span>;
