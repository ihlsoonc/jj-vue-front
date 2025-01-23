# Quasar 빌드 실행
quasar build

# 변수 정의
$appName = "kpclogin"  # 프로젝트 명 
$destinationPath = "../kpcloginserver/src/main/resources/static/$appName/"

# 대상 디렉토리가 없는 경우 생성
if (-not (Test-Path -Path $destinationPath)) {
    New-Item -ItemType Directory -Path $destinationPath
}

# 기존 디렉토리 내용 삭제
if (Test-Path $destinationPath) {
    Remove-Item -Path "$destinationPath\*" -Recurse -Force
}

# dist\spa의 파일을 대상 경로로 복사
Copy-Item -Path "dist\spa\*" -Destination $destinationPath -Recurse -Force


