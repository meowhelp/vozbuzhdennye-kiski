-- ============================================================
--  ВОЗБУЖДЁННЫЕ КИСКИ — стартовое наполнение форума
--  Запускается один раз после schema.sql.
--  Пароль администратора «Мурка» задаётся отдельно (не хранится в репозитории).
-- ============================================================

insert into public.bk_users (id, nick, nick_key, pass_hash, role, bio, status, roblox_nick, admin, created_at, last_seen) values
('u_murka', 'Мурка', 'мурка', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Лидер клана',
 'Основательница «ВОЗБУЖДЁННЫХ КИСОК». Верю, что розовый 911 и немного наглости решают всё.', 'На низком старте 🏁', 'Murka_Kiski', true, now() - interval '34 days', now() - interval '25 minutes'),
('u_sonya', 'Соня', 'соня', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Зам лидера',
 'Помогаю Мурке держать клан в тонусе. Отвечаю за сборы, движ и хорошее настроение.', 'Сборы — моя стихия 📅', 'Sonya_Pink911', false, now() - interval '31 days', now() - interval '2 hours'),
('u_roza', 'Роза', 'роза', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Офицер автопарка',
 'Слежу за тем, чтобы каждый 911 был розовым, а номера — уникальными. Нарушителей глажу против шерсти.', 'Пудровая сакура forever 🌸', 'Roza_911RS', false, now() - interval '29 days', now() - interval '4 hours'),
('u_vishnya', 'Вишня', 'вишня', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Механик',
 'Тюнинг, оттенки и полировка. Расскажу, какой розовый смотрится дороже.', 'Тёмная роза в сердечке 🍒', 'Vishnya_Tuning', false, now() - interval '26 days', now() - interval '6 hours'),
('u_zefirka', 'Зефирка', 'зефирка', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Рекрутер',
 'Знакомлю новобранцев с кланом и слежу, чтобы никто не потерялся. Не кусаюсь, почти.', 'Заявки принимаю 24/7 💌', 'Zefirka_Sweet', false, now() - interval '24 days', now() - interval '40 minutes'),
('u_pantera', 'Пантера', 'пантера', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Офицер',
 'Ночные покатушки, синтвейв и порядок в строю. В чёрном, но на розовом.', 'Ночь, город, 911 🌙', 'Pantera_BlackPink', false, now() - interval '22 days', now() - interval '3 hours'),
('u_miya', 'Мия', 'мия', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Боец',
 'Люблю скорость, музыку и красивые кадры. Мой 911 Dakar не боится ни трассы, ни обочины.', 'Погнали кататься! 🏎️', 'Miya_Dakar', false, now() - interval '17 days', now() - interval '1 hour'),
('u_karamelka', 'Карамелька', 'карамелька', extensions.crypt(replace(gen_random_uuid()::text, '-', ''), extensions.gen_salt('bf', 10)), 'Новобранец',
 'Совсем недавно в клане, но уже влюблена в розовые 911 и атмосферу. Учусь у старших.', 'Новенькая, но уже своя 🍬', 'Karamelka_RP', false, now() - interval '8 days', now() - interval '15 minutes')
on conflict (id) do nothing;

insert into public.bk_cars (id, owner_id, model, shade, color, plate, spec, status, created_at) values
('c_murka', 'u_murka', '911 Turbo S', 'Неоновая роза', '#ff2e93', 'КИСКИ 001', '3.8 Twin-Turbo • 650 л.с.', 'В строю', now() - interval '30 days'),
('c_sonya', 'u_sonya', '911 Carrera 4S', 'Розовый кварц', '#ff7eb6', 'СОНЯ 911', '3.0 Twin-Turbo • 450 л.с.', 'В строю', now() - interval '28 days'),
('c_roza', 'u_roza', '911 GT3 RS', 'Фуксия', '#e83e8c', 'РОЗА 911', '4.0 Атмо • 525 л.с.', 'В строю', now() - interval '26 days'),
('c_vishnya', 'u_vishnya', '911 Targa 4S', 'Пудровая сакура', '#ffb3d9', 'ВИШНЯ 911', '3.0 Twin-Turbo • 480 л.с.', 'На тюнинге', now() - interval '22 days'),
('c_zefirka', 'u_zefirka', '911 Carrera S', 'Зефир', '#ffc2df', 'ЗЕФИР 911', '3.0 Twin-Turbo • 450 л.с.', 'В строю', now() - interval '20 days'),
('c_pantera', 'u_pantera', '911 Turbo 50 Years', 'Барби', '#ff5fa2', 'ПАНТЕРА 911', '3.8 Twin-Turbo • 650 л.с.', 'В строю', now() - interval '18 days'),
('c_miya', 'u_miya', '911 Dakar', 'Кислотный розовый', '#ff4fa3', 'МИЯ 911', '3.0 Twin-Turbo • 480 л.с.', 'В гараже', now() - interval '12 days'),
('c_karamelka', 'u_karamelka', '911 Carrera', 'Тёмная роза', '#c2256f', 'КАРАМЕЛЬ 911', '3.0 Twin-Turbo • 394 л.с.', 'В строю', now() - interval '5 days')
on conflict (id) do nothing;

