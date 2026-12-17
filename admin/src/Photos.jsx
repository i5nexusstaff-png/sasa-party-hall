import { useState } from 'react';
import { FaUpload } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { discard, upload } from './cloudinary';
import { Tabs, ask } from './controls';
import { Badge, Empty, ErrorNote, Label, Loading, Title } from './ui';
import { galleryCategories } from '../../src/data/gallery';
import { photo } from '../../src/lib/media';

const categories = galleryCategories.filter((c) => c !== 'All');

async function addPhoto(file, category, caption) {
  const saved = await upload(file);
  await run(supabase.from('gallery_photos').insert({ ...saved, category, caption }));
}

export default function Photos() {
  const { data, error, reload } = useLoad(
    () => run(supabase.from('gallery_photos').select('*').not('url', 'is', null).order('created_at', { ascending: false })), []
  );
  const uploading = useAction();
  const action = useAction();
  const [progress, setProgress] = useState('');
  const [section, setSection] = useState('All');
  const inSection = (s) => (data ?? []).filter((p) => s === 'All' || p.category === s);

  const add = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const files = f.getAll('files').filter((x) => x.size);
    let done = 0;
    const ok = await uploading.act(async () => {
      if (!files.length) throw new Error('Choose at least one photo.');
      for (const file of files) {
        setProgress(`Uploading ${done + 1} of ${files.length}…`);
        try {
          await addPhoto(file, f.get('category'), f.get('caption').trim());
        } catch (err) {
          throw new Error(done ? `${done} of ${files.length} photos were added. ${err.message}` : err.message);
        }
        done += 1;
      }
    });
    setProgress(ok ? `${done} ${done === 1 ? 'photo' : 'photos'} added to the website gallery.` : '');
    if (ok) form.reset();
    reload();
  };

  const change = async (fn) => {
    await action.act(fn);
    reload();
  };
  const remove = async (p) => {
    if (!(await ask({ title: 'Delete this photo?', text: 'It will be removed from the website gallery. This cannot be undone.', yes: 'Delete photo' }))) return;
    change(async () => {
      await run(supabase.from('gallery_photos').delete().eq('id', p.id));
      await discard(p.url);
    });
  };

  return (
    <>
      <Title note="Photos you add appear first in the website gallery.">Photos</Title>
      <form onSubmit={add} className="card mb-8 grid gap-4 md:grid-cols-3">
        <Label text="Photos (you can choose many)"><input className="field" type="file" name="files" multiple accept="image/jpeg,image/png,image/webp" /></Label>
        <Label text="Gallery section">
          <select className="field" name="category" defaultValue="Events">{categories.map((c) => <option key={c}>{c}</option>)}</select>
        </Label>
        <Label text="Caption (optional)"><input className="field" name="caption" maxLength={80} /></Label>
        <div className="space-y-3 md:col-span-3">
          <ErrorNote>{uploading.error}</ErrorNote>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={uploading.busy} className="b-main"><FaUpload /> {uploading.busy ? 'Uploading…' : 'Add to gallery'}</button>
            <span role="status" className="text-sm font-medium">{progress}</span>
          </div>
        </div>
      </form>

      <ErrorNote>{action.error || error}</ErrorNote>
      {!data && !error && <Loading />}
      {data?.length > 0 && (
        <Tabs
          label="Gallery section"
          value={section}
          onChange={setSection}
          tabs={['All', ...categories].filter((c) => inSection(c).length || c === section).map((c) => ({ id: c, name: c, count: inSection(c).length }))}
        />
      )}
      {data?.length > 0 && inSection(section).length === 0 && <Empty>No photos in this section.</Empty>}
      {data?.length === 0 && <Empty>Photos you add will appear here, and first in the website gallery.</Empty>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {inSection(section).map((p) => (
          <li key={p.id} className="card overflow-hidden !p-0">
            <img src={photo(p.url, 600)} alt={p.caption || p.category} loading="lazy" className={`h-44 w-full object-cover ${p.visible ? '' : 'opacity-40 grayscale'}`} />
            <div className="p-4">
              <p className="truncate font-medium">{p.caption || p.category}</p>
              <p className="mt-1 flex flex-wrap items-center justify-between gap-2 text-sm text-dark/75">{p.category} <Badge tone={p.visible ? 'good' : 'off'}>{p.visible ? 'On website' : 'Hidden'}</Badge></p>
              <div className="mt-3 flex gap-2">
                <button type="button" className="b-line flex-1" disabled={action.busy} onClick={() => change(() => run(supabase.from('gallery_photos').update({ visible: !p.visible }).eq('id', p.id)))}>
                  {p.visible ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="b-danger flex-1" disabled={action.busy} onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
