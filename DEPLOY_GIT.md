# Hướng dẫn Deploy qua Git

## Bước 1: Tạo Git Repository và Push lên GitHub/GitLab

### 1.1. Khởi tạo Git repository

```powershell
cd C:\Users\huynd\Downloads\mammocare_bk0707-1

# Khởi tạo Git
git init

# Thêm tất cả file (trừ những file trong .gitignore)
git add .

# Commit lần đầu
git commit -m "Initial commit - Mammocare project"
```

### 1.2. Tạo repository trên GitHub/GitLab

**Trên GitHub:**
1. Đăng nhập vào https://github.com
2. Click "New repository"
3. Đặt tên: `mammocare_bk0707` (hoặc tên bạn muốn)
4. **KHÔNG** check "Initialize with README"
5. Click "Create repository"

**Trên GitLab:**
1. Đăng nhập vào https://gitlab.com
2. Click "New project" -> "Create blank project"
3. Đặt tên: `mammocare_bk0707`
4. Click "Create project"

### 1.3. Push code lên Git

```powershell
# Thêm remote (thay YOUR_USERNAME và YOUR_REPO)
git remote add origin https://github.com/YOUR_USERNAME/mammocare_bk0707.git
# HOẶC
git remote add origin https://gitlab.com/YOUR_USERNAME/mammocare_bk0707.git

# Push code lên repository
git branch -M main
git push -u origin main
```

**Lưu ý:** Nếu GitHub/GitLab yêu cầu authentication, bạn có thể:
- Sử dụng Personal Access Token thay cho password
- Hoặc sử dụng SSH key: `git remote add origin git@github.com:YOUR_USERNAME/mammocare_bk0707.git`

---

## Bước 2: Deploy trên Server

### 2.1. SSH vào server

```bash
ssh root@14.225.207.122
# Password: MAzGkOysaxyz618NRUZp
```

### 2.2. Clone repository về server

```bash
# Di chuyển vào thư mục web
cd /var/www/html

# Backup thư mục cũ (nếu có)
[ -d mammocare_bk0707-1 ] && mv mammocare_bk0707-1 mammocare_bk0707-1_backup_$(date +%Y%m%d_%H%M%S)

# Clone repository (thay YOUR_USERNAME và YOUR_REPO)
git clone https://github.com/YOUR_USERNAME/mammocare_bk0707.git mammocare_bk0707-1
# HOẶC
git clone https://gitlab.com/YOUR_USERNAME/mammocare_bk0707.git mammocare_bk0707-1

# Nếu repo là private, sử dụng Personal Access Token:
# git clone https://YOUR_TOKEN@github.com/YOUR_USERNAME/mammocare_bk0707.git mammocare_bk0707-1

cd mammocare_bk0707-1
```

### 2.3. Cài đặt dependencies và thiết lập

```bash
# Cài đặt Composer dependencies
composer install --no-dev --optimize-autoloader

# Tạo thư mục runtime và assets nếu chưa có
mkdir -p runtime frontend/runtime backend/runtime console/runtime
mkdir -p web/assets frontend/web/assets backend/web/assets

# Thiết lập quyền
chmod -R 755 .
chmod -R 777 runtime frontend/runtime backend/runtime console/runtime
chmod -R 777 web/assets frontend/web/assets backend/web/assets
chmod -R 777 upload 2>/dev/null || true

# Copy file config mẫu (nếu có)
# cp common/config/main-local.php.dist common/config/main-local.php
# cp common/config/params-local.php.dist common/config/params-local.php
# Chỉnh sửa file config với thông tin database/server thực tế
```

---

## Bước 3: Cập nhật code sau này (Update)

### Trên máy local:

```powershell
cd C:\Users\huynd\Downloads\mammocare_bk0707-1

# Chỉnh sửa code...

# Commit và push
git add .
git commit -m "Update: Mô tả thay đổi"
git push origin main
```

### Trên server:

```bash
cd /var/www/html/mammocare_bk0707-1

# Pull code mới nhất
git pull origin main

# Cài đặt dependencies mới (nếu có thay đổi)
composer install --no-dev --optimize-autoloader

# Xóa cache (nếu cần)
rm -rf runtime/cache/*
rm -rf frontend/runtime/cache/*
rm -rf backend/runtime/cache/*

# Thiết lập lại quyền
chmod -R 777 runtime frontend/runtime backend/runtime
chmod -R 777 web/assets frontend/web/assets backend/web/assets
```

---

## Bước 4: Script Deploy tự động trên Server

Tạo file `/root/deploy.sh` trên server:

```bash
#!/bin/bash
# Script deploy tự động

DEPLOY_PATH="/var/www/html/mammocare_bk0707-1"
REPO_URL="https://github.com/YOUR_USERNAME/mammocare_bk0707.git"

cd $DEPLOY_PATH

echo "=== Pulling latest code ==="
git pull origin main

echo "=== Installing dependencies ==="
composer install --no-dev --optimize-autoloader

echo "=== Setting permissions ==="
chmod -R 755 .
chmod -R 777 runtime frontend/runtime backend/runtime console/runtime
chmod -R 777 web/assets frontend/web/assets backend/web/assets

echo "=== Clearing cache ==="
rm -rf runtime/cache/* frontend/runtime/cache/* backend/runtime/cache/*

echo "=== Deploy completed! ==="
```

Sử dụng:
```bash
chmod +x /root/deploy.sh
/root/deploy.sh
```

---

## Lưu ý quan trọng

1. **KHÔNG commit file config chứa thông tin nhạy cảm:**
   - Database passwords
   - API keys
   - Secret keys
   - Thêm vào `.gitignore` hoặc sử dụng `-local.php` files

2. **Thiết lập file config trên server:**
   - Copy `main-local.php.dist` thành `main-local.php`
   - Điền thông tin database/server thực tế

3. **Nếu repository là Private:**
   - Sử dụng Personal Access Token
   - Hoặc thiết lập SSH key trên server
   - Hoặc sử dụng Deploy keys

4. **Backup trước khi deploy:**
   - Backup database
   - Backup thư mục code cũ

