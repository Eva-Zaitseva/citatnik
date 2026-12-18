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

$viewer = current_user();
$viewerId = (int) ($viewer['id'] ?? 0);
$pid = (int) ($_GET['id'] ?? 0);
if ($pid <= 0) {
    if ($viewerId > 0) {
        redirect('profile.php?id=' . $viewerId);
    }
    redirect('login.php');
}

$stats = fetch_stats($db);
$allTags = fetch_all_tags($db);
$profile = fetch_user_profile($db, $pid);

if (!$profile) {
    http_response_code(404);
    page_open('people', 'Профиль не найден', $stats, $viewer, [
        'html_title' => 'Профиль не найден — Цитатник',
        'file' => 'profile',
        'pagehead' => ['C:\CITATNIK\PROFILE> 404', 'Профиль не найден', 'Участник с таким идентификатором не зарегистрирован'],
        'shell_class' => 'shell shell--two',
        'main_class' => 'main main--page',
        'tags' => $allTags,
    ]);
    ?>
    <section class="panel">
        <div class="panel__head"><span>Ошибка 404</span><span class="panel__meta">NOT FOUND</span></div>
        <div class="panel__body">
            <div class="empty">
                <p class="empty__icon" aria-hidden="true">“</p>
                <h3>Такого участника нет</h3>
                <p>Возможно, ссылка устарела или профиль был удалён.</p>
                <a class="btn btn--cta" href="people.php">к участникам</a>
            </div>
        </div>
    </section>
    <?php
    page_close(['status_page' => '404']);
    exit;
}

$isSelf = $viewerId > 0 && $viewerId === $pid;
$viewerFollows = $viewerId > 0 && !$isSelf && is_following($db, $viewerId, $pid);
$followers = fetch_follow_users($db, $pid, 'followers', 24);
$following = fetch_follow_users($db, $pid, 'following', 24);
$likedQuotes = fetch_user_vote_quotes($db, $pid, 1, 50);
$dislikedQuotes = fetch_user_vote_quotes($db, $pid, -1, 50);

$page = max(1, (int) ($_GET['page'] ?? 1));
$result = fetch_quotes($db, ['user_id' => $pid, 'sort' => 'new', 'page' => $page]);
$page = $result['page'];
$total = $result['total'];
$pages = $result['pages'];
$start = $total ? ($page - 1) * 6 + 1 : 0;
$end = $total ? min($start + 5, $total) : 0;
$votesMap = fetch_user_votes($db, current_voter_key($viewer), array_column($result['items'], 'id'));
$authorCounts = fetch_author_counts($db);
$avatarKey = normalize_avatar_key($profile['avatar_key'] ?? 'pixel');
$returnTo = 'profile.php?id=' . $pid;

function profile_page_url(int $id, int $page): string
{
    return 'profile.php?id=' . $id . ($page > 1 ? '&page=' . $page : '');
}

