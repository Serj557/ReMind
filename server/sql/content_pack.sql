-- Контент-пак: +5 тем, уроки и тесты (по 3 вопроса) для каждой темы.
-- Запуск: pgAdmin -> Learn_db -> Query Tool -> вставить весь файл -> Execute.

begin;

-- Темы
insert into topics (slug, title, "order")
values
  ('basics', 'База: термины и виды недвижимости', 1),
  ('valuation', 'Оценка недвижимости: подходы и логика', 2),
  ('law', 'Право и сделки: документы и риски', 3),
  ('mortgage', 'Ипотека и финансы: платежи и ставки', 4),
  ('marketing', 'Маркетинг объекта: цена, спрос, презентация', 5),
  ('development', 'Девелопмент: цикл проекта и экономика', 6),
  ('analytics', 'Аналитика рынка: показатели и выводы', 7)
on conflict (slug) do update
set title = excluded.title,
    "order" = excluded."order",
    updated_at = now();

-- Уроки (по 2 на каждую новую тему, и дополним valuation/basics до 3 уроков)
insert into lessons (topic_id, slug, title, content_md, "order", is_public)
select t.id, v.slug, v.title, v.content_md, v."order", true
from topics t
join (values
  -- BASICS (добавим 3-й урок)
  ('basics', 'object-types', 'Типы объектов и сценарии использования', $md$
## Типы объектов
- **Жилая**: квартира, дом, апартаменты
- **Коммерческая**: офис, торговля, склад
- **Земля**: участки под ИЖС/коммерцию

## Сценарии использования
- Для проживания
- Для аренды (инвестиции)
- Для бизнеса

## Важно
Сценарий влияет на подход к оценке и на набор факторов стоимости.
$md$, 3),

  -- VALUATION (добавим 2 урока)
  ('valuation', 'comparative', 'Сравнительный подход: логика и корректировки', $md$
## Идея
Берём **похожие объекты** и приводим цены к “одним условиям”.

## Что обычно корректируют
- локация/окружение
- площадь/планировка
- состояние
- этаж/вид

## Мини-практика
Выбери 2 аналога и выпиши 3 корректировки, которые понадобятся.
$md$, 2),
  ('valuation', 'income', 'Доходный подход: ставка, вакансия, капитализация', $md$
## Идея
Стоимость ≈ “сколько дохода объект может принести”.

## Базовые элементы
- **арендный поток**
- **вакансия/простой**
- **операционные расходы**
- **ставка капитализации**

## Мини-практика
Опиши, какие данные нужны, чтобы оценить маленький офис под аренду.
$md$, 3),

  -- LAW
  ('law', 'rights-and-title', 'Права на объект: что проверяем', $md$
## Что проверяем перед сделкой
- кто собственник и на каком основании
- есть ли обременения (ипотека, арест, сервитут)
- соответствуют ли документы фактическому состоянию

## Практика
Составь чек-лист из 7 пунктов “что спросить/проверить”.
$md$, 1),
  ('law', 'deal-risks', 'Риски сделки и как их снижать', $md$
## Типовые риски
- скрытые обременения
- ошибки в документах
- споры по праву

## Как снижать
- юридическая проверка
- корректные договоры
- безопасные расчёты
$md$, 2),

  -- MORTGAGE
  ('mortgage', 'payment-basics', 'Платеж по ипотеке: из чего складывается', $md$
## Из чего состоит платеж
- процентная часть
- основной долг

## Аннуитет vs дифференцированный
- аннуитет: платеж ровный, переплата выше в начале
- дифференцированный: платеж падает, в начале тяжелее
$md$, 1),
  ('mortgage', 'rate-and-risks', 'Ставка, страховка, ПСК: где “скрытые” деньги', $md$
## На что смотреть
- ставка и условия её изменения
- страховка
- комиссии
- полная стоимость кредита (ПСК)
$md$, 2),

  -- MARKETING
  ('marketing', 'price-strategy', 'Цена: как выбрать стратегию', $md$
## Стратегии
- “быстро продать” (чуть ниже рынка)
- “в рынке” (макс. аудитория)
- “премиум” (дольше экспозиция)

## Мини-практика
Опиши, как бы ты выставил цену на квартиру в хорошем районе и почему.
$md$, 1),
  ('marketing', 'presentation', 'Презентация объекта: текст, фото, план', $md$
## Что работает
- короткое УТП
- честные фото + планировка
- понятные преимущества локации
$md$, 2),

  -- DEVELOPMENT
  ('development', 'project-cycle', 'Цикл девелоперского проекта', $md$
## Этапы
Идея → участок → концепция → проектирование → стройка → продажи → ввод → эксплуатация.
$md$, 1),
  ('development', 'unit-economics', 'Юнит-экономика проекта (упрощенно)', $md$
## База
- выручка (продажи/аренда)
- затраты (земля/стройка/маркетинг/финансы)
- сроки и риски
$md$, 2),

  -- ANALYTICS
  ('analytics', 'market-metrics', 'Показатели рынка: спрос, предложение, экспозиция', $md$
## Показатели
- цена предложения
- срок экспозиции
- объём предложения
- количество сделок (если есть)
$md$, 1),
  ('analytics', 'make-conclusion', 'Как делать выводы без “натягивания”', $md$
## Принципы
- сравнивай сопоставимое
- фиксируй допущения
- проверяй источники
$md$, 2)
) as v(topic_slug, slug, title, content_md, "order")
on v.topic_slug = t.slug
on conflict (topic_id, slug) do update
set title = excluded.title,
    content_md = excluded.content_md,
    "order" = excluded."order",
    is_public = excluded.is_public,
    updated_at = now();

