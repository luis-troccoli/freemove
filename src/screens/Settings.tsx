import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../content/types';
import { t } from '../i18n';
import { ADJECTIVES, ANIMALS, nicknameText, type Nickname } from '../nickname';
import { removeKeys } from '../storage';

interface Props {
  lang: Lang; setLang: (l: Lang) => void; large: boolean; setLarge: (b: boolean) => void;
  nick: Nickname; setNick: (n: Nickname) => void; onPrivacy: () => void;
}

// Settings dropdown (Settings, Privacy).
export function Settings(props: Props) {
  const { lang, nick } = props;
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!(e.target as Element).closest?.('.settings')) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('click', close); addEventListener('keydown', esc);
    return () => { removeEventListener('click', close); removeEventListener('keydown', esc); };
  }, [open]);

  return (
    <div className="settings">
      <button className="settings-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden="true">{ANIMALS[nick.animal].icon}</span>
        <span className="who"><b>{nicknameText(nick, lang)}</b><small>{t(lang, 'settings')}</small></span>
      </button>
      {open && (
        <div className="menu" role="menu">
          <button role="menuitem" onClick={() => { setOpen(false); dialog.current?.showModal(); }}>{t(lang, 'settings')}</button>
          <button role="menuitem" onClick={() => { setOpen(false); props.onPrivacy(); }}>{t(lang, 'privacy')}</button>
        </div>
      )}
      <SettingsDialog dialogRef={dialog} {...props} />
    </div>
  );
}

// No accounts on purpose: everything here lives on the device.
function SettingsDialog({ dialogRef: ref, lang, setLang, large, setLarge, nick, setNick }: Props & { dialogRef: React.RefObject<HTMLDialogElement> }) {
  const close = () => ref.current?.close();
  const wipe = () => {
    if (!confirm(t(lang, 'deleteConfirm'))) return;
    removeKeys(['move.history', 'move.mine', 'move.lifts', 'move.disclaimer', 'move.lang', 'move.large', 'move.nickname', 'move.breath']);
    location.reload();
  };
  return (
    <dialog ref={ref} className="account" aria-labelledby="account-title" onClick={(e) => e.target === ref.current && close()}>
      <button className="close" aria-label={t(lang, 'close')} onClick={close}>✕</button>
      <h2 id="account-title">{t(lang, 'settings')}</h2>
      <dl className="fields">
        <dt>{t(lang, 'nickname')}</dt>
        <dd className="nick-pick">
          <span className="nick-preview" aria-live="polite"><span aria-hidden="true">{ANIMALS[nick.animal].icon}</span> {nicknameText(nick, lang)}</span>
          {/* Word order follows the language: Brave Otter / Nutria Valiente. */}
          {(lang === 'es' ? ['animal', 'adjective'] as const : ['adjective', 'animal'] as const).map((part) => (
            <select key={part} aria-label={t(lang, part === 'animal' ? 'nickAnimal' : 'nickWord')} value={nick[part]} onChange={(e) => setNick({ ...nick, [part]: e.target.value })}>
              {Object.entries(part === 'animal' ? ANIMALS : ADJECTIVES).map(([k, v]) => <option key={k} value={k}>{v[lang]}</option>)}
            </select>
          ))}
        </dd>
        <dt><label htmlFor="acct-lang">{t(lang, 'language')}</label></dt>
        <dd>
          <select id="acct-lang" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </dd>
      </dl>
      <label className="check"><input type="checkbox" checked={large} onChange={(e) => setLarge(e.target.checked)} /> {t(lang, 'largerText')}</label>
      <p className="hint">{t(lang, 'privacyNote')}</p>
      <div className="spread">
        <button className="link danger" onClick={wipe}>{t(lang, 'deleteData')}</button>
        <button className="primary" onClick={close}>{t(lang, 'done')}</button>
      </div>
    </dialog>
  );
}
