<?php
declare(strict_types=1);

/**
 * Обработчики POST-действий динамической версии (ЛР5):
 * голосование, добавление цитаты, гостевая, вход/выход.
 */

require __DIR__ . '/server/bootstrap.php';
require __DIR__ . '/server/functions.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    redirect('index.php');
}

verify_csrf();

$return = safe_return($_POST['return'] ?? 'index.php');
$action = (string) ($_POST['action'] ?? '');
$db = db();

if (!$db) {
    flash('База данных недоступна. Попробуйте позже.');
    redirect($return);
}

try {
    switch ($action) {
        case 'vote':
            $id = (int) ($_POST['id'] ?? 0);
            $dir = (int) ($_POST['dir'] ?? 0);
            if ($id > 0 && in_array($dir, [-1, 1], true)) {
                vote_quote($db, $id, (string) $_SESSION['voter'], $dir);
                flash($dir === 1 ? 'Голос «нравится» учтён' : 'Голос «не нравится» учтён');
            }
            break;

        case 'add_quote':
            $user = current_user();
            $id = add_quote($db, [
                'text' => $_POST['text'] ?? '',
                'author' => $_POST['author'] ?? '',
                'source' => $_POST['source'] ?? '',
                'tags' => $_POST['tags'] ?? '',
                'user_id' => $user['id'] ?? null,
            ]);
            flash('Цитата #' . $id . ' опубликована в архиве');
            $return = 'index.php';
            break;

        case 'guestbook_add':
            $user = current_user();
            $name = $user['name'] ?? trim((string) ($_POST['name'] ?? ''));
            $text = trim((string) ($_POST['text'] ?? ''));
            if (mb_strlen($name) < 2 || mb_strlen($text) < 2) {
                flash('Заполните имя и сообщение (минимум 2 символа)');
            } else {
                add_guestbook($db, $name, $text, $user['id'] ?? null);
                flash('Запись добавлена в гостевую');
            }
            $return = 'guestbook.php';
            break;

        case 'guestbook_delete':
            $user = current_user();
            $id = (int) ($_POST['id'] ?? 0);
            if ($user && $id > 0 && delete_guestbook($db, $id, (int) $user['id'])) {
                flash('Запись удалена');
            } else {
                flash('Эту запись удалить нельзя');
            }
            $return = 'guestbook.php';
            break;

        case 'login':
            $name = trim((string) ($_POST['name'] ?? ''));
            $user = login_or_create_user($db, $name);
            if ($user) {
                flash('Профиль «' . $user['name'] . '» сохранён');
                $return = 'login.php';
            } else {
                flash('Имя должно быть от 2 до 40 символов');
            }
            break;

        case 'logout':
            unset($_SESSION['user_id']);
            flash('Вы вышли из профиля');
            $return = 'login.php';
            break;

        default:
            flash('Неизвестное действие');
    }
} catch (InvalidArgumentException $e) {
    flash($e->getMessage());
    $return = $action === 'add_quote' ? 'index.php' : $return;
} catch (Throwable $e) {
    error_log('[citatnik] action ' . $action . ' error: ' . $e->getMessage());
    flash('Ошибка базы данных. Действие не выполнено.');
}

redirect($return);
