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

$q = trim((string) ($_GET['q'] ?? ''));
$q = mb_substr($q, 0, 120);
$tag = trim((string) ($_GET['tag'] ?? ''));
$tag = mb_substr($tag, 0, 40);
$sort = (string) ($_GET['sort'] ?? 'new');
if (!in_array($sort, ['new', 'old', 'top', 'random'], true)) {
    $sort = 'new';
}
$page = max(1, (int) ($_GET['page'] ?? 1));

$baseParams = ['q' => $q, 'tag' => $tag, 'sort' => $sort, 'page' => $page];

function feed_url(array $overrides = []): string
{
    global $baseParams;
    $params = array_merge($baseParams, $overrides);
    if (($params['q'] ?? '') === '') unset($params['q']);
    if (($params['tag'] ?? '') === '') unset($params['tag']);
    if (($params['sort'] ?? 'new') === 'new') unset($params['sort']);
    if ((int) ($params['page'] ?? 1) === 1) unset($params['page']);
    $params = array_filter($params, static fn($v): bool => $v !== '' && $v !== null);
    $qs = http_build_query($params);
    return 'index.php' . ($qs ? '?' . $qs : '');
}

$result = fetch_quotes($db, ['q' => $q, 'tag' => $tag, 'sort' => $sort, 'page' => $page]);
$page = $result['page'];
$baseParams['page'] = $page;
$votesMap = fetch_user_votes($db, (string) $_SESSION['voter'], array_column($result['items'], 'id'));
$authorCounts = fetch_author_counts($db);
$daily = fetch_daily_quote($db, date('Y-m-d'), false);

$total = $result['total'];
$start = $total ? ($page - 1) * 6 + 1 : 0;
$end = $total ? min($start + 5, $total) : 0;
$pages = $result['pages'];

page_open('feed', 'Лента цитат', $stats, $user, [
    'html_title' => 'Цитатник — архив мыслей',
    'file' => 'index',
    'banner' => true,
    'shell_class' => 'shell',
    'main_class' => 'main',
    'tags' => $allTags,
    'active_tag' => $tag !== '' ? $tag : null,
]);
?>

<section class="panel panel--daily" id="dailyCard"
         data-id="<?= $daily ? (int) $daily['id'] : '' ?>"
         data-text="<?= e($daily['text'] ?? '') ?>"
         data-author="<?= e($daily['author'] ?? '') ?>"
         data-source="<?= e($daily['source'] ?? '') ?>"
         data-date="<?= e($daily ? format_date($daily['added_at']) : '') ?>"
         data-tags="<?= e($daily ? implode(',', $daily['tags']) : '') ?>"
         data-rating="<?= $daily ? (int) $daily['rating'] : 0 ?>"
         aria-labelledby="dailyLabel">
    <div class="panel__head">
        <span id="dailyLabel">Цитата дня</span>
        <span class="panel__meta"><?= e(date('d.m.Y')) ?></span>
    </div>
    <?php if ($daily): ?>
        <div class="daily__body">
            <blockquote class="daily__quote"><?= e($daily['text']) ?></blockquote>
            <div class="daily__meta">
                <div class="daily__who">
                    <img class="daily__avatar" src="<?= e(pixel_avatar($daily['author'])) ?>" alt="" width="42" height="42">
                    <div class="daily__by">
                        <p class="daily__author">— <?= e($daily['author']) ?></p>
                        <p class="daily__source"><?= $daily['source'] !== '' ? e($daily['source']) : '#' . e($daily['tags'][0] ?? 'цитата') ?></p>
                    </div>
                </div>
                <div class="daily__actions">
                    <a class="btn" href="daily.php?shuffle=1">Другая</a>
                    <button class="btn" type="button" data-act="copy">Скопировать</button>
                    <button class="btn" type="button" data-act="txt">Скачать .txt</button>
                    <button class="btn btn--cta" type="button" data-act="image">Скачать PNG</button>
                </div>
            </div>
            <div class="daily__tags">
                <?php foreach ($daily['tags'] as $t): ?>
                    <a class="tag-chip" href="index.php?tag=<?= urlencode($t) ?>">#<?= e($t) ?></a>
                <?php endforeach; ?>
            </div>
        </div>
    <?php else: ?>
        <div class="daily__body"><blockquote class="daily__quote">В архиве пока нет цитат.</blockquote></div>
    <?php endif; ?>
</section>

