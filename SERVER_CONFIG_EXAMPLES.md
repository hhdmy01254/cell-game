# 细胞游戏网站 - 服务器配置文件示例

本文件提供了各种服务器环境下的配置文件示例，帮助您在不同的托管环境中正确配置您的细胞游戏网站。您可以根据自己实际使用的服务器类型，参考以下配置示例进行设置。

## 一、Apache服务器配置

如果您使用Apache服务器托管游戏网站，可以创建或修改`.htaccess`文件，放置在网站根目录。

### 基本配置（.htaccess）

```apache
# 启用重写引擎
RewriteEngine On

# 设置默认字符集
AddDefaultCharset UTF-8

# 缓存静态资源
<FilesMatch "\.(ico|pdf|flv|jpg|jpeg|png|gif|js|css|swf)$">
    Header set Cache-Control "max-age=86400, public"
</FilesMatch>

# 压缩HTML、CSS、JavaScript文件
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# 错误页面设置
ErrorDocument 404 /404.html

# 强制使用HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# 简化URL（可选）
# 将 /game/youth-guardian 重写为 /youth_guardian.html
RewriteRule ^game/youth-guardian$ youth_guardian.html [L]
RewriteRule ^game/anti-aging-simulator$ anti_aging_cell_game.html [L]
RewriteRule ^game/cell-defense$ cell_defense.html [L]
```

## 二、Nginx服务器配置

如果您使用Nginx服务器，可以在Nginx配置目录下创建或修改配置文件。

### 基本配置（nginx.conf）

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com www.your-domain.com;

    # SSL证书配置
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    # 网站根目录
    root /var/www/cell-games;
    index index.html game_collection.html;

    # 缓存设置
    location ~* \.(ico|css|js|gif|jpeg|png|svg|woff|ttf|eot)$ {
        expires 7d;
        add_header Cache-Control "public, max-age=604800";
    }

    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/javascript text/xml application/xml application/xml+rss text/javascript;

    # 错误页面
    error_page 404 /404.html;

    # 简化URL（可选）
    location /game/youth-guardian {
        try_files $uri /youth_guardian.html;
    }
    location /game/anti-aging-simulator {
        try_files $uri /anti_aging_cell_game.html;
    }
    location /game/cell-defense {
        try_files $uri /cell_defense.html;
    }
}
```

## 三、GitHub Pages自定义配置

如果您使用GitHub Pages托管游戏网站，可以创建一个`CNAME`文件来配置自定义域名。

### CNAME文件配置

在您的GitHub仓库根目录下创建一个名为`CNAME`的文件，内容为：

```
your-domain.com
www.your-domain.com
```

这将告诉GitHub Pages将您的域名指向仓库的GitHub Pages站点。

## 四、Netlify自定义配置

如果您使用Netlify托管游戏网站，可以创建一个`netlify.toml`文件来自定义构建和部署设置。

### netlify.toml配置

```toml
[build]
  publish = "."
  command = ""

[[redirects]]
  from = "/game/youth-guardian"
  to = "/youth_guardian.html"
  status = 200

[[redirects]]
  from = "/game/anti-aging-simulator"
  to = "/anti_aging_cell_game.html"
  status = 200

[[redirects]]
  from = "/game/cell-defense"
  to = "/cell_defense.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    Content-Security-Policy = "default-src 'self' 'unsafe-inline' 'unsafe-eval' https:"

[[headers]]
  for = "/*.html"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/*.{css,js,ico,png,jpg,jpeg,gif,svg,woff,woff2,ttf,eot}"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

## 五、Vercel自定义配置

如果您使用Vercel托管游戏网站，可以创建一个`vercel.json`文件来自定义部署设置。

### vercel.json配置

```json
{
  "rewrites": [
    {
      "source": "/game/youth-guardian",
      "destination": "/youth_guardian.html"
    },
    {
      "source": "/game/anti-aging-simulator",
      "destination": "/anti_aging_cell_game.html"
    },
    {
      "source": "/game/cell-defense",
      "destination": "/cell_defense.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    },
    {
      "source": "/*.html",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        }
      ]
    },
    {
      "source": "/*.{css,js,ico,png,jpg,jpeg,gif,svg,woff,woff2,ttf,eot}",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

## 六、PWA配置优化

为了更好地支持PWA（渐进式Web应用）功能，确保`game_collection_manifest.json`文件配置正确。

### game_collection_manifest.json优化示例

```json
{
  "name": "细胞王国",
  "short_name": "细胞游戏",
  "description": "细胞王国是一个集教育与娱乐于一体的细胞科学游戏平台，通过互动游戏帮助玩家了解生物学知识。",
  "start_url": "/game_collection.html",
  "display": "standalone",
  "background_color": "#5e35b1",
  "theme_color": "#5e35b1",
  "orientation": "any",
  "icons": [
    {
      "src": "/app_icon.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/app_icon.svg",
      "sizes": "512x512",
      "type": "image/svg+xml"
    }
  ],
  "related_applications": [],
  "prefer_related_applications": false
}
```

## 七、创建404错误页面

为了提升用户体验，建议创建一个自定义的404错误页面。

### 404.html示例

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>页面未找到 - 细胞王国</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body {
            font-family: 'Inter', system-ui, sans-serif;
        }
        .bg-gradient-custom {
            background: linear-gradient(135deg, #5e35b1 0%, #7e57c2 100%);
        }
    </style>
</head>
<body class="min-h-screen flex flex-col">
    <div class="flex-grow flex flex-col items-center justify-center p-4 bg-gradient-custom text-white">
        <div class="text-20xl font-bold mb-6">404</div>
        <h1 class="text-4xl font-bold mb-4">哎呀，页面不见了！</h1>
        <p class="text-xl mb-8 max-w-md text-center">您访问的页面可能已经被移动或删除了</p>
        <a href="/game_collection.html" class="px-8 py-3 bg-white text-primary font-medium rounded-lg shadow-lg hover:bg-primary/90 transition-all duration-300 hover:scale-105">
            返回游戏首页
        </a>
    </div>
    <footer class="bg-dark text-white py-6 text-center">
        <p>&copy; 2023 细胞王国 版权所有</p>
    </footer>
</body>
</html>
```

## 八、使用说明

1. 根据您使用的服务器类型，选择对应的配置文件示例
2. 将示例中的`your-domain.com`替换为您实际的域名
3. 根据您的实际需求调整配置参数
4. 将配置文件上传到服务器的相应位置
5. 重启服务器或重新加载配置使更改生效

## 九、注意事项

- 在修改服务器配置前，请备份原有的配置文件
- 配置更改后，可能需要清除浏览器缓存才能看到效果
- 不同的服务器版本可能有不同的配置语法，请根据您的服务器版本调整配置
- 如果您不确定如何配置，可以咨询您的主机提供商或参考官方文档

这些配置文件示例可以帮助您优化游戏网站的性能、安全性和用户体验。根据您选择的托管平台和服务器环境，选择合适的配置文件进行调整和使用。