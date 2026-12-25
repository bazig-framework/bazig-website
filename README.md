# Bazig website

Source code for [www.bazig.tech](https://www.bazig.tech), the documentation and landing site for the [Bazig](https://github.com/bazig-framework/bazig) web framework.

Looking to learn or use Bazig? Head to the [website](https://www.bazig.tech) or the [framework repository](https://github.com/bazig-framework/bazig).

## Development

Requires Git, Zig 0.17.1 and Bun 1.3.9. `zig build` calls Bun to turn the framework's documentation into pages. If you cloned without `--recurse-submodules`, or after pulling a new framework pin, run `git submodule update --init`.

```sh
git clone --recurse-submodules https://github.com/bazig-framework/bazig-website.git
cd bazig-website
zig build run              # Generate pages and serve locally
zig build test             # Run Zig unit tests
node tests/site.mjs        # Check routes, links, search index, installers and echo WebSocket
node tests/browser.mjs     # Run Playwright checks (Node 24, npm ci first)
```

To bump the pinned framework revision:

```sh
git -C vendor/bazig fetch origin
git -C vendor/bazig checkout <commit-or-tag>
git add vendor/bazig
```

## Deployment

Every push to `main` that passes CI is deployed to the server. CI sends the binary it tested, checks https://www.bazig.tech and restores the previous binary if that check fails. To deploy again without a new commit, run the **Website CI** workflow on `main`.

The site documents and installs the pinned framework revision, so move the pin only to a released tag.

### Set up the server

The server needs systemd, Caddy, curl and sudo, with [deploy/bazig-website.service](deploy/bazig-website.service) and [deploy/Caddyfile](deploy/Caddyfile) installed. CI does not update these two files or the script below. As root, from a checkout of this repository:

```sh
install -d -m 755 /opt/bazig-website
install -m 755 deploy/receive.sh /usr/local/sbin/bazig-website-deploy
useradd --create-home --shell /bin/bash deploy
echo 'deploy ALL=(root) NOPASSWD: /usr/local/sbin/bazig-website-deploy ""' > /etc/sudoers.d/bazig-website
chmod 440 /etc/sudoers.d/bazig-website && visudo -c
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
```

Create a key on your own machine with `ssh-keygen -t ed25519 -N '' -C bazig-website-deploy -f bazig-website-deploy`. On the server, put the public key in `/home/deploy/.ssh/authorized_keys` on one line that allows only the script:

```text
restrict,command="sudo /usr/local/sbin/bazig-website-deploy" ssh-ed25519 AAAA... bazig-website-deploy
```

### Set up GitHub

Create a `production` environment that only `main` can deploy to, then set `DEPLOY_HOST` last, because it turns deployment on:

| Name | Kind | Value |
| --- | --- | --- |
| `DEPLOY_SSH_KEY` | `production` secret | The private key |
| `DEPLOY_KNOWN_HOSTS` | `production` variable | The server's line from `ssh-keyscan -t ed25519 HOST`, compared with `/etc/ssh/ssh_host_ed25519_key.pub` on the server |
| `DEPLOY_HOST` | Repository variable | The server's host name or address |

[MIT licensed](LICENSE).
