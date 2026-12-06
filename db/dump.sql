--
-- PostgreSQL database dump
--

\restrict w0FNRSRDBToXlT24atidRhyed32GkS9rSnmOTzMM0bMIhJGI5ReqAdtidXvmunJ

-- Dumped from database version 16.15 (Debian 16.15-1.pgdg13+2)
-- Dumped by pg_dump version 16.15 (Debian 16.15-1.pgdg13+2)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_faculty_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reception_periods DROP CONSTRAINT IF EXISTS reception_periods_faculty_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reception_periods DROP CONSTRAINT IF EXISTS reception_periods_dean_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_appointment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_topic_id_fkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_period_id_fkey;
ALTER TABLE IF EXISTS ONLY public.appeal_topics DROP CONSTRAINT IF EXISTS appeal_topics_faculty_id_fkey;
DROP INDEX IF EXISTS public.uq_appointment_slot;
DROP INDEX IF EXISTS public.uq_appointment_student_topic;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS uq_appointment_number;
ALTER TABLE IF EXISTS ONLY public.reception_periods DROP CONSTRAINT IF EXISTS reception_periods_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.faculties DROP CONSTRAINT IF EXISTS faculties_pkey;
ALTER TABLE IF EXISTS ONLY public.faculties DROP CONSTRAINT IF EXISTS faculties_name_key;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_pkey;
ALTER TABLE IF EXISTS ONLY public.appeal_topics DROP CONSTRAINT IF EXISTS appeal_topics_pkey;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.reception_periods ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.notifications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.faculties ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.appointments ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.appeal_topics ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.reception_periods_id_seq;
DROP TABLE IF EXISTS public.reception_periods;
DROP SEQUENCE IF EXISTS public.notifications_id_seq;
DROP TABLE IF EXISTS public.notifications;
DROP SEQUENCE IF EXISTS public.faculties_id_seq;
DROP TABLE IF EXISTS public.faculties;
DROP SEQUENCE IF EXISTS public.appointments_id_seq;
DROP TABLE IF EXISTS public.appointments;
DROP SEQUENCE IF EXISTS public.appeal_topics_id_seq;
DROP TABLE IF EXISTS public.appeal_topics;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: appeal_topics; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appeal_topics (
    id bigint NOT NULL,
    faculty_id bigint NOT NULL,
    title character varying(200) NOT NULL,
    description text,
    is_active boolean NOT NULL
);


--
-- Name: appeal_topics_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appeal_topics_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appeal_topics_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appeal_topics_id_seq OWNED BY public.appeal_topics.id;


--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id bigint NOT NULL,
    period_id bigint NOT NULL,
    student_id bigint NOT NULL,
    topic_id bigint,
    question text NOT NULL,
    queue_number integer NOT NULL,
    status character varying(16) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    result_comment text,
    slot_start timestamp with time zone,
    CONSTRAINT ck_appointment_number CHECK ((queue_number > 0))
);


--
-- Name: appointments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appointments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appointments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appointments_id_seq OWNED BY public.appointments.id;


--
-- Name: faculties; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.faculties (
    id bigint NOT NULL,
    name character varying(200) NOT NULL,
    is_active boolean NOT NULL
);


--
-- Name: faculties_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.faculties_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: faculties_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.faculties_id_seq OWNED BY public.faculties.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id bigint NOT NULL,
    appointment_id bigint NOT NULL,
    kind character varying(24) NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone NOT NULL,
    read_at timestamp with time zone
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: reception_periods; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reception_periods (
    id bigint NOT NULL,
    faculty_id bigint NOT NULL,
    dean_id bigint NOT NULL,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    capacity integer NOT NULL,
    next_queue_number integer NOT NULL,
    status character varying(16) NOT NULL,
    slot_minutes integer DEFAULT 15 NOT NULL,
    room character varying(100),
    CONSTRAINT ck_period_capacity CHECK ((capacity > 0)),
    CONSTRAINT ck_period_next_number CHECK ((next_queue_number > 0)),
    CONSTRAINT ck_period_slot CHECK ((slot_minutes > 0)),
    CONSTRAINT ck_period_time CHECK ((starts_at < ends_at))
);


