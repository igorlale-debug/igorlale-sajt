<?php
// Contact form. Sends each enquiry by email. No database.
// The recipient is read from a private file on the server, see recipient().
declare(strict_types=1);

const PER_IP_HOUR = 5;    // messages one visitor can send in an hour
const PER_DAY     = 60;   // messages the whole form will send in a day
const MIN_SECONDS = 3;    // a person needs longer than this to fill in the form
const MAX_LINKS   = 3;    // more links than this is almost always spam

ini_set('display_errors', '0');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function str(string $key, int $max): string {
    $v = $_POST[$key] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
    return mb_substr(trim($v), 0, $max);
}
function one_line(string $v): string { return trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v)); }
function h(string $v): string { return htmlspecialchars($v, ENT_QUOTES, 'UTF-8'); }

// Private folder next to the public one: recipient, signing key and counters. Never reachable from the web.
function store(): string {
    $dir = dirname(__DIR__) . '/.contact-form';
    if ((is_dir($dir) || @mkdir($dir, 0700, true)) && is_writable($dir)) return $dir;
    error_log('contact.php: private folder is not writable');
    fail(500);
}
function recipient(): string {
    $to = trim((string) @file_get_contents(store() . '/recipient.txt'));
    if (filter_var($to, FILTER_VALIDATE_EMAIL)) return $to;
    error_log('contact.php: recipient.txt is missing or not an email address');
    fail(500);
}
function secret(): string {
    $f = store() . '/key';
    $k = @file_get_contents($f);
    if (is_string($k) && strlen($k) === 64) return $k;
    $k = bin2hex(random_bytes(32));
    $h = @fopen($f, 'x');
    if ($h) { fwrite($h, $k); fclose($h); chmod($f, 0600); return $k; }
    usleep(100000);
    $k = @file_get_contents($f);
    if (is_string($k) && strlen($k) === 64) return $k;
    fail(500);
}
function make_token(): string { $t = time() . '.' . bin2hex(random_bytes(6)); return $t . '.' . hash_hmac('sha256', $t, secret()); }
function token_age(string $token): ?int {
    if (!preg_match('/^(\d{10})\.([0-9a-f]{12})\.([0-9a-f]{64})$/', $token, $m)) return null;
    if (!hash_equals(hash_hmac('sha256', "$m[1].$m[2]", secret()), $m[3])) return null;
    return time() - (int) $m[1];
}
// Reserves one message for this visitor. False when a limit is reached or the token was already used.
function allowed(string $token): bool {
    $f = @fopen(store() . '/log.json', 'c+');
    if (!$f || !flock($f, LOCK_EX)) return false;
    $now = time();
    $log = array_values(array_filter(json_decode((string) stream_get_contents($f), true) ?: [], function ($r) use ($now) { return $r[0] > $now - 86400; }));
    $ip = substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', secret()), 0, 16);
    $id = substr(hash('sha256', $token), 0, 16);
    $mine = count(array_filter($log, function ($r) use ($ip, $now) { return $r[1] === $ip && $r[0] > $now - 3600; }));
    $ok = !in_array($id, array_column($log, 2), true) && $mine < PER_IP_HOUR && count($log) < PER_DAY;
    if ($ok) {
        $log[] = [$now, $ip, $id];
        ftruncate($f, 0); rewind($f); fwrite($f, json_encode($log)); fflush($f);
    }
    flock($f, LOCK_UN); fclose($f);
    return $ok;
}

$sr = ($_POST['lang'] ?? '') === 'sr';
$json = strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
$T = $sr ? [
    'ok'      => 'Hvala! Poruka je stigla. Javiću vam se u najkraćem roku.',
    'name'    => 'Upišite ime.',
    'email'   => 'Provjerite email adresu, izgleda da nije ispravna.',
    'message' => 'Napišite par riječi o projektu.',
    'links'   => 'U poruci ima previše linkova. Ostavite najviše ' . MAX_LINKS . '.',
    'expired' => 'Stranica je dugo bila otvorena. Pošaljite još jednom.',
    'limit'   => 'Previše poruka u kratkom vremenu. Kontaktirajte me direktno, podaci su na sajtu.',
    'error'   => 'Poruka nije poslata. Kontaktirajte me direktno, podaci su na sajtu.',
    'confirm' => 'Još jedan klik i poruka ide.', 'send' => 'Pošalji poruku', 'back' => 'Nazad na sajt', 'home' => '/sr/', 'title' => 'Kontakt',
] : [
    'ok'      => 'Thank you! Your message has arrived. I will get back to you soon.',
    'name'    => 'Please enter your name.',
    'email'   => 'Please check your email address, it does not look right.',
    'message' => 'Please write a few words about your project.',
    'links'   => 'There are too many links in the message. Please keep it to ' . MAX_LINKS . ' at most.',
    'expired' => 'The page was open for a long time. Please send it once more.',
    'limit'   => 'Too many messages in a short time. Please reach me directly, my details are on the site.',
    'error'   => 'Your message was not sent. Please reach me directly, my details are on the site.',
    'confirm' => 'One more click and your message is on its way.', 'send' => 'Send message', 'back' => 'Back to the site', 'home' => '/', 'title' => 'Contact',
];

