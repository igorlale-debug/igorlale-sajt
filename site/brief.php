<?php
// Client brief (/brief/, /sr/brief/). Files come in small parts, so the hosting's upload limit does not matter.
// They wait in the private folder next to the public one; the email carries signed download links. No database.
declare(strict_types=1);

const PER_IP_DAY = 10;                 // briefs one visitor can start in a day
const PER_DAY    = 40;                 // briefs the whole form will accept in a day
const MAX_FILES  = 10;
const MAX_FILE   = 20 * 1048576;
const MAX_ALL    = 2048 * 1048576;     // everything stored together
const KEEP_DAYS  = 90;                 // then the files of a brief are deleted; the email says so
const TYPES      = '/\.(pdf|ai|eps|svg|png|jpe?g|webp|gif|heic|tiff?|psd|indd|docx?|xlsx?|pptx?|txt|zip)$/i';

ini_set('display_errors', '0');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function str(string $key, int $max): string {
    $v = $_POST[$key] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
    return mb_substr(trim(str_replace(["\r\n", "\r"], "\n", $v)), 0, $max);
}
function one_line(string $v): string { return trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v)); }
function answer(string $key, int $code = 200, array $more = []): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => $code === 200, 'key' => $key] + $more);
    exit;
}
function store(): string { // shared with contact.php: recipient and signing key
    $dir = dirname(__DIR__) . '/.contact-form';
    if ((is_dir($dir) || @mkdir($dir, 0700, true)) && is_writable($dir)) return $dir;
    error_log('brief.php: private folder is not writable');
    answer('error', 500);
}
function secret(): string {
    $f = store() . '/key';
    $k = @file_get_contents($f);
    if (is_string($k) && strlen($k) === 64) return $k;
    $h = @fopen($f, 'x');
    if ($h) { $k = bin2hex(random_bytes(32)); fwrite($h, $k); fclose($h); chmod($f, 0600); return $k; }
    usleep(100000);
    $k = @file_get_contents($f);
    if (is_string($k) && strlen($k) === 64) return $k;
    answer('error', 500);
}
function sign(string $v): string { return hash_hmac('sha256', 'brief|' . $v, secret()); }
function briefs(): string {
    $d = store() . '/briefs';
    if (is_dir($d) || @mkdir($d, 0700) || is_dir($d)) return $d;
    answer('error', 500);
}
function wipe(string $dir): void {
    foreach (glob($dir . '/*') ?: [] as $f) @unlink($f);
    @rmdir($dir);
}
// Unfinished briefs go after a day, sent ones after KEEP_DAYS.
function tidy(): void {
    foreach (glob(briefs() . '/*', GLOB_ONLYDIR) ?: [] as $d) {
        $sent = @filemtime($d . '/sent');
        if ($sent ? $sent < time() - KEEP_DAYS * 86400 : filemtime($d) < time() - 2 * 86400) wipe($d);
    }
}
function stored(): int {
    $n = 0;
    foreach (glob(briefs() . '/*/*') ?: [] as $f) $n += (int) @filesize($f);
    return $n;
}
// The folder of this brief. The first request of a brief reserves one place in the daily limits.
function folder(string $token): string {
    $id = substr(sign('id|' . $token), 0, 32);
    $dir = briefs() . '/' . $id;
    if (is_dir($dir)) return $dir;
    tidy();
    $f = @fopen(store() . '/brief-log.json', 'c+');
    if (!$f || !flock($f, LOCK_EX)) answer('error', 500);
    if (!is_dir($dir)) {
        $now = time();
        $log = array_values(array_filter(json_decode((string) stream_get_contents($f), true) ?: [], function ($r) use ($now) { return $r[0] > $now - 86400; }));
        $ip = substr(sign('ip|' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 16);
        $mine = count(array_filter($log, function ($r) use ($ip) { return $r[1] === $ip; }));
        if ($mine >= PER_IP_DAY || count($log) >= PER_DAY) answer('limit', 429);
        if (!@mkdir($dir, 0700)) answer('error', 500);
        $log[] = [$now, $ip];
        ftruncate($f, 0); rewind($f); fwrite($f, json_encode($log)); fflush($f);
    }
    flock($f, LOCK_UN); fclose($f);
    return $dir;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET' && isset($_GET['token'])) {
    $t = time() . '.' . bin2hex(random_bytes(12));
    header('Content-Type: application/json');
    echo json_encode(['token' => $t . '.' . sign($t)]);
    exit;
}

// Download link from the email: ?f=<brief>.<file>.<signature>
if ($method === 'GET' && is_string($_GET['f'] ?? null)) {
    $ok = preg_match('/^([0-9a-f]{32})\.(\d{1,2})\.([0-9a-f]{64})$/', $_GET['f'], $m) && hash_equals(sign("file|$m[1].$m[2]"), $m[3]);
    $path = $ok ? briefs() . "/$m[1]/$m[2]" : '';
    $names = $ok ? json_decode((string) @file_get_contents(briefs() . "/$m[1]/sent"), true) : null;
    if (!$ok || !is_file($path) || !isset($names[$m[2]])) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        exit('Fajl više nije na serveru. / This file is no longer on the server.');
    }
    $name = $names[$m[2]];
    while (ob_get_level()) ob_end_clean();
    header('Content-Type: application/octet-stream');
    header("Content-Security-Policy: default-src 'none'; sandbox");
    header('Content-Disposition: attachment; filename="' . preg_replace('/[^A-Za-z0-9._-]+/', '_', $name) . "\"; filename*=UTF-8''" . rawurlencode($name));
    header('Content-Length: ' . filesize($path));
    readfile($path);
    exit;
}
if ($method !== 'POST') { header('Location: /brief/', true, 303); exit; }

