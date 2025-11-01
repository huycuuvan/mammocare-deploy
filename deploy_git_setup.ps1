# Script thiết lập Git và push code lên repository
# Sử dụng: .\deploy_git_setup.ps1

$RepoURL = Read-Host "Nhập URL repository Git (ví dụ: https://github.com/username/repo.git)"

Write-Host "`n=== Thiết lập Git Repository ===" -ForegroundColor Green

# Kiểm tra Git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Lỗi: Git chưa được cài đặt!" -ForegroundColor Red
    Write-Host "Vui lòng cài đặt Git từ: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Di chuyển vào thư mục project
$ProjectPath = "C:\Users\huynd\Downloads\mammocare_bk0707-1"
if (-not (Test-Path $ProjectPath)) {
    Write-Host "Lỗi: Không tìm thấy thư mục project!" -ForegroundColor Red
    exit 1
}

Set-Location $ProjectPath

Write-Host "`nBước 1: Khởi tạo Git repository..." -ForegroundColor Yellow

# Kiểm tra xem đã có .git chưa
if (Test-Path .git) {
    Write-Host "Đã có Git repository" -ForegroundColor Cyan
    $choice = Read-Host "Bạn có muốn khởi tạo lại? (y/n)"
    if ($choice -eq "y" -or $choice -eq "Y") {
        Remove-Item -Recurse -Force .git
        git init
    }
} else {
    git init
}

Write-Host "`nBước 2: Kiểm tra file .gitignore..." -ForegroundColor Yellow
if (-not (Test-Path .gitignore)) {
    Write-Host "Cảnh báo: Chưa có file .gitignore" -ForegroundColor Yellow
    Write-Host "Tạo file .gitignore..." -ForegroundColor Cyan
    # File .gitignore đã được tạo ở trên
}

Write-Host "`nBước 3: Thêm file vào Git..." -ForegroundColor Yellow
git add .

Write-Host "`nBước 4: Commit lần đầu..." -ForegroundColor Yellow
$commitMsg = Read-Host "Nhập message cho commit (hoặc Enter để dùng mặc định)"
if ([string]::IsNullOrWhiteSpace($commitMsg)) {
    $commitMsg = "Initial commit - Mammocare project"
}

git commit -m $commitMsg

Write-Host "`nBước 5: Thêm remote repository..." -ForegroundColor Yellow
if ([string]::IsNullOrWhiteSpace($RepoURL)) {
    $RepoURL = Read-Host "Nhập URL repository Git"
}

# Kiểm tra remote đã có chưa
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "Đã có remote origin: $existingRemote" -ForegroundColor Cyan
    $choice = Read-Host "Bạn có muốn thay đổi? (y/n)"
    if ($choice -eq "y" -or $choice -eq "Y") {
        git remote set-url origin $RepoURL
    }
} else {
    git remote add origin $RepoURL
}

Write-Host "`nBước 6: Push code lên repository..." -ForegroundColor Yellow
Write-Host "Branch sẽ được đặt tên là 'main'" -ForegroundColor Cyan

$branch = git branch --show-current 2>$null
if (-not $branch) {
    git branch -M main
    $branch = "main"
} elseif ($branch -ne "main") {
    git branch -M main
    $branch = "main"
}

Write-Host "`nĐang push code lên $RepoURL ..." -ForegroundColor Yellow
Write-Host "Nếu được hỏi username/password, sử dụng Personal Access Token" -ForegroundColor Cyan

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✓ Đã push code lên Git thành công!" -ForegroundColor Green
    Write-Host "`nBây giờ bạn có thể deploy trên server bằng lệnh:" -ForegroundColor Yellow
    Write-Host "ssh root@14.225.207.122" -ForegroundColor White
    Write-Host "cd /var/www/html" -ForegroundColor White
    Write-Host "git clone $RepoURL mammocare_bk0707-1" -ForegroundColor White
} else {
    Write-Host "`n✗ Có lỗi xảy ra khi push code" -ForegroundColor Red
    Write-Host "Kiểm tra lại:" -ForegroundColor Yellow
    Write-Host "  1. URL repository đúng chưa?" -ForegroundColor White
    Write-Host "  2. Repository đã được tạo trên GitHub/GitLab chưa?" -ForegroundColor White
    Write-Host "  3. Đã cấu hình authentication (token/SSH key) chưa?" -ForegroundColor White
}

Write-Host "`n=== Hoàn tất ===" -ForegroundColor Green

