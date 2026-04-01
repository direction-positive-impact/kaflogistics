<?php
/**
 * KAF LOGISTICS SARL — send-mail.php
 * PHP Mail natif · Compatible LWS mutualisé cPanel
 */

/* ── CONFIG ── */
define('MAIL_TO',        'anta.karambe@gmail.com');
define('MAIL_FROM',      'noreply@kaf-logistics.td');
define('MAIL_FROM_NAME', 'KAF LOGISTICS SARL – Site Web');
define('SITE_NAME',      'KAF LOGISTICS SARL');
define('SITE_URL',       'https://kaf-logistics.td');
define('PHONE',          '+235 66 27 11 03');

/* ── HEADERS ── */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit(json_encode(['success' => false, 'message' => 'Method not allowed']));
}

/* ── HONEYPOT ── */
if (!empty($_POST['website'])) {
    exit(json_encode(['success' => true])); /* bot silencieux */
}

/* ── SANITIZE ── */
function clean($v) {
    return htmlspecialchars(strip_tags(trim($v ?? '')), ENT_QUOTES, 'UTF-8');
}
$name    = clean($_POST['name']    ?? '');
$company = clean($_POST['company'] ?? '');
$email   = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$phone   = clean($_POST['phone']   ?? '');
$subject = clean($_POST['subject'] ?? '');
$msg     = clean($_POST['message'] ?? '');
$lang    = clean($_POST['lang']    ?? 'fr');

/* ── VALIDATE ── */
if (!$name || !$email || !$msg) {
    http_response_code(400);
    exit(json_encode(['success' => false, 'message' => 'Champs requis manquants.']));
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    exit(json_encode(['success' => false, 'message' => 'Email invalide.']));
}
if (strlen($msg) < 5 || strlen($msg) > 6000) {
    http_response_code(400);
    exit(json_encode(['success' => false, 'message' => 'Message invalide.']));
}

/* ── BUILD HTML EMAIL ── */
$subjectLine = '[KAF LOGISTICS] ' . ($subject ?: 'Nouveau contact') . ' — ' . $name;
$date = date('d/m/Y H:i');

