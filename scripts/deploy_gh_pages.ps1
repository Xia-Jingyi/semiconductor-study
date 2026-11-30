$ErrorActionPreference = "Stop"
$env:PATH = "C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;" + $env:PATH

Set-Location "D:\Semiconductor-Study\web"
npm run build

$tmp = "D:\Semiconductor-Study\.gh-pages-tmp"
if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
Copy-Item -Recurse -Force "D:\Semiconductor-Study\web\dist" $tmp
if (!(Test-Path "$tmp\.nojekyll")) { New-Item -ItemType File -Path "$tmp\.nojekyll" | Out-Null }

Set-Location $tmp
git init -b gh-pages
git config user.name "Xia-Jingyi"
git config user.email "Xia-Jingyi@users.noreply.github.com"
git add -A
git commit -m "Deploy Semiconductor Study PWA to GitHub Pages"
git remote add origin "https://github.com/Xia-Jingyi/semiconductor-study.git"
git push -f origin gh-pages

Set-Location "D:\Semiconductor-Study"
Remove-Item -Recurse -Force $tmp
Write-Host "Deployed! Live URL: https://xia-jingyi.github.io/semiconductor-study/"
