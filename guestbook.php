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
$list = fetch_guestbook($db);

page_open('guestbook', 'Гостевая', $stats, $user, [
    'html_title' => 'Гостевая — Цитатник',
    'file' => 'guestbook',
    'pagehead' => ['C:\CITATNIK\GUEST> раздел 03 · обратная связь', 'Гостевая', 'записи хранятся в PostgreSQL · ' . count($list) . ' ' . plural_ru(count($list), ['сообщение', 'сообщения', 'сообщений'])],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<div class="gb-layout">
    <section class="panel" aria-labelledby="gbLabel">
        <div class="panel__head">
            <span id="gbLabel">Записи</span>
            <span class="panel__meta">сначала новые</span>
        </div>
        <div class="gb-list">
            <?php if (!$list): ?>
                <p class="gb-empty">Пока никто не оставил запись. Будьте первым :-)</p>
            <?php else: ?>
                <?php foreach ($list as $entry): ?>
                    <?php $own = $user && $entry['user_id'] && (int) $entry['user_id'] === (int) $user['id']; ?>
                    <article class="gb-item">
                        <div class="gb-item__head">
                            <div class="gb-item__author">
                                <?php if (!empty($entry['user_id'])): ?>
                                    <a href="profile.php?id=<?= (int) $entry['user_id'] ?>" aria-hidden="true" tabindex="-1">
                                        <img class="gb-item__avatar" src="<?= e(user_avatar($entry['avatar_key'] ?? '', $entry['name'])) ?>" alt="" width="30" height="30" loading="lazy">
                                    </a>
                                <?php endif; ?>
                                <span class="gb-item__user">
                                    <?php if (!empty($entry['user_id'])): ?>
                                        <a href="profile.php?id=<?= (int) $entry['user_id'] ?>"><b><?= e($entry['name']) ?></b></a>
                                    <?php else: ?>
                                        <b><?= e($entry['name']) ?></b>
                                    <?php endif; ?>
                                    <time datetime="<?= e((string) $entry['added_at']) ?>"><?= e(format_date((string) $entry['added_at'])) ?></time>
                                </span>
                            </div>
                            <?php if ($own): ?>
                                <form class="gb-delete-form" method="post" action="actions.php">
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="action" value="guestbook_delete">
                                    <input type="hidden" name="id" value="<?= (int) $entry['id'] ?>">
                                    <input type="hidden" name="return" value="<?= e(current_return()) ?>">
                                    <button class="gb-item__del" type="submit" aria-label="Удалить запись">удалить</button>
                                </form>
                            <?php endif; ?>
                        </div>
                        <p class="gb-item__text"><?= e($entry['text']) ?></p>
                    </article>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
    </section>

    <section class="panel" aria-labelledby="gbFormLabel">
        <div class="panel__head">
            <span id="gbFormLabel">Оставить запись</span>
        </div>
        <form class="gb-form" id="guestForm" method="post" action="actions.php" novalidate>
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="guestbook_add">
            <input type="hidden" name="return" value="<?= e(current_return()) ?>">
            <label class="field">
                <span>Имя<em>*</em></span>
                <input name="name" type="text" required maxlength="40" value="<?= e($user['name'] ?? '') ?>" placeholder="как вас зовут?" autocomplete="nickname" <?= $user ? 'readonly' : '' ?>>
            </label>
            <label class="field">
                <span>Сообщение<em>*</em></span>
                <textarea name="text" rows="5" required maxlength="500" placeholder="Что думаете о сайте? Можно предложить цитату."></textarea>
            </label>
            <button class="btn btn--cta" type="submit">отправить</button>
            <p class="gb-form__note">Без регистрации. Свою запись можно удалить после входа в профиль.<br>Данные сохраняются в PostgreSQL.</p>
        </form>
    </section>
</div>

<p class="hint">вежливость — тоже своего рода искусство</p>

<?php
page_close(['status_page' => 'Гостевая']);