$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
$from = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($from !== '' && parse_url($from, PHP_URL_HOST) !== $host) answer('error', 403); // only forms on this site

$token = str('token', 120);
if (!preg_match('/^(\d{10}\.[0-9a-f]{24})\.([0-9a-f]{64})$/', $token, $m) || !hash_equals(sign($m[1]), $m[2]) || time() - (int) substr($token, 0, 10) > 86400) answer('expired', 422);

// ---- one part of a file
if (str('do', 10) === 'part') {
    $i = str('file', 2); $at = str('at', 10); $up = $_FILES['part'] ?? null;
    if (!preg_match('/^\d{1,2}$/', $i) || (int) $i >= 30 || !ctype_digit($at) || !is_array($up) || is_array($up['error']) || $up['error'] !== UPLOAD_ERR_OK) answer('error', 422);
    $at = (int) $at; $len = (int) $up['size'];
    if ($at + $len > MAX_FILE || $len === 0) answer('error', 422);
    $dir = folder($token);
    if (is_file($dir . '/sent')) answer('error', 409);
    if ($at === 0 && stored() + MAX_FILE > MAX_ALL) { error_log('brief.php: storage is full'); answer('full', 507); }
    $f = @fopen($dir . '/' . (int) $i, 'c+');
    if (!$f || !flock($f, LOCK_EX)) answer('error', 500);
    $have = fstat($f)['size'];
    if ($at > $have) answer('error', 409, ['have' => $have]);
    ftruncate($f, $at); fseek($f, $at); // the same part may come twice after a lost connection
    $data = (string) file_get_contents($up['tmp_name']);
    if (strlen($data) !== $len || fwrite($f, $data) !== $len || !fflush($f)) { ftruncate($f, $at); answer('error', 500); }
    fclose($f);
    answer('ok');
}

// ---- the brief itself
if (str('website', 200) !== '') answer('ok'); // hidden field: people never see it, bots fill it in
$name = one_line(str('name', 100));
$email = one_line(str('email', 200));
$what = str('what', 4000);
if ($name === '' || $what === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) answer('fields', 422);

$to = trim((string) @file_get_contents(store() . '/recipient.txt'));
if (!filter_var($to, FILTER_VALIDATE_EMAIL)) { error_log('brief.php: recipient.txt is missing or not an email address'); answer('error', 500); }

