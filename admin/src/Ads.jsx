import { useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { discard, upload } from './cloudinary';
import { Switch, ask } from './controls';
import { Badge, Dialog, Empty, ErrorNote, Label, Loading, Title } from './ui';
import { longDate, today } from '../../src/lib/booking';
import { isVideo, still } from '../../src/lib/media';

const places = { slide: 'First screen slideshow', home: 'Banner lower on the Home page', popup: 'Pop-up when the website opens' };

const stateOf = (ad) => {
  if (!ad.active) return ['Off', 'off'];
  if (ad.starts_on && ad.starts_on > today()) return [`Starts ${longDate(ad.starts_on)}`, 'wait'];
  if (ad.ends_on && ad.ends_on < today()) return ['Ended', 'off'];
  return ['Showing now', 'good'];
};

function AdForm({ ad, onClose, onSaved }) {
  const { busy, error, act } = useAction();
  const [placement, setPlacement] = useState(ad.placement ?? 'slide');
  const [percent, setPercent] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const ok = await act(async () => {
      if (f.starts_on && f.ends_on && f.ends_on < f.starts_on) throw new Error('The last day must be after the first day.');
      if (Boolean(f.button_text.trim()) !== Boolean(f.button_link.trim())) throw new Error('Fill in both the button text and its link, or leave both empty.');
      const row = {
        title: f.title.trim(), body: f.body.trim(), placement,
        button_text: f.button_text.trim(), button_link: f.button_link.trim(),
        starts_on: f.starts_on || null, ends_on: f.ends_on || null,
        media_url: f.remove_media ? null : ad.media_url ?? null,
      };
      if (row.button_link && !/^(\/|https?:\/\/|tel:)/.test(row.button_link)) {
        throw new Error('The button link must start with / or https:// or tel:');
      }
      if (placement === 'slide' && !f.media.size && !row.media_url) throw new Error('Choose a photo or video. The slideshow fills the whole screen.');
      if (f.media.size) {
        const saved = await upload(f.media, setPercent);
        row.media_url = saved.url;
        row.portrait = saved.portrait;
      }

      await run(ad.id ? supabase.from('ads').update(row).eq('id', ad.id) : supabase.from('ads').insert(row));
      if (ad.media_url !== row.media_url) await discard(ad.media_url);
    });
    setPercent(null);
    if (ok) onSaved();
  };

  return (
    <Dialog title={ad.id ? 'Edit ad' : 'New ad'} onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label text="Title"><input className="field" name="title" required maxLength={100} defaultValue={ad.title} /></Label></div>
        <div className="sm:col-span-2"><Label text="Description (optional)"><textarea className="field" name="body" rows="3" maxLength={600} defaultValue={ad.body} /></Label></div>
        <div className="sm:col-span-2">
          <Label text={placement === 'slide' ? 'Photo or video' : 'Photo or video (optional)'}>
            <input className="field" type="file" name="media" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" />
          </Label>
          <p className="mt-1 text-sm text-dark/75">Wide ones fill the screen; tall posters and reels work too. Videos: under 40 MB, played with sound.</p>
          {ad.media_url && (
            <div className="mt-2 flex items-center gap-4">
              <img src={still(ad.media_url, 300)} alt="Current ad" className="h-16 rounded-lg" />
              {placement !== 'slide' && (
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="remove_media" className="h-5 w-5 accent-maroon" /> Remove this {isVideo(ad.media_url) ? 'video' : 'photo'}</label>
              )}
            </div>
          )}
        </div>
        <div className="sm:col-span-2">
          <Label text="Where to show it">
            <select className="field" value={placement} onChange={(e) => setPlacement(e.target.value)}>
              {Object.entries(places).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </Label>
        </div>
        <Label text="Button text (optional)"><input className="field" name="button_text" maxLength={40} defaultValue={ad.id ? ad.button_text : 'Book Now'} /></Label>
        <Label text="Button link"><input className="field" name="button_link" maxLength={300} defaultValue={ad.id ? ad.button_link : '/booking'} /></Label>
        <Label text="First day (optional)"><input className="field" type="date" name="starts_on" defaultValue={ad.starts_on ?? ''} /></Label>
        <Label text="Last day (optional)"><input className="field" type="date" name="ends_on" defaultValue={ad.ends_on ?? ''} /></Label>
        <div className="space-y-4 sm:col-span-2">
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" disabled={busy} className="b-main w-full">{!busy ? 'Save ad' : percent === null || percent === 100 ? 'Saving…' : `Uploading ${percent}%`}</button>
        </div>
      </form>
    </Dialog>
  );
}

export default function Ads() {
  const [editing, setEditing] = useState(null);
  const action = useAction();
  const { data, error, reload } = useLoad(async () => {
    const [ads, settings] = await Promise.all([
      run(supabase.from('ads').select('*').order('created_at', { ascending: false })),
      run(supabase.from('site_settings').select('show_gift_offer').single()),
    ]);
    return { ads, gift: settings.show_gift_offer };
  }, []);

  const change = async (fn) => {
    await action.act(fn);
    reload();
  };
  const remove = async (ad) => {
    if (!(await ask({ title: 'Delete this ad?', text: `“${ad.title}” and its photo or video will be deleted. This cannot be undone.`, yes: 'Delete ad' }))) return;
    change(async () => {
      await run(supabase.from('ads').delete().eq('id', ad.id));
      await discard(ad.media_url);
    });
  };

  return (
    <>
      <Title note="Slides on the first screen, banners on the Home page and the pop-up." action={<button type="button" onClick={() => setEditing({})} className="b-main"><FaPlus /> New ad</button>}>Ads</Title>
      <div className="space-y-4">
        <ErrorNote>{action.error || error}</ErrorNote>
        {!data && !error && <Loading />}
        {data && (
          <>
            <Switch
              title="“2 Gifts Free” offer"
              note="Free E-Invitation and Video Invitation section on the Home page"
              checked={data.gift}
              disabled={action.busy}
              onChange={(on) => change(() => run(supabase.from('site_settings').update({ show_gift_offer: on }).eq('id', true)))}
            />
            {data.ads.length === 0 && <Empty>No ads yet. The first screen shows only your welcome message until you add one.</Empty>}
            <ul className="space-y-4">
              {data.ads.map((ad) => {
                const [label, tone] = stateOf(ad);
                return (
                  <li key={ad.id} className="card grid gap-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                    {ad.media_url ? <img src={still(ad.media_url, 400)} alt="" className="h-24 w-40 rounded-lg object-cover" /> : <span className="hidden sm:block" />}
                    <div className="min-w-0">
                      <Badge tone={tone}>{label}</Badge>
                      <h2 className="mt-1.5 break-words text-xl">{ad.title}</h2>
                      <p className="text-sm text-dark/80">{places[ad.placement]}{ad.media_url && isVideo(ad.media_url) && ', video'}{ad.ends_on && `, until ${longDate(ad.ends_on)}`}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="b-line" onClick={() => setEditing(ad)}>Edit</button>
                      <button type="button" className="b-line" disabled={action.busy} onClick={() => change(() => run(supabase.from('ads').update({ active: !ad.active }).eq('id', ad.id)))}>
                        {ad.active ? 'Turn off' : 'Turn on'}
                      </button>
                      <button type="button" className="b-danger" disabled={action.busy} onClick={() => remove(ad)}>Delete</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      {editing && <AdForm ad={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
