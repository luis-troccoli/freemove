import type { Lang, Text } from '../content/types';
import { t } from '../i18n';

// Plain-language policy. Keep it true to the code: src/storage.ts is the only place that saves anything.
const PROMISES: { icon: string; text: Text }[] = [
  { icon: '🙈', text: { en: 'No names, emails or passwords', es: 'Sin nombres, correos ni contraseñas' } },
  { icon: '❤️', text: { en: 'Your health data stays on your device', es: 'Tus datos de salud se quedan en tu dispositivo' } },
  { icon: '🚫', text: { en: 'No ads, no tracking, and your data is never sold', es: 'Sin anuncios ni rastreo, y tus datos nunca se venden' } },
];

const SECTIONS: { icon: string; title: Text; body: Text }[] = [
  {
    icon: '📱',
    title: { en: 'What stays on your device', es: 'Lo que se queda en tu dispositivo' },
    body: {
      en: 'Your workout history, minutes and streak, the weights and reps you log, the workouts you build, your nickname, and your language and text size. They are saved only on this phone or computer. We never receive them.',
      es: 'Tu historial de ejercicio, minutos y días seguidos, los pesos y repeticiones que anotas, los entrenamientos que armas, tu apodo, y tu idioma y tamaño de letra. Se guardan solo en este teléfono o computadora. Nunca nos llegan.',
    },
  },
  {
    icon: '🗄️',
    title: { en: 'What we receive', es: 'Lo que recibimos' },
    body: {
      en: 'Nothing about you. FreeMove has no accounts, no database and no cookies. The company that hosts the site handles your internet address to send you the pages, like every website, and may keep it for a while in its security logs.',
      es: 'Nada sobre ti. FreeMove no tiene cuentas, base de datos ni cookies. La empresa que aloja el sitio usa tu dirección de internet para enviarte las páginas, como en cualquier sitio web, y puede guardarla un tiempo en sus registros de seguridad.',
    },
  },
  {
    icon: '🙅',
    title: { en: 'What we never ask for', es: 'Lo que nunca pedimos' },
    body: {
      en: 'Your name, email, phone, address, birthday, photo, location or a password.',
      es: 'Tu nombre, correo, teléfono, dirección, fecha de nacimiento, foto, ubicación ni una contraseña.',
    },
  },
  {
    icon: '👀',
    title: { en: 'Who can see what', es: 'Quién puede ver qué' },
    body: {
      en: 'Only people who use this device can see your progress. There are no ads and no outside analytics, fonts or video players: pictures and clips load from this site.',
      es: 'Solo quien use este dispositivo puede ver tu progreso. No hay anuncios ni herramientas externas de análisis, fuentes o reproductores de video: las imágenes y los videos se cargan desde este sitio.',
    },
  },
  {
    icon: '🗑️',
    title: { en: 'Deleting your data', es: 'Borrar tus datos' },
    body: {
      en: 'Open Settings and choose Delete my data on this device. That clears everything FreeMove saved about you. Clearing this site in your browser does the same, so your progress is not backed up anywhere.',
      es: 'Abre Ajustes y elige Borrar mis datos de este dispositivo. Eso borra todo lo que FreeMove guardó sobre ti. Borrar los datos de este sitio en tu navegador hace lo mismo, así que no hay una copia de tu progreso en otro lugar.',
    },
  },
];

export function Privacy({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  return (
    <section className="privacy">
      <button className="link" onClick={onBack}>← {t(lang, 'back')}</button>
      <header className="page-head">
        <h1>{t(lang, 'privacy')}</h1>
        <p className="lead">{t(lang, 'privacyIntro')}</p>
      </header>
      <ul className="privacy-promises">
        {PROMISES.map((p) => <li key={p.text.en}><span aria-hidden="true">{p.icon}</span>{p.text[lang]}</li>)}
      </ul>
      <div className="card privacy-list">
        {SECTIONS.map((s) => (
          <section key={s.title.en}>
            <span className="privacy-icon" aria-hidden="true">{s.icon}</span>
            <div><h2>{s.title[lang]}</h2><p>{s.body[lang]}</p></div>
          </section>
        ))}
      </div>
      <p className="hint">{t(lang, 'privacyFoot')}</p>
    </section>
  );
}
