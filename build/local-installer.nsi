Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
Name "مصحف الجابر للقراءات العشر الميسر"
OutFile "..\dist\QiraatAshr-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\QiraatAshr"
RequestExecutionLevel user
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\QiraatAshr.exe"
!define MUI_FINISHPAGE_RUN_TEXT "تشغيل مصحف الجابر للقراءات العشر الميسر الآن"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Arabic"
VIProductVersion "2.8.1.0"
VIAddVersionKey /LANG=${LANG_ARABIC} "ProductName" "مصحف الجابر للقراءات العشر الميسر"
VIAddVersionKey /LANG=${LANG_ARABIC} "FileDescription" "مصحف الجابر للقراءات العشر الميسر - مثبت"
VIAddVersionKey /LANG=${LANG_ARABIC} "FileVersion" "2.8.1"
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
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "تطبيق مصحف الجابر للقراءات العشر الميسر ما زال مفتوحًا. أغلقه (أو أعد تشغيل الجهاز) ثم اضغط إعادة المحاولة." IDRETRY killretry
    Abort
  killretry:
    StrCpy $0 0
    Goto killloop
  killdone:
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  Delete "$DESKTOP\القراءات العشر.lnk"
  Delete "$DESKTOP\مصحف جامع القراءات العشر الميسر.lnk"
  Delete "$SMPROGRAMS\مصحف جامع القراءات العشر الميسر.lnk"
  Delete "$SMPROGRAMS\القراءات العشر.lnk"
  CreateShortCut "$DESKTOP\مصحف الجابر للقراءات العشر الميسر.lnk" "$INSTDIR\QiraatAshr.exe" "" "$INSTDIR\QiraatAshr.exe" 0
  CreateShortCut "$SMPROGRAMS\مصحف الجابر للقراءات العشر الميسر.lnk" "$INSTDIR\QiraatAshr.exe" "" "$INSTDIR\QiraatAshr.exe" 0
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "DisplayName" "مصحف الجابر للقراءات العشر الميسر"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "DisplayIcon" "$INSTDIR\QiraatAshr.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "DisplayVersion" "2.8.1"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr" "NoModify" 1
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /IM QiraatAshr.exe /F'
  Delete "$DESKTOP\مصحف الجابر للقراءات العشر الميسر.lnk"
  Delete "$SMPROGRAMS\مصحف الجابر للقراءات العشر الميسر.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\QiraatAshr"
SectionEnd
