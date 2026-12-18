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
$guestCount = (int) $db->query('SELECT count(*) FROM guestbook')->fetchColumn();
$dailyCount = (int) $db->query('SELECT count(*) FROM daily_quotes')->fetchColumn();
$votesCount = (int) $db->query('SELECT count(*) FROM votes')->fetchColumn();
$usersCount = (int) $db->query('SELECT count(*) FROM users')->fetchColumn();
$followsCount = (int) $db->query('SELECT count(*) FROM follows')->fetchColumn();

page_open('about', 'О проекте', $stats, $user, [
    'html_title' => 'О проекте — Цитатник',
    'file' => 'about',
    'pagehead' => ['C:\CITATNIK\README> раздел 05 · readme', 'О проекте', 'цитатник · лабораторная работа · тема 32'],
    'shell_class' => 'shell shell--two',
    'main_class' => 'main main--page',
    'tags' => $allTags,
]);
?>

<section class="panel" aria-labelledby="aboutLabel">
    <div class="panel__head">
        <span id="aboutLabel">Что это такое</span>
        <span class="panel__meta">v2.1</span>
    </div>
    <div class="prose">
        <p><b>«Цитатник»</b> — архив мыслей с цитатой дня, поиском, рейтингом, тегами, гостевой книгой и экспортом в картинку. Оформление выдержано в духе Windows 98: серые окна с объёмными рамками, зелёная шапка, пиксельные аватары и анимированный баннер.</p>
        <p>Динамическая версия работает на <b>NGINX + PHP + PostgreSQL</b>: страницы формируются на сервере, данные читаются из базы через PDO подготовленными запросами, а голоса, новые цитаты, профили, аватары, подписки и записи гостевой сохраняются в таблицах PostgreSQL. Если база недоступна, сайт показывает понятное сообщение об ошибке, а пустые выборки — отдельное состояние «записей не найдено».</p>

        <h2>Что умеет</h2>
        <div class="features">
            <div class="feature"><b>Цитата дня</b><span>Выбирается один раз в сутки и фиксируется в таблице daily_quotes; кнопка «Другая» показывает случайную цитату.</span></div>
            <div class="feature"><b>Поиск</b><span>По тексту, автору, источнику и тегам. Подсветка совпадений и фильтр по тегам на стороне SQL.</span></div>
            <div class="feature"><b>Рейтинг</b><span>Лайк или дизлайк сохраняется в таблице votes, счётчик пересчитывается запросом, работает сортировка «по рейтингу».</span></div>
            <div class="feature"><b>Экспорт</b><span>Копирование в буфер, скачивание .txt и PNG 1080×1080 для соцсетей.</span></div>
            <div class="feature"><b>Гостевая</b><span>Записи хранятся в PostgreSQL, доступны без регистрации; свои сообщения можно удалить из профиля.</span></div>
            <div class="feature"><b>Профили</b><span>Регистрация по логину и паролю, выбор одного из 12 пиксельных аватаров, подписки, цитаты участника, понравившиеся цитаты и дизлайки.</span></div>
            <div class="feature"><b>Адаптив</b><span>Три колонки на десктопе, две на планшете, одна на телефоне.</span></div>
        </div>

        <h2>Архив в цифрах</h2>
        <dl class="stats stats--wide">
            <div><dt>Цитат</dt><dd id="aboutQuotes"><?= (int) $stats['quotes'] ?></dd></div>
            <div><dt>Авторов</dt><dd id="aboutAuthors"><?= (int) $stats['authors'] ?></dd></div>
            <div><dt>Лайков</dt><dd id="aboutLikes"><?= (int) $stats['likes'] ?></dd></div>
            <div><dt>Тегов</dt><dd id="aboutTags"><?= count($allTags) ?></dd></div>
            <div><dt>Записей в гостевой</dt><dd id="aboutGuestbook"><?= $guestCount ?></dd></div>
            <div><dt>Голосов</dt><dd id="aboutVotes"><?= $votesCount ?></dd></div>
        </dl>
        <p class="side-note">В таблице daily_quotes сохранено записей о цитате дня: <b><?= $dailyCount ?></b>. Зарегистрировано участников: <b><?= $usersCount ?></b>, подписок между ними: <b><?= $followsCount ?></b>. Цифры на этой странице получены SQL-запросами при каждом открытии.</p>

        <h2>Структура базы данных</h2>
        <table class="data-table">
            <thead>
                <tr><th>Таблица</th><th>Назначение</th><th>Ключевые поля</th></tr>
            </thead>
            <tbody>
                <tr><td><code>quotes</code></td><td>цитаты архива</td><td>id, text, author, source, added_at, rating, user_id</td></tr>
                <tr><td><code>tags</code></td><td>справочник тегов</td><td>id, name</td></tr>
                <tr><td><code>quote_tags</code></td><td>связь «многие ко многим»</td><td>quote_id, tag_id</td></tr>
                <tr><td><code>votes</code></td><td>голоса посетителей</td><td>quote_id, voter, user_id, value</td></tr>
                <tr><td><code>guestbook</code></td><td>записи гостевой</td><td>id, name, text, added_at, user_id</td></tr>
                <tr><td><code>users</code></td><td>профили участников</td><td>id, name, password_hash, avatar_key, created_at</td></tr>
                <tr><td><code>follows</code></td><td>подписки участников</td><td>follower_id, following_id</td></tr>
                <tr><td><code>daily_quotes</code></td><td>цитата дня по датам</td><td>day, quote_id</td></tr>
            </tbody>
        </table>

        <h2>Горячие клавиши</h2>
        <ul>
            <li><kbd>/</kbd> — перейти к поиску в ленте;</li>
            <li><kbd>esc</kbd> — очистить строку поиска;</li>
            <li><kbd>tab</kbd> — навигация по кнопкам и ссылкам.</li>
        </ul>

        <h2>Технологии</h2>
        <p>HTML5, CSS3 (сетки, кастомные свойства, пиксельные текстуры), чистый JavaScript для интерфейсных улучшений, Canvas 2D для баннера и экспорта PNG. Серверная часть — NGINX 1.30, PHP 8.4 через FastCGI и PostgreSQL 18.6. Шрифт Handjet лежит локально в <code>assets/fonts</code>, поэтому интерфейс работает без внешних CDN.</p>

        <h2>Структура проекта</h2>
        <ul>
            <li><code>index.php</code> — лента цитат с поиском, тегами, сортировкой и пагинацией;</li>
            <li><code>daily.php</code> — цитата дня и случайная выборка;</li>
            <li><code>tags.php</code> — все теги и поиск по тегам;</li>
            <li><code>guestbook.php</code> — гостевая книга;</li>
            <li><code>people.php</code> — каталог участников и подписки;</li>
            <li><code>profile.php</code> — профиль участника, его цитаты и выбор аватара;</li>
            <li><code>login.php</code> — регистрация и вход по логину и паролю;</li>
            <li><code>actions.php</code> — обработка POST-действий;</li>
            <li><code>server/</code> — bootstrap, конфигурация PDO, SQL-запросы, представление и SQL-схема;</li>
            <li><code>win98.css</code> — визуальная тема Windows 98;</li>
            <li><code>dynamic.js</code> — модалка, экспорт, поиск и мелкие улучшения;</li>
            <li><code>banner/banner.js</code> — пиксельные сцены баннера.</li>
        </ul>

        <h2>Обратная связь</h2>
        <p>Нашли ошибку, странный перенос строки или хотите предложить цитату — <a href="guestbook.php">оставьте запись в гостевой</a> или <a href="index.php">добавьте цитату в ленту</a>.</p>
    </div>
</section>

<p class="hint">© 2003–<?= date('Y') ?> · PHP + PostgreSQL · без трекеров и фреймворков</p>

<?php
page_close(['status_page' => 'О проекте']);
