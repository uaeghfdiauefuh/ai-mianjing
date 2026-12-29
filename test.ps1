# Automated API tests (equivalent to Postman/Apifox test cases)
$base = 'http://localhost:3000'

function Test-Api {
    param($Name, $Method, $Url, $Body, $Session)
    Write-Host "`n========== $Name =========="
    Write-Host "$Method $Url"
    $params = @{ Method = $Method; Uri = $Url; UseBasicParsing = $true }
    if ($Body) {
        $params.ContentType = 'application/json'
        $params.Body = ($Body | ConvertTo-Json -Compress)
        Write-Host "Request body: $($params.Body)"
    }
    if ($Session) { $params.WebSession = $Session }
    $status = 0; $content = ''; $setCookie = $null
    try {
        $r = Invoke-WebRequest @params
        $status = [int]$r.StatusCode
        $content = $r.Content
        $setCookie = $r.Headers['Set-Cookie']
    } catch {
        $resp = $_.Exception.Response
        if ($resp) {
            $status = [int]$resp.StatusCode
            try {
                $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
                $content = $reader.ReadToEnd()
            } catch { $content = $_.Exception.Message }
            $setCookie = $resp.Headers['Set-Cookie']
        } else {
            $content = $_.Exception.Message
        }
    }
    Write-Host "Status: $status"
    Write-Host "Response: $content"
    if ($setCookie) { Write-Host "Set-Cookie: $setCookie" }
}

# 1. Public route
Test-Api 'TEST 1: GET / (public)' 'GET' "$base/"

# 2. Access protected route WITHOUT login -> expect 401
Test-Api 'TEST 2: GET /profile without login (expect 401)' 'GET' "$base/profile"

# 3. Register new user -> expect 201
Test-Api 'TEST 3: POST /register new user (expect 201)' 'POST' "$base/register" @{ username = 'zhangsan'; password = '123456' }

# 4. Duplicate register -> expect 409
Test-Api 'TEST 4: POST /register duplicate (expect 409)' 'POST' "$base/register" @{ username = 'zhangsan'; password = '123456' }

# 5. Missing password -> expect 400
Test-Api 'TEST 5: POST /register missing password (expect 400)' 'POST' "$base/register" @{ username = 'lisi' }

# 6. Wrong password login -> expect 401
Test-Api 'TEST 6: POST /login wrong password (expect 401)' 'POST' "$base/login" @{ username = 'zhangsan'; password = 'wrongpass' }

# 7. Correct login -> expect 200 + Set-Cookie
$jar = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Test-Api 'TEST 7: POST /login correct (expect 200 + Set-Cookie)' 'POST' "$base/login" @{ username = 'zhangsan'; password = '123456' } $jar
$cookieStr = ($jar.Cookies.GetCookies($base) | ForEach-Object { "$($_.Name)=$($_.Value)" }) -join '; '
Write-Host "Client cookie jar: $cookieStr"

# 8. Access protected route WITH session cookie -> expect 200
Test-Api 'TEST 8: GET /profile with session cookie (expect 200)' 'GET' "$base/profile" $null $jar

# 9. Logout -> expect 200
Test-Api 'TEST 9: POST /logout (expect 200)' 'POST' "$base/logout" $null $jar

# 10. Access protected route AFTER logout -> expect 401
Test-Api 'TEST 10: GET /profile after logout (expect 401)' 'GET' "$base/profile" $null $jar

Write-Host "`n========== ALL TESTS DONE =========="
