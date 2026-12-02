Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
Name "القراءات العشر"
OutFile "..\dist\QiraatAshr-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\QiraatAshr"
RequestExecutionLevel user
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\QiraatAshr.exe"
!define MUI_FINISHPAGE_RUN_TEXT "تشغيل القراءات العشر الآن"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Arabic"
VIProductVersion "2.3.0.0"
VIAddVersionKey /LANG=${LANG_ARABIC} "ProductName" "القراءات العشر"
VIAddVersionKey /LANG=${LANG_ARABIC} "FileDescription" "القراءات العشر - مثبت"
VIAddVersionKey /LANG=${LANG_ARABIC} "FileVersion" "2.3.0"
VIAddVersionKey /LANG=${LANG_ARABIC} "LegalCopyright" ""

Section "Install"
  ; أغلق التطبيق إن كان مفتوحًا وانتظر حتى يتحرر الملف
  StrCpy $0 0
  killloop:
    nsExec::Exec 'taskkill /IM QiraatAshr.exe /F /T'
    Sleep 1200
    ClearErrors
    IfFileExists "$INSTDIR\QiraatAshr.exe" 0 killdone
    Delete "$INSTDIR\QiraatAshr.exe"
    IfErrors 0 killdone
    IntOp $0 $0 + 1
    IntCmp $0 8 killask killloop killask
  killask:
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "تطبيق القراءات العشر ما زال مفتوحًا. أغلقه (أو أعد تشغيل الجهاز) ثم اضغط إعادة المحاولة." IDRETRY killretry
    Abort
  killretry:
    StrCpy $0 0
    Goto killloop
  killdone:
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\القراءات العشر.lnk" "$INSTDIR\QiraatAshr.exe" "" "$INSTDIR\QiraatAshr.exe" 0
  CreateShortCut "$SMPROGRAMS\القراءات العشر.lnk" "$INSTDIR\QiraatAshr.exe" "" "$INSTDIR\QiraatAshr.exe" 0
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "DisplayName" "القراءات العشر"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "DisplayIcon" "$INSTDIR\QiraatAshr.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "DisplayVersion" "2.3.0"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "NoModify" 1
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /IM QiraatAshr.exe /F'
  Delete "$DESKTOP\القراءات العشر.lnk"
  Delete "$SMPROGRAMS\القراءات العشر.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr"
SectionEnd
