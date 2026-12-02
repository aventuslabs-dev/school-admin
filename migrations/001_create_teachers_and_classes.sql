CREATE TABLE teachers (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  subject        VARCHAR(100) NOT NULL,
  email          VARCHAR(254) NOT NULL,
  contact_number VARCHAR(20)  NOT NULL,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT teachers_email_key UNIQUE (email)
);

CREATE TABLE classes (
  id              SERIAL PRIMARY KEY,
  level           VARCHAR(20)  NOT NULL,
  name            VARCHAR(100) NOT NULL,
  form_teacher_id INTEGER      NOT NULL REFERENCES teachers (id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  -- A teacher can only be the form teacher of one class.
  CONSTRAINT classes_form_teacher_id_key UNIQUE (form_teacher_id)
);

-- Class names are unique regardless of case ("Class 1A" == "class 1a").
CREATE UNIQUE INDEX classes_name_key ON classes (LOWER(name));
