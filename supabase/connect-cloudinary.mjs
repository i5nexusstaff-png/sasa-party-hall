// npm run cloudinary
// Copies a short SQL command that stores CLOUDINARY_URL (from .env) encrypted in
// Supabase. Nothing is sent or shown here: you paste it into the SQL Editor.
import { execFileSync } from 'node:child_process';

try {
  process.loadEnvFile('.env');
} catch {
  console.error('No .env file found. Run this in the main project folder.');
  process.exit(1);
}
const url = (process.env.CLOUDINARY_URL || '').trim();
if (!/^cloudinary:\/\/\d+:[\w-]+@[\w-]+$/.test(url)) {
  console.error('CLOUDINARY_URL in .env is missing or incomplete. It looks like cloudinary://numbers:letters@name');
  process.exit(1);
}

const sql = `do $$
declare existing uuid;
begin
  select id into existing from vault.secrets where name = 'cloudinary_url';
  if existing is null then
    perform vault.create_secret('${url}', 'cloudinary_url');
  else
    perform vault.update_secret(existing, '${url}');
  end if;
end $$;
select 'Cloudinary connected: ' || split_part(decrypted_secret, '@', 2) as result
  from vault.decrypted_secrets where name = 'cloudinary_url';
`;

if (process.argv.includes('--print')) {
  process.stdout.write(sql);
} else {
  const [tool, ...args] = { win32: ['clip'], darwin: ['pbcopy'] }[process.platform] ?? ['xclip', '-selection', 'clipboard'];
  execFileSync(tool, args, { input: sql });
  console.log('Copied. In Supabase: SQL Editor > paste > Run. Then delete that query, because it contains your secret.');
}