--
-- Name: reception_periods_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reception_periods_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reception_periods_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reception_periods_id_seq OWNED BY public.reception_periods.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    faculty_id bigint,
    full_name character varying(200) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash text NOT NULL,
    role character varying(16) NOT NULL,
    is_active boolean NOT NULL,
    group_name character varying(50)
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: appeal_topics id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appeal_topics ALTER COLUMN id SET DEFAULT nextval('public.appeal_topics_id_seq'::regclass);


--
-- Name: appointments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments ALTER COLUMN id SET DEFAULT nextval('public.appointments_id_seq'::regclass);


--
-- Name: faculties id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.faculties ALTER COLUMN id SET DEFAULT nextval('public.faculties_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: reception_periods id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reception_periods ALTER COLUMN id SET DEFAULT nextval('public.reception_periods_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: appeal_topics; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appeal_topics (id, faculty_id, title, description, is_active) FROM stdin;
1	1	Справка об обучении	Получение справок	t
2	1	Академическая задолженность	\N	t
3	1	Перевод и восстановление	\N	t
4	1	Справки и документы	\N	t
5	2	Стипендия	\N	t
6	2	Пересдача экзамена	\N	t
7	2	Практика	\N	t
8	3	Академическая задолженность	Пересдача экзаменов и зачётов, закрытие «хвостов», график ликвидации задолженностей	t
9	3	Академический отпуск и восстановление	Оформление академического отпуска, выход из него, восстановление после отчисления	t
10	3	Перевод и смена формы обучения	Перевод на другое направление, факультет, с платного на бюджет, с очной формы на заочную	t
11	3	Справки и документы	Справка об обучении, справка-вызов, выписка из зачётной книжки, дубликаты документов	t
12	3	Стипендия и материальная поддержка	Назначение и перерасчёт стипендии, материальная помощь, социальные выплаты	t
13	3	Расписание и учебный процесс	Конфликты в расписании, замена преподавателя, перенос занятий, работа с аудиториями	t
14	3	Жалобы и предложения	Обращение по работе кафедры, преподавателя или сервисов университета	t
\.


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, period_id, student_id, topic_id, question, queue_number, status, created_at, result_comment, slot_start) FROM stdin;
18	12	25	1		1	accepted	2026-11-16 10:41:56.356103+00	\N	2026-11-16 11:00:00+00
19	12	31	2	Долг по Фатхи, хочу уточнить как закрыть	2	accepted	2026-11-16 11:54:06.839407+00	назначили дату пересдачи	2026-11-16 12:03:24.822809+00
21	13	35	13	Много окон между парами	2	no_show	2026-11-16 12:25:54.739836+00	\N	2026-11-16 12:40:00+00
22	13	36	13	много окон в расписании	3	accepted	2026-11-16 12:29:29.80021+00	решили вопрос с окнами	2026-11-16 12:35:42.17156+00
20	13	34	11	Хочу принести справку о болезни	1	accepted	2026-11-16 12:23:28.805088+00	\N	2026-11-16 12:35:57.242625+00
23	14	25	2	Долг по Фатхи	1	accepted	2026-11-16 12:43:56.396229+00	записал на пересдачу	2026-11-16 12:44:51.822062+00
\.


--
-- Data for Name: faculties; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.faculties (id, name, is_active) FROM stdin;
1	«Информатика и вычислительная техника» (ИиВТ)	t
2	«Автоматизация, мехатроника и управление» (АМиУ)	t
3	«Прикладная лингвистика»	t
4	«Психология, педагогика и дефектология» (ППД)	t
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, appointment_id, kind, message, created_at, read_at) FROM stdin;
4	18	called	Вызван ваш номер 1	2026-11-16 10:42:23.711315+00	\N
5	19	called	Вызван ваш номер 2	2026-11-16 12:00:12.118139+00	\N
6	21	called	Вызван ваш номер 2	2026-11-16 12:26:26.981919+00	\N
7	22	called	Вас вызвали на приём, аудитория 1-326	2026-11-16 12:33:53.211331+00	\N
8	20	called	Вас вызвали на приём, аудитория 1-326	2026-11-16 12:35:51.913348+00	\N
9	23	called	Вас вызвали на приём, аудитория 1-306	2026-11-16 12:44:12.719666+00	\N
\.


