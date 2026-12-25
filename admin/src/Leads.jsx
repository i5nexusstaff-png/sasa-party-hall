import { useEffect, useState } from 'react';
import { FaFileExcel, FaPhoneAlt, FaTrash, FaWhatsapp } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { Badge, Empty, ErrorNote, Loading, Title } from './ui';
import { Tabs, ask } from './controls';
import { TEXT, TIME, allRows, moment, saveExcel } from './excel';
import { leadLink } from './whatsapp';

const SHOWN = 500; // on the page; the Excel file has every lead

const statuses = {
  new: ['New', 'wait'],
  contacted: ['Contacted', 'off'],
  booked: ['Booked', 'good'],
  closed: ['Not interested', 'bad'],
};
const tabs = [{ id: 'all', name: 'All leads', short: 'All' }, ...Object.entries(statuses).map(([id, [name]]) => ({ id, name, short: id === 'closed' ? 'Closed' : name }))];

const when = (at) =>
  new Date(at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

const pageNames = { '/': 'Home', '/about': 'About', '/services': 'Services', '/gallery': 'Gallery', '/contact': 'Contact', '/faq': 'FAQ' };
const pageName = (l) => pageNames[l.page] ?? l.page;

const columns = [
  ['Received', 23, TIME, (l) => moment(l.created_at)],
  ['Name', 26, TEXT, (l) => l.name],
  ['Phone', 18, TEXT, (l) => l.phone],
  ['Email', 30, TEXT, (l) => l.email],
  ['Status', 16, TEXT, (l) => statuses[l.status][0]],
  ['Sent from page', 18, TEXT, pageName],
];

async function exportLeads() {
  const rows = await allRows(() => supabase.from('leads').select('*').order('created_at', { ascending: false }).order('id'));
  if (!rows.length) throw new Error('There are no leads to download yet.');
  await saveExcel(rows, columns, 'Leads');
}

/** People who left their number in the enquiry pop-up on the website. */
export default function Leads({ onLeads }) {
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const { data, error, reload } = useLoad(
    () => run(supabase.from('leads').select('*').order('created_at', { ascending: false }).order('id').limit(SHOWN)), []
  );
  const action = useAction();
  const excel = useAction();
  const leads = data ?? [];
  const count = (id) => leads.filter((l) => l.status === id).length;
  useEffect(() => {
    if (data) onLeads(data.filter((l) => l.status === 'new').length);
  }, [data, onLeads]);

  // New enquiries appear by themselves, also when coming back to this window
  useEffect(() => {
    const look = () => document.hidden || reload();
    const t = setInterval(look, 20000);
    window.addEventListener('focus', look);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', look);
      document.removeEventListener('visibilitychange', look);
    };
  }, [reload]);

  const wanted = search.trim().toLowerCase();
  const digits = wanted.replace(/[\s+-]/g, '');
  const shown = leads.filter((l) =>
    (tab === 'all' || l.status === tab)
    && (!wanted || l.name.toLowerCase().includes(wanted) || l.email.toLowerCase().includes(wanted)
      || (/^\d+$/.test(digits) && l.phone.replace(/\D/g, '').includes(digits)))
  );

  const change = async (l, status) => {
    if (await action.act(() => run(supabase.from('leads').update({ status }).eq('id', l.id)))) reload();
  };
  const remove = async (l) => {
    const yes = await ask({ title: 'Delete this lead?', text: `${l.name}, ${l.phone}, is removed for good. This cannot be undone.`, yes: 'Delete lead' });
    if (yes && (await action.act(() => run(supabase.from('leads').delete().eq('id', l.id))))) reload();
  };

  return (
    <>
      <Title
        note="People who left their number in the enquiry pop-up on the website. Newest first. New ones appear by themselves."
        action={
          <button type="button" disabled={excel.busy} onClick={() => excel.act(exportLeads)} className="b-main max-sm:w-full">
            <FaFileExcel /> {excel.busy ? 'Preparing…' : 'Download Excel'}
          </button>
        }
      >
        Leads
      </Title>
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <Tabs label="Kind of leads" value={tab} onChange={setTab} tabs={tabs.map((t) => ({ ...t, count: t.id === 'new' ? count('new') : 0 }))} />
        <label className="mb-6 w-full sm:w-64">
          <span className="sr-only">Search leads</span>
          <input type="search" className="field" placeholder="Name, phone or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      <div className="space-y-4">
        <ErrorNote>{excel.error || action.error || error}</ErrorNote>
        {!data && !error && <Loading />}
        {data && leads.length === 0 && <Empty>No leads yet. They appear here when a visitor fills in the enquiry form.</Empty>}
        {data && leads.length > 0 && shown.length === 0 && <Empty>No lead matches here.</Empty>}
        {shown.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-gold/50 bg-white">
            <table className="w-full text-left max-lg:block">
              <thead className="bg-maroon text-sm text-cream max-lg:hidden">
                <tr>{['Name', 'Phone', 'Email', 'Received', 'Status', ''].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h || <span className="sr-only">Actions</span>}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gold/40 max-lg:block">
                {shown.map((l) => (
                  <tr key={l.id} className={`align-middle max-lg:block max-lg:p-4 ${l.status === 'new' ? 'bg-gold-light/15' : ''}`}>
                    <td className="break-words font-semibold max-lg:block lg:max-w-[14rem] lg:px-4 lg:py-3">
                      <span className="flex flex-wrap items-center gap-2">{l.name} <Badge tone={statuses[l.status][1]}>{statuses[l.status][0]}</Badge></span>
                    </td>
                    <td className="whitespace-nowrap max-lg:mt-1 max-lg:block lg:px-4 lg:py-3"><a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`} className="underline-offset-4 hover:underline">{l.phone}</a></td>
                    <td className="break-all max-lg:block lg:max-w-[16rem] lg:px-4 lg:py-3">{l.email ? <a href={`mailto:${l.email}`} className="underline-offset-4 hover:underline">{l.email}</a> : <span className="text-dark/50 max-lg:hidden">–</span>}</td>
                    <td className="text-sm text-dark/75 max-lg:block lg:px-4 lg:py-3">{when(l.created_at)}{l.page && <span className="block text-xs">{pageName(l)} page</span>}</td>
                    <td className="max-lg:mt-3 max-lg:block lg:px-4 lg:py-3">
                      <select aria-label={`Status of ${l.name}`} className="field lg:min-w-[9.5rem]" value={l.status} disabled={action.busy} onChange={(e) => change(l, e.target.value)}>
                        {Object.entries(statuses).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}
                      </select>
                    </td>
                    <td className="max-lg:mt-3 max-lg:block lg:px-4 lg:py-3">
                      <span className="flex justify-end gap-2 max-lg:justify-start">
                        <a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${l.name}`} title="Call" className="b-line w-11 px-0"><FaPhoneAlt /></a>
                        <a href={leadLink(l)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${l.name}`} title="WhatsApp" className="b-line w-11 px-0"><FaWhatsapp className="text-green-800" /></a>
                        <button type="button" onClick={() => remove(l)} disabled={action.busy} aria-label={`Delete ${l.name}`} title="Delete" className="b-line w-11 px-0"><FaTrash /></button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {leads.length === SHOWN && <p className="text-center text-sm text-dark/70">The newest {SHOWN} are shown here. The Excel file has all of them.</p>}
      </div>
    </>
  );
}
