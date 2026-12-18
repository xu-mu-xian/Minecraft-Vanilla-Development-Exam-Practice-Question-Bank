DROP TABLE IF EXISTS questions;

CREATE TABLE questions (
  analysis TEXT,
  answer TEXT NOT NULL,
  gen_rules TEXT,
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  options TEXT,
  random INTERGER,
  stem TEXT NOT NULL,
  tags TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('multiple_choice', 'essay'))
);

INSERT INTO questions (answer, gen_rules, random, stem, tags, type) 
VALUES (
  '',
  '',
  1,
  '在一张自定义冒险地图中，玩家位于($(x1),$(y1),$(z1))，而有命令需要在($(x2),$(y2),$(z2))执行，为了使该命令能顺利执行，客户端的渲染距离至少应调整为',
  '["绪论"]',
  'multiple_choice'
);

SELECT * FROM questions;