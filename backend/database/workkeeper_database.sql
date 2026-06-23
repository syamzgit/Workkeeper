--
-- WorkKeeper database (schema + seed data)
-- PostgreSQL 13+
--
-- HOW TO USE (pgAdmin):
--   1. In pgAdmin, right-click Databases -> Create -> Database, name it 'workkeeper'.
--   2. Open the new database -> Query Tool.
--   3. Paste this entire file and run (F5).
--
-- HOW TO USE (psql):
--   createdb workkeeper
--   psql -d workkeeper -f workkeeper_database.sql
--
-- Safe to re-run: drops existing constraints/tables if present, then recreates everything.
--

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

ALTER TABLE IF EXISTS ONLY public.shift_applicable_statuses DROP CONSTRAINT IF EXISTS "FK_shift_applicable_statuses_shifts_shift_id";
ALTER TABLE IF EXISTS ONLY public.shift_applicable_groups DROP CONSTRAINT IF EXISTS "FK_shift_applicable_groups_shifts_shift_id";
ALTER TABLE IF EXISTS ONLY public.refresh_tokens DROP CONSTRAINT IF EXISTS "FK_refresh_tokens_refresh_tokens_replaced_by_id";
ALTER TABLE IF EXISTS ONLY public.refresh_tokens DROP CONSTRAINT IF EXISTS "FK_refresh_tokens_employees_employee_id";
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS "FK_notifications_employees_user_id";
ALTER TABLE IF EXISTS ONLY public.notification_preferences DROP CONSTRAINT IF EXISTS "FK_notification_preferences_employees_employee_id";
ALTER TABLE IF EXISTS ONLY public.leave_requests DROP CONSTRAINT IF EXISTS "FK_leave_requests_employees_employee_id";
ALTER TABLE IF EXISTS ONLY public.leave_requests DROP CONSTRAINT IF EXISTS "FK_leave_requests_employees_approved_by_id";
ALTER TABLE IF EXISTS ONLY public.leave_request_copied_to DROP CONSTRAINT IF EXISTS "FK_leave_request_copied_to_leave_requests_leave_request_id";
ALTER TABLE IF EXISTS ONLY public.leave_config_applicable_statuses DROP CONSTRAINT IF EXISTS "FK_leave_config_applicable_statuses_leave_configurations_leave~";
ALTER TABLE IF EXISTS ONLY public.leave_balances DROP CONSTRAINT IF EXISTS "FK_leave_balances_employees_employee_id";
ALTER TABLE IF EXISTS ONLY public.holiday_applicable_offices DROP CONSTRAINT IF EXISTS "FK_holiday_applicable_offices_holidays_holiday_id";
ALTER TABLE IF EXISTS ONLY public.holiday_applicable_groups DROP CONSTRAINT IF EXISTS "FK_holiday_applicable_groups_holidays_holiday_id";
ALTER TABLE IF EXISTS ONLY public.employees DROP CONSTRAINT IF EXISTS "FK_employees_shifts_shift_id";
ALTER TABLE IF EXISTS ONLY public.employees DROP CONSTRAINT IF EXISTS "FK_employees_employees_reporting_manager_id";
ALTER TABLE IF EXISTS ONLY public.employees DROP CONSTRAINT IF EXISTS "FK_employees_employees_line_manager_id";
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS "FK_audit_logs_employees_changed_by_id";
ALTER TABLE IF EXISTS ONLY public.attendance_entries DROP CONSTRAINT IF EXISTS "FK_attendance_entries_shifts_shift_id";
ALTER TABLE IF EXISTS ONLY public.attendance_entries DROP CONSTRAINT IF EXISTS "FK_attendance_entries_employees_employee_id";
ALTER TABLE IF EXISTS ONLY public.attendance_entries DROP CONSTRAINT IF EXISTS "FK_attendance_entries_employees_created_by_id";
ALTER TABLE IF EXISTS ONLY public.attendance_daily DROP CONSTRAINT IF EXISTS "FK_attendance_daily_shifts_shift_id";
ALTER TABLE IF EXISTS ONLY public.attendance_daily DROP CONSTRAINT IF EXISTS "FK_attendance_daily_employees_employee_id";
DROP INDEX IF EXISTS public."IX_shift_applicable_statuses_shift_id";
DROP INDEX IF EXISTS public."IX_shift_applicable_groups_shift_id";
DROP INDEX IF EXISTS public."IX_refresh_tokens_token";
DROP INDEX IF EXISTS public."IX_refresh_tokens_replaced_by_id";
DROP INDEX IF EXISTS public."IX_refresh_tokens_employee_id";
DROP INDEX IF EXISTS public."IX_notifications_user_id_is_read";
DROP INDEX IF EXISTS public."IX_notifications_created_at";
DROP INDEX IF EXISTS public."IX_notification_preferences_employee_id";
DROP INDEX IF EXISTS public."IX_leave_requests_status";
DROP INDEX IF EXISTS public."IX_leave_requests_start_date_end_date";
DROP INDEX IF EXISTS public."IX_leave_requests_employee_id";
DROP INDEX IF EXISTS public."IX_leave_requests_approved_by_id";
DROP INDEX IF EXISTS public."IX_leave_request_copied_to_leave_request_id";
DROP INDEX IF EXISTS public."IX_leave_configurations_leave_type";
DROP INDEX IF EXISTS public."IX_leave_config_applicable_statuses_leave_configuration_id";
DROP INDEX IF EXISTS public."IX_leave_balances_employee_id_leave_type_year";
DROP INDEX IF EXISTS public."IX_holidays_date";
DROP INDEX IF EXISTS public."IX_holiday_applicable_offices_holiday_id";
DROP INDEX IF EXISTS public."IX_holiday_applicable_groups_holiday_id";
DROP INDEX IF EXISTS public."IX_employees_team";
DROP INDEX IF EXISTS public."IX_employees_status";
DROP INDEX IF EXISTS public."IX_employees_shift_id";
DROP INDEX IF EXISTS public."IX_employees_reporting_manager_id";
DROP INDEX IF EXISTS public."IX_employees_line_manager_id";
DROP INDEX IF EXISTS public."IX_employees_employee_id";
DROP INDEX IF EXISTS public."IX_employees_email";
DROP INDEX IF EXISTS public."IX_employees_department";
DROP INDEX IF EXISTS public."IX_audit_logs_entity_entity_id";
DROP INDEX IF EXISTS public."IX_audit_logs_created_at";
DROP INDEX IF EXISTS public."IX_audit_logs_changed_by_id";
DROP INDEX IF EXISTS public."IX_attendance_entries_shift_id";
DROP INDEX IF EXISTS public."IX_attendance_entries_employee_id_date";
DROP INDEX IF EXISTS public."IX_attendance_entries_created_by_id";
DROP INDEX IF EXISTS public."IX_attendance_daily_shift_id";
DROP INDEX IF EXISTS public."IX_attendance_daily_employee_id_date";
DROP INDEX IF EXISTS public."IX_attendance_daily_date";
ALTER TABLE IF EXISTS ONLY public.shifts DROP CONSTRAINT IF EXISTS "PK_shifts";
ALTER TABLE IF EXISTS ONLY public.shift_applicable_statuses DROP CONSTRAINT IF EXISTS "PK_shift_applicable_statuses";
ALTER TABLE IF EXISTS ONLY public.shift_applicable_groups DROP CONSTRAINT IF EXISTS "PK_shift_applicable_groups";
ALTER TABLE IF EXISTS ONLY public.refresh_tokens DROP CONSTRAINT IF EXISTS "PK_refresh_tokens";
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS "PK_notifications";
ALTER TABLE IF EXISTS ONLY public.notification_preferences DROP CONSTRAINT IF EXISTS "PK_notification_preferences";
ALTER TABLE IF EXISTS ONLY public.leave_requests DROP CONSTRAINT IF EXISTS "PK_leave_requests";
ALTER TABLE IF EXISTS ONLY public.leave_request_copied_to DROP CONSTRAINT IF EXISTS "PK_leave_request_copied_to";
ALTER TABLE IF EXISTS ONLY public.leave_configurations DROP CONSTRAINT IF EXISTS "PK_leave_configurations";
ALTER TABLE IF EXISTS ONLY public.leave_config_applicable_statuses DROP CONSTRAINT IF EXISTS "PK_leave_config_applicable_statuses";
ALTER TABLE IF EXISTS ONLY public.leave_balances DROP CONSTRAINT IF EXISTS "PK_leave_balances";
ALTER TABLE IF EXISTS ONLY public.holidays DROP CONSTRAINT IF EXISTS "PK_holidays";
ALTER TABLE IF EXISTS ONLY public.holiday_applicable_offices DROP CONSTRAINT IF EXISTS "PK_holiday_applicable_offices";
ALTER TABLE IF EXISTS ONLY public.holiday_applicable_groups DROP CONSTRAINT IF EXISTS "PK_holiday_applicable_groups";
ALTER TABLE IF EXISTS ONLY public.employees DROP CONSTRAINT IF EXISTS "PK_employees";
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS "PK_audit_logs";
ALTER TABLE IF EXISTS ONLY public.attendance_entries DROP CONSTRAINT IF EXISTS "PK_attendance_entries";
ALTER TABLE IF EXISTS ONLY public.attendance_daily DROP CONSTRAINT IF EXISTS "PK_attendance_daily";
ALTER TABLE IF EXISTS ONLY public."__EFMigrationsHistory" DROP CONSTRAINT IF EXISTS "PK___EFMigrationsHistory";
DROP TABLE IF EXISTS public.shifts;
DROP TABLE IF EXISTS public.shift_applicable_statuses;
DROP TABLE IF EXISTS public.shift_applicable_groups;
DROP TABLE IF EXISTS public.refresh_tokens;
DROP TABLE IF EXISTS public.notifications;
DROP TABLE IF EXISTS public.notification_preferences;
DROP TABLE IF EXISTS public.leave_requests;
DROP TABLE IF EXISTS public.leave_request_copied_to;
DROP TABLE IF EXISTS public.leave_configurations;
DROP TABLE IF EXISTS public.leave_config_applicable_statuses;
DROP TABLE IF EXISTS public.leave_balances;
DROP TABLE IF EXISTS public.holidays;
DROP TABLE IF EXISTS public.holiday_applicable_offices;
DROP TABLE IF EXISTS public.holiday_applicable_groups;
DROP TABLE IF EXISTS public.employees;
DROP TABLE IF EXISTS public.audit_logs;
DROP TABLE IF EXISTS public.attendance_entries;
DROP TABLE IF EXISTS public.attendance_daily;
DROP TABLE IF EXISTS public."__EFMigrationsHistory";
SET default_tablespace = '';

SET default_table_access_method = heap;

-- Name: __EFMigrationsHistory; Type: TABLE

CREATE TABLE public."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL
);

-- Name: attendance_daily; Type: TABLE

CREATE TABLE public.attendance_daily (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    date date NOT NULL,
    first_in time without time zone,
    last_out time without time zone,
    status character varying(20) NOT NULL,
    working_hours numeric(5,2) DEFAULT 0.0 NOT NULL,
    working_from_home boolean DEFAULT false NOT NULL,
    source character varying(20) NOT NULL,
    shift_id uuid,
    location character varying(100),
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: attendance_entries; Type: TABLE

CREATE TABLE public.attendance_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    date date NOT NULL,
    "time" time without time zone NOT NULL,
    type character varying(10) NOT NULL,
    source character varying(20) NOT NULL,
    working_from_home boolean DEFAULT false NOT NULL,
    shift_id uuid,
    location character varying(100),
    gate character varying(50),
    remarks text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by_id uuid NOT NULL
);

-- Name: audit_logs; Type: TABLE

CREATE TABLE public.audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    action character varying(20) NOT NULL,
    entity character varying(30) NOT NULL,
    entity_id character varying(100) NOT NULL,
    changed_by_id uuid NOT NULL,
    changes jsonb NOT NULL,
    ip_address character varying(45),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Name: employees; Type: TABLE

CREATE TABLE public.employees (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id character varying(20) NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    personal_email character varying(255),
    password_hash character varying(255) NOT NULL,
    avatar_url character varying(500),
    phone character varying(20) NOT NULL,
    alternate_phone character varying(20),
    date_of_birth date,
    address text,
    department character varying(100) NOT NULL,
    designation character varying(100) NOT NULL,
    reporting_manager_id uuid,
    line_manager_id uuid,
    group_name character varying(50) NOT NULL,
    office character varying(50) NOT NULL,
    team character varying(50) NOT NULL,
    time_zone character varying(50) DEFAULT 'IST'::character varying NOT NULL,
    years_of_experience integer DEFAULT 0 NOT NULL,
    total_experience integer,
    organization_experience integer,
    join_date date NOT NULL,
    status character varying(20) NOT NULL,
    role character varying(20) NOT NULL,
    shift_id uuid,
    probation_end_date date,
    is_trainee boolean DEFAULT false NOT NULL,
    contract_type character varying(20) NOT NULL,
    profile_completion_status character varying(30) NOT NULL,
    profile_completed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: holiday_applicable_groups; Type: TABLE

CREATE TABLE public.holiday_applicable_groups (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    holiday_id uuid NOT NULL,
    group_name character varying(50) NOT NULL
);

-- Name: holiday_applicable_offices; Type: TABLE

CREATE TABLE public.holiday_applicable_offices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    holiday_id uuid NOT NULL,
    office character varying(50) NOT NULL
);

