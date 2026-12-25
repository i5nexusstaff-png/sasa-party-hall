"""Puts the new website on the main address in an nginx settings file.

Used by go-live.sh, which keeps a backup and tests the result. Only the https `server { }`
of sasapartyhall.com changes: its folder, its page rules, /admin and /test. Certificates
and every other rule stay as they are.

    python3 nginx_go_live.py FILE      writes the new settings into FILE
Exit code 3: FILE has no https server for the domain. 4: nothing to change.
"""
import glob
import os
import re
import sys

DOMAIN = 'sasapartyhall.com'
MARK = '# ---- SASA main website (deploy/go-live.sh) ----'
END = '# ---- end of SASA main website ----'
FOLDER = '/var/www/sasa-new'

RULES = r"""
    if ($host = www.sasapartyhall.com) { return 301 https://sasapartyhall.com$request_uri; }

    # One address per page: /about/ -> /about, /about.html -> /about, /index.html -> /
    rewrite ^/index\.html$ / permanent;
    rewrite ^/(about|services|gallery|booking|contact|faq|privacy-policy|terms|cancellation-policy)(/|\.html)$ /$1 permanent;

    location = / { try_files /index.html =404; add_header Cache-Control "no-cache"; }

    # Every page is its own file (about.html ...); anything else is a real 404
    location / {
        try_files $uri $uri.html =404;
        add_header Cache-Control "no-cache";
    }
    error_page 404 /404.html;
    location = /404.html { internal; }

    # Files with a fingerprint in their name never change
    location ^~ /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    location ~* \.(?:webp|jpe?g|png|svg|ico)$ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=604800";
    }

    # The trial address now leads to the same page of the main website.
    # 302, not 301: browsers would remember a 301 and /test could not be used for a trial again
    location = /test { return 302 /; }
    location ^~ /test/ { rewrite ^/test/(.*)$ /$1 redirect; }

    location = /admin { return 301 /admin/; }
    location ^~ /admin/ {
        root /var/www/sasa-new;
        try_files $uri /admin/index.html;
        add_header X-Robots-Tag "noindex, nofollow" always;
        add_header Cache-Control "no-cache" always;
    }
"""
GZIP = """
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/css text/plain application/javascript text/javascript application/json application/xml text/xml image/svg+xml;
"""
# Rules of the old website that the new ones take the place of
REPLACED = {
    '/', '= /', '= /test', '= /admin', '/test', '/test/', '^~ /test/', '/admin', '/admin/', '^~ /admin/',
    '= /404.html', '/assets/', '^~ /assets/', '/assets', '= /index.html',
    r'~* \.(?:webp|jpe?g|png|svg|ico)$',
}

# The first words of each note in nginx-test-admin.conf
NOTES = (
    '---- New SASA website on trial', 'Paste inside the existing', '"listen 443 ssl", just before',
    'website keeps answering every other', 'The files are in /var/www/sasa-new', '---- end of trial',
)


def statements(text):
    """Splits settings into (kind, start, end, head): 'line' up to ';' or 'block' with its braces."""
    i, n = 0, len(text)
    while i < n:
        if text[i].isspace():
            i += 1
            continue
        if text[i] == '#':
            end = text.find('\n', i)
            i = n if end < 0 else end
            continue
        start, quote = i, None
        while i < n:
            c = text[i]
            if quote:
                if c == '\\':
                    i += 1
                elif c == quote:
                    quote = None
            elif c in '"\'' and (text[i - 1].isspace() or text[i - 1] == '('):
                quote = c
            elif c == '#' and text[i - 1].isspace():
                end = text.find('\n', i)
                i = n if end < 0 else end
                continue
            elif c == ';':
                yield 'line', start, i + 1, ' '.join(text[start:i].split())
                break
            # As nginx reads it: a { opens a block, also right after a word, except in ${name}
            elif c == '{' and text[i - 1] != '$':
                end = closing(text, i)
                yield 'block', start, end, ' '.join(text[start:i].split())
                i = end - 1
                break
            i += 1
        else:
            raise ValueError('the settings end in the middle of a rule')
        i += 1


def address(head):
    """'location =/admin' and 'location = "/admin"' are the same rule: '= /admin'."""
    sign, path = re.match(r'location\s*(=|~\*|~|\^~)?\s*(.*)$', head).groups()
    path = path.strip('"\'')
    return f'{sign} {path}' if sign else path


def replaced(kind, head):
    return kind == 'block' and re.match(r'location\b', head) is not None and address(head) in REPLACED


