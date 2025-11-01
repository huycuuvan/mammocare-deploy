# Hướng dẫn Deploy thủ công lên Server

## Cách 1: Sử dụng PowerShell Script (Windows)

### Bước 1: Chạy script deploy từ máy Windows

```powershell
# Mở PowerShell trong thư mục project
cd C:\Users\huynd\Downloads\mammocare_bk0707-1

# Chạy script deploy
.\deploy.ps1 -ServerIP "IP_SERVER" -ServerUser "root" -ServerPath "/var/www/html"
```

**Lưu ý:** Nếu có SSH key, thêm tham số:
```powershell
.\deploy.ps1 -ServerIP "IP_SERVER" -ServerUser "root" -SSHKey "C:\path\to\your\key.pem"
```

### Bước 2: SSH vào server và chạy các lệnh deploy

```bash
ssh root@IP_SERVER

# Di chuyển vào thư mục web
cd /var/www/html

# Backup thư mục cũ (nếu có)
[ -d mammocare_bk0707-1 ] && mv mammocare_bk0707-1 mammocare_bk0707-1_backup_$(date +%Y%m%d_%H%M%S)

# Tạo thư mục mới
mkdir -p mammocare_bk0707-1
cd mammocare_bk0707-1

# Giải nén file (thay tên file cho đúng)
tar -xzf /tmp/mammocare_bk0707-1_deploy_*.tar.gz

# Cài đặt dependencies
composer install --no-dev --optimize-autoloader

# Thiết lập quyền
chmod -R 755 .
chmod -R 777 runtime frontend/runtime backend/runtime console/runtime
chmod -R 777 web/assets frontend/web/assets backend/web/assets
chmod -R 777 upload

# Xóa file nén
rm /tmp/mammocare_bk0707-1_deploy_*.tar.gz
```

---

## Cách 2: Deploy thủ công từng bước

### Bước 1: Tạo file nén từ máy Windows

**Option A: Sử dụng tar (nếu có Git Bash hoặc WSL)**
```bash
# Trong Git Bash hoặc WSL
cd /c/Users/huynd/Downloads/mammocare_bk0707-1
tar -czf mammocare_deploy.tar.gz \
  --exclude='.git' \
  --exclude='vendor' \
  --exclude='runtime' \
  --exclude='web/assets' \
  --exclude='.idea' \
  --exclude='tests' \
  --exclude='*.log' \
  .
```

**Option B: Sử dụng 7-Zip hoặc WinRAR**
1. Chọn tất cả file/folder trong `mammocare_bk0707-1`
2. Bỏ chọn: `.git`, `vendor`, `runtime`, `.idea`, `tests`, các file `.log`
3. Nén thành file `.zip` hoặc `.tar.gz`

### Bước 2: Upload file lên server

**Sử dụng SCP từ Windows PowerShell:**
```powershell
# Upload file nén lên server
scp mammocare_deploy.tar.gz root@IP_SERVER:/tmp/
```

**Hoặc sử dụng WinSCP, FileZilla:**
- Host: IP_SERVER
- User: root
- Upload file vào thư mục `/tmp/`

### Bước 3: SSH vào server và giải nén

```bash
# SSH vào server
ssh root@IP_SERVER

# Di chuyển vào thư mục web
cd /var/www/html

# Backup (nếu có code cũ)
[ -d mammocare_bk0707-1 ] && mv mammocare_bk0707-1 mammocare_bk0707-1_backup_$(date +%Y%m%d_%H%M%S)

# Tạo thư mục mới
mkdir -p mammocare_bk0707-1
cd mammocare_bk0707-1

# Giải nén
tar -xzf /tmp/mammocare_deploy.tar.gz
# Hoặc nếu là file .zip:
# unzip /tmp/mammocare_deploy.zip

# Cài đặt Composer dependencies
composer install --no-dev --optimize-autoloader

# Thiết lập quyền
find . -type d -exec chmod 755 {} \;
find . -type f -exec chmod 644 {} \;

# Quyền ghi cho các thư mục runtime
chmod -R 777 runtime frontend/runtime backend/runtime console/runtime 2>/dev/null
chmod -R 777 web/assets frontend/web/assets backend/web/assets 2>/dev/null
chmod -R 777 upload 2>/dev/null

# Xóa file nén
rm /tmp/mammocare_deploy.*
```

---

## Cách 3: Sử dụng rsync (nếu có rsync trên Windows)

```powershell
# Cài đặt rsync qua WSL hoặc Git Bash
rsync -avz --exclude='vendor' --exclude='runtime' --exclude='.git' \
  ./ root@IP_SERVER:/var/www/html/mammocare_bk0707-1/
```

Sau đó trên server:
```bash
cd /var/www/html/mammocare_bk0707-1
composer install --no-dev --optimize-autoloader
chmod -R 777 runtime web/assets upload
```

---

## Cấu hình Web Server (Nginx/Apache)

### Nginx

Tạo file config: `/etc/nginx/sites-available/mammocare`

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/mammocare_bk0707-1;
    
    index index.php;
    
    location / {
        try_files $uri $uri/ /index.php?$args;
    }
    
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
    
    location ~ /\. {
        deny all;
    }
}
```

Kích hoạt:
```bash
ln -s /etc/nginx/sites-available/mammocare /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

### Apache

Tạo file config hoặc chỉnh sửa VirtualHost hiện có:
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/html/mammocare_bk0707-1
    
    <Directory /var/www/html/mammocare_bk0707-1>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

---

## Kiểm tra sau khi deploy

1. **Kiểm tra file config:**
   ```bash
   # Chỉnh sửa file config nếu cần
   nano /var/www/html/mammocare_bk0707-1/common/config/main.php
   ```

2. **Kiểm tra database connection:**
   - Đảm bảo database credentials đúng trong config

3. **Kiểm tra permissions:**
   ```bash
   ls -la /var/www/html/mammocare_bk0707-1/runtime
   ```

4. **Kiểm tra logs:**
   ```bash
   tail -f /var/www/html/mammocare_bk0707-1/runtime/logs/app.log
   ```

---

## Lưu ý quan trọng

- ✅ **KHÔNG** upload thư mục `vendor` (sẽ cài lại bằng composer)
- ✅ **KHÔNG** upload thư mục `runtime` (sẽ tự tạo trên server)
- ✅ **KHÔNG** upload file `.git`, `.idea`, `.vscode`
- ✅ Đảm bảo PHP version >= 7.4 trên server
- ✅ Đảm bảo đã cài đặt Composer trên server
- ✅ Kiểm tra và chỉnh sửa file config database trước khi deploy
- ✅ Backup database và code cũ trước khi deploy