-- Name: holidays; Type: TABLE

CREATE TABLE public.holidays (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(100) NOT NULL,
    date date NOT NULL,
    type character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: leave_balances; Type: TABLE

CREATE TABLE public.leave_balances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    leave_type character varying(20) NOT NULL,
    year integer NOT NULL,
    total_days numeric(5,1) NOT NULL,
    used_days numeric(5,1) DEFAULT 0.0 NOT NULL,
    carry_forward numeric(5,1) DEFAULT 0.0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: leave_config_applicable_statuses; Type: TABLE

CREATE TABLE public.leave_config_applicable_statuses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    leave_configuration_id uuid CONSTRAINT leave_config_applicable_statuse_leave_configuration_id_not_null NOT NULL,
    status character varying(20) NOT NULL
);

-- Name: leave_configurations; Type: TABLE

CREATE TABLE public.leave_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    leave_type character varying(20) NOT NULL,
    max_days_per_year integer NOT NULL,
    carry_forward_days integer DEFAULT 0 NOT NULL,
    min_service_days_required integer DEFAULT 0 NOT NULL,
    requires_approval boolean DEFAULT true NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: leave_request_copied_to; Type: TABLE

CREATE TABLE public.leave_request_copied_to (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    leave_request_id uuid NOT NULL,
    copied_to_name character varying(100) NOT NULL
);

-- Name: leave_requests; Type: TABLE

CREATE TABLE public.leave_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    type character varying(20) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    days numeric(4,1) NOT NULL,
    reason text NOT NULL,
    status character varying(20) NOT NULL,
    approved_by_id uuid,
    approved_at timestamp with time zone,
    comments text,
    rejection_reason text,
    withdrawal_reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: notification_preferences; Type: TABLE

CREATE TABLE public.notification_preferences (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    preferred_email character varying(255) NOT NULL,
    in_app_notifications boolean DEFAULT true NOT NULL,
    email_notifications boolean DEFAULT true NOT NULL,
    teams_notifications boolean DEFAULT true NOT NULL,
    alert_missing_attendance boolean DEFAULT true NOT NULL,
    alert_leave_approval_status boolean DEFAULT true NOT NULL,
    alert_attendance_updates boolean DEFAULT true NOT NULL,
    alert_administrator_notices boolean DEFAULT true NOT NULL,
    alert_leave_reminders boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Name: notifications; Type: TABLE

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title character varying(200) NOT NULL,
    message text NOT NULL,
    type character varying(20) NOT NULL,
    channel character varying(20) NOT NULL,
    category character varying(30),
    is_read boolean DEFAULT false NOT NULL,
    action_label character varying(100),
    action_url character varying(500),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Name: refresh_tokens; Type: TABLE

CREATE TABLE public.refresh_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    token character varying(500) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    revoked_at timestamp with time zone,
    replaced_by_id uuid
);

-- Name: shift_applicable_groups; Type: TABLE

CREATE TABLE public.shift_applicable_groups (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    shift_id uuid NOT NULL,
    group_name character varying(50) NOT NULL
);

-- Name: shift_applicable_statuses; Type: TABLE

CREATE TABLE public.shift_applicable_statuses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    shift_id uuid NOT NULL,
    status character varying(20) NOT NULL
);

-- Name: shifts; Type: TABLE

CREATE TABLE public.shifts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(50) NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    break_duration integer DEFAULT 60 NOT NULL,
    time_zone character varying(50) DEFAULT 'IST'::character varying NOT NULL,
    is_overnight boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);

-- Data for Name: __EFMigrationsHistory; Type: TABLE DATA

INSERT INTO public."__EFMigrationsHistory" VALUES ('20260517201402_InitialCreate', '8.0.0');

-- Data for Name: attendance_daily; Type: TABLE DATA

