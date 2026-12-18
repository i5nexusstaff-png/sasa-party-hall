# Try the new website at sasapartyhall.com/test

The current website stays at `sasapartyhall.com`. The new one opens at `/test`, its admin at `/admin`.

## 1. Build (on your computer, in the project folder)

```
npm run build:test
```

This makes `dist-test` with two folders, `test` and `admin`.

## 2. Upload

Make the folder on the server once, then copy both folders into it. Replace `root` if you sign in with another name.

```
ssh root@sasapartyhall.com "mkdir -p /var/www/sasa-new"
scp -r dist-test/test dist-test/admin root@sasapartyhall.com:/var/www/sasa-new/
```

## 3. Tell nginx about the two addresses (once)

Sign in with `ssh root@sasapartyhall.com` and find the website's settings file:

```
grep -rl sasapartyhall.com /etc/nginx/sites-enabled /etc/nginx/conf.d
```

Keep a copy outside that folder, then open the file (replace FILE with the name from above):

```
cp FILE /root/sasa-nginx-backup.conf
nano FILE
```

Paste everything from [nginx-test-admin.conf](nginx-test-admin.conf) inside the `server { ... }` block that has
`listen 443 ssl`, just before its last `}`. Save, then check and reload:

```
nginx -t && systemctl reload nginx
```

If `nginx -t` reports an error, nothing has changed on the website yet. Put the copy back and try again.

## 4. Check

- https://sasapartyhall.com/ : the current website, as before
- https://sasapartyhall.com/test/ : the new website
- https://sasapartyhall.com/admin/ : the admin sign-in

## Good to know

- Requests sent from `/test` are **real**: they use the same database and appear in the admin.
- `/test` is kept out of Google, so it does not compete with your current website.
- After changing the code, repeat steps 1 and 2 only.

## Make it the main website

On the server, in the project folder:

```
bash deploy/go-live.sh
```

It builds the website, puts it on `sasapartyhall.com`, and sends `/test` to it. The nginx settings are
backed up first and put back by themselves if anything fails. The old website's files are not touched.

- **Every later update:** `git pull && bash deploy/go-live.sh`
- **Back to the old website:** `bash deploy/go-live.sh undo`
