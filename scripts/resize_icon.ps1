Add-Type -AssemblyName System.Drawing
$iconPath = "c:\Users\BetaTest\Downloads\cap_redirs\sharepoint-link-capturer\src\icon.png"
$tempPath = "c:\Users\BetaTest\Downloads\cap_redirs\sharepoint-link-capturer\src\icon_temp.png"
$img = [System.Drawing.Image]::FromFile($iconPath)
$canvas = New-Object System.Drawing.Bitmap(48, 48)
$graphic = [System.Drawing.Graphics]::FromImage($canvas)
$graphic.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphic.DrawImage($img, 0, 0, 48, 48)
$canvas.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
$img.Dispose()
$graphic.Dispose()
$canvas.Dispose()

Remove-Item $iconPath -Force
Move-Item $tempPath $iconPath
