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
$profile = $user ? fetch_user_profile($db, (int) $user['id']) : null;
$ownVotes = 0;
if ($user) {
    $stmt = $db->prepare('SELECT count(*) FROM votes WHERE voter = :voter');
    $stmt->execute(['voter' => (string) $_SESSION['voter']]);
    $ownVotes = (int) $stmt->fetchColumn();
}

page_open('login', 'Профиль', $stats, $user, [
    'html_title' => 'Вход и регистрация — Цитатник',
    'file' => 'login',
    'pagehead' => ['C:\CITATNIK\USER> раздел 04 · профиль участника', 'Вход и регистрация', 'логин и пароль · аватар, цитаты и подписки в PostgreSQL'],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<?php if (!$user): ?>
    <div class="auth-grid" id="authGuest">
        <section class="panel" aria-labelledby="loginLabel">
            <div class="panel__head">
                <span id="loginLabel">Вход</span>
                <span class="panel__meta">уже есть профиль</span>
            </div>
            <form class="auth-form" id="loginForm" method="post" action="actions.php" novalidate>
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="login">
                <input type="hidden" name="return" value="login.php">
                <label class="field">
                    <span>Логин<em>*</em></span>
                    <input name="name" type="text" required minlength="2" maxlength="40" placeholder="например, karla" autocomplete="username">
                </label>
                <label class="field">
                    <span>Пароль<em>*</em></span>
                    <input name="password" type="password" required minlength="6" maxlength="72" placeholder="••••••••" autocomplete="current-password">
                </label>
                <button class="btn btn--cta" type="submit">войти</button>
                <p class="auth-form__note">Демо-доступ для стартовых профилей: логин <b>karla</b>, пароль <b>demo1234</b> (у dmitry, marina, kirill, anna, pavel и lera пароль такой же).</p>
            </form>
        </section>

        <section class="panel" id="registerPanel" aria-labelledby="registerLabel">
            <div class="panel__head">
                <span id="registerLabel">Регистрация</span>
                <span class="panel__meta">новый участник</span>
            </div>
            <form class="auth-form" id="registerForm" method="post" action="actions.php" novalidate>
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="register">
                <input type="hidden" name="return" value="login.php">
                <label class="field">
                    <span>Логин<em>*</em></span>
                    <input name="name" type="text" required minlength="2" maxlength="40" pattern="[A-Za-zА-Яа-яЁё0-9_.\-]+" placeholder="например, eva_2003" autocomplete="username">
                    <small>2–40 символов: буквы, цифры, «_», «-» и «.». Логин виден другим участникам.</small>
                </label>
                <label class="field">
                    <span>Пароль<em>*</em></span>
                    <input name="password" type="password" required minlength="6" maxlength="72" placeholder="минимум 6 символов" autocomplete="new-password">
                </label>
                <label class="field">
                    <span>Повтор пароля<em>*</em></span>
                    <input name="password_confirm" type="password" required minlength="6" maxlength="72" placeholder="ещё раз" autocomplete="new-password">
                </label>
                <button class="btn btn--cta" type="submit">создать профиль</button>
                <p class="auth-form__note">Пароль хранится в PostgreSQL в виде bcrypt-хеша. После регистрации можно выбрать аватар, публиковать цитаты и подписываться на других участников.</p>
            </form>
        </section>
    </div>
<?php else: ?>
    <section class="panel" id="authUser" aria-labelledby="authUserLabel">
        <div class="panel__head">
            <span id="authUserLabel">Ваш профиль</span>
            <span class="panel__meta">PostgreSQL</span>
        </div>
        <div class="auth-card">
            <img class="auth-card__avatar" src="<?= e(user_avatar($user['avatar_key'] ?? '', $user['name'])) ?>" alt="" width="70" height="70">
            <p class="auth-card__name"><?= e($user['name']) ?></p>
            <p class="auth-card__since">в архиве с <?= e(format_date((string) $user['created_at'])) ?></p>
            <div class="auth-card__stats auth-card__stats--four">
                <div class="auth-card__stat"><b><?= (int) ($profile['quotes_count'] ?? 0) ?></b><span>цитат</span></div>
                <div class="auth-card__stat"><b><?= (int) ($profile['followers_count'] ?? 0) ?></b><span>подписчиков</span></div>
                <div class="auth-card__stat"><b><?= (int) ($profile['following_count'] ?? 0) ?></b><span>подписок</span></div>
                <div class="auth-card__stat"><b><?= $ownVotes ?></b><span>оценок</span></div>
            </div>
            <div class="auth-card__actions">
                <a class="btn btn--cta" href="profile.php?id=<?= (int) $user['id'] ?>">открыть профиль</a>
                <a class="btn" href="index.php">к ленте</a>
                <a class="btn" href="people.php">участники</a>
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

<p class="hint">пароли хранятся в виде хешей · аватар и подписки настраиваются в профиле · данные из PostgreSQL</p>

<?php
page_close(['status_page' => 'Вход']);
