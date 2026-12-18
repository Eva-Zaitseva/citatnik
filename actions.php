<?php
declare(strict_types=1);

/**
 * Обработчики POST-действий динамической версии:
 * голосование, цитаты, гостевая, регистрация/вход, аватар и подписки.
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
            $voteUser = current_user();
            if ($id > 0 && in_array($dir, [-1, 1], true)) {
                vote_quote($db, $id, current_voter_key($voteUser), $dir, $voteUser['id'] ?? null);
                flash($dir === 1 ? 'Голос «нравится» учтён' : 'Голос «не нравится» учтён');
            }
            break;

        case 'add_quote':
            $user = current_user();
            if (!$user) {
                flash('Войдите или зарегистрируйтесь, чтобы опубликовать цитату');
                $return = 'login.php';
                break;
            }
            $return = 'profile.php?id=' . (int) $user['id'];
            $id = add_quote($db, [
                'text' => $_POST['text'] ?? '',
                'author' => $_POST['author'] ?? '',
                'source' => $_POST['source'] ?? '',
                'tags' => $_POST['tags'] ?? '',
                'user_id' => $user['id'],
            ]);
            flash('Цитата #' . $id . ' опубликована в вашем профиле');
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

        case 'register':
            $user = register_user(
                $db,
                (string) ($_POST['name'] ?? ''),
                (string) ($_POST['password'] ?? ''),
                (string) ($_POST['password_confirm'] ?? '')
            );
            flash('Профиль «' . $user['name'] . '» создан. Добро пожаловать!');
            $return = 'profile.php?id=' . (int) $user['id'];
            break;

        case 'login':
            $user = authenticate_user(
                $db,
                (string) ($_POST['name'] ?? ''),
                (string) ($_POST['password'] ?? '')
            );
            if ($user) {
                flash('С возвращением, ' . $user['name'] . '!');
                $return = 'profile.php?id=' . (int) $user['id'];
            } else {
                flash('Неверный логин или пароль');
                $return = 'login.php';
            }
            break;

        case 'logout':
            unset($_SESSION['user_id']);
            flash('Вы вышли из профиля');
            $return = 'login.php';
            break;

        case 'update_avatar':
            $user = current_user();
            if (!$user) {
                flash('Войдите, чтобы изменить аватар');
                $return = 'login.php';
                break;
            }
            $return = 'profile.php?id=' . (int) $user['id'];
            update_user_avatar($db, (int) $user['id'], (string) ($_POST['avatar_key'] ?? ''));
            flash('Аватар обновлён');
            break;

        case 'follow':
            $user = current_user();
            $targetId = (int) ($_POST['id'] ?? 0);
            $return = $targetId > 0 ? 'profile.php?id=' . $targetId : 'people.php';
            if (!$user) {
                flash('Войдите или зарегистрируйтесь, чтобы подписываться');
                $return = 'login.php';
                break;
            }
            $followed = toggle_follow($db, (int) $user['id'], $targetId);
            flash($followed ? 'Подписка оформлена' : 'Подписка отменена');
            break;

        default:
            flash('Неизвестное действие');
    }
} catch (InvalidArgumentException $e) {
    flash($e->getMessage());
    if ($action === 'add_quote') {
        $return = 'index.php';
    }
} catch (Throwable $e) {
    error_log('[citatnik] action ' . $action . ' error: ' . $e->getMessage());
    flash('Ошибка базы данных. Действие не выполнено.');
}

redirect($return);