--
-- Data for Name: reception_periods; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reception_periods (id, faculty_id, dean_id, starts_at, ends_at, capacity, next_queue_number, status, slot_minutes, room) FROM stdin;
2	2	8	2026-11-11 10:00:00+00	2026-11-11 13:00:00+00	10	1	open	15	\N
3	2	8	2026-11-12 10:00:00+00	2026-11-12 13:00:00+00	10	1	open	15	\N
4	2	8	2026-11-13 10:00:00+00	2026-11-13 13:00:00+00	10	1	open	15	\N
10	2	8	2026-11-13 13:20:00+00	2026-11-13 14:20:00+00	10	2	open	15	\N
12	1	30	2026-11-16 11:00:00+00	2026-11-16 12:30:00+00	10	3	open	15	\N
13	3	32	2026-11-16 12:20:00+00	2026-11-16 13:50:00+00	18	4	cancelled	5	1-326
14	1	30	2026-11-16 12:45:00+00	2026-11-16 13:45:00+00	4	2	open	15	1-306
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, faculty_id, full_name, email, password_hash, role, is_active, group_name) FROM stdin;
4	1	Сидоров Пётр	student@test.ru	$2b$12$Eg7HbtaKITf5M7hez3pKBON6c4j1jkAHrpDyi3tniIdRTXkfsl9Ke	student	t	\N
12	\N	Администратор	test_admin@mail.ru	$2b$12$KpAQ66mhiHm.BbzQgG834.T.0jfwLJv.AV10oUuBXxlMmH7bxAjBi	admin	t	\N
32	3	Муругова Елена Валерьевна	murugova@test.ru	$2b$12$kRLTUMwXxZes2c9YRkH3TuuVLXAf.YreUZBLmzqx.o7nqbuQRlg5C	dean	t	\N
33	3	Демонов Дмитрий Дмитриевич	dimon@test.ru	$2b$12$45zZHbw7iKt2QJP5fIqSE.mvqlpEzj0wXWJtdZf..inWxBmPRM67y	secretary	t	\N
34	3	Коледин Данил	koledin@test.ru	$2b$12$Y.dfiSfW7dsgqWHgLraFd.uAgVJjWud84iLKOQl.9GgAlygzEqbfW	student	t	ПЛ42
35	3	Васильев Иван	vasiliev@test.ru	$2b$12$56oIIoWjWbh90x/QgdxfnuBPDSffkz//KekIVQ96D3yeHxmxe7UJi	student	t	ПЛ-41
13	1	Ильинов Кирилл Васильевич	qwdsdsde@mail.ru	$2b$12$lg3t/0uzKFgg5gic8WbzeOSp1QySVzFEL1q4t3Ix0GeKXj95ejCj2	student	t	\N
25	1	Миронов Артур Андреевич	artyr_mironov2005@mail.ru	$2b$12$NnLtqkOeOyqANU48I8I2ZubD6OeaiNknyoJSg0HmMK59HDk6SFHVy	student	t	\N
26	1	Марданов Михаил	mardanov@mail.ru	$2b$12$8L2hFtDyyApQRDeENn5I2OqQyrzN8TQ3qDMD2B5mNNe1.WjmneGaa	student	t	\N
28	\N	Администратор	admin123@test.ru	$2b$12$cxSYq/taseVzEiiwT69In.AHcqSrII3eFa8oLXgSuCt/XKNnpv.mG	admin	t	\N
36	3	Кондратьев Степан	kondratiev@test.ru	$2b$12$Ahrw8NCIhJ8cWzvJt0emNO3VD1v1yQY5wTCXOHpUkHX6fSBtap/XG	student	t	ПЛ-41
37	4	Абакумова Ирина Владимировна	abakumova@test.ru	$2b$12$kC8Yj1bViFspULrCMLoA6uAOMTQqteMzcqVUIEqFVRe3V9TC0Zdma	dean	t	\N
38	4	Ментола Дарья Денисовна	mentol@test.ru	$2b$12$E10NIsiH/PiHjJMpBUNvPO5PVsbHO884KnmxoK2Lkh/vQRQACRJwa	secretary	t	\N
8	2	Николай Валерьевич Гапон	dean2@test.ru	$2b$12$gFVjSQbvRbTUDA0tbHyCve.ReBrVw7vLUorLhE9zTjyjVasOa8FHC	dean	t	\N
9	2	Иванов Иван Иванович	secretary2@test.ru	$2b$12$blmLshoca2qzxYT/k.hZaOi.FWe2q.PWHQlmdYEViyR7..fE.PdOS	secretary	t	\N
29	1	Сидорова Светлана Петровна	secretary_iivt@test.ru	$2b$12$4nhMT9LJCSEraXeInmxABuPZhjNj36aoLW3Z1gxjwTWVWpx6w.rNq	secretary	t	\N
30	1	Панфилов Иван Александрович	panfilov@test.ru	$2b$12$SDfnf1M2EAa63vK/6PgYXuueOZwPjDvU5KwiLYLBx9tbco53ykV7W	dean	t	\N
31	1	Смирнов Иван	test1@test.ru	$2b$12$SH2YlU9JsNayYJ87f56k6.yMqc/rNOX4hFtX/RwSWvd8S8Tz8xmZ.	student	t	ВИАС42
\.