$list = json_decode(str('files', 9000), true);
if (!is_array($list) || count($list) > MAX_FILES) answer('error', 422);
$dir = folder($token);
if (is_file($dir . '/sent')) answer('ok'); // already sent, only the answer got lost

$names = []; $lines = [];
$domain = preg_replace('/^www\./', '', preg_match('/^[a-z0-9.-]+$/', $host) ? $host : 'localhost');
foreach ($list as $x) {
    $i = $x['i'] ?? null; $n = is_string($x['name'] ?? null) ? trim(str_replace(['/', '\\'], '_', one_line($x['name']))) : '';
    if (!is_int($i) || $i < 0 || $i >= 30 || !preg_match(TYPES, $n) || (int) @filesize("$dir/$i") !== ($x['size'] ?? null)) answer('files', 422);
    $n = mb_substr($n, -150);
    $names[$i] = $n;
    $key = basename($dir) . '.' . $i;
    $lines[] = '- ' . $n . ' (' . str_replace('.', ',', (string) max(0.1, round($x['size'] / 1048576, 1))) . " MB)\n  https://$domain/brief.php?f=$key." . sign("file|$key");
}

$scale = [];
foreach ([['klasično', 'moderno'], ['smireno', 'upadljivo'], ['ozbiljno', 'razigrano'], ['pristupačno', 'luksuzno']] as $k => $p) {
    $v = (int) str("scale$k", 1);
    if ($v >= 1 && $v <= 5) $scale[] = [$p[0], "više $p[0]", "između ($p[0] / $p[1])", "više $p[1]", $p[1]][$v - 1];
}
$firm = one_line(str('firm', 200));
$rows = [
    'BREND' => ['Ime' => $name, 'Email' => $email, 'Firma ili brend' => $firm, 'Čime se bavi' => $what, 'Kupci' => str('who', 4000)],
    'KARAKTER' => ['Brend treba da djeluje' => implode(', ', $scale), 'Brendovi koji se sviđaju klijentu' => str('like', 4000), 'Ne želi' => str('avoid', 4000), 'Konkurenti' => str('competitors', 4000)],
    'PROJEKAT' => ['Opis projekta' => str('project', 4000), 'Fajlovi' => implode("\n", $lines), 'Link do većih fajlova' => one_line(str('link', 300)), 'Okvirni budžet' => one_line(str('budget', 300))],
];
$body = "Stigao je novi brief sa sajta.\n";
foreach ($rows as $title => $part) {
    $body .= "\n\n$title\n" . str_repeat('=', mb_strlen($title)) . "\n";
    foreach ($part as $q => $a) $body .= "\n$q:\n" . ($a === '' ? '(preskočeno)' : $a) . "\n";
}
$body .= "\n\n--\nJezik briefa: " . (str('lang', 2) === 'sr' ? 'srpski' : 'engleski') . "\n"
    . ($lines ? 'Fajlovi ostaju na serveru ' . KEEP_DAYS . " dana, pa ih preuzmite na računar. Otvarajte samo ono što očekujete od ovog klijenta.\n" : '')
    . "Odgovori na ovaj email i odgovor ide direktno klijentu.\n";

// files that were uploaded but then taken off the list
foreach (glob($dir . '/*') ?: [] as $f) if (!isset($names[(int) basename($f)])) @unlink($f);

$enc = function (string $v): string { return '=?UTF-8?B?' . base64_encode($v) . '?='; };
$sender = get_current_user() . '@' . $domain; // the hosting account's own mailbox, like in contact.php
$sent = @mail($to, $enc('Brief: ' . mb_substr($firm !== '' ? $firm : $name, 0, 25)), chunk_split(base64_encode($body)), [
    'From' => "$domain <$sender>", 'Reply-To' => $email, 'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64',
], '-f' . $sender);
if (!$sent) { error_log('brief.php: mail() failed'); answer('error', 500); }
file_put_contents($dir . '/sent', json_encode((object) $names));
answer('ok');
