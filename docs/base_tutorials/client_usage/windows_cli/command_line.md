---
title: "Windows 命令行客户端"
sidebar_position: 1
---

# NatureTunnel Windows 命令行客户端操作文档

## 介绍

- 本文档将逐步向您介绍如何在 Windows 平台上部署 NatureTunnel 内网穿透服务命令行客户端，并配置开机自启与后台运行。

## 操作步骤

### 准备工作

1. 使用浏览器或其他工具在 NatureTunnel 控制台 [软件下载](https://console.nrtun.com/release) 页面下载适合您操作系统架构的最新版 NrtunCli 命令行客户端（例如 `nrtun_cli_windows_amd64.exe`），并放入您的工作目录。

2. 在控制台 [隧道列表（隧道管理）](https://console.nrtun.com/tunnel/list) 页面，选择您创建的隧道，点击右侧操作下拉框中的 **生成客户端配置**，将配置内容复制到剪贴板。

3. 在您的工作目录下创建 `config.toml` 文件，将复制的配置内容写入该文件。

:::warning
由于程序涉及流量转发，可能会被部分杀毒软件误报为病毒，请将客户端添加至信任区，防止进程被杀。
:::
您获得的客户端配置应形如下面的格式：

```toml
[client]
server_addr =
control_port =
data_port =
dial_timeout_secs = 5
heartbeat_interval_secs = 15
log_level = "info"
max_reconnect_backoff_secs = 30
reconnect_backoff_secs = 2
udp_idle_secs = 60

[nrtun_config]
center_addr = "https://api.console.nrtun.com"
user_id = "..."
user_secret = "..."

[[tunnels]]
local_addr = ""
name = "" #这里是隧道id，不是隧道名称
remote_port = ""
type = ""
cert_path = "/path/to/your/cert" #仅当隧道类型为HTTPS时需要手动填写
key_path = "/path/to/your/key" #仅当隧道类型为HTTPS时需要手动填写
```

### 启动客户端

在您的工作目录中打开命令行（CMD 或 PowerShell），执行以下命令启动客户端：

```bash
./nrtun_cli_windows_amd64.exe -config ./config.toml
```

:::note
以上方式在前台运行，关闭命令行窗口后客户端将停止。如需长期后台运行，请参考下文配置开机自启。
:::
### 配置开机自启与后台运行

推荐使用 Windows **任务计划程序** 实现开机自启与后台运行。

#### 1. 创建启动脚本

在工作目录创建 `start_nrtun.bat`，内容如下：

```bat
@echo off
cd /d %~dp0
nrtun_cli_windows_amd64.exe -config config.toml
```

#### 2. 打开任务计划程序

按下 `Win + R`，输入 `taskschd.msc` 后回车，打开“任务计划程序”。

#### 3. 创建任务

- 点击右侧的 **创建任务**。
- 在“名称”中填写：

```text
NatureTunnel Client
```

#### 4. 配置运行方式

在“常规”标签页中勾选：

- **不管用户是否登录都要运行**
- **使用最高权限运行**

#### 5. 配置开机启动

在“触发器”标签页：

- 点击 **新建**
- “开始任务”选择：

```text
启动时
```

#### 6. 配置启动程序

在“操作”标签页：

- 点击 **新建**
- “操作”选择：

```text
启动程序
```

- “程序或脚本”填写您 `start_nrtun.bat` 的实际路径，例如：

```text
C:\path\to\your\start_nrtun.bat
```

#### 7. 保存任务

点击 **确定** 保存任务。

完成后，NatureTunnel 客户端将在 Windows 开机后自动后台运行。

### 管理自启动服务

#### 修改客户端配置

如需修改客户端配置，请先编辑工作目录下的 `config.toml`，保存后重启任务即可生效：

1. 打开“任务计划程序”，找到 `NatureTunnel Client` 任务。
2. 右键任务，点击 **结束**。
3. 再次右键任务，点击 **运行**。

#### 停止后台服务

如需停止客户端运行：

1. 打开“任务计划程序”，找到 `NatureTunnel Client` 任务。
2. 右键任务，点击 **结束**。

#### 禁用开机自启

如需关闭开机自启：

1. 打开“任务计划程序”，找到 `NatureTunnel Client` 任务。
2. 右键任务，点击 **禁用**。

客户端将不再随 Windows 开机自动启动。

#### 卸载自启动任务

如需彻底移除自启动任务：

1. 打开“任务计划程序”，找到 `NatureTunnel Client` 任务。
2. 右键任务，点击 **删除**。

删除后，NatureTunnel 客户端将不会再自动启动。

## 遇到问题如何求助

如果遇到问题，请添加 [控制台-帮助中心](https://console.nrtun.com/help) 内的用户交流群，发送隧道的脱敏日志友善寻求帮助。请注意，群内成员没有为您解决问题的义务，所以您需要注意您提问的方式。但在大部分情况下，群友都是很乐于助人的。