--
-- Name: appeal_topics_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appeal_topics_id_seq', 14, true);


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appointments_id_seq', 23, true);


--
-- Name: faculties_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.faculties_id_seq', 4, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 9, true);


--
-- Name: reception_periods_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reception_periods_id_seq', 14, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 38, true);


--
-- Name: appeal_topics appeal_topics_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appeal_topics
    ADD CONSTRAINT appeal_topics_pkey PRIMARY KEY (id);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: faculties faculties_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.faculties
    ADD CONSTRAINT faculties_name_key UNIQUE (name);


--
-- Name: faculties faculties_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.faculties
    ADD CONSTRAINT faculties_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: reception_periods reception_periods_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reception_periods
    ADD CONSTRAINT reception_periods_pkey PRIMARY KEY (id);


--
-- Name: appointments uq_appointment_number; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT uq_appointment_number UNIQUE (period_id, queue_number);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: uq_appointment_student_topic; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_appointment_student_topic ON public.appointments USING btree (period_id, student_id, COALESCE(topic_id, (0)::bigint)) WHERE ((status)::text <> 'cancelled'::text);


--
-- Name: uq_appointment_slot; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_appointment_slot ON public.appointments USING btree (period_id, slot_start) WHERE ((status)::text <> 'cancelled'::text);


--
-- Name: appeal_topics appeal_topics_faculty_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appeal_topics
    ADD CONSTRAINT appeal_topics_faculty_id_fkey FOREIGN KEY (faculty_id) REFERENCES public.faculties(id);


--
-- Name: appointments appointments_period_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_period_id_fkey FOREIGN KEY (period_id) REFERENCES public.reception_periods(id);


--
-- Name: appointments appointments_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.users(id);


--
-- Name: appointments appointments_topic_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.appeal_topics(id);


--
-- Name: notifications notifications_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id);


--
-- Name: reception_periods reception_periods_dean_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reception_periods
    ADD CONSTRAINT reception_periods_dean_id_fkey FOREIGN KEY (dean_id) REFERENCES public.users(id);


--
-- Name: reception_periods reception_periods_faculty_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reception_periods
    ADD CONSTRAINT reception_periods_faculty_id_fkey FOREIGN KEY (faculty_id) REFERENCES public.faculties(id);


--
-- Name: users users_faculty_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_faculty_id_fkey FOREIGN KEY (faculty_id) REFERENCES public.faculties(id);


--
-- PostgreSQL database dump complete
--

\unrestrict w0FNRSRDBToXlT24atidRhyed32GkS9rSnmOTzMM0bMIhJGI5ReqAdtidXvmunJ