INSERT INTO public.attendance_daily VALUES ('ef4ff2a7-4ecf-42f8-9a66-60c2af3967c3', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-14', '09:10:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:02.209791+05:30', '2026-05-18 11:21:02.443515+05:30');
INSERT INTO public.attendance_daily VALUES ('0e6ccecc-0346-40f3-95a8-e1524aec0ebf', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-15', '09:11:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:02.555043+05:30', '2026-05-18 11:21:02.660686+05:30');
INSERT INTO public.attendance_daily VALUES ('1156edb4-a17c-47ac-84bb-35a9b7271f54', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-18', '09:12:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:02.762287+05:30', '2026-05-18 11:21:02.859522+05:30');
INSERT INTO public.attendance_daily VALUES ('3f78bebb-14fc-413e-97ec-6f5bc83546fe', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-14', '09:13:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:02.949544+05:30', '2026-05-18 11:21:03.062933+05:30');
INSERT INTO public.attendance_daily VALUES ('e14b0748-2ea9-433a-b000-5c31565513f2', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-15', '09:14:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:03.161759+05:30', '2026-05-18 11:21:03.255723+05:30');
INSERT INTO public.attendance_daily VALUES ('b831ec85-bd5d-410c-baa2-d24e9a0da813', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-18', '09:15:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:03.347288+05:30', '2026-05-18 11:21:03.445496+05:30');
INSERT INTO public.attendance_daily VALUES ('3fcea869-e2a7-4276-be45-1d7be215b8d0', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-14', '09:16:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:03.542383+05:30', '2026-05-18 11:21:03.644589+05:30');
INSERT INTO public.attendance_daily VALUES ('af8e1d43-df58-4477-87d4-b31f846b72e2', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-15', '09:17:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:03.756919+05:30', '2026-05-18 11:21:03.869986+05:30');
INSERT INTO public.attendance_daily VALUES ('cddaa1b9-2534-4d14-987a-014f5cab03e1', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-14', '09:10:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:04.170216+05:30', '2026-05-18 11:21:04.269891+05:30');
INSERT INTO public.attendance_daily VALUES ('bd562f10-3581-499d-9418-ebfb57fcb625', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-15', '09:11:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:04.358791+05:30', '2026-05-18 11:21:04.449857+05:30');
INSERT INTO public.attendance_daily VALUES ('4a4d1707-c064-48c4-bbab-cd46b1b73de8', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-18', '09:12:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:04.547318+05:30', '2026-05-18 11:21:04.668357+05:30');
INSERT INTO public.attendance_daily VALUES ('aa8aa434-113c-40ce-8b6a-cbe3aac3c929', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-14', '09:13:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:04.798588+05:30', '2026-05-18 11:21:04.892237+05:30');
INSERT INTO public.attendance_daily VALUES ('d8d61833-8936-43e9-8f88-377d45fbace0', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-15', '09:14:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:04.984166+05:30', '2026-05-18 11:21:05.080407+05:30');
INSERT INTO public.attendance_daily VALUES ('01bd9018-a9dc-44d3-a735-e839c5ad9157', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-18', '09:15:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:05.174546+05:30', '2026-05-18 11:21:05.277896+05:30');
INSERT INTO public.attendance_daily VALUES ('422fc634-df36-43f7-8503-9f8aebddc1fb', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-14', '09:16:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:05.380174+05:30', '2026-05-18 11:21:05.473082+05:30');
INSERT INTO public.attendance_daily VALUES ('f6a8b1a5-f0cf-4de3-8e98-76e57dc6cd4e', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-15', '09:17:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:05.565832+05:30', '2026-05-18 11:21:05.659888+05:30');
INSERT INTO public.attendance_daily VALUES ('084100b2-1e63-4861-8229-970eda795c95', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-18', '09:18:00', NULL, 'HalfDay', 0.00, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:05.745915+05:30', '2026-05-18 11:21:05.839736+05:30');
INSERT INTO public.attendance_daily VALUES ('31c5a790-72e3-45d3-ada0-045f648aaa34', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-18', '09:18:00', '18:28:00', 'Present', 8.17, false, 'Biometric', NULL, NULL, NULL, '2026-05-18 11:21:03.972022+05:30', '2026-05-18 11:21:27.693146+05:30');
INSERT INTO public.attendance_daily VALUES ('f226cbd4-0e36-436b-8fec-49d15aaa827f', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-24', '09:30:00', NULL, 'HalfDay', 0.00, false, 'Manual', NULL, NULL, NULL, '2026-05-25 04:26:11.022925+05:30', '2026-05-25 04:26:11.175179+05:30');

-- Data for Name: attendance_entries; Type: TABLE DATA

INSERT INTO public.attendance_entries VALUES ('3d8b0a3c-6f1b-4633-b529-1c3be2eafe33', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-14', '09:10:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.130869+05:30', '1fd6e05f-e6ab-4a02-9b81-7dea74282946');
INSERT INTO public.attendance_entries VALUES ('39ff07d5-7462-4726-aeb3-48299e3d1680', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-14', '18:20:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.432632+05:30', '1fd6e05f-e6ab-4a02-9b81-7dea74282946');
INSERT INTO public.attendance_entries VALUES ('a3305e0b-b337-4c2c-bede-159c82c59eac', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-15', '09:11:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.551458+05:30', '1fd6e05f-e6ab-4a02-9b81-7dea74282946');
INSERT INTO public.attendance_entries VALUES ('40347d20-634d-4c34-89fe-db12d656f301', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-15', '18:21:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.65575+05:30', '1fd6e05f-e6ab-4a02-9b81-7dea74282946');
INSERT INTO public.attendance_entries VALUES ('c7d539e7-26e6-4ea0-adee-2d8ce98f4f2d', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-18', '09:12:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.759194+05:30', '1fd6e05f-e6ab-4a02-9b81-7dea74282946');
INSERT INTO public.attendance_entries VALUES ('525d7a7f-6732-4d58-b73e-e0416d910a3e', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', '2026-05-18', '18:22:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.856206+05:30', '1fd6e05f-e6ab-4a02-9b81-7dea74282946');
INSERT INTO public.attendance_entries VALUES ('64c6d526-6000-44cb-9d66-f8c82e9254e4', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-14', '09:13:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:02.946351+05:30', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e');
INSERT INTO public.attendance_entries VALUES ('de6ee94f-f865-4ab3-9484-3570db305db9', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-14', '18:23:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.059201+05:30', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e');
INSERT INTO public.attendance_entries VALUES ('ee4c4b05-75c9-4d75-bac1-34ea1304ef91', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-15', '09:14:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.158802+05:30', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e');
INSERT INTO public.attendance_entries VALUES ('041fc7bb-a03f-49a9-9aa2-f5c60b5aa58e', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-15', '18:24:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.251741+05:30', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e');
INSERT INTO public.attendance_entries VALUES ('f5abdd1f-b46b-42cc-95c6-af68af64c973', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-18', '09:15:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.344558+05:30', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e');
INSERT INTO public.attendance_entries VALUES ('8fc17072-e627-4d3d-aa91-9a7bf42d0179', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', '2026-05-18', '18:25:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.441769+05:30', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e');
INSERT INTO public.attendance_entries VALUES ('016dcc31-128e-4d35-8300-ec43e8c048fa', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-14', '09:16:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.538681+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');
INSERT INTO public.attendance_entries VALUES ('32130e72-5c44-442a-b678-18b96265d63e', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-14', '18:26:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.640843+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');
INSERT INTO public.attendance_entries VALUES ('9efb24ed-e25b-46c0-9149-dc281773daec', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-15', '09:17:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.752223+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');
INSERT INTO public.attendance_entries VALUES ('eb5c5159-b09b-4005-8b68-8217b337009a', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-15', '18:27:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.866394+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');
INSERT INTO public.attendance_entries VALUES ('99cea604-f608-4912-a384-9236fb305afb', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-18', '09:18:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:03.969033+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');
INSERT INTO public.attendance_entries VALUES ('ffe32051-315d-4a25-a780-cba81042f0f3', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-18', '18:28:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.063746+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');
INSERT INTO public.attendance_entries VALUES ('822afa9d-6e49-44bc-a851-bcadc5c6624d', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-14', '09:10:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.167228+05:30', 'a3efdb78-fc57-422a-a45d-0fa961ffa538');
INSERT INTO public.attendance_entries VALUES ('8d975516-28cc-4d99-9db4-4951e11530f8', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-14', '18:20:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.265852+05:30', 'a3efdb78-fc57-422a-a45d-0fa961ffa538');
INSERT INTO public.attendance_entries VALUES ('5f765234-03c1-4e31-a5e0-785169b083a1', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-15', '09:11:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.355785+05:30', 'a3efdb78-fc57-422a-a45d-0fa961ffa538');
INSERT INTO public.attendance_entries VALUES ('f0e2b7a6-03fc-404c-9fe7-e217e4906e8a', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-15', '18:21:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.446282+05:30', 'a3efdb78-fc57-422a-a45d-0fa961ffa538');
INSERT INTO public.attendance_entries VALUES ('677d0ea2-2c5a-458b-be2b-4ecd39253314', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-18', '09:12:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.544126+05:30', 'a3efdb78-fc57-422a-a45d-0fa961ffa538');
INSERT INTO public.attendance_entries VALUES ('1e8f763a-9e95-43ed-a361-cc4111c27116', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', '2026-05-18', '18:22:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.663329+05:30', 'a3efdb78-fc57-422a-a45d-0fa961ffa538');
INSERT INTO public.attendance_entries VALUES ('bdb7e073-42fa-4b3c-bb9d-4b1352f527d1', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-14', '09:13:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.795831+05:30', 'acf2f3a8-8adb-422d-b093-730ee812b18b');
INSERT INTO public.attendance_entries VALUES ('f2f174a7-a386-4625-b14b-2f4b3625467b', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-14', '18:23:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.888422+05:30', 'acf2f3a8-8adb-422d-b093-730ee812b18b');
INSERT INTO public.attendance_entries VALUES ('2a5f6a04-b959-4e41-a1c9-921590577bb5', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-15', '09:14:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:04.981785+05:30', 'acf2f3a8-8adb-422d-b093-730ee812b18b');
INSERT INTO public.attendance_entries VALUES ('1db734b5-7121-458d-860a-cdfa12c6c4fa', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-15', '18:24:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.077014+05:30', 'acf2f3a8-8adb-422d-b093-730ee812b18b');
INSERT INTO public.attendance_entries VALUES ('ec3c2c71-fa29-43f4-8e3a-76e2b8b21801', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-18', '09:15:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.171662+05:30', 'acf2f3a8-8adb-422d-b093-730ee812b18b');
INSERT INTO public.attendance_entries VALUES ('96efb186-edf9-4575-81d8-7ad37ce83b84', 'acf2f3a8-8adb-422d-b093-730ee812b18b', '2026-05-18', '18:25:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.274606+05:30', 'acf2f3a8-8adb-422d-b093-730ee812b18b');
INSERT INTO public.attendance_entries VALUES ('0031abb9-c5d9-4694-b540-70ed69585cef', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-14', '09:16:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.377657+05:30', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13');
INSERT INTO public.attendance_entries VALUES ('68d55f5a-fd02-4131-98e3-d099aca9a648', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-14', '18:26:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.470072+05:30', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13');
INSERT INTO public.attendance_entries VALUES ('1869a034-5a36-4f69-8c64-a36dc47327a3', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-15', '09:17:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.562984+05:30', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13');
INSERT INTO public.attendance_entries VALUES ('c3e20adb-5ffa-47c9-98cd-0d5ddc6acb6d', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-15', '18:27:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.656862+05:30', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13');
INSERT INTO public.attendance_entries VALUES ('ae83b94a-7069-412e-b010-d7b8a9043682', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-18', '09:18:00', 'In', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.743526+05:30', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13');
INSERT INTO public.attendance_entries VALUES ('abb50837-4ef7-4936-b0e7-1be70a10bfda', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '2026-05-18', '18:28:00', 'Out', 'Biometric', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:05.836998+05:30', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13');
INSERT INTO public.attendance_entries VALUES ('08996824-c346-4007-a2d7-1951c34c639b', '6f12b352-afc8-4579-8c91-451ed77cecf8', '2026-05-18', '05:51:27.683888', 'In', 'Manual', false, NULL, NULL, NULL, NULL, '2026-05-18 11:21:27.683977+05:30', '6f12b352-afc8-4579-8c91-451ed77cecf8');

-- Data for Name: audit_logs; Type: TABLE DATA

INSERT INTO public.audit_logs VALUES ('3161d5cf-c1b9-45ea-b52d-db3b7c1ade0e', 'Create', 'Employee', 'EMP002', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '{}', NULL, '2026-05-13 11:30:56.561181+05:30');
INSERT INTO public.audit_logs VALUES ('75e3a57d-da1b-443b-a3d7-ba954735432e', 'Update', 'Attendance', 'att-1', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '{"time": {"new": "09:00", "old": "09:12"}}', NULL, '2026-05-15 11:30:56.561181+05:30');
INSERT INTO public.audit_logs VALUES ('f6f6e18b-a5c3-47cf-b7a0-874db203af90', 'Update', 'Leave', 'lv-1', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '{}', NULL, '2026-05-16 11:30:56.561181+05:30');
INSERT INTO public.audit_logs VALUES ('7494223e-1423-4d60-83c8-8df86365cce9', 'Update', 'Employee', 'sh-1', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '{}', NULL, '2026-05-17 11:30:56.561181+05:30');
INSERT INTO public.audit_logs VALUES ('e3188c36-10ee-40e3-8e86-56884b8a9895', 'Create', 'Leave', 'hol-1', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '{}', NULL, '2026-05-18 11:30:56.561181+05:30');

-- Data for Name: employees; Type: TABLE DATA

INSERT INTO public.employees VALUES ('1fd6e05f-e6ab-4a02-9b81-7dea74282946', 'EMP015', 'Riddhi Shah', 'riddhi.shah@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500015', NULL, NULL, NULL, 'Human Resources', 'HR Manager', NULL, NULL, 'Operations', 'Ahmedabad', 'HR', 'IST', 8, 10, 8, '2018-04-20', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067674+05:30', NULL);
INSERT INTO public.employees VALUES ('25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', 'EMP022', 'Hiren Mehta', 'hiren.mehta@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500022', NULL, NULL, NULL, 'Finance', 'Finance Manager', NULL, NULL, 'Finance', 'Ahmedabad', 'Accounts', 'IST', 10, 13, 10, '2016-06-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067684+05:30', NULL);
INSERT INTO public.employees VALUES ('6f12b352-afc8-4579-8c91-451ed77cecf8', 'EMP001', 'Amit Shah', 'amit.shah@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500001', NULL, NULL, NULL, 'Engineering / Development', 'Engineering Manager', NULL, NULL, 'Tech', 'Ahmedabad', 'Backend', 'IST', 9, 12, 9, '2017-03-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.061556+05:30', NULL);
INSERT INTO public.employees VALUES ('a3efdb78-fc57-422a-a45d-0fa961ffa538', 'EMP008', 'Jay Mehta', 'jay.mehta@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500008', NULL, NULL, NULL, 'QA / Testing', 'QA Lead', NULL, NULL, 'Quality', 'Ahmedabad', 'Manual QA', 'IST', 7, 9, 7, '2019-05-15', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067664+05:30', NULL);
INSERT INTO public.employees VALUES ('acf2f3a8-8adb-422d-b093-730ee812b18b', 'EMP029', 'Rajesh Patel', 'rajesh.patel@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500029', NULL, NULL, NULL, 'Operations', 'Operations Manager', NULL, NULL, 'Operations', 'Ahmedabad', 'Ops', 'IST', 9, 12, 9, '2017-07-12', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.06769+05:30', NULL);
INSERT INTO public.employees VALUES ('eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'ADMIN001', 'System Admin', 'admin@example.com', NULL, '$2a$11$oB.qSHcsfmyKEegRi7Mqzu/7cx5TWvGy/9z0OV.NJ5H.ELJNKjQ4m', NULL, '+91 9876500000', NULL, NULL, NULL, 'IT Administration', 'System Administrator', NULL, NULL, 'Admin', 'Ahmedabad', 'IT', 'IST', 10, 15, 10, '2016-01-01', 'Active', 'Admin', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.059092+05:30', NULL);
INSERT INTO public.employees VALUES ('087c47f9-a01b-4576-9536-a539634da09f', 'EMP027', 'Rutvik Shah', 'rutvik.shah@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500027', NULL, NULL, NULL, 'Finance', 'Audit Associate', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', NULL, 'Finance', 'Vadodara', 'Audit', 'IST', 1, 2, 1, '2025-03-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067689+05:30', '2026-05-18 02:08:46.22097+05:30');
INSERT INTO public.employees VALUES ('0bae8da2-cec8-4c3b-abe3-7b20ecab6d59', 'EMP016', 'Krishna Joshi', 'krishna.joshi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500016', NULL, NULL, NULL, 'Human Resources', 'HR Executive', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', NULL, 'Operations', 'Vadodara', 'Recruitment', 'IST', 2, 3, 2, '2024-01-20', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067676+05:30', '2026-05-18 02:08:46.220967+05:30');
INSERT INTO public.employees VALUES ('0fe79246-7ac4-4e8f-9dcd-07e2fbebea7f', 'EMP020', 'Pooja Desai', 'pooja.desai@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500020', NULL, NULL, NULL, 'Human Resources', 'HR Intern', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', NULL, 'Operations', 'Ahmedabad', 'Recruitment', 'IST', 0, 1, 0, '2025-11-01', 'Probation', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'Intern', 'Incomplete', NULL, '2026-05-18 02:08:46.067682+05:30', '2026-05-18 02:08:46.220965+05:30');
INSERT INTO public.employees VALUES ('14dc34aa-3148-4960-a417-2467d674f1ab', 'EMP023', 'Mayur Bhatt', 'mayur.bhatt@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500023', NULL, NULL, NULL, 'Finance', 'Financial Analyst', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', NULL, 'Finance', 'Ahmedabad', 'Analysis', 'IST', 3, 5, 3, '2023-02-14', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067685+05:30', '2026-05-18 02:08:46.220964+05:30');
INSERT INTO public.employees VALUES ('19bfc75f-6ab4-4da2-98ef-2932e3f670aa', 'EMP004', 'Yash Modi', 'yash.modi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500004', NULL, NULL, NULL, 'Engineering / Development', 'Full Stack Developer', '6f12b352-afc8-4579-8c91-451ed77cecf8', NULL, 'Tech', 'Ahmedabad', 'Full Stack', 'IST', 4, 5, 4, '2022-07-12', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067657+05:30', '2026-05-18 02:08:46.220969+05:30');
INSERT INTO public.employees VALUES ('265d4798-1ca5-41ff-a773-5e535ca2ed5d', 'EMP011', 'Parth Trivedi', 'parth.trivedi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500011', NULL, NULL, NULL, 'QA / Testing', 'Performance Tester', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', NULL, 'Quality', 'Rajkot', 'Performance', 'IST', 2, 3, 2, '2024-06-10', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.06767+05:30', '2026-05-18 02:08:46.220968+05:30');
INSERT INTO public.employees VALUES ('2b76d676-ff89-4e98-ad55-0e3fa7f9d67a', 'EMP021', 'Mayur Modi', 'mayur.modi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500021', NULL, NULL, NULL, 'Human Resources', 'Employee Relations', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', NULL, 'Operations', 'Ahmedabad', 'HR', 'IST', 3, 4, 3, '2023-08-10', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067683+05:30', '2026-05-18 02:08:46.220965+05:30');
INSERT INTO public.employees VALUES ('2d16c883-906d-4a76-a706-706a5137a472', 'EMP006', 'Devang Joshi', 'devang.joshi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500006', NULL, NULL, NULL, 'Engineering / Development', 'Software Engineer', '6f12b352-afc8-4579-8c91-451ed77cecf8', NULL, 'Tech', 'Ahmedabad', 'Backend', 'IST', 2, 3, 2, '2024-01-08', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067661+05:30', '2026-05-18 02:08:46.220969+05:30');
INSERT INTO public.employees VALUES ('2f7e7722-c13b-47d9-bdbb-5260fd79e3eb', 'EMP005', 'Nisarg Bhatt', 'nisarg.bhatt@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500005', NULL, NULL, NULL, 'Engineering / Development', 'DevOps Engineer', '6f12b352-afc8-4579-8c91-451ed77cecf8', NULL, 'Tech', 'Ahmedabad', 'DevOps', 'IST', 3, 5, 3, '2023-04-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.06766+05:30', '2026-05-18 02:08:46.220969+05:30');
INSERT INTO public.employees VALUES ('3d7ddbff-d595-4f9c-848e-5ca8bba0a593', 'EMP014', 'Ketan Raval', 'ketan.raval@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500014', NULL, NULL, NULL, 'QA / Testing', 'Security Tester', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', NULL, 'Quality', 'Vadodara', 'Security', 'IST', 4, 6, 4, '2022-08-20', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067672+05:30', '2026-05-18 02:08:46.220967+05:30');
INSERT INTO public.employees VALUES ('4d7038a5-eb50-4011-b9b7-a44bda4b14fe', 'EMP017', 'Heena Patel', 'heena.patel@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500017', NULL, NULL, NULL, 'Human Resources', 'Payroll Specialist', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', NULL, 'Operations', 'Ahmedabad', 'Payroll', 'IST', 4, 5, 4, '2022-03-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067678+05:30', '2026-05-18 02:08:46.220966+05:30');
INSERT INTO public.employees VALUES ('5056b759-ec43-4506-9c5c-a937f059bad3', 'EMP033', 'Priya Joshi', 'priya.joshi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500033', NULL, NULL, NULL, 'Operations', 'Admin Assistant', 'acf2f3a8-8adb-422d-b093-730ee812b18b', NULL, 'Operations', 'Rajkot', 'Admin Support', 'IST', 1, 2, 1, '2025-01-10', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067699+05:30', '2026-05-18 02:08:46.220971+05:30');
INSERT INTO public.employees VALUES ('5f972602-1b9f-4f16-8c71-6fd41aa0e6a2', 'EMP013', 'Vivek Solanki', 'vivek.solanki@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500013', NULL, NULL, NULL, 'QA / Testing', 'QA Intern', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', NULL, 'Quality', 'Ahmedabad', 'Automation', 'IST', 0, 0, 0, '2026-02-15', 'Probation', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'Intern', 'Incomplete', NULL, '2026-05-18 02:08:46.067671+05:30', '2026-05-18 02:08:46.220967+05:30');
INSERT INTO public.employees VALUES ('650520ae-7e6f-4561-8eda-8a026589a34e', 'EMP019', 'Jignesh Bhatt', 'jignesh.bhatt@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500019', NULL, NULL, NULL, 'Human Resources', 'Compliance Officer', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', NULL, 'Operations', 'Ahmedabad', 'Compliance', 'IST', 5, 7, 5, '2021-09-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.06768+05:30', '2026-05-18 02:08:46.220966+05:30');
INSERT INTO public.employees VALUES ('6a064efe-a7c6-4075-818c-84e38b8b619e', 'EMP012', 'Sneha Rana', 'sneha.rana@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500012', NULL, NULL, NULL, 'QA / Testing', 'QA Engineer', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', NULL, 'Quality', 'Ahmedabad', 'Manual QA', 'IST', 1, 2, 1, '2025-02-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.06767+05:30', '2026-05-18 02:08:46.220968+05:30');
INSERT INTO public.employees VALUES ('76c5f71f-c935-405b-bde4-3047edb6c646', 'EMP010', 'Chirag Patel', 'chirag.patel@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500010', NULL, NULL, NULL, 'QA / Testing', 'Automation Tester', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', NULL, 'Quality', 'Ahmedabad', 'Automation', 'IST', 2, 3, 2, '2024-03-07', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067669+05:30', '2026-05-18 02:08:46.220968+05:30');
INSERT INTO public.employees VALUES ('76f18e92-8680-47cd-a3da-a854b859be4e', 'EMP034', 'Gaurav Mehta', 'gaurav.mehta@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500034', NULL, NULL, NULL, 'Operations', 'Vendor Manager', 'acf2f3a8-8adb-422d-b093-730ee812b18b', NULL, 'Operations', 'Ahmedabad', 'Vendor', 'IST', 4, 6, 4, '2022-04-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.0677+05:30', '2026-05-18 02:08:46.220971+05:30');
INSERT INTO public.employees VALUES ('8ed86d17-ceba-444a-a58c-c3d8186874ae', 'EMP030', 'Kishan Desai', 'kishan.desai@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500030', NULL, NULL, NULL, 'Operations', 'Logistics Coordinator', 'acf2f3a8-8adb-422d-b093-730ee812b18b', NULL, 'Operations', 'Ahmedabad', 'Logistics', 'IST', 3, 4, 3, '2023-03-10', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067693+05:30', '2026-05-18 02:08:46.22097+05:30');
INSERT INTO public.employees VALUES ('90f2df23-5ce4-4512-a4ec-692c49049b2d', 'EMP009', 'Dhruv Desai', 'dhruv.desai@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500009', NULL, NULL, NULL, 'QA / Testing', 'QA Engineer', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', NULL, 'Quality', 'Ahmedabad', 'Automation', 'IST', 3, 4, 3, '2023-06-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067668+05:30', '2026-05-18 02:08:46.220968+05:30');
INSERT INTO public.employees VALUES ('986e39f5-f0e5-4fe8-bbeb-f972c246dccc', 'EMP002', 'Harsh Patel', 'harsh.patel@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500002', NULL, NULL, NULL, 'Engineering / Development', 'Senior Software Engineer', '6f12b352-afc8-4579-8c91-451ed77cecf8', NULL, 'Tech', 'Ahmedabad', 'Backend', 'IST', 5, 6, 5, '2021-02-15', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.06764+05:30', '2026-05-18 02:08:46.220969+05:30');
INSERT INTO public.employees VALUES ('9e96af07-248e-4e78-acf2-9066580b4578', 'EMP026', 'Karan Solanki', 'karan.solanki@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500026', NULL, NULL, NULL, 'Finance', 'Billing Executive', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', NULL, 'Finance', 'Ahmedabad', 'Billing', 'IST', 2, 3, 2, '2024-05-20', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067688+05:30', '2026-05-18 02:08:46.22097+05:30');
INSERT INTO public.employees VALUES ('b0158c15-0b02-4d41-964d-4b1a204d6d0f', 'EMP035', 'Ravi Solanki', 'ravi.solanki@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500035', NULL, NULL, NULL, 'Operations', 'Operations Intern', 'acf2f3a8-8adb-422d-b093-730ee812b18b', NULL, 'Operations', 'Ahmedabad', 'Logistics', 'IST', 0, 0, 0, '2026-02-01', 'Probation', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'Intern', 'Incomplete', NULL, '2026-05-18 02:08:46.067701+05:30', '2026-05-18 02:08:46.220971+05:30');
INSERT INTO public.employees VALUES ('ba6b9475-7f1f-4685-b8d0-f21c7425acd6', 'EMP032', 'Darshan Rana', 'darshan.rana@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500032', NULL, NULL, NULL, 'Operations', 'Facility Executive', 'acf2f3a8-8adb-422d-b093-730ee812b18b', NULL, 'Operations', 'Ahmedabad', 'Facilities', 'IST', 2, 3, 2, '2024-02-18', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067697+05:30', '2026-05-18 02:08:46.220971+05:30');
INSERT INTO public.employees VALUES ('bc75cc2e-a144-4748-b9e9-265863c210e0', 'EMP024', 'Sagar Raval', 'sagar.raval@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500024', NULL, NULL, NULL, 'Finance', 'Accountant', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', NULL, 'Finance', 'Ahmedabad', 'Accounts', 'IST', 4, 6, 4, '2022-01-11', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067686+05:30', '2026-05-18 02:08:46.220917+05:30');
INSERT INTO public.employees VALUES ('bf800ff7-ec76-477c-8bea-b8ba4c5c98c6', 'EMP007', 'Mihir Desai', 'mihir.desai@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500007', NULL, NULL, NULL, 'Engineering / Development', 'Intern', '6f12b352-afc8-4579-8c91-451ed77cecf8', NULL, 'Tech', 'Ahmedabad', 'Frontend', 'IST', 0, 0, 0, '2026-01-10', 'Probation', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'Intern', 'Incomplete', NULL, '2026-05-18 02:08:46.067663+05:30', '2026-05-18 02:08:46.220968+05:30');
INSERT INTO public.employees VALUES ('ce08869c-e8df-43b3-b35f-21d94e8030d4', 'EMP028', 'Tirth Patel', 'tirth.patel@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500028', NULL, NULL, NULL, 'Finance', 'Finance Intern', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', NULL, 'Finance', 'Ahmedabad', 'Analysis', 'IST', 0, 0, 0, '2026-01-05', 'Probation', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'Intern', 'Incomplete', NULL, '2026-05-18 02:08:46.067689+05:30', '2026-05-18 02:08:46.22097+05:30');
INSERT INTO public.employees VALUES ('e2212b1b-57ff-4a23-bd6e-54f91ee70c7f', 'EMP031', 'Bhavesh Modi', 'bhavesh.modi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500031', NULL, NULL, NULL, 'Operations', 'Procurement Officer', 'acf2f3a8-8adb-422d-b093-730ee812b18b', NULL, 'Operations', 'Ahmedabad', 'Procurement', 'IST', 5, 7, 5, '2021-06-15', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067696+05:30', '2026-05-18 02:08:46.220971+05:30');
INSERT INTO public.employees VALUES ('f4063338-aeff-4820-bf33-713f205b7697', 'EMP025', 'Nirali Patel', 'nirali.patel@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500025', NULL, NULL, NULL, 'Finance', 'Tax Consultant', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', NULL, 'Finance', 'Ahmedabad', 'Tax', 'IST', 5, 7, 5, '2021-04-01', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067687+05:30', '2026-05-18 02:08:46.22097+05:30');
INSERT INTO public.employees VALUES ('f5526b84-2881-4855-b804-1d61e6518e7f', 'EMP018', 'Neha Trivedi', 'neha.trivedi@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500018', NULL, NULL, NULL, 'Human Resources', 'Training Coordinator', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', NULL, 'Operations', 'Ahmedabad', 'L&D', 'IST', 3, 4, 3, '2023-05-15', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067678+05:30', '2026-05-18 02:08:46.220966+05:30');
INSERT INTO public.employees VALUES ('f7465de0-b3f0-46c0-84ca-7ef27921fead', 'EMP003', 'Meet Shah', 'meet.shah@example.com', NULL, '$2a$11$2tE6zgAsEdPyR5wCJ4pts.gBEi369G1f3fLi/UraEsRM9LI/37D0C', NULL, '+91 9876500003', NULL, NULL, NULL, 'Engineering / Development', 'Frontend Developer', '6f12b352-afc8-4579-8c91-451ed77cecf8', NULL, 'Tech', 'Ahmedabad', 'Frontend', 'IST', 3, 4, 3, '2023-01-10', 'Active', 'Employee', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', NULL, false, 'FullTime', 'Incomplete', NULL, '2026-05-18 02:08:46.067656+05:30', '2026-05-18 02:08:46.220969+05:30');

-- Data for Name: holiday_applicable_groups; Type: TABLE DATA

-- Data for Name: holiday_applicable_offices; Type: TABLE DATA

-- Data for Name: holidays; Type: TABLE DATA

INSERT INTO public.holidays VALUES ('24f9daab-d01f-41f8-b498-df460d6d323a', 'Diwali (Day 2)', '2026-11-09', 'Public', '2026-05-18 02:08:45.48266+05:30', NULL);
INSERT INTO public.holidays VALUES ('28c0b3ed-0c61-4b1d-b834-8b9de0463756', 'Republic Day', '2026-01-26', 'Public', '2026-05-18 02:08:45.482654+05:30', NULL);
INSERT INTO public.holidays VALUES ('4ef6d691-6494-47a3-b926-c6cfbf6fd615', 'May Day', '2026-05-01', 'Public', '2026-05-18 02:08:45.482657+05:30', NULL);
INSERT INTO public.holidays VALUES ('55d7cb5a-f1b7-4737-9471-80a8d5e328ee', 'Gandhi Jayanti', '2026-10-02', 'Public', '2026-05-18 02:08:45.482659+05:30', NULL);
INSERT INTO public.holidays VALUES ('9e21fe40-4e3f-46b0-9381-451105decd8b', 'Christmas', '2026-12-25', 'Public', '2026-05-18 02:08:45.48266+05:30', NULL);
INSERT INTO public.holidays VALUES ('a19e2aaa-9772-44a9-a9f3-bd778a31b92e', 'New Year''s Day', '2026-01-01', 'Public', '2026-05-18 02:08:45.482494+05:30', NULL);
INSERT INTO public.holidays VALUES ('a2334bb0-ba7a-4c45-8bbe-d24432a41bc0', 'Good Friday', '2026-04-03', 'Optional', '2026-05-18 02:08:45.482657+05:30', NULL);
INSERT INTO public.holidays VALUES ('a2d89fae-c0f1-40a4-9558-119207c95219', 'Dussehra', '2026-10-20', 'Public', '2026-05-18 02:08:45.482659+05:30', NULL);
INSERT INTO public.holidays VALUES ('b8661fef-6960-4e20-964f-fb71ce3d595a', 'Holi', '2026-03-10', 'Public', '2026-05-18 02:08:45.482657+05:30', NULL);
INSERT INTO public.holidays VALUES ('cb8feaf0-8e4f-437a-86c7-21ab553436eb', 'Janmashtami', '2026-08-25', 'Optional', '2026-05-18 02:08:45.482658+05:30', NULL);
INSERT INTO public.holidays VALUES ('d785d2d4-7e4e-4097-9ef5-6147e00c3449', 'Bhai Dooj', '2026-11-10', 'Optional', '2026-05-18 02:08:45.48266+05:30', NULL);
INSERT INTO public.holidays VALUES ('fd0e4083-36e1-4ab9-b53d-0be8e75bd240', 'Diwali', '2026-11-08', 'Public', '2026-05-18 02:08:45.482659+05:30', NULL);
INSERT INTO public.holidays VALUES ('fe59cb89-7b21-452c-8aaf-e766121747cf', 'Independence Day', '2026-08-15', 'Public', '2026-05-18 02:08:45.482658+05:30', NULL);

-- Data for Name: leave_balances; Type: TABLE DATA

INSERT INTO public.leave_balances VALUES ('007612ea-c4af-43ab-85ff-284dff4d23b4', 'b0158c15-0b02-4d41-964d-4b1a204d6d0f', 'Privilege', 2026, 12.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('0165a8b1-799e-48ca-b0cf-678be74f3fa0', '3d7ddbff-d595-4f9c-848e-5ca8bba0a593', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('04491507-cc14-4177-898c-37a750dd1539', 'f4063338-aeff-4820-bf33-713f205b7697', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240012+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('05b57b59-c745-405c-8475-8762f6b3c627', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.239993+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('06d534df-62b3-41e5-a170-2971f63da2c5', '2f7e7722-c13b-47d9-bdbb-5260fd79e3eb', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('08082cf7-b036-48b7-a9cd-681ce549cbe2', '90f2df23-5ce4-4512-a4ec-692c49049b2d', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('087ab3ca-c3d3-4ee3-868f-64dc8297a450', '986e39f5-f0e5-4fe8-bbeb-f972c246dccc', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.239994+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('092dae06-f4a7-4b24-9357-1501b3562b21', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('0ab63d39-37f7-4e2b-b9b9-b59998ee9bda', '19bfc75f-6ab4-4da2-98ef-2932e3f670aa', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.239995+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('0d2bf28a-820f-4ac6-afc1-920f8c1d8f1f', '2b76d676-ff89-4e98-ad55-0e3fa7f9d67a', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240008+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('0e868559-5bd2-4ef6-9616-77c0641f9bc9', '8ed86d17-ceba-444a-a58c-c3d8186874ae', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240015+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('10eb0e74-ffdd-48d7-b7bc-45b1aa248f4a', '76f18e92-8680-47cd-a3da-a854b859be4e', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('1355eccd-371c-4463-83d6-9c80ff2337bd', '9e96af07-248e-4e78-acf2-9066580b4578', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240012+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('14d89652-d53c-4ffa-ba39-b54288a9891d', '0bae8da2-cec8-4c3b-abe3-7b20ecab6d59', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('16c4107f-3773-4091-9ac4-6a92f8e252b2', '4d7038a5-eb50-4011-b9b7-a44bda4b14fe', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('16f90245-9405-44bd-9248-5596adbd3ca6', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.239991+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('222efc7b-5f21-4ae0-8c94-2fc50c4e25da', 'acf2f3a8-8adb-422d-b093-730ee812b18b', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240014+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('27732a8b-662c-4ff8-af78-44cfdf4f3ac2', '76f18e92-8680-47cd-a3da-a854b859be4e', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('2b3d602f-69d7-4a7b-920d-646d05fc4aaa', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.24001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('2be11ffd-846d-4ffb-8e82-ed819668e9c8', 'e2212b1b-57ff-4a23-bd6e-54f91ee70c7f', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240015+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('2e3bc121-1aa2-491d-8e57-44fa219334fc', '14dc34aa-3148-4960-a417-2467d674f1ab', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('310d3d06-7441-4750-bae6-3264b23585f1', '2d16c883-906d-4a76-a706-706a5137a472', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('34831e36-0098-42ab-b9fb-875bf8b5bd0b', '2f7e7722-c13b-47d9-bdbb-5260fd79e3eb', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('3cff2dd6-ae8b-4d51-8631-e2dc034b4eb7', '2d16c883-906d-4a76-a706-706a5137a472', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('3ec5aea1-93e4-44ab-b221-074f7f02119e', '650520ae-7e6f-4561-8eda-8a026589a34e', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('43897760-917e-4f90-9f24-6790cfe8a337', '087c47f9-a01b-4576-9536-a539634da09f', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240013+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('43c19fa0-2b84-4086-8af3-46e79e7d6899', '2b76d676-ff89-4e98-ad55-0e3fa7f9d67a', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240008+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('45ca35fc-5860-45b9-b6ca-aeb3a4fe3409', '0fe79246-7ac4-4e8f-9dcd-07e2fbebea7f', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240008+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('48106ef1-53ce-445b-b6a8-5dc642292421', 'f5526b84-2881-4855-b804-1d61e6518e7f', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('4889ea79-49a3-4d40-bf64-52998e17b5da', '087c47f9-a01b-4576-9536-a539634da09f', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240013+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('4a15214d-adbd-45fc-be08-a8131d5742a7', 'ba6b9475-7f1f-4685-b8d0-f21c7425acd6', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240016+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('4ae46f6b-a338-4191-8861-bb1563551607', '265d4798-1ca5-41ff-a773-5e535ca2ed5d', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240004+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('53c15bb2-a037-4191-b13d-e73dc09c3e7e', '265d4798-1ca5-41ff-a773-5e535ca2ed5d', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240004+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('53c28120-22d1-4842-9e87-4ec5d233fca6', '0fe79246-7ac4-4e8f-9dcd-07e2fbebea7f', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240008+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('56f00d93-1fbc-4af0-9655-5f2e89b3facb', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('575e9591-bb41-44f0-ae68-dc9b736ae0a4', '2f7e7722-c13b-47d9-bdbb-5260fd79e3eb', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.24+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('57bf7132-49ae-40e1-90ed-d402fe973ce3', 'bf800ff7-ec76-477c-8bea-b8ba4c5c98c6', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('58152625-61f8-4aa2-8f16-85265439fbfe', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.24001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('59b1c1dd-eed3-460e-90c6-a58788ca3f9a', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('59bc9892-1fc4-4913-bb54-926c26a55e80', '6a064efe-a7c6-4075-818c-84e38b8b619e', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240004+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('5b4a35e2-93d0-4afa-a295-1eb59a399423', 'f4063338-aeff-4820-bf33-713f205b7697', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240012+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('5bed25b5-0404-4abd-9624-dab9cc91cd5d', 'ce08869c-e8df-43b3-b35f-21d94e8030d4', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240013+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('5ee401c5-d0e9-472f-ac37-4e336cae6fa8', '5056b759-ec43-4506-9c5c-a937f059bad3', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240016+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('5efb38aa-3611-4985-8ff7-45c77ce2d2ec', 'bc75cc2e-a144-4748-b9e9-265863c210e0', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('5fa3b4d6-71b4-4c4c-be51-8ba28d1cae81', '986e39f5-f0e5-4fe8-bbeb-f972c246dccc', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.239994+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('60021b75-0d71-4094-a7b2-a8e3a6dfb829', '5f972602-1b9f-4f16-8c71-6fd41aa0e6a2', 'Privilege', 2026, 12.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('61201740-29ef-42fb-8846-ae6e82f3ea3b', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.23999+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('63fe54ae-9539-4408-8c3b-019144926a8c', '986e39f5-f0e5-4fe8-bbeb-f972c246dccc', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.239994+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('65775331-f2db-471d-9e17-e742c1b03eb3', 'f5526b84-2881-4855-b804-1d61e6518e7f', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('6b039321-8fb2-46ba-88fa-20ba94ccb880', 'ce08869c-e8df-43b3-b35f-21d94e8030d4', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240013+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('6b895e18-82bb-46b1-9cde-ff296d61d6d1', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.239857+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('6de199b9-1427-4129-b251-638fb1cc9045', '5f972602-1b9f-4f16-8c71-6fd41aa0e6a2', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('6dfa96f1-362c-4409-985d-5a69ef2c6683', '90f2df23-5ce4-4512-a4ec-692c49049b2d', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240003+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('6e8f73e9-d26f-4026-89d8-2c29c75b528f', '650520ae-7e6f-4561-8eda-8a026589a34e', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7313565e-35ca-4f35-a8d7-e69be77c1c56', '2b76d676-ff89-4e98-ad55-0e3fa7f9d67a', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.24001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('74e880a5-cde3-4f14-8cc6-2901aabb63ab', '4d7038a5-eb50-4011-b9b7-a44bda4b14fe', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7603167e-d225-4f13-b17f-96598c79616f', '1fd6e05f-e6ab-4a02-9b81-7dea74282946', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('76e7a228-52bd-41f6-bd44-8a49038113f8', '4d7038a5-eb50-4011-b9b7-a44bda4b14fe', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7acbc001-df92-4ac2-833f-a312964c6717', '2d16c883-906d-4a76-a706-706a5137a472', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240001+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7b5317d5-5420-4e26-bbb7-7b6d9bf40f71', 'b0158c15-0b02-4d41-964d-4b1a204d6d0f', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7b9839ea-88fa-4cb1-b9ac-f53c8d95c00b', '265d4798-1ca5-41ff-a773-5e535ca2ed5d', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240004+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7cad5f5c-a628-4d07-ba48-3c1821b326c0', 'bf800ff7-ec76-477c-8bea-b8ba4c5c98c6', 'Privilege', 2026, 12.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('7df1141a-537b-41dc-add6-da00f85ca0d0', 'bc75cc2e-a144-4748-b9e9-265863c210e0', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('831ba8dd-8229-4a4f-94f3-489ebb61388b', '76f18e92-8680-47cd-a3da-a854b859be4e', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('8a5c968e-60fa-4a6a-b030-e4c18799f52a', 'f7465de0-b3f0-46c0-84ca-7ef27921fead', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.239995+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('8f458ca5-77bf-466b-a90c-6cd808f68177', '6a064efe-a7c6-4075-818c-84e38b8b619e', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240004+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('90f43e52-fb87-4679-88f7-a73b73b48185', '650520ae-7e6f-4561-8eda-8a026589a34e', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('9164198b-ffe5-4313-8c7e-e1fdf2e78bb1', 'f4063338-aeff-4820-bf33-713f205b7697', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240012+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('922b9a62-fc75-450a-a026-00aac7278d4b', '25fa438a-2ed7-428a-ba6b-ccd4f3d7409e', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('95399ce3-ecb7-4f52-a813-6fd709449040', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('99416fb6-127d-4f73-80c7-1d33ae4247ff', '14dc34aa-3148-4960-a417-2467d674f1ab', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('9b7a312d-bbcc-47e2-84b0-aa13dbcf4642', '5f972602-1b9f-4f16-8c71-6fd41aa0e6a2', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('a39a84a8-7d98-4445-a0a6-dd3646d72838', 'f7465de0-b3f0-46c0-84ca-7ef27921fead', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.239995+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('a7f7f7a9-cdac-4654-b262-62cc608d3077', '0fe79246-7ac4-4e8f-9dcd-07e2fbebea7f', 'Privilege', 2026, 12.0, 0.0, 0.0, '2026-05-18 02:08:46.240008+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('af2278e2-3a13-490c-9dd2-6a1e202953f3', '0bae8da2-cec8-4c3b-abe3-7b20ecab6d59', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('b0c14df6-6bae-4fb1-9f4e-fa58859655c0', '5056b759-ec43-4506-9c5c-a937f059bad3', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240016+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('b31413cd-baca-47ce-828b-7a19e221a35e', '5056b759-ec43-4506-9c5c-a937f059bad3', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('b47b5fbf-46ca-4bf7-b5df-020764cf5241', '14dc34aa-3148-4960-a417-2467d674f1ab', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('bb71cd96-3c3d-4e9d-b300-a3558c9790e4', '76c5f71f-c935-405b-bde4-3047edb6c646', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240003+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('bc00ffe1-1130-4533-929d-ccf5dbc82abe', '0bae8da2-cec8-4c3b-abe3-7b20ecab6d59', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240006+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c297ae44-4dba-447a-9454-703e48868d6d', '76c5f71f-c935-405b-bde4-3047edb6c646', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240003+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c45edb94-4830-4418-956d-3ab4083108cd', '8ed86d17-ceba-444a-a58c-c3d8186874ae', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240014+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c6effd32-7854-490e-81f6-698d902185d1', 'f7465de0-b3f0-46c0-84ca-7ef27921fead', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.239995+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c731b53f-f51d-4beb-8758-4e8685458c32', 'acf2f3a8-8adb-422d-b093-730ee812b18b', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240014+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c7909aa8-1db1-47c6-8a17-c63897c7ddae', '3d7ddbff-d595-4f9c-848e-5ca8bba0a593', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c951ea24-fab2-40da-ac97-53793c46b111', '9e96af07-248e-4e78-acf2-9066580b4578', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240012+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('c9b7b298-b1da-4c52-9f7c-e982dd7bab9c', 'acf2f3a8-8adb-422d-b093-730ee812b18b', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240014+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('cf06c43a-6f7a-4493-bd43-8af796a695fa', 'ba6b9475-7f1f-4685-b8d0-f21c7425acd6', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240016+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d0cc20b4-8d4d-4d56-91dd-e40e99baaba3', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.239991+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d1e9983c-57b6-4b40-ae47-185f9b0e90f6', '087c47f9-a01b-4576-9536-a539634da09f', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240013+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d2ebacd7-1f3d-4baa-88e6-dab595ff0b13', '9e96af07-248e-4e78-acf2-9066580b4578', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240012+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d51b25da-6d20-4b70-a2aa-6a254273ce82', 'ce08869c-e8df-43b3-b35f-21d94e8030d4', 'Privilege', 2026, 12.0, 0.0, 0.0, '2026-05-18 02:08:46.240013+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d523605b-09cd-49d8-b006-d1c797b3e434', '76c5f71f-c935-405b-bde4-3047edb6c646', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240003+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d9263e67-d328-4017-8e39-8228cc3b3b8f', 'e2212b1b-57ff-4a23-bd6e-54f91ee70c7f', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240016+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('d92e0848-f9c1-4af5-8737-e450c2e66f27', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.239987+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('de49f55d-51e6-4d7b-94c8-c042f1c30efa', '90f2df23-5ce4-4512-a4ec-692c49049b2d', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240003+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('e337cda7-dd3d-4652-b468-93fbbe6210a0', 'ba6b9475-7f1f-4685-b8d0-f21c7425acd6', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240016+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('e6ffd091-a6b7-41a1-93b1-f6e166c64c6e', '3d7ddbff-d595-4f9c-848e-5ca8bba0a593', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240005+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('e98d149c-71a0-4a70-848f-bc5adfad3196', '8ed86d17-ceba-444a-a58c-c3d8186874ae', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.240015+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('eaecb8aa-f975-4830-be76-29f2277e8e11', 'f5526b84-2881-4855-b804-1d61e6518e7f', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240007+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('efdfb99f-b31b-49c4-b83a-0c5ba0d66345', '19bfc75f-6ab4-4da2-98ef-2932e3f670aa', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.24+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('f3730bf2-01d8-4243-95b9-c1a4357e3fcf', 'a3efdb78-fc57-422a-a45d-0fa961ffa538', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('f56b6903-049a-4bb8-806e-e7fb31a54633', 'e2212b1b-57ff-4a23-bd6e-54f91ee70c7f', 'Privilege', 2026, 24.0, 0.0, 0.0, '2026-05-18 02:08:46.240015+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('f7a286a7-b9c1-4f70-bdf6-281bbd05cc2e', 'bc75cc2e-a144-4748-b9e9-265863c210e0', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240011+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('f80857a2-f559-4c9f-9235-5b450812a835', '19bfc75f-6ab4-4da2-98ef-2932e3f670aa', 'Compensation', 2026, 0.0, 0.0, 0.0, '2026-05-18 02:08:46.24+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('fb012de6-2108-4cd6-ab02-07b960913269', '6a064efe-a7c6-4075-818c-84e38b8b619e', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240004+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('fb06009f-3b00-4dcb-9b0c-38adb9eda6bb', 'b0158c15-0b02-4d41-964d-4b1a204d6d0f', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240017+05:30', NULL);
INSERT INTO public.leave_balances VALUES ('fe93b736-fabd-4230-93f6-16f0ff77428e', 'bf800ff7-ec76-477c-8bea-b8ba4c5c98c6', 'Optional', 2026, 3.0, 0.0, 0.0, '2026-05-18 02:08:46.240002+05:30', NULL);

-- Data for Name: leave_config_applicable_statuses; Type: TABLE DATA

INSERT INTO public.leave_config_applicable_statuses VALUES ('137c728a-8668-4bfc-a730-72419a3036b2', '3345d36f-e456-43ef-89e8-14bcd8e54f32', 'Active');
INSERT INTO public.leave_config_applicable_statuses VALUES ('3099e754-f418-4a7c-9503-7c4f251eab61', '7bcfe7ea-a81f-4928-976a-abc28bb97e8f', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('374ff98c-8f29-427a-a3d0-6172dd64e912', '0c36dd6f-7c44-404f-9eda-d5cf09834ef2', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('389a7f95-bb9f-4816-9591-dfde711bcfc4', '7bcfe7ea-a81f-4928-976a-abc28bb97e8f', 'Probation');
INSERT INTO public.leave_config_applicable_statuses VALUES ('3c8c5b54-d4ac-4222-98f1-82ccc529e3e1', '3345d36f-e456-43ef-89e8-14bcd8e54f32', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('41ecc607-b218-460b-9ead-1664b7614f3e', 'dbb1c800-8282-44b4-a3f8-8be9d7aee9c5', 'Probation');
INSERT INTO public.leave_config_applicable_statuses VALUES ('59352654-1d1f-4fbf-b0b2-15533e2326ec', '7bcfe7ea-a81f-4928-976a-abc28bb97e8f', 'Active');
INSERT INTO public.leave_config_applicable_statuses VALUES ('67429526-2f5d-4e7e-b69c-2dcd2176c8db', 'dbb1c800-8282-44b4-a3f8-8be9d7aee9c5', 'Active');
INSERT INTO public.leave_config_applicable_statuses VALUES ('854a3fc0-1e14-4289-9964-e953b98d9e22', 'a43d8eba-85d0-48d3-bda6-d30fa395da25', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('8e0d7aac-deb9-4c6d-91e3-7eafd6902e70', '8fe47826-430b-44b6-b3f2-ad5c71562dc7', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('9316300f-81d8-4235-bb46-0cbfa28a99ca', 'a43d8eba-85d0-48d3-bda6-d30fa395da25', 'Probation');
INSERT INTO public.leave_config_applicable_statuses VALUES ('ae03285e-f276-44e8-a5dd-b51655dba930', '8fe47826-430b-44b6-b3f2-ad5c71562dc7', 'Active');
INSERT INTO public.leave_config_applicable_statuses VALUES ('be48895a-391b-4712-b39a-4ccffd736074', '64d7ae17-2c65-4da9-9665-40407f026eee', 'Active');
INSERT INTO public.leave_config_applicable_statuses VALUES ('c73faaa0-c48a-466a-83ed-da3653c8e3c0', '3345d36f-e456-43ef-89e8-14bcd8e54f32', 'Probation');
INSERT INTO public.leave_config_applicable_statuses VALUES ('d061fbe4-1631-4f9b-8eda-3a1c877fc1a1', 'dbb1c800-8282-44b4-a3f8-8be9d7aee9c5', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('d23ef09f-2b80-476c-8c9d-bf7a44d8533c', '64d7ae17-2c65-4da9-9665-40407f026eee', 'Permanent');
INSERT INTO public.leave_config_applicable_statuses VALUES ('fc56031d-17a1-4791-b482-eb007c9a21dd', 'a43d8eba-85d0-48d3-bda6-d30fa395da25', 'Active');
INSERT INTO public.leave_config_applicable_statuses VALUES ('fd01fbb7-a3fb-414b-a5da-87a8e7d017be', '0c36dd6f-7c44-404f-9eda-d5cf09834ef2', 'Active');

-- Data for Name: leave_configurations; Type: TABLE DATA

INSERT INTO public.leave_configurations VALUES ('0c36dd6f-7c44-404f-9eda-d5cf09834ef2', 'Compensation', 12, 0, 0, true, NULL, '2026-05-18 02:08:45.428979+05:30', NULL);
INSERT INTO public.leave_configurations VALUES ('3345d36f-e456-43ef-89e8-14bcd8e54f32', 'Privilege', 24, 5, 0, true, NULL, '2026-05-18 02:08:45.428843+05:30', NULL);
INSERT INTO public.leave_configurations VALUES ('64d7ae17-2c65-4da9-9665-40407f026eee', 'Maternity', 180, 0, 80, true, NULL, '2026-05-18 02:08:45.428977+05:30', NULL);
INSERT INTO public.leave_configurations VALUES ('7bcfe7ea-a81f-4928-976a-abc28bb97e8f', 'Bereavement', 5, 0, 0, true, NULL, '2026-05-18 02:08:45.428978+05:30', NULL);
INSERT INTO public.leave_configurations VALUES ('8fe47826-430b-44b6-b3f2-ad5c71562dc7', 'Paternity', 5, 0, 180, true, NULL, '2026-05-18 02:08:45.428977+05:30', NULL);
INSERT INTO public.leave_configurations VALUES ('a43d8eba-85d0-48d3-bda6-d30fa395da25', 'LossOfPay', 365, 0, 0, true, NULL, '2026-05-18 02:08:45.428979+05:30', NULL);
INSERT INTO public.leave_configurations VALUES ('dbb1c800-8282-44b4-a3f8-8be9d7aee9c5', 'Optional', 3, 0, 0, true, NULL, '2026-05-18 02:08:45.428972+05:30', NULL);

-- Data for Name: leave_request_copied_to; Type: TABLE DATA

-- Data for Name: leave_requests; Type: TABLE DATA

INSERT INTO public.leave_requests VALUES ('9c86f408-98b6-433f-9ef8-13d02afa8cff', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'Privilege', '2026-06-01', '2026-06-03', 3.0, 'Test leave from wiring', 'Pending', NULL, NULL, NULL, NULL, NULL, '2026-05-18 11:01:02.032006+05:30', NULL);
INSERT INTO public.leave_requests VALUES ('539b1c29-a2eb-4cae-8cf7-6af784eb217c', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Privilege', '2099-01-10', '2099-01-11', 2.0, 'smoke test', 'Cancelled', NULL, NULL, NULL, NULL, NULL, '2026-05-25 04:26:11.194581+05:30', '2026-05-25 04:26:11.252413+05:30');

-- Data for Name: notification_preferences; Type: TABLE DATA

-- Data for Name: notifications; Type: TABLE DATA

-- Data for Name: refresh_tokens; Type: TABLE DATA

INSERT INTO public.refresh_tokens VALUES ('eeb6761d-b21d-4899-864f-575c86afee35', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'KHYMUWp7Fo2BoAspXh3E+qus33rG9HZU/YxKl7J4iNvd7spp/SQ2GR+27IzbkZCGAVZDjFq+ZtW+z6QWYwagrg==', '2026-05-25 02:09:33.949132+05:30', '2026-05-18 02:09:33.94908+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('72769df5-2082-4978-aae9-d30e4ec9a135', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'D2gr23HzWDIczVSQFCc+3dS/O1mXiwIwdAP+ETx3M4tT9GlJ0HATzSeXWczprF8Drs0OjFC+k+/1l3Hj8u+x9w==', '2026-05-25 02:19:45.903142+05:30', '2026-05-18 02:19:45.903132+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('94174f6f-f9e8-4ea9-9f1c-6526005590e9', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Q6uUPLDnT7GMxIJkX7qpnwYcxHWK3+HMH4v0axBh5xc8v/X8BwZw4+xLHVI85XaBig9xtOuEsWQV1svMeIvidA==', '2026-05-25 02:20:11.191454+05:30', '2026-05-18 02:20:11.191444+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('152c31e2-08c6-414e-9416-f13e6eb81a57', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'P7aPnhJlNVJivISebANfQDY3L5huhZ3kK2DeermyVQWPeNfiUu/XKXnqFdVe9HIV5G2VatujTIpm4pH0sZ9zuA==', '2026-05-25 10:42:18.224254+05:30', '2026-05-18 10:42:18.224237+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('a418cdec-d175-41c1-ab61-f4ba716d4b0b', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'UWy7RWQ+UY0S8Q4wlJ7Yt3KcMpzXcMw+gykE8spzm3aX0M9xDB7Kjvftq7KeQzbdU0EwteWKDl9BE/hJSsemjA==', '2026-05-25 10:42:30.99324+05:30', '2026-05-18 10:42:30.993162+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('8feb9989-1a06-4533-834b-fa2c017d481b', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'kykO/j0WzKLccdfiqTdiYeWwebC84I2mI2UWlIift2Pbd1bw38G9trq4ThCGkvpcShXy47AhG8Y3PVnCtM+DZA==', '2026-05-25 10:42:33.064573+05:30', '2026-05-18 10:42:33.064559+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('b5c5d152-9ced-4b6d-a3f0-04d5c4029cae', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'jzV2uraYpRHpvmVdSkt3mEw8pqsB+DN1rxFH4llvexXs5/aR6gtqEMMTyFCYpxzeYJ+tJDUbHONg8pKlEvTjXQ==', '2026-05-25 10:42:40.428333+05:30', '2026-05-18 10:42:40.428319+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('10f64dc5-0490-4bc6-ae9a-08ec8140c254', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'tqLtU6xxtgz4wCTXLGAuO9AJFuWjaQKMcPLI9XjoATm33oCJ8gHjJiCovaSh7GP/WMHt7OEbq2AbeiteqGolWQ==', '2026-05-25 10:42:47.259044+05:30', '2026-05-18 10:42:47.259026+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('07cac7bd-c920-4843-aeb1-e59403ff3a9d', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'N0VxxDH8RnV8Vh5PrqhChaXWHhdELM0SOlBqQmR9lZbmjIT7qJKYNnFvLRXWgttLAwmc502KOA/fYS59tGrOTg==', '2026-05-25 10:42:50.163345+05:30', '2026-05-18 10:42:50.163334+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('b92047ec-6b16-412a-8c75-3f8368a90ec9', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Y8N1s7/a2CxGEhglNTgqY7MKs7pt4R7JyJbrfk5QUW9Q3L8QsQZZeziUv97JQS3w37H5+b44TQZIIK/2gFF9TA==', '2026-05-25 10:42:59.973889+05:30', '2026-05-18 10:42:59.973879+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('1e6646db-90e3-49cb-ad20-28f2589bcd31', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'F0UeLFLvWOmzevemZoox41O2nGcgLs3kWuyt1IgTfkMgjizEtUDTs9OBfXHUdplH3tqpWS+gI4OdDoX6Q8LMmA==', '2026-05-25 10:43:03.627381+05:30', '2026-05-18 10:43:03.627369+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('e9ab56c0-a769-49b7-b23f-eb6c3a2101db', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Ock3g4YU6EvrqjlCHeMnDCa5s5YsXTLoaCjfygeyY1vnVwWOjS/CK4S1rpD71QLxbV/5jSuqrRNcqOj+M2Hr8g==', '2026-05-25 10:43:22.982961+05:30', '2026-05-18 10:43:22.982949+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('fa799332-ab23-4f0e-9620-0dc7fbceed9a', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'D2kxgPS2TmUUOc2zPpDMrO+PLYrEYmiSURBAxYFHZee1fO7av9AbLFybc/yDs3jvpYC6KkLX1J9x6gtuFr7v3A==', '2026-05-25 10:43:23.376402+05:30', '2026-05-18 10:43:23.376389+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('562fa009-9f34-4af1-9374-2288acf641cb', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'bdRzFpC5STxW1/Auhl2NriY68GMoZ34HzUfbajoeMdQSWR+dXgbV6b7uNnJkkx8izraVhGgpABOKJryVTe60zA==', '2026-05-25 10:43:24.96431+05:30', '2026-05-18 10:43:24.964301+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('f117bc96-803f-460d-a58a-b85713b3527e', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'X6Aw1opMh/bOnjvT1mOGBMi70H0Vr295xmiQeEQ1ko4KpyETm0dCXCs6JEGLIkTsb1SFV2+q1YJ6Uqvu3025WA==', '2026-05-25 10:43:27.369908+05:30', '2026-05-18 10:43:27.3699+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('c9fdaf73-0823-414f-9961-266969dd624a', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '/NU32CpxQfZQpYJJTXnbWxThhGVmt82opWbfSFQrcDE8whP57fVBXzul3qQ3U9b153xMDW8Y2Z4i8dszhXNQQQ==', '2026-05-25 10:43:30.547788+05:30', '2026-05-18 10:43:30.547773+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('36a7728c-2d06-40c9-900a-e0d52cfcc90e', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'AbL1Tqbb6dRXr+xVvzEh5z11Tn49hW6lrObn1hQHY0uAs8GeUcestk2Rv04hB8HXVlVVyz0NObu8/CMiZX5zKA==', '2026-05-25 10:47:09.744737+05:30', '2026-05-18 10:47:09.744724+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('5879740d-eb42-46ee-b383-567008a42dd3', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'WaS7z8AXw57qvBf5Ar2JPKbQR6llg9GYpaMcMsac0DaQ9CLhWMhvemx7gUq1v4+f9nF3z6V2PnQixukgKYcuHA==', '2026-05-25 10:51:22.126752+05:30', '2026-05-18 10:51:22.126744+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('25f89f03-be42-4db4-b5f0-bf6fd33e9167', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'EqUPYlPqa6iGk1vDi6wb2gamkQX17C7RidNM4WfxL/J2/VrwanHQireX9Un/JD0c9GTOA90419GQDfu7Mh0Rdg==', '2026-05-25 10:51:22.472953+05:30', '2026-05-18 10:51:22.472945+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('079844cb-8704-43f6-853e-1767206e6803', '6f12b352-afc8-4579-8c91-451ed77cecf8', '1QoKshEPVkbuPThAVdHdFxrCyAt432V1Mchvyxu88+JI2rnSmiJFX3AaaVQ9R3nQG1mAv/BY9jQSfzVwG+lX8w==', '2026-05-25 11:01:01.848457+05:30', '2026-05-18 11:01:01.848443+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('9d6e30e3-810d-4ee9-b89c-d14a9235762e', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'qz5m3CLcZwaijTZyNWQeqgbWtS51vJyhxltLdUybbwLrmohKiW4QiGbNQMZ0F80GqlkLVJrBxX3B+KC+ozH+yg==', '2026-05-25 11:03:50.955673+05:30', '2026-05-18 11:03:50.955582+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('928e03dc-19e8-4d62-b193-927fae7feb07', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'MDBxTAxHlJblebvalr7z9sSf8HPlYGIwGNdvyRME2VXlfSpLfdawy9RwJF5g5ykFSa4E/BJaq8o77XbemOF6UA==', '2026-05-25 11:19:10.466136+05:30', '2026-05-18 11:19:10.46606+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('453a08c5-a71d-433f-ab0b-e95d9d764eb0', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '3H85Yepp/8L1UBQKkSwgMdySJeo+W5kLhk4CdBpvSZ50N5mSIJXO7fePbigFoziev++7/VgRWvwPXOQRt/oX8g==', '2026-05-25 11:21:01.214502+05:30', '2026-05-18 11:21:01.214425+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('13ba8c52-8db6-46b6-8dc9-09b0e43f8224', '6f12b352-afc8-4579-8c91-451ed77cecf8', 'AQa0vhwj/jPcQjYjKjfkSIdKZWFb/2gtvg8LZqG979uP57/Xkehs1xB/hY2neGBKUVwmcF53c5DmL1XXnhC6TA==', '2026-05-25 11:21:27.525969+05:30', '2026-05-18 11:21:27.525954+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('69219bfe-5df9-47cf-9dac-070bd66b05f7', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', '3IaTQ8FZdFviW6YmGQTcHJ84UJ+ls0zQ5zHGakWtsI4BT5jVbjKKqV/33B3zpTccFf8Dktw4QeEQwAztTz+J3Q==', '2026-05-25 11:25:36.99001+05:30', '2026-05-18 11:25:36.99+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('497c2729-dc5e-4f39-a71b-bd511b2edde3', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'DtUzu/BdIRv7D2C1KRbI1WJebsVynkD2DMvTZU33QhNnnSyDMxfUzn4fvj8SD8iggq6iyw8b0ZGFtizOke813w==', '2026-05-25 11:27:06.747833+05:30', '2026-05-18 11:27:06.747731+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('bb1ff340-95a9-400b-9f76-cff449233485', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'K3fysGdtfEqxzd68/If9hMezka3ZpzcarW8lRJtjYJ6r85VEchOVU32EfI+c9b9au6ySmx857M1ZMwlSMy9xsA==', '2026-05-25 11:31:21.048278+05:30', '2026-05-18 11:31:21.048262+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('be32ff87-4b67-447b-a5d6-6795e658d791', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'WBthOiIueFCLchVWp/YlqcJChGZu1kfna4Wgp9LJYLW3Pq7Ecaa7QdGF/5LYZGXd+MugU3Oz7cuVNP2Aa1NgXg==', '2026-05-25 11:31:48.404122+05:30', '2026-05-18 11:31:48.404105+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('d5d64602-0ba4-49bb-bf3e-b720fbbb739d', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Jua+zqwdFnYngx3UzLdQp2OSW7nkboFr5CT18zaB5rOxCi2MiChrCPchq3yVFIuxeoOf8MvzdjDgBovNlX41xw==', '2026-05-25 11:35:30.56856+05:30', '2026-05-18 11:35:30.56855+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('c60aabc8-4824-4a39-b0da-b89f993caccb', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'Df7IRSQAaOlH18p26/AINVrkbK2VokQWJh2fX2afWhqT/wF2KWkuUpLmUNzNeg2MGpUPzPSnvr3F1MuC77dzcQ==', '2026-06-01 04:23:23.083066+05:30', '2026-05-25 04:23:23.082996+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('34658cab-cdac-4edf-a2ef-2f5eb516e3f6', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'MOU1L9TR/YnH3I3YXIUuEflU7fa8LRBWkSXNcAxJY7yz3j2+RHSvalcKWLKwWueRQHzMxj6nb+gG3Lbl7IJyPw==', '2026-06-01 04:26:09.840352+05:30', '2026-05-25 04:26:09.840339+05:30', NULL, NULL);
INSERT INTO public.refresh_tokens VALUES ('2742c6b3-2938-4d40-b147-266f66ce84f8', 'eeaa9584-8ffd-4296-9d96-8a5f88941c13', 'cybbBMjWqotk5lY2yqMzlSVmIkyqnDyiRsrZuO0I2db4y4mzli1wBOY8nGMQ5xZdNuMjGLF0XeaIidfwGNZ++A==', '2026-06-01 04:26:22.119566+05:30', '2026-05-25 04:26:22.119557+05:30', NULL, NULL);

-- Data for Name: shift_applicable_groups; Type: TABLE DATA

INSERT INTO public.shift_applicable_groups VALUES ('1ba3bbef-d4ee-4b05-8d88-d410ec0d5a86', 'b7f7297a-f7a8-43d9-af47-38a5ed5c1792', 'Tech');
INSERT INTO public.shift_applicable_groups VALUES ('602c2cc1-d817-48cc-8ac2-d6539216c6a2', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Finance');
INSERT INTO public.shift_applicable_groups VALUES ('62cee071-6e0d-4cb4-8884-f00f16e139c5', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Quality');
INSERT INTO public.shift_applicable_groups VALUES ('99d1c2aa-30ca-47b3-beb9-d74fa197defc', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Tech');
INSERT INTO public.shift_applicable_groups VALUES ('a7f9b0a3-e04d-400f-87d4-6b1f2495e114', '6783679b-00bb-40d8-8307-ef8cabd7bf2b', 'Tech');
INSERT INTO public.shift_applicable_groups VALUES ('d2115a63-24c1-4c84-b3d5-09a0dcc1c5ca', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Operations');
INSERT INTO public.shift_applicable_groups VALUES ('f59750a1-83d2-4b80-a128-c4ddf8733750', '6783679b-00bb-40d8-8307-ef8cabd7bf2b', 'Quality');

-- Data for Name: shift_applicable_statuses; Type: TABLE DATA

INSERT INTO public.shift_applicable_statuses VALUES ('45231032-cca8-4569-8dc9-f185340bea05', 'b7f7297a-f7a8-43d9-af47-38a5ed5c1792', 'Permanent');
INSERT INTO public.shift_applicable_statuses VALUES ('4ea96859-2a1a-4ce5-973b-0a8672c6ceae', '6783679b-00bb-40d8-8307-ef8cabd7bf2b', 'Permanent');
INSERT INTO public.shift_applicable_statuses VALUES ('7abe3ccf-07d6-4268-bb3e-b78bc36f00a4', '6783679b-00bb-40d8-8307-ef8cabd7bf2b', 'Active');
INSERT INTO public.shift_applicable_statuses VALUES ('b6e684fc-843e-4cb6-bb7e-ac742d9fc394', 'b7f7297a-f7a8-43d9-af47-38a5ed5c1792', 'Active');
INSERT INTO public.shift_applicable_statuses VALUES ('d30c321b-ca1b-494d-b047-5860a8bc6e4d', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Permanent');
INSERT INTO public.shift_applicable_statuses VALUES ('d627cfb7-f736-4924-bbd6-89ad7a149ea3', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Active');
INSERT INTO public.shift_applicable_statuses VALUES ('ef23fc74-f2fa-4241-a499-20abb49a4fc6', '72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'Probation');

-- Data for Name: shifts; Type: TABLE DATA

INSERT INTO public.shifts VALUES ('6783679b-00bb-40d8-8307-ef8cabd7bf2b', 'Evening', '14:00:00', '23:00:00', 60, 'IST', false, '2026-05-18 02:08:45.193792+05:30', NULL);
INSERT INTO public.shifts VALUES ('72e3ae62-46f2-4cde-875c-90f8ca4019e4', 'General', '09:00:00', '18:00:00', 60, 'IST', false, '2026-05-18 02:08:45.193564+05:30', NULL);
INSERT INTO public.shifts VALUES ('b7f7297a-f7a8-43d9-af47-38a5ed5c1792', 'Night', '22:00:00', '07:00:00', 60, 'IST', true, '2026-05-18 02:08:45.193793+05:30', NULL);

-- Name: __EFMigrationsHistory PK___EFMigrationsHistory; Type: CONSTRAINT

ALTER TABLE ONLY public."__EFMigrationsHistory"
    ADD CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId");

-- Name: attendance_daily PK_attendance_daily; Type: CONSTRAINT

ALTER TABLE ONLY public.attendance_daily
    ADD CONSTRAINT "PK_attendance_daily" PRIMARY KEY (id);

-- Name: attendance_entries PK_attendance_entries; Type: CONSTRAINT

ALTER TABLE ONLY public.attendance_entries
    ADD CONSTRAINT "PK_attendance_entries" PRIMARY KEY (id);

-- Name: audit_logs PK_audit_logs; Type: CONSTRAINT

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT "PK_audit_logs" PRIMARY KEY (id);

-- Name: employees PK_employees; Type: CONSTRAINT

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "PK_employees" PRIMARY KEY (id);

-- Name: holiday_applicable_groups PK_holiday_applicable_groups; Type: CONSTRAINT

ALTER TABLE ONLY public.holiday_applicable_groups
    ADD CONSTRAINT "PK_holiday_applicable_groups" PRIMARY KEY (id);

-- Name: holiday_applicable_offices PK_holiday_applicable_offices; Type: CONSTRAINT

ALTER TABLE ONLY public.holiday_applicable_offices
    ADD CONSTRAINT "PK_holiday_applicable_offices" PRIMARY KEY (id);

-- Name: holidays PK_holidays; Type: CONSTRAINT

ALTER TABLE ONLY public.holidays
    ADD CONSTRAINT "PK_holidays" PRIMARY KEY (id);

-- Name: leave_balances PK_leave_balances; Type: CONSTRAINT

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT "PK_leave_balances" PRIMARY KEY (id);

-- Name: leave_config_applicable_statuses PK_leave_config_applicable_statuses; Type: CONSTRAINT

ALTER TABLE ONLY public.leave_config_applicable_statuses
    ADD CONSTRAINT "PK_leave_config_applicable_statuses" PRIMARY KEY (id);

-- Name: leave_configurations PK_leave_configurations; Type: CONSTRAINT

ALTER TABLE ONLY public.leave_configurations
    ADD CONSTRAINT "PK_leave_configurations" PRIMARY KEY (id);

-- Name: leave_request_copied_to PK_leave_request_copied_to; Type: CONSTRAINT

ALTER TABLE ONLY public.leave_request_copied_to
    ADD CONSTRAINT "PK_leave_request_copied_to" PRIMARY KEY (id);

-- Name: leave_requests PK_leave_requests; Type: CONSTRAINT

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT "PK_leave_requests" PRIMARY KEY (id);

-- Name: notification_preferences PK_notification_preferences; Type: CONSTRAINT

ALTER TABLE ONLY public.notification_preferences
    ADD CONSTRAINT "PK_notification_preferences" PRIMARY KEY (id);

-- Name: notifications PK_notifications; Type: CONSTRAINT

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "PK_notifications" PRIMARY KEY (id);

-- Name: refresh_tokens PK_refresh_tokens; Type: CONSTRAINT

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT "PK_refresh_tokens" PRIMARY KEY (id);

-- Name: shift_applicable_groups PK_shift_applicable_groups; Type: CONSTRAINT

ALTER TABLE ONLY public.shift_applicable_groups
    ADD CONSTRAINT "PK_shift_applicable_groups" PRIMARY KEY (id);

-- Name: shift_applicable_statuses PK_shift_applicable_statuses; Type: CONSTRAINT

ALTER TABLE ONLY public.shift_applicable_statuses
    ADD CONSTRAINT "PK_shift_applicable_statuses" PRIMARY KEY (id);

-- Name: shifts PK_shifts; Type: CONSTRAINT

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT "PK_shifts" PRIMARY KEY (id);

-- Name: IX_attendance_daily_date; Type: INDEX

CREATE INDEX "IX_attendance_daily_date" ON public.attendance_daily USING btree (date);

-- Name: IX_attendance_daily_employee_id_date; Type: INDEX

CREATE UNIQUE INDEX "IX_attendance_daily_employee_id_date" ON public.attendance_daily USING btree (employee_id, date);

-- Name: IX_attendance_daily_shift_id; Type: INDEX

CREATE INDEX "IX_attendance_daily_shift_id" ON public.attendance_daily USING btree (shift_id);

-- Name: IX_attendance_entries_created_by_id; Type: INDEX

CREATE INDEX "IX_attendance_entries_created_by_id" ON public.attendance_entries USING btree (created_by_id);

-- Name: IX_attendance_entries_employee_id_date; Type: INDEX

CREATE INDEX "IX_attendance_entries_employee_id_date" ON public.attendance_entries USING btree (employee_id, date);

-- Name: IX_attendance_entries_shift_id; Type: INDEX

CREATE INDEX "IX_attendance_entries_shift_id" ON public.attendance_entries USING btree (shift_id);

-- Name: IX_audit_logs_changed_by_id; Type: INDEX

CREATE INDEX "IX_audit_logs_changed_by_id" ON public.audit_logs USING btree (changed_by_id);

-- Name: IX_audit_logs_created_at; Type: INDEX

CREATE INDEX "IX_audit_logs_created_at" ON public.audit_logs USING btree (created_at DESC);

-- Name: IX_audit_logs_entity_entity_id; Type: INDEX

CREATE INDEX "IX_audit_logs_entity_entity_id" ON public.audit_logs USING btree (entity, entity_id);

-- Name: IX_employees_department; Type: INDEX

CREATE INDEX "IX_employees_department" ON public.employees USING btree (department);

-- Name: IX_employees_email; Type: INDEX

CREATE UNIQUE INDEX "IX_employees_email" ON public.employees USING btree (email);

-- Name: IX_employees_employee_id; Type: INDEX

CREATE UNIQUE INDEX "IX_employees_employee_id" ON public.employees USING btree (employee_id);

-- Name: IX_employees_line_manager_id; Type: INDEX

CREATE INDEX "IX_employees_line_manager_id" ON public.employees USING btree (line_manager_id);

-- Name: IX_employees_reporting_manager_id; Type: INDEX

CREATE INDEX "IX_employees_reporting_manager_id" ON public.employees USING btree (reporting_manager_id);

-- Name: IX_employees_shift_id; Type: INDEX

CREATE INDEX "IX_employees_shift_id" ON public.employees USING btree (shift_id);

-- Name: IX_employees_status; Type: INDEX

CREATE INDEX "IX_employees_status" ON public.employees USING btree (status);

-- Name: IX_employees_team; Type: INDEX

CREATE INDEX "IX_employees_team" ON public.employees USING btree (team);

-- Name: IX_holiday_applicable_groups_holiday_id; Type: INDEX

CREATE INDEX "IX_holiday_applicable_groups_holiday_id" ON public.holiday_applicable_groups USING btree (holiday_id);

-- Name: IX_holiday_applicable_offices_holiday_id; Type: INDEX

CREATE INDEX "IX_holiday_applicable_offices_holiday_id" ON public.holiday_applicable_offices USING btree (holiday_id);

-- Name: IX_holidays_date; Type: INDEX

CREATE INDEX "IX_holidays_date" ON public.holidays USING btree (date);

-- Name: IX_leave_balances_employee_id_leave_type_year; Type: INDEX

CREATE UNIQUE INDEX "IX_leave_balances_employee_id_leave_type_year" ON public.leave_balances USING btree (employee_id, leave_type, year);

-- Name: IX_leave_config_applicable_statuses_leave_configuration_id; Type: INDEX

CREATE INDEX "IX_leave_config_applicable_statuses_leave_configuration_id" ON public.leave_config_applicable_statuses USING btree (leave_configuration_id);

-- Name: IX_leave_configurations_leave_type; Type: INDEX

CREATE UNIQUE INDEX "IX_leave_configurations_leave_type" ON public.leave_configurations USING btree (leave_type);

-- Name: IX_leave_request_copied_to_leave_request_id; Type: INDEX

CREATE INDEX "IX_leave_request_copied_to_leave_request_id" ON public.leave_request_copied_to USING btree (leave_request_id);

-- Name: IX_leave_requests_approved_by_id; Type: INDEX

CREATE INDEX "IX_leave_requests_approved_by_id" ON public.leave_requests USING btree (approved_by_id);

-- Name: IX_leave_requests_employee_id; Type: INDEX

CREATE INDEX "IX_leave_requests_employee_id" ON public.leave_requests USING btree (employee_id);

-- Name: IX_leave_requests_start_date_end_date; Type: INDEX

CREATE INDEX "IX_leave_requests_start_date_end_date" ON public.leave_requests USING btree (start_date, end_date);

-- Name: IX_leave_requests_status; Type: INDEX

CREATE INDEX "IX_leave_requests_status" ON public.leave_requests USING btree (status);

-- Name: IX_notification_preferences_employee_id; Type: INDEX

CREATE UNIQUE INDEX "IX_notification_preferences_employee_id" ON public.notification_preferences USING btree (employee_id);

-- Name: IX_notifications_created_at; Type: INDEX

CREATE INDEX "IX_notifications_created_at" ON public.notifications USING btree (created_at DESC);

-- Name: IX_notifications_user_id_is_read; Type: INDEX

CREATE INDEX "IX_notifications_user_id_is_read" ON public.notifications USING btree (user_id, is_read);

-- Name: IX_refresh_tokens_employee_id; Type: INDEX

CREATE INDEX "IX_refresh_tokens_employee_id" ON public.refresh_tokens USING btree (employee_id);

-- Name: IX_refresh_tokens_replaced_by_id; Type: INDEX

CREATE INDEX "IX_refresh_tokens_replaced_by_id" ON public.refresh_tokens USING btree (replaced_by_id);

-- Name: IX_refresh_tokens_token; Type: INDEX

CREATE INDEX "IX_refresh_tokens_token" ON public.refresh_tokens USING btree (token);

-- Name: IX_shift_applicable_groups_shift_id; Type: INDEX

CREATE INDEX "IX_shift_applicable_groups_shift_id" ON public.shift_applicable_groups USING btree (shift_id);

-- Name: IX_shift_applicable_statuses_shift_id; Type: INDEX

CREATE INDEX "IX_shift_applicable_statuses_shift_id" ON public.shift_applicable_statuses USING btree (shift_id);

-- Name: attendance_daily FK_attendance_daily_employees_employee_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.attendance_daily
    ADD CONSTRAINT "FK_attendance_daily_employees_employee_id" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: attendance_daily FK_attendance_daily_shifts_shift_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.attendance_daily
    ADD CONSTRAINT "FK_attendance_daily_shifts_shift_id" FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE SET NULL;

-- Name: attendance_entries FK_attendance_entries_employees_created_by_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.attendance_entries
    ADD CONSTRAINT "FK_attendance_entries_employees_created_by_id" FOREIGN KEY (created_by_id) REFERENCES public.employees(id) ON DELETE RESTRICT;

-- Name: attendance_entries FK_attendance_entries_employees_employee_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.attendance_entries
    ADD CONSTRAINT "FK_attendance_entries_employees_employee_id" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: attendance_entries FK_attendance_entries_shifts_shift_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.attendance_entries
    ADD CONSTRAINT "FK_attendance_entries_shifts_shift_id" FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE SET NULL;

-- Name: audit_logs FK_audit_logs_employees_changed_by_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT "FK_audit_logs_employees_changed_by_id" FOREIGN KEY (changed_by_id) REFERENCES public.employees(id) ON DELETE RESTRICT;

-- Name: employees FK_employees_employees_line_manager_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "FK_employees_employees_line_manager_id" FOREIGN KEY (line_manager_id) REFERENCES public.employees(id) ON DELETE RESTRICT;

-- Name: employees FK_employees_employees_reporting_manager_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "FK_employees_employees_reporting_manager_id" FOREIGN KEY (reporting_manager_id) REFERENCES public.employees(id) ON DELETE RESTRICT;

-- Name: employees FK_employees_shifts_shift_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "FK_employees_shifts_shift_id" FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE SET NULL;

-- Name: holiday_applicable_groups FK_holiday_applicable_groups_holidays_holiday_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.holiday_applicable_groups
    ADD CONSTRAINT "FK_holiday_applicable_groups_holidays_holiday_id" FOREIGN KEY (holiday_id) REFERENCES public.holidays(id) ON DELETE CASCADE;

-- Name: holiday_applicable_offices FK_holiday_applicable_offices_holidays_holiday_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.holiday_applicable_offices
    ADD CONSTRAINT "FK_holiday_applicable_offices_holidays_holiday_id" FOREIGN KEY (holiday_id) REFERENCES public.holidays(id) ON DELETE CASCADE;

-- Name: leave_balances FK_leave_balances_employees_employee_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT "FK_leave_balances_employees_employee_id" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: leave_config_applicable_statuses FK_leave_config_applicable_statuses_leave_configurations_leave~; Type: FK CONSTRAINT

ALTER TABLE ONLY public.leave_config_applicable_statuses
    ADD CONSTRAINT "FK_leave_config_applicable_statuses_leave_configurations_leave~" FOREIGN KEY (leave_configuration_id) REFERENCES public.leave_configurations(id) ON DELETE CASCADE;

-- Name: leave_request_copied_to FK_leave_request_copied_to_leave_requests_leave_request_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.leave_request_copied_to
    ADD CONSTRAINT "FK_leave_request_copied_to_leave_requests_leave_request_id" FOREIGN KEY (leave_request_id) REFERENCES public.leave_requests(id) ON DELETE CASCADE;

-- Name: leave_requests FK_leave_requests_employees_approved_by_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT "FK_leave_requests_employees_approved_by_id" FOREIGN KEY (approved_by_id) REFERENCES public.employees(id) ON DELETE SET NULL;

-- Name: leave_requests FK_leave_requests_employees_employee_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT "FK_leave_requests_employees_employee_id" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: notification_preferences FK_notification_preferences_employees_employee_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.notification_preferences
    ADD CONSTRAINT "FK_notification_preferences_employees_employee_id" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: notifications FK_notifications_employees_user_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "FK_notifications_employees_user_id" FOREIGN KEY (user_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: refresh_tokens FK_refresh_tokens_employees_employee_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT "FK_refresh_tokens_employees_employee_id" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;

-- Name: refresh_tokens FK_refresh_tokens_refresh_tokens_replaced_by_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT "FK_refresh_tokens_refresh_tokens_replaced_by_id" FOREIGN KEY (replaced_by_id) REFERENCES public.refresh_tokens(id) ON DELETE SET NULL;

-- Name: shift_applicable_groups FK_shift_applicable_groups_shifts_shift_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.shift_applicable_groups
    ADD CONSTRAINT "FK_shift_applicable_groups_shifts_shift_id" FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE CASCADE;

-- Name: shift_applicable_statuses FK_shift_applicable_statuses_shifts_shift_id; Type: FK CONSTRAINT

ALTER TABLE ONLY public.shift_applicable_statuses
    ADD CONSTRAINT "FK_shift_applicable_statuses_shifts_shift_id" FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE CASCADE;

--
-- PostgreSQL database dump complete
--

