# Verification des droits d'acces (401 / 403) - EquipShare
# Usage (backend demarre) :  .\verifier-droits.ps1
# Les requetes d'ecriture visent des identifiants inexistants (999999) ou des corps vides :
# aucune donnee n'est modifiee.
param(
  [string]$Base = 'http://localhost:8081/api',
  [string]$Password = 'Demo1234!'
)

$comptes = [ordered]@{
  ADMIN       = 'admin@ecole.ma'
  RESPONSABLE = 'responsable@ecole.ma'
  ENCADRANT   = 'encadrant@ecole.ma'
  ETUDIANT    = 'etudiant@ecole.ma'
}

function Get-Token($email) {
  $body = @{ email = $email; motDePasse = $Password } | ConvertTo-Json
  (Invoke-RestMethod -Method Post -Uri "$Base/auth/login" -ContentType 'application/json' -Body $body).token
}

function Get-Status($method, $path, $token, $body) {
  $headers = @{}
  if ($token) { $headers['Authorization'] = "Bearer $token" }
  $params = @{ Method = $method; Uri = "$Base$path"; Headers = $headers; UseBasicParsing = $true; ContentType = 'application/json' }
  if ($body) { $params['Body'] = $body }
  try { return [int](Invoke-WebRequest @params).StatusCode }
  catch {
    if ($_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }
    return 0
  }
}

function Test-Expect($status, $expect) {
  switch ($expect) {
    'OK'      { return ($status -ge 200 -and $status -lt 300) }
    'DENIED'  { return ($status -eq 403) }
    'UNAUTH'  { return ($status -eq 401) }
    'ALLOWED' { return ($status -ne 0 -and $status -ne 401 -and $status -ne 403 -and $status -lt 500) }
  }
}

function T($m, $p, $e, $b = $null) { [pscustomobject]@{ M = $m; P = $p; E = $e; B = $b } }

$quota = '{"quotaHeures":5}'

# OK = 2xx | DENIED = 403 | UNAUTH = 401 | ALLOWED = autorise (400/404/409 attendus avec ces donnees factices)
$tests = [ordered]@{
  ETUDIANT = @(
    (T GET   '/auth/me' 'OK'),
    (T GET   '/equipements' 'OK'),
    (T GET   '/utilisateurs' 'DENIED'),
    (T POST  '/equipements' 'DENIED' '{}'),
    (T GET   '/equipements/responsables' 'DENIED'),
    (T POST  '/projets' 'DENIED' '{}'),
    (T PATCH '/projets/999999/quota' 'DENIED' $quota),
    (T PATCH '/reservations/999999/valider-encadrant' 'DENIED'),
    (T PATCH '/reservations/999999/confirmer' 'DENIED'),
    (T GET   '/journal' 'DENIED'),
    (T GET   '/dashboard/occupation' 'DENIED'),
    (T POST  '/reservations' 'ALLOWED' '{}')
  )
  ENCADRANT = @(
    (T GET   '/equipements' 'OK'),
    (T GET   '/utilisateurs' 'DENIED'),
    (T POST  '/equipements' 'DENIED' '{}'),
    (T POST  '/projets' 'ALLOWED' '{}'),
    (T PATCH '/projets/999999/quota' 'DENIED' $quota),
    (T PATCH '/reservations/999999/valider-encadrant' 'ALLOWED'),
    (T PATCH '/reservations/999999/confirmer' 'DENIED'),
    (T GET   '/journal' 'DENIED'),
    (T GET   '/dashboard/occupation' 'DENIED')
  )
  RESPONSABLE = @(
    (T GET   '/equipements' 'OK'),
    (T GET   '/utilisateurs' 'DENIED'),
    (T POST  '/equipements' 'ALLOWED' '{}'),
    (T POST  '/projets' 'DENIED' '{}'),
    (T PATCH '/projets/999999/quota' 'ALLOWED' $quota),
    (T PATCH '/reservations/999999/valider-encadrant' 'DENIED'),
    (T PATCH '/reservations/999999/confirmer' 'ALLOWED'),
    (T GET   '/journal' 'OK'),
    (T GET   '/dashboard/occupation' 'OK')
  )
  ADMIN = @(
    (T GET   '/equipements' 'OK'),
    (T GET   '/utilisateurs' 'OK'),
    (T POST  '/equipements' 'ALLOWED' '{}'),
    (T POST  '/projets' 'DENIED' '{}'),
    (T PATCH '/projets/999999/quota' 'ALLOWED' $quota),
    (T POST  '/reservations' 'DENIED' '{}'),
    (T PATCH '/reservations/999999/confirmer' 'DENIED'),
    (T GET   '/journal' 'OK'),
    (T GET   '/dashboard/occupation' 'OK')
  )
}