function page(string $text, string $form = ''): void {
    global $T, $sr;
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
    echo '<!doctype html><html lang="' . ($sr ? 'sr-Latn' : 'en') . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . h($T['title']) . '</title>'
        . '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#111;color:#fff;font:20px/1.5 system-ui,sans-serif}main{max-width:520px;padding:32px}a,button{display:inline-block;margin-top:24px;padding:16px 28px;border:0;border-radius:999px;background:#5EEAD4;color:#111;font:600 17px system-ui,sans-serif;text-decoration:none;cursor:pointer}</style></head><body><main><p>'
        . h($text) . '</p>' . ($form ?: '<a href="' . $T['home'] . '#contact">' . h($T['back']) . '</a>') . '</main></body></html>';
    exit;
}
function answer(bool $ok, string $key, int $code = 200): void {
    global $T, $json;
    http_response_code($code);
    if ($json) { header('Content-Type: application/json; charset=utf-8'); echo json_encode(['ok' => $ok, 'message' => $T[$key]], JSON_UNESCAPED_UNICODE); exit; }
    page($T[$key]);
}
function fail(int $code): void { answer(false, 'error', $code); }

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET' && isset($_GET['token'])) {
    header('Content-Type: application/json');
    echo json_encode(['token' => make_token()]);
    exit;
}
if ($method !== 'POST') { header('Location: /#contact', true, 303); exit; }

$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
$from = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($from !== '' && parse_url($from, PHP_URL_HOST) !== $host) fail(403); // only forms on this site

if (str('website', 200) !== '') answer(true, 'ok'); // hidden field: people never see it, bots fill it in

$name = one_line(str('name', 100));
$email = one_line(str('email', 200));
$message = str_replace(["\r\n", "\r"], "\n", str('message', 5000));
$services = [];
foreach (is_array($_POST['services'] ?? null) ? $_POST['services'] : [] as $s) {
    if (is_string($s) && mb_check_encoding($s, 'UTF-8') && count($services) < 12) $services[] = mb_substr(one_line($s), 0, 60);
}
if ($name === '') answer(false, 'name', 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) answer(false, 'email', 422);
if (mb_strlen($message) < 5) answer(false, 'message', 422);
if (preg_match_all('~https?://|www\.~i', $message . ' ' . $name) > MAX_LINKS) answer(false, 'links', 422);

$token = str('token', 120);
if ($token === '' && !$json) { // no JavaScript: one confirmation step, which carries the token
    $f = '<form method="post" action="/contact.php">';
    foreach (['lang' => $sr ? 'sr' : 'en', 'name' => $name, 'email' => $email, 'message' => $message, 'token' => make_token()] as $k => $v) $f .= '<input type="hidden" name="' . $k . '" value="' . h($v) . '">';
    foreach ($services as $s) $f .= '<input type="hidden" name="services[]" value="' . h($s) . '">';
    page($T['confirm'], $f . '<button type="submit">' . h($T['send']) . '</button></form>');
}
$age = token_age($token);
if ($age === null || $age > 86400) answer(false, 'expired', 422);
if ($json && $age < MIN_SECONDS) sleep(MIN_SECONDS - max(0, $age)); // slows bots down, never blocks a quick person
$to = recipient();
if (!allowed($token)) answer(false, 'limit', 429);

$body = "Nova poruka sa sajta\n\nIme:     $name\nEmail:   $email\n"
    . 'Usluge:  ' . ($services ? implode(', ', $services) : 'nije izabrano') . "\n"
    . 'Jezik:   ' . ($sr ? 'srpski' : 'engleski') . "\n\nPoruka:\n$message\n\n--\nOdgovori na ovaj email i odgovor ide direktno pošiljaocu.\n";
$enc = function (string $v): string { return '=?UTF-8?B?' . base64_encode($v) . '?='; };
$domain = preg_replace('/^www\./', '', preg_match('/^[a-z0-9.-]+$/', $host) ? $host : 'localhost');
$sender = get_current_user() . '@' . $domain; // the hosting account's own mailbox: a real address, and undelivered mail comes back to it
$sent = @mail($to, $enc('Upit sa sajta: ' . mb_substr($name, 0, 30)), chunk_split(base64_encode($body)), [
    'From' => "$domain <$sender>", 'Reply-To' => $email, 'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64',
], '-f' . $sender);
if (!$sent) { error_log('contact.php: mail() failed'); fail(500); }
answer(true, 'ok');
