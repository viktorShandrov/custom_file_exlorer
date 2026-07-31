$WScriptShell = New-Object -ComObject WScript.Shell
$ShortcutPath = "$env:USERPROFILE\Desktop\FolderViewer.lnk"
$TargetPath = "$PSScriptRoot\dist-app\win-unpacked\FolderViewer.exe"

if (Test-Path $TargetPath) {
    $Shortcut = $WScriptShell.CreateShortcut($ShortcutPath)
    $Shortcut.TargetPath = $TargetPath
    $Shortcut.WorkingDirectory = "$PSScriptRoot\dist-app\win-unpacked"
    $Shortcut.Description = "Minimalist Custom File Explorer"
    $Shortcut.Save()
    Write-Host "Shortcut created successfully on Desktop: $ShortcutPath"
} else {
    Write-Host "Target executable not found yet: $TargetPath"
}
