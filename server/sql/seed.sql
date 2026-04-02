-- Наполнение демо-данными для Learn_db.
-- Запуск: pgAdmin -> Learn_db -> Query Tool -> вставить весь файл -> Execute.

begin;

-- 1) Темы (подборки)
insert into topics (slug, title, "order")
values
  ('basics', 'База: термины и виды недвижимости', 1),
  ('valuation', 'Оценка недвижимости: подходы и логика', 2)
on conflict (slug) do update
set title = excluded.title,
    "order" = excluded."order",
    updated_at = now();

-- 2) Уроки (теория) — Markdown в content_md
insert into lessons (topic_id, slug, title, content_md, "order", is_public)
select t.id, v.slug, v.title, v.content_md, v."order", true
from topics t
join (values
  ('basics',   'what-is-real-estate', 'Что такое недвижимость', $md$
## Ключевые признаки
- **Неразрывная связь с землей** (нельзя переместить без несоразмерного ущерба).
- **Уникальность местоположения**: адрес и окружение критичны.
- **Долгий жизненный цикл**: объект существует десятилетиями.

## Типы объектов (упрощенно)
- Жилая: квартира, дом
- Коммерческая: офис, торговля, склад
- Земельные участки

## Зачем это в нашем пособии
В каждом тесте мы будем привязывать вопросы к типу объекта и сценарию использования.
$md$, 1),

  ('basics',   'market-factors', 'Факторы, влияющие на стоимость', $md$
## Факторы стоимости (шпаргалка)
- **Локация**: транспорт, инфраструктура, окружение.
- **Физические характеристики**: площадь, состояние, этажность.
- **Правовые**: вид права, обременения, разрешенное использование.
- **Рыночные**: спрос/предложение, ставка аренды, вакансия.

## Мини-задача
Выбери объект (квартира/офис) и выпиши по 3 фактора каждого типа.
$md$, 2),

  ('valuation', 'approaches-overview', 'Подходы к оценке: обзор', $md$
## Три подхода (на уровне логики)
1) **Сравнительный**: “сколько стоят похожие”.
2) **Доходный**: “сколько приносит дохода”.
3) **Затратный**: “сколько стоит воспроизвести минус износ”.

## Где что применять
- Жилая недвижимость часто хорошо ложится на сравнительный подход.
- Арендный бизнес — на доходный.
- Спецобъекты — иногда на затратный.
$md$, 1)
) as v(topic_slug, slug, title, content_md, "order") on v.topic_slug = t.slug
on conflict (topic_id, slug) do update
set title = excluded.title,
    content_md = excluded.content_md,
    "order" = excluded."order",
    is_public = excluded.is_public,
    updated_at = now();

-- 3) Тест по теме valuation
insert into quizzes (topic_id, title, description, is_published)
select t.id,
       'Мини-тест: подходы к оценке',
       'Проверка базового понимания логики подходов (3 вопроса).',
       true
from topics t
where t.slug = 'valuation'
on conflict do nothing;

-- Берём id теста (последний по теме valuation с таким заголовком)
with q as (
  select id
  from quizzes
  where title = 'Мини-тест: подходы к оценке'
  order by created_at desc
  limit 1
)
insert into questions (quiz_id, prompt, "order")
select q.id, v.prompt, v."order"
from q
join (values
  ('Какой подход чаще всего опирается на цены сделок/предложений похожих объектов?', 1),
  ('Какой подход логичнее применить к объекту, который сдаётся в аренду и приносит доход?', 2),
  ('Какой подход основан на стоимости воспроизводства/замещения и учёте износа?', 3)
) as v(prompt, "order") on true
on conflict do nothing;

-- Варианты ответов (для каждого вопроса)
-- 1
with quiz as (
  select id from quizzes
  where title = 'Мини-тест: подходы к оценке'
  order by created_at desc
  limit 1
),
q1 as (
  select qu.id
  from questions qu
  join quiz on quiz.id = qu.quiz_id
  where qu."order" = 1
  order by qu.created_at desc
  limit 1
)
insert into answer_options (question_id, text, is_correct, "order")
select q1.id, v.text, v.is_correct, v."order"
from q1
join (values
  ('Сравнительный', true, 1),
  ('Доходный', false, 2),
  ('Затратный', false, 3)
) as v(text, is_correct, "order") on true
on conflict do nothing;

-- 2
with quiz as (
  select id from quizzes
  where title = 'Мини-тест: подходы к оценке'
  order by created_at desc
  limit 1
),
q2 as (
  select qu.id
  from questions qu
  join quiz on quiz.id = qu.quiz_id
  where qu."order" = 2
  order by qu.created_at desc
  limit 1
)
insert into answer_options (question_id, text, is_correct, "order")
select q2.id, v.text, v.is_correct, v."order"
from q2
join (values
  ('Доходный', true, 1),
  ('Сравнительный', false, 2),
  ('Затратный', false, 3)
) as v(text, is_correct, "order") on true
on conflict do nothing;

-- 3
with quiz as (
  select id from quizzes
  where title = 'Мини-тест: подходы к оценке'
  order by created_at desc
  limit 1
),
q3 as (
  select qu.id
  from questions qu
  join quiz on quiz.id = qu.quiz_id
  where qu."order" = 3
  order by qu.created_at desc
  limit 1
)
insert into answer_options (question_id, text, is_correct, "order")
select q3.id, v.text, v.is_correct, v."order"
from q3
join (values
  ('Затратный', true, 1),
  ('Сравнительный', false, 2),
  ('Доходный', false, 3)
) as v(text, is_correct, "order") on true
on conflict do nothing;

commit;

