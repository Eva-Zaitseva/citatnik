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
$shuffle = isset($_GET['shuffle']);
$daily = fetch_daily_quote($db, date('Y-m-d'), $shuffle);
$mini = fetch_mini_quotes($db, $daily ? (int) $daily['id'] : null, 4);

page_open('daily', 'Цитата дня', $stats, $user, [
    'html_title' => 'Цитата дня — Цитатник',
    'file' => 'daily',
    'pagehead' => ['C:\CITATNIK\DAILY> раздел 01 · каждый день новая', 'Цитата дня', 'одна мысль на сутки · до 00:00 по местному времени'],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<section class="panel panel--daily"
         id="dailyCard"
         data-id="<?= $daily ? (int) $daily['id'] : '' ?>"
         data-text="<?= e($daily['text'] ?? '') ?>"
         data-author="<?= e($daily['author'] ?? '') ?>"
         data-source="<?= e($daily['source'] ?? '') ?>"
         data-date="<?= e($daily ? format_date($daily['added_at']) : '') ?>"
         data-tags="<?= e($daily ? implode(',', $daily['tags']) : '') ?>"
         data-rating="<?= $daily ? (int) $daily['rating'] : 0 ?>"
         aria-labelledby="dailyLabel">
    <div class="panel__head">
        <span id="dailyLabel">Сегодня</span>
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

<section class="panel" aria-labelledby="moreLabel">
    <div class="panel__head">
        <span id="moreLabel">Ещё из архива</span>
        <span class="panel__meta">случайная выборка</span>
    </div>
    <div class="mini-grid">
        <?php foreach ($mini as $q): ?>
            <article class="mini"
                     data-id="<?= (int) $q['id'] ?>"
                     data-text="<?= e($q['text']) ?>"
                     data-author="<?= e($q['author']) ?>"
                     data-source="<?= e($q['source']) ?>"
                     data-date="<?= e(format_date($q['added_at'])) ?>"
                     data-tags="<?= e(implode(',', $q['tags'])) ?>"
                     data-rating="<?= (int) $q['rating'] ?>">
                <p class="mini__text">«<?= e($q['text']) ?>»</p>
                <p class="mini__meta">— <?= e($q['author']) ?></p>
                <div class="mini__actions">
                    <button class="act" type="button" data-act="copy">цитировать</button>
                    <button class="act" type="button" data-act="txt">.txt</button>
                    <button class="act" type="button" data-act="image">png</button>
                </div>
            </article>
        <?php endforeach; ?>
    </div>
</section>

<p class="hint">цитата дня фиксируется на сутки · «другая» выбирает случайную из архива · данные из PostgreSQL</p>

<?php
page_close(['status_page' => 'Цитата дня']);