-- Тесты (по 3 вопроса на тему)
-- BASICS
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: базовые понятия', 'Проверь термины и факторы стоимости (3 вопроса).', true
from topics t where t.slug='basics'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: базовые понятия');

-- VALUATION
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: подходы к оценке', 'Сравнительный/доходный/затратный — когда какой (3 вопроса).', true
from topics t where t.slug='valuation'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: подходы к оценке');

-- LAW
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: право и риски сделки', 'Документы, обременения, риски (3 вопроса).', true
from topics t where t.slug='law'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: право и риски сделки');

-- MORTGAGE
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: ипотека и платежи', 'Платеж, ставка, ПСК (3 вопроса).', true
from topics t where t.slug='mortgage'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: ипотека и платежи');

-- MARKETING
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: маркетинг объекта', 'Цена, спрос, презентация (3 вопроса).', true
from topics t where t.slug='marketing'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: маркетинг объекта');

-- DEVELOPMENT
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: девелопмент', 'Этапы и экономика проекта (3 вопроса).', true
from topics t where t.slug='development'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: девелопмент');

-- ANALYTICS
insert into quizzes (topic_id, title, description, is_published)
select t.id, 'Тест: аналитика рынка', 'Показатели и выводы (3 вопроса).', true
from topics t where t.slug='analytics'
and not exists (select 1 from quizzes q where q.topic_id=t.id and q.title='Тест: аналитика рынка');

-- Вопросы + варианты (унифицированно: 3 вопроса, по 3 варианта, 1 правильный)
-- Чтобы не раздувать скрипт, ниже блоки по темам.

-- BASICS questions
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='basics' and q.title='Тест: базовые понятия'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Что чаще всего делает объект “недвижимостью”?', 1),
  ('Какой фактор обычно сильнее всего влияет на цену?', 2),
  ('Сценарий использования объекта важен потому что…', 3)
) v(prompt, ord) on true
on conflict do nothing;

-- BASICS options
-- (опции намеренно не ставим "правильная первая" — но UI всё равно шифлит)
with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='basics' and q.title='Тест: базовые понятия'
  order by q.created_at desc limit 1
),
qs as (
  select id, "order" from questions where quiz_id=(select id from quiz)
)
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Её можно легко переместить без потерь', false, 1),
    (1, 'Она неразрывно связана с землёй/местом', true, 2),
    (1, 'У неё всегда маленькая площадь', false, 3),
    (2, 'Локация и окружение', true, 1),
    (2, 'Цвет фасада', false, 2),
    (2, 'Название жилого комплекса', false, 3),
    (3, 'Определяет подход и набор факторов стоимости', true, 1),
    (3, 'Никак не влияет на анализ', false, 2),
    (3, 'Важен только для рекламы', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

-- VALUATION questions + options
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='valuation' and q.title='Тест: подходы к оценке'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Какой подход опирается на аналоги (похожие объекты)?', 1),
  ('Какой подход логичен для арендного офиса?', 2),
  ('Какой подход опирается на стоимость воспроизводства и износ?', 3)
) v(prompt, ord) on true
on conflict do nothing;

with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='valuation' and q.title='Тест: подходы к оценке'
  order by q.created_at desc limit 1
),
qs as (select id, "order" from questions where quiz_id=(select id from quiz))
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Затратный', false, 1),
    (1, 'Сравнительный', true, 2),
    (1, 'Доходный', false, 3),
    (2, 'Сравнительный', false, 1),
    (2, 'Доходный', true, 2),
    (2, 'Затратный', false, 3),
    (3, 'Доходный', false, 1),
    (3, 'Затратный', true, 2),
    (3, 'Сравнительный', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

-- LAW
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='law' and q.title='Тест: право и риски сделки'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Что такое обременение?', 1),
  ('Что делать для снижения рисков сделки?', 2),
  ('Что относится к правовой проверке?', 3)
) v(prompt, ord) on true
on conflict do nothing;