insert into public.bk_threads (id, category, title, body, author_id, pinned, locked, views, created_at, updated_at, last_activity_at) values
('t_seed_1', 'news', 'Добро пожаловать в «ВОЗБУЖДЁННЫЕ КИСКИ»!',
'Мяу, народ! Это официальный форум нашего клана в Bobruisk RP.

«ВОЗБУЖДЁННЫЕ КИСКИ» — это не про сонных котиков. Это про тех, кто заводится с пол-оборота: чёрно-розовый стиль, идеальный порядок и целый автопарк розовых Porsche 911.

Что у нас внутри:
• Каждый участник клана получает Porsche 911 в одном из розовых оттенков — от неоновой розы до пудровой сакуры.
• Сборы, покатушки и фотосессии в Bobruisk RP.
• Помощь новичкам, дружелюбное общение и ноль токсичности.
• Форум, где можно предложить идею, найти напарника или просто поболтать.

Правила простые: уважаем друг друга, не устраиваем драму, розовый 911 — святое. Заявки оставляем в разделе «Набор в клан», вопросы — в «Помощи новичкам».

Увидимся в Бобруйске! 🐾',
'u_murka', true, false, 214, now() - interval '120 hours', now() - interval '120 hours', now() - interval '104 hours'),

('t_seed_2', 'recruit', 'Набор в клан: как вступить и кого мы ждём',
'Хочешь вступить в «ВОЗБУЖДЁННЫЕ КИСКИ»? Мы всегда рады адекватным и активным котикам!

Кого мы ждём:
• Тебе 13+ (или ты ведёшь себя взрослее своего возраста).
• Играешь в Bobruisk RP и готов появляться на сборах.
• Уважаешь других участников и не устраиваешь токсик.
• Готов пересесть на розовый Porsche 911 — это обязательное условие, у нас тут не просто так 🏎️

Как подать заявку:
1. Зарегистрируйся на этом форуме.
2. Создай тему в разделе «Набор в клан» по шаблону ниже.
3. Дождись ответа рекрутера — обычно это занимает до 24 часов.

Шаблон заявки:
• Ник в Roblox:
• Возраст:
• Опыт в Bobruisk RP:
• Любимый оттенок розового:
• Почему хочешь именно к нам:

Не переживай, если раньше не был в кланах — мы всему научим.',
'u_zefirka', true, false, 178, now() - interval '96 hours', now() - interval '96 hours', now() - interval '86 hours'),

('t_seed_3', 'fleet', 'Регламент автопарка: только розовые 911',
'Внимание, котики! Автопарк — наша гордость, поэтому правила простые и обязательные для всех.

1. Только Porsche 911. Никаких других машин в гараже клана — если очень хочется что-то другое, это не к нам 😼
2. Только розовые оттенки. Разрешённая палитра: Неоновая роза, Розовый кварц, Пудровая сакура, Фуксия, Барби, Тёмная роза, Зефир и Кислотный розовый. Чёрный, белый или, простите, «графитовый» — не розовый, даже если очень красивый.
3. Номер — твой клановый знак. Придумай уникальный номер (до 12 символов), он не должен повторяться.
4. Статус честный. Если машина на тюнинге или в гараже — так и пиши, чтобы на сборах тебя не ждали зря.
5. Карточка обновляется здесь, на форуме. Добавил 911 — сразу занеси его в автопарк во вкладке «Автопарк».

Вопросы по тюнингу и оттенкам — в ответы или в личку Розе.',
'u_roza', false, false, 152, now() - interval '84 hours', now() - interval '84 hours', now() - interval '72 hours'),

