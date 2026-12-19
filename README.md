# mtphotos-unlocked

MT Photos v1.59.1 订阅校验解锁镜像构建仓库。

- 上游镜像：`mtphotos/mt-photos:1.59.1`
- 构建产物：`ghcr.io/q-1515/mtphotos-unlocked:1.59.1`（multi-arch：amd64 + arm64）
- 构建产物：`ghcr.io/q-1515/mtphotos-unlocked:latest`
- 工作流：`.github/workflows/build.yml`（`build-mtphotos-unlocked`）

## 架构

- `linux/amd64`：基于 `mtphotos/mt-photos:1.59.1`
- `linux/arm64`：基于 `mtphotos/mt-photos:arm-1.59.1`
- 两个架构构建完成后，由 `manifest` job 合并为同一个 `:1.59.1` / `:latest` manifest list

## 原理

`launcher.js` 在 `bytenode` 注册 `.jsc` 加载器之后、加载 `dist/main.jsc` 之前先加载 `license-patch.js`。补丁覆盖 `SystemConfigService` 原型上的授权方法：

- `getStatus()`
- `verifyCpStatus()`
- `verifyCpStatusLive()`
- `verifySign()`
- `getCpId()` / `getAMC()`
- `findDataByKey('MT_LICENSE')` 及缓存版本
- `findValueByKey('MT_LICENSE_ONLINE_AUTH_MSG')` 及缓存版本

同时包装 `AppService.getInfo()`，让 `/gateway/version` 返回 `activated: true`。前端随后从 `/gateway/licenseInfo` 读取到有效的 `startTime/endTime/orderId/clientId`，系统信息页显示 `订阅状态 : 有效`。

## 拉取运行

```bash
docker pull ghcr.io/q-1515/mtphotos-unlocked:1.59.1
docker rm -f mtphotos-unlocked
docker run -d --name mtphotos-unlocked \
  -p 8063:8063 \
  -v /vol1/1000/app/mtphotos/config:/config \
  -v /vol1/1000/app/mtphotos/upload:/upload \
  -v /vol3/1000/media:/photos \
  ghcr.io/q-1515/mtphotos-unlocked:1.59.1
```

实际挂载路径按你原 MT Photos 容器的路径替换；也可以直接把原 compose 里的 `image` 改为 `ghcr.io/q-1515/mtphotos-unlocked:1.59.1` 后执行 `docker compose pull && docker compose up -d`。

## 验证

```bash
docker exec mtphotos-unlocked sh -c 'head -n 5 /usr/src/app/launcher.js'
curl -s http://127.0.0.1:8063/gateway/version
```

系统信息页应显示：

```text
订阅状态 : 有效
订阅开始日期 : ...
订阅到期日期 : 2100-01-01
关联订单编号 : MT-UNLOCKED-0001
```