$ok = 0; $ko = 0
function Report($role, $label, $status, $expect, $pass) {
  if ($pass) { $script:ok++; $tag = '[PASS]'; $color = 'Green' } else { $script:ko++; $tag = '[FAIL]'; $color = 'Red' }
  Write-Host ("{0} {1,-11} {2,-48} -> {3} (attendu : {4})" -f $tag, $role, $label, $status, $expect) -ForegroundColor $color
}

Write-Host "`n== Sans jeton ou jeton invalide ==" -ForegroundColor Cyan
foreach ($p in '/equipements', '/utilisateurs', '/dashboard/stats', '/notifications') {
  $s = Get-Status 'GET' $p $null $null
  Report 'anonyme' "GET $p" $s 'UNAUTH' (Test-Expect $s 'UNAUTH')
}
$s = Get-Status 'GET' '/equipements' 'jeton.invalide.xyz' $null
Report 'jeton faux' 'GET /equipements' $s 'UNAUTH' (Test-Expect $s 'UNAUTH')
try {
  $s = [int](Invoke-WebRequest -Method Post -Uri "$Base/auth/login" -ContentType 'application/json' -UseBasicParsing `
      -Body (@{ email = 'admin@ecole.ma'; motDePasse = 'mauvais' } | ConvertTo-Json)).StatusCode
} catch { $s = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 } }
Report 'anonyme' 'POST /auth/login (mauvais mot de passe)' $s 'UNAUTH' (Test-Expect $s 'UNAUTH')

$tokens = @{}
foreach ($role in $comptes.Keys) {
  try { $tokens[$role] = Get-Token $comptes[$role] }
  catch { Write-Host "Connexion impossible pour $role ($($comptes[$role]))" -ForegroundColor Red; $ko++ }
}

foreach ($role in $tests.Keys) {
  if (-not $tokens[$role]) { continue }
  Write-Host "`n== $role ==" -ForegroundColor Cyan
  foreach ($t in $tests[$role]) {
    $s = Get-Status $t.M $t.P $tokens[$role] $t.B
    Report $role "$($t.M) $($t.P)" $s $t.E (Test-Expect $s $t.E)
  }
}

Write-Host "`n== Aucune fuite de mot de passe ==" -ForegroundColor Cyan
if ($tokens['ADMIN']) {
  $h = @{ Authorization = "Bearer $($tokens['ADMIN'])" }
  $json = (Invoke-RestMethod -Uri "$Base/utilisateurs?size=50" -Headers $h | ConvertTo-Json -Depth 6) +
          (Invoke-RestMethod -Uri "$Base/auth/me" -Headers $h | ConvertTo-Json -Depth 6)
  $fuite = $json -match 'motDePasse|password|\$2[aby]\$'
  Report 'ADMIN' 'reponses /utilisateurs et /auth/me' ($(if ($fuite) { 'fuite' } else { 'propre' })) 'propre' (-not $fuite)
}

Write-Host ("`nResultat : {0} reussis, {1} en echec" -f $ok, $ko) -ForegroundColor $(if ($ko -eq 0) { 'Green' } else { 'Yellow' })
