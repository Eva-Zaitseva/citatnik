<?php
declare(strict_types=1);

require __DIR__ . '/server/bootstrap.php';
require __DIR__ . '/server/functions.php';
require __DIR__ . '/server/view.php';

$db = db();
if (!$db) {
    render_error_page((string) db_error());
    exit;
}

$user = current_user();
$stats = fetch_stats($db);
$allTags = fetch_all_tags($db);
$ownQuotes = 0;
$ownVotes = 0;
if ($user) {
    $stmt = $db->prepare('SELECT count(*) FROM quotes WHERE user_id = :id');
    $stmt->execute(['id' => (int) $user['id']]);
    $ownQuotes = (int) $stmt->fetchColumn();
    $stmt = $db->prepare('SELECT count(*) FROM votes WHERE voter = :voter');
    $stmt->execute(['voter' => (string) $_SESSION['voter']]);
    $ownVotes = (int) $stmt->fetchColumn();
}

page_open('login', 'Профиль', $stats, $user, [
    'html_title' => 'Вход — Цитатник',
    'file' => 'login',
    'pagehead' => ['C:\CITATNIK\USER> раздел 04 · локальный профиль', 'Вход', 'без пароля · профиль хранится в PostgreSQL'],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<?php if (!$user): ?>
    <section class="panel" id="authGuest" aria-labelledby="authLabel">
        <div class="panel__head">
            <span id="authLabel">Представьтесь</span>
            <span class="panel__meta">шаг 1 из 1</span>
        </div>
        <form class="auth-form" id="authForm" method="post" action="actions.php" novalidate>
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="login">
            <input type="hidden" name="return" value="login.php">
            <div class="field">
                <span>Ваше имя<em>*</em></span>
                <input name="name" type="text" required minlength="2" maxlength="40" placeholder="например, karla" autocomplete="nickname">
                <small>Имя увидят в гостевой и рядом с вашими цитатами.</small>
            </div>
            <button class="btn btn--cta" type="submit">сохранить профиль</button>
            <p class="auth-form__note">Пароль не требуется: профиль хранится в PostgreSQL и привязан к текущей сессии. Имя можно сменить в любой момент.</p>
        </form>
    </section>
<?php else: ?>
    <section class="panel" id="authUser" aria-labelledby="authUserLabel">
        <div class="panel__head">
            <span id="authUserLabel">Ваш профиль</span>
            <span class="panel__meta">PostgreSQL</span>
        </div>
        <div class="auth-card">
            <img class="auth-card__avatar" src="<?= e(pixel_avatar($user['name'])) ?>" alt="" width="70" height="70">
            <p class="auth-card__name"><?= e($user['name']) ?></p>
            <p class="auth-card__since">в архиве с <?= e(format_date((string) $user['created_at'])) ?></p>
            <div class="auth-card__stats">
                <div class="auth-card__stat"><b><?= $ownQuotes ?></b><span>ваших цитат</span></div>
                <div class="auth-card__stat"><b><?= $ownVotes ?></b><span>оценок</span></div>
            </div>
            <div class="auth-card__actions">
                <a class="btn btn--cta" href="index.php">к ленте</a>
                <form method="post" action="actions.php" class="auth-logout-form">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="logout">
                    <input type="hidden" name="return" value="login.php">
                    <button class="btn" type="submit">выйти</button>
                </form>
            </div>
        </div>
    </section>
<?php endif; ?>

<p class="hint">профиль можно сменить в любой момент · данные из PostgreSQL</p>

<?php
page_close(['status_page' => 'Вход']);
