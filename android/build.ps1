$ErrorActionPreference='Stop'
$base="$env:LOCALAPPDATA\EvolveBuild"
$tools="$base\android-15"
$jar="$base\android-35\android.jar"
$env:JAVA_HOME='C:\Program Files\Java\jdk-24'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
function Invoke-BuildTool($exe, [string[]]$params) {
 & $exe @params
 if($LASTEXITCODE -ne 0){ throw "Failed $exe" }
}
$work=Join-Path $base ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Force "$work\res\drawable-nodpi","$work\classes" | Out-Null
Copy-Item dist\192.png "$work\res\drawable-nodpi\evolve.png"
Invoke-BuildTool "$tools\aapt.exe" @('package','-f','-M','android\AndroidManifest.xml','-S',"$work\res",'-A','dist','-I',$jar,'-F',"$work\app.apk")
Invoke-BuildTool javac @('--release','8','-classpath',$jar,'-d',"$work\classes",'android\Main.java')
Invoke-BuildTool jar @('cf',"$work\app.jar",'-C',"$work\classes",'.')
Invoke-BuildTool java @('-cp',"$tools\lib\d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$jar,'--output',$work,"$work\app.jar")
Push-Location $work
try{Invoke-BuildTool "$tools\aapt.exe" @('add','app.apk','classes.dex')}finally{Pop-Location}
Invoke-BuildTool "$tools\zipalign.exe" @('-f','4',"$work\app.apk","$work\aligned.apk")
$ks="$base\personal.p12"
if(!(Test-Path $ks)){
 $env:EVOLVE_PASS=[guid]::NewGuid().ToString()
 ConvertFrom-SecureString (ConvertTo-SecureString $env:EVOLVE_PASS -AsPlainText -Force) |Set-Content "$base\signing.txt"
 Invoke-BuildTool keytool @('-genkeypair','-keystore',$ks,'-storepass:env','EVOLVE_PASS','-alias','evolve','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=EVOLVE Local')
}else{
 $env:EVOLVE_PASS=[System.Net.NetworkCredential]::new('',(Get-Content "$base\signing.txt"|ConvertTo-SecureString)).Password
}
Invoke-BuildTool java @('-jar',"$tools\lib\apksigner.jar",'sign','--ks',$ks,'--ks-pass','env:EVOLVE_PASS','--out','EVOLVE.apk',"$work\aligned.apk")
Invoke-BuildTool java @('-jar',"$tools\lib\apksigner.jar",'verify','--verbose','EVOLVE.apk')
& "$tools\aapt.exe" dump badging EVOLVE.apk | Select-Object -First 10