$html = <<<HTML
<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">
<style>
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:Georgia,serif;background:#f4f1ec;padding:24px;}
.w{max-width:580px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1);}
.hd{background:#080808;padding:32px;text-align:center;}
.hd-name{font-size:32px;font-weight:900;color:#C9973B;letter-spacing:5px;}
.hd-sub{font-size:9px;letter-spacing:3px;color:#888;margin-top:4px;text-transform:uppercase;}
.bd{padding:36px;}
.badge{display:inline-block;background:#C9973B;color:#080808;padding:5px 16px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:22px;}
h2{font-size:18px;color:#111;margin-bottom:26px;font-family:Georgia,serif;}
.f{border-bottom:1px solid #f0ede6;padding:12px 0;}
.f:last-of-type{border:none;}
.lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#aaa;margin-bottom:3px;font-weight:700;}
.val{font-size:14.5px;color:#1a1a1a;font-weight:500;}
.val a{color:#C9973B;text-decoration:none;}
.mbox{background:#f9f8f5;border-left:3px solid #C9973B;padding:14px 16px;margin-top:6px;border-radius:0 6px 6px 0;font-size:13.5px;color:#333;line-height:1.7;}
.ft{background:#f9f8f5;border-top:1px solid #ede9e0;padding:20px 36px;font-size:11px;color:#999;text-align:center;}
.ft a{color:#C9973B;}
</style></head><body>
<div class="w">
  <div class="hd"><p class="hd-name">KAF</p><p class="hd-sub">LOGISTICS SARL · Nouveau Message</p></div>
  <div class="bd">
    <span class="badge">📩 Contact entrant</span>
    <h2>Nouvelle demande via le site web</h2>
    <div class="f"><div class="lbl">Nom</div><div class="val">$name</div></div>
    <div class="f"><div class="lbl">Société</div><div class="val">{$company}</div></div>
    <div class="f"><div class="lbl">Email</div><div class="val"><a href="mailto:$email">$email</a></div></div>
    <div class="f"><div class="lbl">Téléphone</div><div class="val">{$phone}</div></div>
    <div class="f"><div class="lbl">Objet</div><div class="val">{$subject}</div></div>
    <div class="f"><div class="lbl">Message</div><div class="mbox">{$msg}</div></div>
  </div>
  <div class="ft">
    <p>Envoyé depuis <a href="SITE_URL_PLACEHOLDER">SITE_URL_PLACEHOLDER</a> · $date · Langue : {$lang}</p>
    <p style="margin-top:6px">Répondre à : <a href="mailto:$email">$email</a></p>
  </div>
</div></body></html>
HTML;

$html = str_replace('SITE_URL_PLACEHOLDER', SITE_URL, $html);

/* ── SEND ── */
$h  = "MIME-Version: 1.0\r\n";
$h .= "Content-Type: text/html; charset=UTF-8\r\n";
$h .= "From: " . MAIL_FROM_NAME . " <" . MAIL_FROM . ">\r\n";
$h .= "Reply-To: =?UTF-8?B?" . base64_encode($name) . "?= <$email>\r\n";
$h .= "X-Mailer: PHP/" . PHP_VERSION . "\r\n";
$h .= "X-Priority: 1\r\n";

$sent = @mail(MAIL_TO, '=?UTF-8?B?' . base64_encode($subjectLine) . '?=', $html, $h);

/* ── AUTO-REPLY ── */
if ($sent) autoReply($email, $name, $company, $subject, $lang);

/* ── LOG ON FAILURE ── */
if (!$sent) {
    $logDir = __DIR__ . '/../logs';
    if (!is_dir($logDir)) @mkdir($logDir, 0755, true);
    @file_put_contents($logDir . '/mail-errors.log',
        date('Y-m-d H:i:s') . " | $name | $email | $subject\n", FILE_APPEND);
}

/* ── RESPONSE ── */
echo json_encode($sent
    ? ['success' => true,  'message' => 'Message envoyé.']
    : ['success' => false, 'message' => 'Erreur serveur. Appelez le ' . PHONE . '.']
);

/* ══════════════════════════════════════════════
   AUTO-REPLY
   ══════════════════════════════════════════════ */
function autoReply($to, $name, $company, $subject, $lang) {
    $c = [
        'fr' => ['subj' => 'Votre demande a bien été reçue – ' . SITE_NAME,
                 'body' => "Bonjour $name,\n\nNous avons bien reçu votre message"
                         . ($subject ? " concernant « $subject »" : "") . ".\n\n"
                         . "Notre équipe vous répondra dans les meilleurs délais (sous 24h ouvrées).\n\n"
                         . "N'hésitez pas à nous appeler directement :\n📞 " . PHONE . "\n\n"
                         . "Merci de votre confiance.\n\nCordialement,\nL'équipe " . SITE_NAME],
        'en' => ['subj' => 'Your request has been received – ' . SITE_NAME,
                 'body' => "Dear $name,\n\nWe have received your message"
                         . ($subject ? " regarding \"$subject\"" : "") . ".\n\n"
                         . "Our team will respond as soon as possible (within 24 business hours).\n\n"
                         . "Feel free to call us: 📞 " . PHONE . "\n\n"
                         . "Thank you for your trust.\n\nBest regards,\nThe " . SITE_NAME . " team"],
        'ar' => ['subj' => 'تم استلام طلبك – ' . SITE_NAME,
                 'body' => "عزيزي $name،\n\nلقد تلقينا رسالتك"
                         . ($subject ? " بخصوص \"$subject\"" : "") . ".\n\n"
                         . "سيرد فريقنا عليك في أقرب وقت ممكن (خلال 24 ساعة عمل).\n\n"
                         . "يمكنك الاتصال بنا مباشرة: 📞 " . PHONE . "\n\n"
                         . "شكراً لثقتكم.\n\nمع التحيات،\nفريق " . SITE_NAME],
    ];
    $cfg = $c[$lang] ?? $c['fr'];
    $footer = "\n\n──────────────────────\n"
            . SITE_NAME . "\n✉ " . MAIL_TO
            . "\n📍 N'Djaména, Tchad\n🌐 " . SITE_URL;
    $h  = "Content-Type: text/plain; charset=UTF-8\r\n";
    $h .= "From: " . MAIL_FROM_NAME . " <" . MAIL_FROM . ">\r\n";
    @mail($to, '=?UTF-8?B?' . base64_encode($cfg['subj']) . '?=',
          $cfg['body'] . $footer, $h);
}
?>