page_open('people', 'Профиль', $stats, $viewer, [
    'html_title' => '@' . $profile['name'] . ' — профиль — Цитатник',
    'file' => 'profile',
    'pagehead' => ['C:\CITATNIK\PROFILE> @' . $profile['name'], 'Профиль участника', 'аватар, цитаты и подписки · данные из PostgreSQL'],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<div class="profile-layout">
    <section class="panel" aria-labelledby="profileLabel">
        <div class="panel__head">
            <span id="profileLabel">Карточка участника</span>
            <span class="panel__meta">ID #<?= (int) $profile['id'] ?></span>
        </div>
        <div class="profile-card">
            <img class="profile-card__avatar" src="<?= e(user_avatar($profile['avatar_key'] ?? '', $profile['name'])) ?>" alt="Аватар <?= e($profile['name']) ?>" width="112" height="112">
            <div class="profile-card__main">
                <h2 class="profile-card__name">@<?= e($profile['name']) ?></h2>
                <p class="profile-card__since">в архиве с <?= e(format_date((string) $profile['created_at'])) ?> · профиль PostgreSQL</p>
                <div class="profile-card__stats">
                    <div class="profile-stat"><b><?= (int) $profile['quotes_count'] ?></b><span>цитат</span></div>
                    <div class="profile-stat"><b><?= (int) $profile['followers_count'] ?></b><span>подписчиков</span></div>
                    <div class="profile-stat"><b><?= (int) $profile['following_count'] ?></b><span>подписок</span></div>
                    <div class="profile-stat"><b><?= (int) $profile['likes_total'] ?></b><span>лайков</span></div>
                </div>
                <div class="profile-card__actions">
                    <?php if ($isSelf): ?>
                        <span class="profile-badge">это ваш профиль</span>
                        <button class="btn btn--cta" type="button" data-add>+ цитата</button>
                        <a class="btn" href="people.php">участники</a>
                        <span class="profile-card__note">аватар можно выбрать ниже</span>
                    <?php elseif ($viewer): ?>
                        <form method="post" action="actions.php" class="profile-follow-form">
                            <?= csrf_field() ?>
                            <input type="hidden" name="action" value="follow">
                            <input type="hidden" name="id" value="<?= $pid ?>">
                            <input type="hidden" name="return" value="<?= e($returnTo) ?>">
                            <button class="btn <?= $viewerFollows ? '' : 'btn--cta' ?>" type="submit"><?= $viewerFollows ? 'отписаться' : 'подписаться' ?></button>
                        </form>
                        <a class="btn" href="people.php">все участники</a>
                        <span class="profile-card__note"><?= $viewerFollows ? 'вы подписаны на обновления' : 'подпишитесь, чтобы следить за цитатами' ?></span>
                    <?php else: ?>
                        <a class="btn btn--cta" href="login.php">войти, чтобы подписаться</a>
                        <a class="btn" href="people.php">все участники</a>
                        <span class="profile-card__note">подписка доступна после входа</span>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </section>

    <?php if ($isSelf): ?>
        <section class="panel" aria-labelledby="avatarLabel">
            <div class="panel__head">
                <span id="avatarLabel">Выбор аватара</span>
                <span class="panel__meta"><?= count(avatar_options()) ?> вариантов</span>
            </div>
            <form class="avatar-picker" method="post" action="actions.php">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update_avatar">
                <input type="hidden" name="return" value="<?= e($returnTo) ?>">
                <div class="avatar-grid" role="radiogroup" aria-label="Предложенные аватары">
                    <?php foreach (avatar_options() as $key => $label): ?>
                        <label class="avatar-option">
                            <input type="radio" name="avatar_key" value="<?= e($key) ?>" <?= $avatarKey === $key ? 'checked' : '' ?>>
                            <img src="<?= e(avatar_data_uri($key)) ?>" alt="" width="48" height="48" loading="lazy">
                            <span><?= e($label) ?></span>
                        </label>
                    <?php endforeach; ?>
                </div>
                <div class="avatar-picker__actions">
                    <button class="btn btn--cta" type="submit">сохранить аватар</button>
                    <span class="avatar-picker__hint">выбранная картинка появится в профиле, гостевой и рядом с вашими цитатами</span>
                </div>
            </form>
        </section>
    <?php endif; ?>

    <div class="profile-social">
        <section class="panel" aria-labelledby="followersLabel">
            <div class="panel__head">
                <span id="followersLabel">Подписчики</span>
                <span class="panel__meta"><?= (int) $profile['followers_count'] ?></span>
            </div>
            <?php if ($followers): ?>
                <div class="mini-people">
                    <?php foreach ($followers as $person): ?>
                        <a class="mini-person" href="profile.php?id=<?= (int) $person['id'] ?>">
                            <img src="<?= e(user_avatar($person['avatar_key'] ?? '', $person['name'])) ?>" alt="" width="26" height="26" loading="lazy">
                            <span>@<?= e($person['name']) ?></span>
                        </a>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <p class="mini-people__empty">У этого участника пока нет подписчиков.</p>
            <?php endif; ?>
        </section>

        <section class="panel" aria-labelledby="followingLabel">
            <div class="panel__head">
                <span id="followingLabel">Подписки</span>
                <span class="panel__meta"><?= (int) $profile['following_count'] ?></span>
            </div>
            <?php if ($following): ?>
                <div class="mini-people">
                    <?php foreach ($following as $person): ?>
                        <a class="mini-person" href="profile.php?id=<?= (int) $person['id'] ?>">
                            <img src="<?= e(user_avatar($person['avatar_key'] ?? '', $person['name'])) ?>" alt="" width="26" height="26" loading="lazy">
                            <span>@<?= e($person['name']) ?></span>
                        </a>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <p class="mini-people__empty">Участник пока ни на кого не подписан.</p>
            <?php endif; ?>
        </section>
    </div>

    <div class="profile-opinions">
        <section class="panel" aria-labelledby="likedLabel">
            <div class="panel__head">
                <span id="likedLabel">Понравившиеся цитаты</span>
                <span class="panel__meta" title="Цитаты, которым участник поставил ▲"><?= count($likedQuotes) ?></span>
            </div>
            <?php render_vote_quote_list(
                $likedQuotes,
                1,
                $isSelf ? 'Вы ещё не отметили ни одной цитаты значком ▲.' : 'Участник пока не отметил понравившихся цитат.'
            ); ?>
        </section>

        <section class="panel" aria-labelledby="dislikedLabel">
            <div class="panel__head">
                <span id="dislikedLabel">Пониженный рейтинг</span>
                <span class="panel__meta" title="Цитаты, которым участник поставил ▼"><?= count($dislikedQuotes) ?></span>
            </div>
            <?php render_vote_quote_list(
                $dislikedQuotes,
                -1,
                $isSelf ? 'Вы ещё не понижали рейтинг цитат.' : 'Участник пока не понижал рейтинг цитат.'
            ); ?>
        </section>
    </div>

    <section class="panel panel--feed" aria-labelledby="userQuotesLabel">
        <div class="panel__head">
            <span id="userQuotesLabel">Цитаты участника</span>
            <span class="panel__meta">
                <?= $total ?> <?= plural_ru($total, ['цитата', 'цитаты', 'цитат']) ?>
                <?php if ($total): ?> · <?= $start ?>–<?= $end ?> · стр. <?= $page ?>/<?= $pages ?><?php endif; ?>
            </span>
        </div>
        <?php if ($result['items']): ?>
            <?php foreach ($result['items'] as $i => $quote): ?>
                <?php render_quote_card($quote, $start + $i, $authorCounts, $votesMap, '', false); ?>
            <?php endforeach; ?>
        <?php else: ?>
            <div class="empty">
                <p class="empty__icon" aria-hidden="true">“</p>
                <h3>Цитат пока нет</h3>
                <p><?= $isSelf ? 'Добавьте первую цитату — она появится здесь и в общей ленте.' : 'Этот участник ещё не опубликовал ни одной цитаты.' ?></p>
                <?php if ($isSelf): ?>
                    <button class="btn btn--cta" type="button" data-add>+ добавить цитату</button>
                <?php else: ?>
                    <a class="btn" href="index.php">перейти к ленте</a>
                <?php endif; ?>
            </div>
        <?php endif; ?>

        <?php if ($pages > 1): ?>
            <nav class="pages" aria-label="Страницы цитат участника">
                <?php if ($page > 1): ?>
                    <a class="pages__item" href="<?= e(profile_page_url($pid, $page - 1)) ?>" aria-label="Назад">‹</a>
                <?php else: ?>
                    <span class="pages__item" aria-disabled="true">‹</span>
                <?php endif; ?>
                <?php foreach (range(1, $pages) as $n): ?>
                    <?php if ($n === $page): ?>
                        <span class="pages__item is-current" aria-current="page"><?= str_pad((string) $n, 2, '0', STR_PAD_LEFT) ?></span>
                    <?php else: ?>
                        <a class="pages__item" href="<?= e(profile_page_url($pid, $n)) ?>"><?= str_pad((string) $n, 2, '0', STR_PAD_LEFT) ?></a>
                    <?php endif; ?>
                <?php endforeach; ?>
                <?php if ($page < $pages): ?>
                    <a class="pages__item" href="<?= e(profile_page_url($pid, $page + 1)) ?>" aria-label="Вперёд">›</a>
                <?php else: ?>
                    <span class="pages__item" aria-disabled="true">›</span>
                <?php endif; ?>
            </nav>
        <?php endif; ?>
    </section>
</div>

<p class="hint">цитаты, подписчики и аватар загружаются из PostgreSQL · <a href="people.php">все участники</a></p>

<?php
page_close(['status_page' => 'Профиль @' . $profile['name']]);
