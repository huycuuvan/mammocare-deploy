#!/bin/bash
# Script deploy trên server từ Git repository
# Sử dụng: ./deploy_server_from_git.sh <git_url>

GIT_URL="$1"
DEPLOY_PATH="/var/www/html"
PROJECT_NAME="mammocare_bk0707-1"
SERVER_IP="14.225.207.122"

if [ -z "$GIT_URL" ]; then
    echo "Sử dụng: ./deploy_server_from_git.sh <git_repository_url>"
    echo "Ví dụ: ./deploy_server_from_git.sh https://github.com/username/repo.git"
    exit 1
fi

echo "=== Deploy từ Git Repository ==="
echo "Repository: $GIT_URL"
echo "Server: $SERVER_IP"
echo "Path: $DEPLOY_PATH/$PROJECT_NAME"
echo ""

# Di chuyển vào thư mục deploy
cd $DEPLOY_PATH

# Backup thư mục cũ (nếu có)
if [ -d "$PROJECT_NAME" ]; then
    BACKUP_NAME="${PROJECT_NAME}_backup_$(date +%Y%m%d_%H%M%S)"
    echo "Backup thư mục cũ: $BACKUP_NAME"
    mv $PROJECT_NAME $BACKUP_NAME
fi

# Clone repository
echo "Đang clone repository..."
git clone $GIT_URL $PROJECT_NAME

if [ $? -ne 0 ]; then
    echo "Lỗi: Không thể clone repository!"
    echo "Kiểm tra lại URL hoặc quyền truy cập repository"
    exit 1
fi

cd $PROJECT_NAME

# Cài đặt Composer dependencies
echo "Đang cài đặt dependencies..."
if command -v composer &> /dev/null; then
    composer install --no-dev --optimize-autoloader
else
    echo "Cảnh báo: Composer chưa được cài đặt"
    echo "Cài đặt composer: curl -sS https://getcomposer.org/installer | php && mv composer.phar /usr/local/bin/composer"
fi

# Tạo thư mục runtime và assets
echo "Tạo thư mục runtime và assets..."
mkdir -p runtime frontend/runtime backend/runtime console/runtime
mkdir -p web/assets frontend/web/assets backend/web/assets
mkdir -p upload

# Thiết lập quyền
echo "Thiết lập quyền..."
chmod -R 755 .
chmod -R 777 runtime frontend/runtime backend/runtime console/runtime
chmod -R 777 web/assets frontend/web/assets backend/web/assets
chmod -R 777 upload

# Copy file config mẫu (nếu có)
if [ -f "common/config/main-local.php.dist" ] && [ ! -f "common/config/main-local.php" ]; then
    echo "Tạo file config từ mẫu..."
    cp common/config/main-local.php.dist common/config/main-local.php
    cp common/config/params-local.php.dist common/config/params-local.php 2>/dev/null || true
    echo "⚠ Vui lòng chỉnh sửa file config với thông tin database/server thực tế!"
fi

echo ""
echo "=== Deploy hoàn tất! ==="
echo "Thư mục deploy: $DEPLOY_PATH/$PROJECT_NAME"
echo ""
echo "Các bước tiếp theo:"
echo "1. Chỉnh sửa file config: nano $DEPLOY_PATH/$PROJECT_NAME/common/config/main-local.php"
echo "2. Kiểm tra cấu hình web server (Nginx/Apache)"
echo "3. Truy cập website để kiểm tra"