<form class="tools" id="searchForm" method="get" action="index.php">
    <label class="search" for="search">
        <svg class="search__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="search" name="q" type="search" value="<?= e($q) ?>" data-search placeholder="поиск по тексту, автору или тегу (мотивация, юмор)…" autocomplete="off" spellcheck="false">
        <kbd class="search__hint">/</kbd>
    </label>
    <?php if ($tag !== ''): ?><input type="hidden" name="tag" value="<?= e($tag) ?>"><?php endif; ?>
    <label class="select-wrap">
        <span class="visually-hidden">Сортировка</span>
        <select class="select" name="sort" data-sort>
            <option value="new" <?= $sort === 'new' ? 'selected' : '' ?>>сначала новые</option>
            <option value="top" <?= $sort === 'top' ? 'selected' : '' ?>>по рейтингу</option>
            <option value="old" <?= $sort === 'old' ? 'selected' : '' ?>>сначала старые</option>
            <option value="random" <?= $sort === 'random' ? 'selected' : '' ?>>вперемешку</option>
        </select>
    </label>
    <button class="btn btn--cta tools__add" id="addBtn2" type="button" data-add>+ цитата</button>
</form>

<div class="chips" role="group" aria-label="Фильтр по тегам">
    <a class="chip" href="<?= e(feed_url(['tag' => null, 'page' => 1])) ?>" aria-pressed="<?= $tag === '' ? 'true' : 'false' ?>">Все теги</a>
    <?php foreach ($allTags as $t): ?>
        <?php $active = $tag === $t['name']; ?>
        <a class="chip" href="<?= e(feed_url(['tag' => $active ? null : $t['name'], 'page' => 1])) ?>" aria-pressed="<?= $active ? 'true' : 'false' ?>">#<?= e($t['name']) ?> <span class="chip__n"><?= (int) $t['cnt'] ?></span></a>
    <?php endforeach; ?>
</div>

<section class="panel panel--feed" id="feed" aria-labelledby="feedLabel">
    <div class="panel__head">
        <span id="feedLabel">Лента цитат</span>
        <span class="panel__meta" id="feedCount">
            <?= $total ?> <?= plural_ru($total, ['цитата', 'цитаты', 'цитат']) ?>
            <?php if ($total): ?> · <?= $start ?>–<?= $end ?> · стр. <?= $page ?>/<?= $pages ?><?php endif; ?>
        </span>
    </div>

    <?php if ($result['items']): ?>
        <?php foreach ($result['items'] as $i => $quote): ?>
            <?php render_quote_card($quote, $start + $i, $authorCounts, $votesMap, $q, $start + $i === 1); ?>
        <?php endforeach; ?>
    <?php else: ?>
        <div class="empty">
            <p class="empty__icon" aria-hidden="true">“</p>
            <h3>Записей не найдено</h3>
            <p>Попробуйте другой запрос или сбросьте фильтры.</p>
            <a class="btn" href="index.php">Сбросить фильтры</a>
        </div>
    <?php endif; ?>

    <?php if ($pages > 1): ?>
        <nav class="pages" aria-label="Страницы ленты">
            <?php if ($page > 1): ?>
                <a class="pages__item" href="<?= e(feed_url(['page' => $page - 1])) ?>" aria-label="Назад">‹</a>
            <?php else: ?>
                <span class="pages__item" aria-disabled="true">‹</span>
            <?php endif; ?>
            <?php
            $numbers = [];
            if ($pages <= 7) {
                $numbers = range(1, $pages);
            } else {
                $numbers[] = 1;
                if ($page > 3) $numbers[] = 'gap';
                for ($n = max(2, $page - 1); $n <= min($pages - 1, $page + 1); $n++) $numbers[] = $n;
                if ($page < $pages - 2) $numbers[] = 'gap';
                $numbers[] = $pages;
            }
            foreach ($numbers as $n):
                if ($n === 'gap'): ?>
                    <span class="pages__gap" aria-hidden="true">…</span>
                <?php elseif ($n === $page): ?>
                    <span class="pages__item is-current" aria-current="page"><?= str_pad((string) $n, 2, '0', STR_PAD_LEFT) ?></span>
                <?php else: ?>
                    <a class="pages__item" href="<?= e(feed_url(['page' => $n])) ?>"><?= str_pad((string) $n, 2, '0', STR_PAD_LEFT) ?></a>
                <?php endif; ?>
            <?php endforeach; ?>
            <?php if ($page < $pages): ?>
                <a class="pages__item" href="<?= e(feed_url(['page' => $page + 1])) ?>" aria-label="Вперёд">›</a>
            <?php else: ?>
                <span class="pages__item" aria-disabled="true">›</span>
            <?php endif; ?>
        </nav>
    <?php endif; ?>
</section>

<p class="hint"><kbd>/</kbd> — быстрый поиск · <kbd>esc</kbd> — сброс строки · данные из PostgreSQL</p>

<?php
page_close(['right' => true, 'banner' => true, 'status_page' => 'Лента цитат']);