def with_includes(body):
    """Brings in the rules of an included file that has some of the replaced addresses."""
    parts, at = [], 0
    for kind, start, end, head in statements(body):
        if kind != 'line' or not head.startswith('include '):
            continue
        pattern = os.path.join('/etc/nginx', head.split(None, 1)[1].strip('"\''))
        texts = []
        for path in sorted(glob.glob(pattern)):
            with open(path, encoding='utf-8') as f:
                texts.append(f.read())
        if any(replaced(k, h) for t in texts for k, _, _, h in statements(t)):
            parts += [body[at:start], '\n'.join(texts)]
            at = end
    return ''.join(parts) + body[at:]


def closing(text, opening):
    """Position just after the } that belongs to the { at `opening`."""
    depth, i, quote = 0, opening, None
    while i < len(text):
        c = text[i]
        if quote:
            if c == '\\':
                i += 1
            elif c == quote:
                quote = None
        elif c in '"\'' and (text[i - 1].isspace() or text[i - 1] == '('):
            quote = c
        elif c == '#' and text[i - 1].isspace():
            i = text.find('\n', i)
            if i < 0:
                break
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if not depth:
                return i + 1
        i += 1
    raise ValueError('a { is never closed')


def https_server(text):
    """Where the inside of the website's own https server starts and ends."""
    found = []
    for kind, start, end, head in statements(text):
        if kind != 'block' or head != 'server':
            continue
        inside = text.index('{', start) + 1
        lines = [h for k, _, _, h in statements(text[inside:end - 1]) if k == 'line']
        names = [w for h in lines if h.startswith('server_name ') for w in h.split()[1:]]
        tls = any(re.match(r'listen\s+(\S+:)?443\b', h) for h in lines)
        # A server that only sends www visitors elsewhere is not the website
        if tls and DOMAIN in names:
            found.append((inside, end - 1))
    if len(found) > 1:
        raise ValueError(f'more than one https server for {DOMAIN}')
    return found[0] if found else None


def block(charset, gzip):
    return f'    {MARK}\n    root {FOLDER}/main;\n{charset}{RULES}{gzip}    {END}\n'


def http2(body):
    """Lets a browser fetch many photos over one connection. nginx before 1.25 wants it on the listen line."""
    if re.search(r'^\s*http2\s+on;', body, flags=re.M):
        return body
    return re.sub(r'^(\s*listen\s+[^;#\n]*\bssl\b)(?![^;\n]*\bhttp2\b)([^;\n]*;)', r'\1 http2\2', body, flags=re.M)


def go_live(text):
    where = https_server(text)
    if not where:
        return None
    body = text[where[0]:where[1]]
    if MARK in body:
        # Set up before: only bring this part up to date
        a, b = body.index(MARK), body.index(END) + len(END)
        gzip = GZIP if 'gzip on;' in body[a:b] else ''
        charset = '    charset utf-8;\n' if 'charset' in body[a:b] else ''
        body = body[:a] + block(charset, gzip).strip() + body[b:]
        return text[:where[0]] + http2(body) + text[where[1]:]
    body = with_includes(body)

    keep, at, has = [], 0, set()
    for kind, start, end, head in statements(body):
        name = head.split()[0]
        old = (
            replaced(kind, head)
            or (kind == 'line' and name in ('root', 'try_files'))
            or (kind == 'line' and name == 'error_page' and '404' in head.split())
            or (kind == 'block' and name == 'if' and f'www.{DOMAIN}' in head)
        )
        if old:
            keep.append(body[at:start])
            at = end
        else:
            has.add(name)
    keep.append(body[at:])
    rest = ''.join(keep)
    # The notes around the trial rules, which are gone. Only the notes: other rules may stand between them
    rest = re.sub(r'^[ \t]*# (' + '|'.join(map(re.escape, NOTES)) + r').*\n?', '', rest, flags=re.M)
    rest = re.sub(r'(\n[ \t]*){3,}', '\n\n    ', rest).rstrip()

    charset = '' if 'charset' in has else '    charset utf-8;\n'
    gzip = '' if any(h.startswith('gzip') for h in has) else GZIP
    return text[:where[0]] + http2(rest) + '\n\n' + block(charset, gzip) + text[where[1]:]


if __name__ == '__main__':
    path = sys.argv[1]
    with open(path, encoding='utf-8') as f:
        before = f.read()
    try:
        after = go_live(before)
    except ValueError as problem:
        sys.exit(f'Cannot read {path}: {problem}')
    if after is None:
        sys.exit(3)
    if after == before:
        sys.exit(4)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(after)
