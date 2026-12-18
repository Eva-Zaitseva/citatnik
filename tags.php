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
$search = trim((string) ($_GET['q'] ?? ''));
$search = mb_substr($search, 0, 80);
$tags = fetch_tag_counts($db, $search);

page_open('tags', 'Теги', $stats, $user, [
    'html_title' => 'Теги — Цитатник',
    'file' => 'tags',
    'pagehead' => ['C:\CITATNIK\TAGS> раздел 02 · навигация по смыслу', 'Теги', 'все темы архива · нажмите на карточку, чтобы открыть ленту'],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<section class="panel" aria-labelledby="tagsLabel">
    <div class="panel__head">
        <span id="tagsLabel">Все теги</span>
        <span class="panel__meta" id="tagsCount"><?= count($tags) ?> <?= plural_ru(count($tags), ['тег', 'тега', 'тегов']) ?></span>
    </div>

    <form class="page-tools" method="get" action="tags.php">
        <label class="search" for="tagSearch">
            <svg class="search__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="tagSearch" name="q" type="search" value="<?= e($search) ?>" data-search placeholder="найти тег…" autocomplete="off" spellcheck="false">
        </label>
    </form>

    <?php if ($tags): ?>
        <div class="tags-grid">
            <?php foreach ($tags as $tag): ?>
                <?php $samples = fetch_tag_samples($db, $tag['name'], 2); ?>
                <a class="tag-card" href="index.php?tag=<?= urlencode($tag['name']) ?>">
                    <span class="tag-card__head"><b>#<?= e($tag['name']) ?></b><span><?= (int) $tag['cnt'] ?> <?= plural_ru((int) $tag['cnt'], ['цитата', 'цитаты', 'цитат']) ?></span></span>
                    <span class="tag-card__samples">
                        <?php foreach ($samples as $s): ?>
                            <span class="tag-card__quote">«<?= e($s['text']) ?>»</span>
                        <?php endforeach; ?>
                    </span>
                    <span class="tag-card__go">открыть в ленте →</span>
                </a>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <div class="empty">
            <p class="empty__icon" aria-hidden="true">“</p>
            <h3>Теги не найдены</h3>
            <p>Попробуйте другой запрос или сбросьте поиск.</p>
            <a class="btn" href="tags.php">Сбросить поиск</a>
        </div>
    <?php endif; ?>
</section>

<p class="hint">теги назначаются при добавлении цитаты · до 5 тегов на запись · данные из PostgreSQL</p>

<?php
page_close(['status_page' => 'Теги']);
