import { useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { ask } from './controls';
import { Badge, Empty, ErrorNote, Label, Loading, Title } from './ui';
import VideoCard from '../../src/components/VideoCard';
import { parseVideo } from '../../src/lib/videos';

export default function Testimonials() {
  const { data, error, reload } = useLoad(
    () => run(supabase.from('testimonials').select('*').order('created_at', { ascending: false })), []
  );
  const adding = useAction();
  const action = useAction();
  const [done, setDone] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const ok = await adding.act(async () => {
      const video = parseVideo(f.link);
      if (!video) {
        throw new Error('This is not an Instagram reel or YouTube video link. Open the video, choose Share, then Copy link, and paste it here.');
      }
      if (data?.some((v) => v.url === video.url)) throw new Error('This video is already in the list.');
      await run(supabase.from('testimonials').insert({ url: video.url, title: f.title.trim(), body: f.body.trim() }));
    });
    setDone(ok);
    if (!ok) return;
    form.reset();
    reload();
  };

  const change = async (query) => {
    await action.act(() => run(query));
    reload();
  };

  return (
    <>
      <Title note="Customer videos from Instagram and YouTube, shown on the Home page.">Testimonials</Title>
      <form onSubmit={add} onChange={() => setDone(false)} className="card mb-8 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <Label text="Instagram reel or YouTube link">
            <input className="field" name="link" required maxLength={500} inputMode="url" autoComplete="off" placeholder="https://www.instagram.com/reel/…  or  https://youtu.be/…" />
          </Label>
          <p className="mt-1 text-sm text-dark/75">The cover picture comes from Instagram or YouTube by itself. The video must be public.</p>
        </div>
        <Label text="Title (optional)"><input className="field" name="title" maxLength={60} placeholder="Example: A Magical First Birthday" /></Label>
        <Label text="Short text (optional)"><input className="field" name="body" maxLength={120} /></Label>
        <div className="space-y-3 md:col-span-2">
          <ErrorNote>{adding.error}</ErrorNote>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={adding.busy || !data} className="b-main"><FaPlus /> {adding.busy ? 'Adding…' : 'Add video'}</button>
            {done && <span role="status" className="text-sm font-medium text-green-800">Added to the website.</span>}
          </div>
        </div>
      </form>

      <ErrorNote>{action.error || error}</ErrorNote>
      {!data && !error && <Loading />}
      {data?.length === 0 && <Empty>No videos yet. This section stays hidden on the website until you add one.</Empty>}
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data?.map((v) => (
          <li key={v.id}>
            <VideoCard video={v} className={v.visible ? '' : 'opacity-40 grayscale'} />
            <p className="mt-3"><Badge tone={v.visible ? 'good' : 'off'}>{v.visible ? 'On website' : 'Hidden'}</Badge></p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="b-line flex-1" disabled={action.busy} onClick={() => change(supabase.from('testimonials').update({ visible: !v.visible }).eq('id', v.id))}>
                {v.visible ? 'Hide' : 'Show'}
              </button>
              <button
                type="button"
                className="b-danger flex-1"
                disabled={action.busy}
                onClick={async () => {
                  if (await ask({ title: 'Delete this video?', text: 'It will be removed from the website. It stays on Instagram or YouTube.', yes: 'Delete video' })) {
                    change(supabase.from('testimonials').delete().eq('id', v.id));
                  }
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
