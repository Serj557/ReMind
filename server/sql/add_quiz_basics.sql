-- Добавляет тест по теме basics (если его еще нет).
-- Запуск: pgAdmin -> Learn_db -> Query Tool -> Execute.

begin;

insert into quizzes (topic_id, title, description, is_published)
select t.id,
       'Мини-тест: базовые понятия',
       'Проверка ключевых терминов и факторов стоимости (3 вопроса).',
       true
from topics t
where t.slug = 'basics'
on conflict do nothing;

with q as (
  select id
  from quizzes
  where title = 'Мини-тест: базовые понятия'
  order by created_at desc
  limit 1
)
insert into questions (quiz_id, prompt, "order")
select q.id, v.prompt, v."order"
from q
join (values
  ('Какой признак чаще всего отличает недвижимость от движимого имущества?', 1),
  ('Что сильнее всего влияет на стоимость объекта в большинстве случаев?', 2),
  ('Какая группа факторов относится к правовым?', 3)
) as v(prompt, "order") on true
on conflict do nothing;

-- 1
with quiz as (
  select id from quizzes
  where title = 'Мини-тест: базовые понятия'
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
  ('Неразрывная связь с землёй', true, 1),
  ('Можно легко перевезти без ущерба', false, 2),
  ('Всегда малая стоимость', false, 3)
) as v(text, is_correct, "order") on true
on conflict do nothing;

-- 2
with quiz as (
  select id from quizzes
  where title = 'Мини-тест: базовые понятия'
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
  ('Локация (окружение, инфраструктура)', true, 1),
  ('Цвет стен', false, 2),
  ('Наличие наклеек', false, 3)
) as v(text, is_correct, "order") on true
on conflict do nothing;

-- 3
with quiz as (
  select id from quizzes
  where title = 'Мини-тест: базовые понятия'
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
  ('Обременения и вид права', true, 1),
  ('Погода в день осмотра', false, 2),
  ('Уровень шума из соседней квартиры', false, 3)
) as v(text, is_correct, "order") on true
on conflict do nothing;

commit;

