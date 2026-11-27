# Installing the nginx security settings (Vultr / Ubuntu)

Run these on the server over SSH.

## 1. Copy the snippet into place

```bash
sudo cp deploy/nginx/security.conf /etc/nginx/snippets/getfood-security.conf
```

(Run this from wherever the repo is on the server, or upload `security.conf` with `scp` first.)

## 2. Include it in your site's HTTPS server block

Find your site config: usually `/etc/nginx/sites-available/default` or `/etc/nginx/sites-available/<your-domain>`.

```bash
sudo nano /etc/nginx/sites-available/default
```

Inside the `server { ... }` block that has `listen 443 ssl;`, add this line (e.g. right after `root ...;`):

```nginx
include /etc/nginx/snippets/getfood-security.conf;
```

Make sure the HTTP (port 80) server block only redirects to HTTPS:

```nginx
server {
    listen 80;
    server_name getfood.ph www.getfood.ph;
    return 301 https://$host$request_uri;
}
```

## 3. Test and reload

```bash
sudo nginx -t                  # must say "syntax is ok" and "test is successful"
sudo systemctl reload nginx
```

If `nginx -t` fails, nothing has changed on the live site: fix the error it reports and run it again.

## 4. Verify from your own computer

```bash
curl -sI https://getfood.ph | grep -iE 'content-security|x-content-type|x-frame|referrer|strict-transport|permissions'
curl -s -o /dev/null -w '%{http_code}\n' https://getfood.ph/.git/config     # must print 404
curl -s -o /dev/null -w '%{http_code}\n' https://getfood.ph/.gitignore      # must print 404
```

Then open the site in a browser with DevTools → Console open, and check that there are no red
"Refused to load…" (Content-Security-Policy) errors.

## If you add new third-party content later

The Content-Security-Policy only allows the site's own files, Google Fonts and the YouTube
embed. Adding, for example, an analytics script, a chat widget or an image from another domain
means adding that domain to the policy in **both** places:

- `security.conf` (the `Content-Security-Policy` header)
- the `<meta http-equiv="Content-Security-Policy">` tag at the top of each HTML page
