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
$viewerId = (int) ($user['id'] ?? 0);
$stats = fetch_stats($db);
$allTags = fetch_all_tags($db);
$people = fetch_users_directory($db, $viewerId, 100);

page_open('people', 'Люди', $stats, $user, [
    'html_title' => 'Люди — Цитатник',
    'file' => 'people',
    'pagehead' => ['C:\CITATNIK\PEOPLE> раздел 05 · участники архива', 'Люди', 'профили, аватары, цитаты и подписки · ' . count($people) . ' ' . plural_ru(count($people), ['участник', 'участника', 'участников'])],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<section class="panel" aria-labelledby="peopleLabel">
    <div class="panel__head">
        <span id="peopleLabel">Участники архива</span>
        <span class="panel__meta">сначала популярные</span>
    </div>
    <?php if ($people): ?>
        <div class="people-grid">
            <?php foreach ($people as $person): ?>
                <?php
                $pid = (int) $person['id'];
                $isSelf = $viewerId === $pid;
                $followed = $person['is_followed'] === true || $person['is_followed'] === 't' || $person['is_followed'] === '1';
                ?>
                <article class="person-card">
                    <a class="person-card__avatar-link" href="profile.php?id=<?= $pid ?>" aria-label="Открыть профиль <?= e($person['name']) ?>">
                        <img class="person-card__avatar" src="<?= e(user_avatar($person['avatar_key'] ?? '', $person['name'])) ?>" alt="" width="64" height="64" loading="lazy">
                    </a>
                    <div class="person-card__body">
                        <a class="person-card__name" href="profile.php?id=<?= $pid ?>">@<?= e($person['name']) ?></a>
                        <span class="person-card__meta">в архиве с <?= e(format_date((string) $person['created_at'])) ?></span>
                        <div class="person-card__stats">
                            <span><b><?= (int) $person['quotes_count'] ?></b> <?= plural_ru((int) $person['quotes_count'], ['цитата', 'цитаты', 'цитат']) ?></span>
                            <span><b><?= (int) $person['followers_count'] ?></b> подписчиков</span>
                            <span><b><?= (int) $person['following_count'] ?></b> подписок</span>
                        </div>
                        <div class="person-card__actions">
                            <a class="btn btn--small" href="profile.php?id=<?= $pid ?>">профиль</a>
                            <?php if ($isSelf): ?>
                                <span class="person-card__you">это вы</span>
                            <?php elseif ($user): ?>
                                <form method="post" action="actions.php" class="person-card__follow-form">
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="action" value="follow">
                                    <input type="hidden" name="id" value="<?= $pid ?>">
                                    <input type="hidden" name="return" value="people.php">
                                    <button class="btn btn--small<?= $followed ? '' : ' btn--cta' ?>" type="submit"><?= $followed ? 'отписаться' : 'подписаться' ?></button>
                                </form>
                            <?php else: ?>
                                <a class="btn btn--small" href="login.php">войти, чтобы подписаться</a>
                            <?php endif; ?>
                        </div>
                    </div>
                </article>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <div class="empty">
            <p class="empty__icon" aria-hidden="true">“</p>
            <h3>Участников пока нет</h3>
            <p>Зарегистрируйтесь первым и добавьте цитату в архив.</p>
            <a class="btn btn--cta" href="login.php">создать профиль</a>
        </div>
    <?php endif; ?>
</section>

<p class="hint">регистрация по логину и паролю · аватар выбирается в профиле · данные из PostgreSQL</p>

<?php
page_close(['status_page' => 'Люди']);
