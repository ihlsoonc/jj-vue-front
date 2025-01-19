# Quasar 빌드 실행
quasar build

# 변수 정의
$appName = "kpchome"  # 프로젝트 명 
$destinationPath = "../kpcserver/src/main/resources/static/$appName/"
$indexFilePath = "$destinationPath/index$appName.html"

# 기존 디렉토리 내용 삭제
if (Test-Path $destinationPath) {
    Remove-Item -Path $destinationPath\* -Recurse -Force
}

# dist\spa의 파일을 대상 경로로 복사
Copy-Item -Path "dist\spa\*" -Destination $destinationPath -Recurse -Force

# 기존 index$appName.html 파일이 있으면 삭제 (중복 작업이지만 안전을 위해 유지)
if (Test-Path $indexFilePath) {
    Remove-Item -Path $indexFilePath -Force
}

# index.html을 index$appName.html로 이름 변경
Rename-Item -Path "$destinationPath/index.html" -NewName "index$appName.html"

# 복사 완료 메시지 출력
Write-Host "Copy completed to server : $destinationPath"