with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='law' and q.title='Тест: право и риски сделки'
  order by q.created_at desc limit 1
),
qs as (select id, "order" from questions where quiz_id=(select id from quiz))
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Фотографии объекта', false, 1),
    (1, 'Ограничение прав/использования (ипотека, арест и т.п.)', true, 2),
    (1, 'Скидка продавца', false, 3),
    (2, 'Игнорировать документы, смотреть только на ремонт', false, 1),
    (2, 'Проверить документы и использовать безопасные расчёты', true, 2),
    (2, 'Покупать только по объявлению', false, 3),
    (3, 'Планировка и дизайн', false, 1),
    (3, 'Кто собственник и на каком основании', true, 2),
    (3, 'Цвет стен', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

-- MORTGAGE
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='mortgage' and q.title='Тест: ипотека и платежи'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Аннуитетный платеж — это…', 1),
  ('ПСК — это…', 2),
  ('Что чаще всего влияет на размер переплаты?', 3)
) v(prompt, ord) on true
on conflict do nothing;

with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='mortgage' and q.title='Тест: ипотека и платежи'
  order by q.created_at desc limit 1
),
qs as (select id, "order" from questions where quiz_id=(select id from quiz))
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Платеж, который обычно одинаковый каждый месяц', true, 2),
    (1, 'Платеж, который всегда уменьшается', false, 1),
    (1, 'Платеж только по процентам', false, 3),
    (2, 'Полная стоимость кредита с учетом платежей/комиссий', true, 1),
    (2, 'Цена квартиры', false, 2),
    (2, 'Сумма первоначального взноса', false, 3),
    (3, 'Срок и ставка', true, 2),
    (3, 'Цвет банковской карты', false, 1),
    (3, 'Погода', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

-- MARKETING
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='marketing' and q.title='Тест: маркетинг объекта'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Стратегия “быстро продать” чаще всего означает…', 1),
  ('Что помогает презентации объекта?', 2),
  ('Почему цена должна учитывать спрос/предложение?', 3)
) v(prompt, ord) on true
on conflict do nothing;

with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='marketing' and q.title='Тест: маркетинг объекта'
  order by q.created_at desc limit 1
),
qs as (select id, "order" from questions where quiz_id=(select id from quiz))
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Сильно выше рынка', false, 1),
    (1, 'Чуть ниже рынка для расширения аудитории', true, 2),
    (1, 'Всегда ровно в рынке', false, 3),
    (2, 'Планировка и честные фото', true, 1),
    (2, 'Скрыть недостатки и не отвечать на вопросы', false, 2),
    (2, 'Случайный текст без фактов', false, 3),
    (3, 'Чтобы совпасть с рынком и ожиданиями', true, 2),
    (3, 'Потому что так красивее', false, 1),
    (3, 'Потому что цена не влияет на спрос', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

-- DEVELOPMENT
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='development' and q.title='Тест: девелопмент'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Что обычно идёт перед стройкой?', 1),
  ('Юнит-экономика — это…', 2),
  ('Почему сроки критичны?', 3)
) v(prompt, ord) on true
on conflict do nothing;

with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='development' and q.title='Тест: девелопмент'
  order by q.created_at desc limit 1
),
qs as (select id, "order" from questions where quiz_id=(select id from quiz))
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Концепция и проектирование', true, 2),
    (1, 'Продажа мебели', false, 1),
    (1, 'Ремонт квартир покупателями', false, 3),
    (2, 'Расчет выручки/затрат на единицу (упрощенно)', true, 1),
    (2, 'Название компании', false, 2),
    (2, 'Только дизайн фасада', false, 3),
    (3, 'Время = деньги: риски и стоимость финансирования', true, 2),
    (3, 'Потому что так удобнее читать', false, 1),
    (3, 'Сроки не важны', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

-- ANALYTICS
with qz as (
  select q.id from quizzes q
  join topics t on t.id=q.topic_id
  where t.slug='analytics' and q.title='Тест: аналитика рынка'
  order by q.created_at desc limit 1
)
insert into questions (quiz_id, prompt, "order")
select qz.id, v.prompt, v.ord
from qz
join (values
  ('Срок экспозиции — это…', 1),
  ('Что означает “сравнивай сопоставимое”?', 2),
  ('Что полезно фиксировать в выводах?', 3)
) v(prompt, ord) on true
on conflict do nothing;

with quiz as (
  select q.id from quizzes q join topics t on t.id=q.topic_id
  where t.slug='analytics' and q.title='Тест: аналитика рынка'
  order by q.created_at desc limit 1
),
qs as (select id, "order" from questions where quiz_id=(select id from quiz))
insert into answer_options (question_id, text, is_correct, "order")
select q.id, o.text, o.correct, o.ord
from qs q
join lateral (
  select * from (values
    (1, 'Время, пока объект находится в продаже/аренде', true, 2),
    (1, 'Срок ремонта', false, 1),
    (1, 'Срок ипотеки', false, 3),
    (2, 'Сравнивать объекты одного типа и условий', true, 1),
    (2, 'Сравнивать всё со всем', false, 2),
    (2, 'Сравнивать только по картинкам', false, 3),
    (3, 'Допущения и источники', true, 2),
    (3, 'Только эмоции', false, 1),
    (3, 'Ничего не фиксировать', false, 3)
  ) as x(qord, text, correct, ord)
  where x.qord = q."order"
) o on true
on conflict do nothing;

commit;

