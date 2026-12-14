# 云游故宫发布与回滚

[生产站点](https://yunyou.binnwu.top/) 由腾讯云轻量应用服务器上的 Nginx 提供。HTML 内含程序、材质与首帧，只需部署一个静态文件。浏览器支持 gzip 时，Nginx 会发送预压缩副本。无需另设对象存储、应用端口、Node.js 服务或数据库。

## 发布新版

1. 在本地运行 `npm ci --include=dev` 和 `npm run verify`。将修改提交到 GitHub 的 `main`。
2. 等待 [Palace Walk 工作流](https://github.com/webwyb/palace-walk/actions/workflows/ci.yml) 的 `check`、`release` 都成功。PR 只做校验。工作流使用临时 GitHub 令牌发布静态文件，没有腾讯云管理权限。
3. 打开对应的 [Release](https://github.com/webwyb/palace-walk/releases)。从标签 `site-<提交>` 取 40 位提交值，从说明取 64 位 HTML SHA-256。也可在本地运行 `git rev-parse HEAD` 和 `shasum -a 256 dist/index.html` 对照。不要把压缩文件或 GitHub 制品的摘要当作网页摘要。
4. 在腾讯云轻量应用服务器的「执行命令」里运行以下命令，超时可设为 1200 秒。替换引号中的两个值。服务器经 HTTPS 分段下载并核对完整性。跨境网络超时时可重复执行同一命令，已完整下载的分段会保留到拼接完成。

```sh
python3 /usr/local/libexec/palace-walk-publish '40位提交值' '64位HTML校验值'
```

若服务器暂时无法访问 GitHub，可在对应提交下运行 `npm run pack:zip`，通过腾讯云管理通道上传 `release/palace-walk-site.zip`，在命令末尾追加 `--site-zip /服务器上的文件路径/palace-walk-site.zip`。仍应使用 GitHub Release 的 HTML 摘要校验内容。源码包不能用于这一步。

发布脚本在 `/srv/palace-walk/releases/<提交>` 准备文件，校验通过后原子切换 `current`，再从本机通过正式域名校验 TLS、版本和正文。检查失败会自动切回上一版。日常发布无需重载 Nginx。自动构建结束后，服务器由运营者执行上面的命令切换版本。

## 检查与回滚

在服务器外确认 [当前提交](https://yunyou.binnwu.top/version.json) 和网页校验值。HTTP 应返回 308 并跳转到相同路径的 HTTPS，解压后的 SHA-256 应与对应 Release 一致。

```sh
curl -fsSI http://yunyou.binnwu.top/
curl -fsS https://yunyou.binnwu.top/version.json
curl -fsS --compressed https://yunyou.binnwu.top/ | shasum -a 256
```

回滚时用旧版提交值与旧版 HTML 摘要再运行一次发布命令。脚本会先核验已有文件，可直接复用本机版本。保留当前版本和所需的回滚版本，定期检查磁盘空间。普通推送不会更新服务器配置或替换服务器上的发布工具。

## 首次安装

以下步骤针对原有的 Ubuntu 24.04 主机。需要 Nginx、Certbot、Python 3、curl、现有的证书账户和 `certbot.timer`。迁移时先核对脚本中的域名、源仓库和主机地址。DNSPod 的 `binnwu.top` 下只需主机记录 `yunyou`、类型 A、默认线路、值 `49.233.60.125`、TTL 600 秒。

由管理员把核对过的 `deploy/` 文件放到服务器的临时目录。先确认新站配置路径未被占用、验证目录 `/var/www/letsencrypt/.well-known/acme-challenge` 可用。切换到包含 `publish.py` 和 `enable-site.sh` 的目录，执行下列命令。

```sh
set -eu
python3 publish.py --initial '40位提交值' '64位HTML校验值'
bash enable-site.sh
install -o root -g root -m 755 publish.py /usr/local/libexec/palace-walk-publish
```

`--initial` 仅用于新站在尚无 HTTPS 时准备首个版本。若已有 `current` 则不要重复执行。首次启用时只为本站开放 HTTP-01 验证路径，以 Certbot webroot 方式签发独立证书。Nginx 经 `nginx -t` 通过后平滑重载。配置和续期钩子分别在 `/etc/nginx/sites-available/palace-walk`、`/etc/letsencrypt/renewal-hooks/deploy/palace-walk-nginx`，后者只响应本域名。证书私钥只存放在服务器。

DNS 或证书设置变动后，可在服务器上单独验证本域名的续期流程。

```sh
systemctl is-active certbot.timer
certbot renew --cert-name yunyou.binnwu.top --dry-run --run-deploy-hooks --no-random-sleep-on-renew
```