('t_seed_4', 'help', 'Гайд новичка по Bobruisk RP: первые шаги',
'Привет! Если ты только зашёл в Bobruisk RP — этот гайд для тебя. Bobruisk RP от DevStudioRBX — это большая RP-песочница с собственными системами и атмосферой города, так что поначалу легко растеряться.

С чего начать:
• Первым делом осмотрись и изучи, какие системы и занятия есть на сервере.
• Отыгрывай жителя города: общайся, помогай, веди себя так, как вёл бы себя твой персонаж.
• Найди себе занятие по душе — в городе всегда найдётся, чем заняться.
• Читай правила сервера: за нарушения можно схлопотать бан, а нам бы не хотелось терять котиков.
• Вступай в клан: вместе играть веселее, а опытные участники подскажут, как устроен город.

Полезные советы:
• Не спамь в чат и уважай других игроков.
• Задавай вопросы на форуме — «Помощь новичкам» для этого и создана.
• Заходи на клановые сборы: там можно быстро познакомиться со всеми.
• Не забывай про розовый 911 после вступления — это твой пропуск в движ.

Добро пожаловать в Бобруйск! 🐾',
'u_pantera', false, false, 131, now() - interval '66 hours', now() - interval '66 hours', now() - interval '55 hours'),

('t_seed_5', 'fleet', 'Какой оттенок розового выбрать для 911?',
'Когда в автопарке клана уже несколько 911, хочется, чтобы твоя машина выделялась — но при этом оставалась розовой. Разбираем палитру:

• Неоновая роза (#ff2e93) — самый дерзкий и яркий вариант. Идеально для тех, кто любит внимание.
• Розовый кварц (#ff7eb6) — мягкий, но сочный. Универсальный выбор.
• Пудровая сакура (#ffb3d9) — нежный и элегантный, красиво смотрится с чёрными дисками.
• Фуксия (#e83e8c) — насыщенный цвет, похож на спелую ягоду.
• Барби (#ff5fa2) — классика, которая всегда в тренде.
• Тёмная роза (#c2256f) — для тех, кто любит потемнее, но всё ещё в розовой гамме.
• Зефир (#ffc2df) — самый светлый и сладкий оттенок.
• Кислотный розовый (#ff4fa3) — яркий акцент, особенно в паре с чёрной крышей.

Мой личный фаворит — Тёмная роза. А какой выберешь ты? Пиши в ответах!',
'u_vishnya', false, false, 97, now() - interval '50 hours', now() - interval '50 hours', now() - interval '43 hours'),

('t_seed_6', 'events', 'Клановый сбор и ночная покатушка — пятница, 20:00 МСК',
'Всем мяу! Объявляю большой сбор клана.

Когда: в пятницу в 20:00 по МСК.
Где: Bobruisk RP, встречаемся на обычном месте в центре (кто не знает — спросите в ответах).
Что делаем:
• Знакомимся с новобранцами.
• Строимся в колонну и едем на набережную.
• Устраиваем фотосессию с нашими розовыми 911.
• После — свободная покатушка и общение.

Дресс-код: чёрный верх + розовые детали.
Машина: естественно, твой розовый Porsche 911. Если он на тюнинге — бери пассажирское место, не останешься без движа.

Отметься в ответах, если планируешь быть, чтобы мы знали, сколько машин ждать. До встречи! 🐾',
'u_sonya', false, false, 165, now() - interval '40 hours', now() - interval '40 hours', now() - interval '26 hours'),

('t_seed_7', 'talk', 'Какую музыку слушаете, пока катаетесь по Бобруйску?',
'Собственно, вопрос в заголовке 😄 Когда едешь по вечернему городу на своём розовом 911, музыка решает всё.

Мой плейлист для покатушек:
• Что-нибудь ритмичное для скорости.
• Ламповые хиты для спокойной езды.
• И обязательно что-то розовое по настроению 💗

Делитесь своими треками и исполнителями — соберём общий плейлист клана!',
'u_miya', false, false, 84, now() - interval '22 hours', now() - interval '22 hours', now() - interval '11 hours'),

('t_seed_8', 'talk', 'Конкурс скриншотов: «Мой розовый 911»',
'Объявляю мини-конкурс для всех участников клана!

Задача: сделай самый красивый скриншот со своим розовым Porsche 911 в Bobruisk RP. Это может быть закат, ночной город, мойка, трасса или что угодно — главное, чтобы машина была в кадре и выглядела потрясающе.

Как участвовать:
1. Выкладывай скриншот в ответах к этой теме.
2. Кратко подпиши, где снято и почему именно этот кадр.
3. Голосуем лайками на форуме!

Итоги подведём через неделю. Победитель получит место на обложке кланового фото и вечную славу. Вперёд, фотографы! 📸',
'u_roza', false, false, 112, now() - interval '9 hours', now() - interval '9 hours', now() - interval '90 minutes'),

('t_seed_9', 'news', 'Итоги недели: новые 911, сбор в пятницу и планы',
'Мяу, котики! Коротко о том, что у нас происходит.

• Автопарк вырос до восьми розовых 911 — от нежной Пудровой сакуры до дерзкой Неоновой розы. Все машины в палитре клана, нарушителей нет 😼
• В пятницу в 20:00 МСК — большой сбор и ночная покатушка. Отмечайтесь в теме сбора.
• Идёт конкурс скриншотов «Мой розовый 911» — участвуйте, работы принимаются до конца недели.
• Открыт набор: приводите друзей из Bobruisk RP, рекрутеры уже ждут заявок.

На следующей неделе планируем турнир по скоростному заезду и общий фотосет. Идеи и предложения пишите в «Флудилку» или в ответы.

Спасибо, что делаете клан таким живым. Розовый цвет — к лицу каждому из вас! 🐾',
'u_murka', false, false, 143, now() - interval '5 hours', now() - interval '5 hours', now() - interval '30 minutes')
on conflict (id) do nothing;

insert into public.bk_replies (id, thread_id, author_id, body, created_at, updated_at) values
('r_seed_1', 't_seed_1', 'u_sonya', 'Ура, наконец-то! Форум выглядит просто вау — розовый на чёрном это любовь с первого взгляда 💗', now() - interval '116 hours', now() - interval '116 hours'),
('r_seed_2', 't_seed_1', 'u_roza', 'Подтверждаю: автопарк под контролем. Если у кого-то 911 ещё не в розовом — быстро в гараж, мы это исправим 😼', now() - interval '112 hours', now() - interval '112 hours'),
('r_seed_3', 't_seed_1', 'u_zefirka', 'Новобранцы, добро пожаловать! Заявки пишите в раздел набора, я всё проверю и отвечу.', now() - interval '104 hours', now() - interval '104 hours'),

('r_seed_4', 't_seed_2', 'u_murka', 'Всё верно. От себя добавлю: самым активным новобранцам мы быстро выдаём 911 и повышаем до бойца.', now() - interval '92 hours', now() - interval '92 hours'),
('r_seed_5', 't_seed_2', 'u_karamelka', 'Я так и попала! Заявку одобрили почти сразу, теперь катаюсь на своём 911 и кайфую 💗', now() - interval '86 hours', now() - interval '86 hours'),

('r_seed_6', 't_seed_3', 'u_miya', 'А 911 Dakar можно? Он же тоже 911, просто любит бездорожье 😅', now() - interval '80 hours', now() - interval '80 hours'),
('r_seed_7', 't_seed_3', 'u_roza', 'Можно, если он розовый! В списке моделей он есть — выбирай оттенок и вперёд.', now() - interval '76 hours', now() - interval '76 hours'),
('r_seed_8', 't_seed_3', 'u_vishnya', 'Тёмная роза + карбоновая крыша — топчик, всем советую.', now() - interval '72 hours', now() - interval '72 hours'),

('r_seed_9', 't_seed_4', 'u_karamelka', 'Спасибо за гайд! Я когда первый раз зашла, вообще не понимала, куда бежать 😅', now() - interval '60 hours', now() - interval '60 hours'),
('r_seed_10', 't_seed_4', 'u_vishnya', 'Добавлю: не стесняйся спрашивать на форуме, тут никто не кусается (ну, почти).', now() - interval '55 hours', now() - interval '55 hours'),

('r_seed_11', 't_seed_5', 'u_roza', 'Пудровая сакура + чёрные диски — моя слабость. Но признаю, Тёмная роза тоже огонь.', now() - interval '46 hours', now() - interval '46 hours'),
('r_seed_12', 't_seed_5', 'u_sonya', 'Я за Неоновую розу! На сборах видно издалека 💗', now() - interval '43 hours', now() - interval '43 hours'),

('r_seed_13', 't_seed_6', 'u_zefirka', 'Буду! Возьму новобранцев под крыло, покажу им город.', now() - interval '36 hours', now() - interval '36 hours'),
('r_seed_14', 't_seed_6', 'u_miya', 'Мой Dakar как раз вернётся из гаража, успеваю 🏁', now() - interval '32 hours', now() - interval '32 hours'),
('r_seed_15', 't_seed_6', 'u_pantera', 'Плюс один. Захвачу хорошее настроение и, может, колонку.', now() - interval '28 hours', now() - interval '28 hours'),
('r_seed_16', 't_seed_6', 'u_murka', 'Обязательно буду. Напоминаю: без розовых 911 на сбор не пускаем 😉', now() - interval '26 hours', now() - interval '26 hours'),

('r_seed_17', 't_seed_7', 'u_pantera', 'Под ночные покатушки — синтвейв и ретро-волна. Идеально под неон и розовые фары.', now() - interval '19 hours', now() - interval '19 hours'),
('r_seed_18', 't_seed_7', 'u_zefirka', 'А я включаю поп-хиты 2000-х и пою в голос. Соседям по колонне заранее сочувствую 😅', now() - interval '16 hours', now() - interval '16 hours'),
('r_seed_19', 't_seed_7', 'u_karamelka', 'Мне нравится что-то лёгкое и танцевальное. Давайте как-нибудь устроим караоке-заезд!', now() - interval '13 hours', now() - interval '13 hours'),
('r_seed_20', 't_seed_7', 'u_miya', 'Караоке-заезд — это идея! Обязательно организуем 🎤', now() - interval '11 hours', now() - interval '11 hours'),

('r_seed_21', 't_seed_8', 'u_murka', 'Отличная идея. Уже вижу, как это будет красиво.', now() - interval '7 hours', now() - interval '7 hours'),
('r_seed_22', 't_seed_8', 'u_karamelka', 'Мой 911 как раз стоит на мойке, уже бегу делать кадр!', now() - interval '5 hours', now() - interval '5 hours'),
('r_seed_23', 't_seed_8', 'u_vishnya', 'А можно коллаж из двух фото? У меня Тёмная роза шикарно смотрится в закате.', now() - interval '3 hours', now() - interval '3 hours'),
('r_seed_24', 't_seed_8', 'u_roza', 'Можно и коллаж, главное — розовый 911 в центре внимания 😉', now() - interval '90 minutes', now() - interval '90 minutes'),

('r_seed_25', 't_seed_9', 'u_sonya', 'Ура! Итоги как всегда приятно читать.', now() - interval '4 hours', now() - interval '4 hours'),
('r_seed_26', 't_seed_9', 'u_zefirka', 'Заявок уже много, обрабатываю потихоньку 💗', now() - interval '30 minutes', now() - interval '30 minutes')
on conflict (id) do nothing;

insert into public.bk_likes (thread_id, user_id) values
('t_seed_1', 'u_sonya'), ('t_seed_1', 'u_roza'), ('t_seed_1', 'u_zefirka'), ('t_seed_1', 'u_pantera'), ('t_seed_1', 'u_miya'), ('t_seed_1', 'u_karamelka'),
('t_seed_2', 'u_murka'), ('t_seed_2', 'u_roza'), ('t_seed_2', 'u_vishnya'), ('t_seed_2', 'u_pantera'), ('t_seed_2', 'u_miya'), ('t_seed_2', 'u_karamelka'),
('t_seed_3', 'u_murka'), ('t_seed_3', 'u_sonya'), ('t_seed_3', 'u_vishnya'), ('t_seed_3', 'u_zefirka'), ('t_seed_3', 'u_pantera'), ('t_seed_3', 'u_miya'), ('t_seed_3', 'u_karamelka'),
('t_seed_4', 'u_murka'), ('t_seed_4', 'u_sonya'), ('t_seed_4', 'u_roza'), ('t_seed_4', 'u_vishnya'), ('t_seed_4', 'u_zefirka'), ('t_seed_4', 'u_miya'), ('t_seed_4', 'u_karamelka'),
('t_seed_5', 'u_murka'), ('t_seed_5', 'u_sonya'), ('t_seed_5', 'u_roza'), ('t_seed_5', 'u_zefirka'), ('t_seed_5', 'u_pantera'), ('t_seed_5', 'u_miya'),
('t_seed_6', 'u_murka'), ('t_seed_6', 'u_roza'), ('t_seed_6', 'u_vishnya'), ('t_seed_6', 'u_zefirka'), ('t_seed_6', 'u_pantera'), ('t_seed_6', 'u_miya'), ('t_seed_6', 'u_karamelka'),
('t_seed_7', 'u_sonya'), ('t_seed_7', 'u_roza'), ('t_seed_7', 'u_vishnya'), ('t_seed_7', 'u_zefirka'), ('t_seed_7', 'u_pantera'), ('t_seed_7', 'u_karamelka'),
('t_seed_8', 'u_murka'), ('t_seed_8', 'u_sonya'), ('t_seed_8', 'u_vishnya'), ('t_seed_8', 'u_zefirka'), ('t_seed_8', 'u_pantera'), ('t_seed_8', 'u_miya'), ('t_seed_8', 'u_karamelka'),
('t_seed_9', 'u_sonya'), ('t_seed_9', 'u_roza'), ('t_seed_9', 'u_vishnya'), ('t_seed_9', 'u_zefirka'), ('t_seed_9', 'u_pantera'), ('t_seed_9', 'u_miya'), ('t_seed_9', 'u_karamelka')
on conflict do nothing;

insert into public.bk_reply_likes (reply_id, user_id) values
('r_seed_1', 'u_murka'), ('r_seed_1', 'u_roza'), ('r_seed_1', 'u_zefirka'), ('r_seed_1', 'u_miya'),
('r_seed_2', 'u_murka'), ('r_seed_2', 'u_vishnya'), ('r_seed_2', 'u_sonya'),
('r_seed_4', 'u_sonya'), ('r_seed_4', 'u_zefirka'), ('r_seed_4', 'u_karamelka'),
('r_seed_5', 'u_murka'), ('r_seed_5', 'u_zefirka'), ('r_seed_5', 'u_roza'), ('r_seed_5', 'u_miya'),
('r_seed_6', 'u_sonya'), ('r_seed_6', 'u_zefirka'), ('r_seed_6', 'u_karamelka'),
('r_seed_7', 'u_miya'), ('r_seed_7', 'u_vishnya'), ('r_seed_7', 'u_pantera'),
('r_seed_9', 'u_pantera'), ('r_seed_9', 'u_zefirka'), ('r_seed_9', 'u_murka'),
('r_seed_11', 'u_vishnya'), ('r_seed_11', 'u_sonya'), ('r_seed_11', 'u_murka'),
('r_seed_13', 'u_sonya'), ('r_seed_13', 'u_karamelka'), ('r_seed_13', 'u_murka'),
('r_seed_16', 'u_sonya'), ('r_seed_16', 'u_zefirka'), ('r_seed_16', 'u_roza'), ('r_seed_16', 'u_vishnya'), ('r_seed_16', 'u_miya'),
('r_seed_17', 'u_miya'), ('r_seed_17', 'u_vishnya'), ('r_seed_17', 'u_roza'), ('r_seed_17', 'u_murka'),
('r_seed_20', 'u_zefirka'), ('r_seed_20', 'u_karamelka'), ('r_seed_20', 'u_pantera'),
('r_seed_22', 'u_roza'), ('r_seed_22', 'u_miya'), ('r_seed_22', 'u_zefirka'),
('r_seed_24', 'u_murka'), ('r_seed_24', 'u_karamelka'), ('r_seed_24', 'u_vishnya'),
('r_seed_26', 'u_murka'), ('r_seed_26', 'u_sonya'), ('r_seed_26', 'u_karamelka')
on conflict do nothing;

notify pgrst, 'reload schema';
