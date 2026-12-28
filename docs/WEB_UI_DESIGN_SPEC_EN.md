# Smart HR — Screen-by-Screen Web UI Design Brief

**Theme**: Modern Dark Slate (`#0F172A` bg, `#1E293B` glass cards, `#F8FAFC` text) + Light Mode toggle. Indigo (`#6366F1`) primary, Cyan (`#06B6D4`) AI glow, Emerald (`#10B981`, >=75%), Amber (`#F59E0B`, 50–75%), Rose (`#EF4444`, <50%). Fonts: `Inter` & `JetBrains Mono`.
**Global Shell** (logged-in pages): Collapsible left sidebar (role-filtered links + bottom user badge & Sign Out) and sticky topbar (`Cmd+K` search, `+ Upload CV`, AI bell, theme toggle, Profile/Settings/Sign Out menu).

## Auth & System Screens
1. **Login (`/login`)** [Public]: 50/50 split. Left: Indigo/Cyan showcase with 94% AI Match Gauge and skill pills. Right: email, password (eye toggle), Remember Me, Forgot Password, Sign In CTA, error banner, Register link.
2. **Register (`/register`)** [Public]: Split layout with Full Name, Email, Password (strength bar), Confirm Password, Department, and Role picker (`ADMIN`, `HR_MANAGER`, `RECRUITER`, `HIRING_MANAGER`).
3. **Forgot Password (`/forgot-password`)** [Public]: Centered glass card with email input, Send Reset Link CTA, and confirmation view.
4. **Logout & Session Modal** [All]: Sign Out opens a confirmation modal (*Cancel* / *Sign Out*), clears session, redirects to `/login`, and shows a toast. Expired sessions show a re-login modal.
5. **Errors (`/403`, `/404`)** [All]: Minimal illustrations for role restriction or missing route with Return to Dashboard CTA.

## Core Workspace Screens
6. **Dashboard (`/dashboard`)** [All — Role-Adaptive]: Date/job filters, 4 KPI cards (Applications, Open Jobs, Avg Score, Hire Rate), 7-stage funnel bar chart, score donut, Top 5 Skill Gaps, Top Candidates table. *Recruiter*: Quick CV Dropzone; *HR*: Offer Approvals; *Hiring Manager*: Pending Reviews & Interviews.
7. **Jobs List (`/jobs`)** [All]: Search, status pills (`PUBLISHED`, `DRAFT`, `CLOSED`), department filter, card/table view, AI skill tags, applicant counts, `+ Create Job` CTA.
8. **AI Job Builder (`/jobs/new`)** [Admin, HR, Recruiter]: 50/50 split. Left: title, department, seniority, raw JD, `"Auto-Extract with AI"`. Right: editable Required/Preferred Skills, Min Exp, Responsibilities, and 4 balanced weight sliders (Skill, Exp, Semantic, Edu).
9. **Job Detail (`/jobs/:id`)** [All]: Status header + actions (`Edit`, `Kanban`, `Upload CVs`) and 3 tabs: *Criteria*, *Ranked Leaderboard*, *Job Funnel*.
10. **CV Upload & OCR (`/cv-upload`)** [Admin, HR, Recruiter]: Job picker, glowing multi-file dropzone (`.pdf`, `.docx`, `.png`, `.jpg`), and live queue (`UPLOADED -> OCR -> PARSING -> COMPLETED`) with inspect/download.
11. **Candidates (`/candidates`)** [All]: Search, skill/stage/min-score filters, and **Blind Hiring (Anonymize PII)** toggle masking names/emails above a paginated table with skill chips and score pills.
12. **Candidate 360° Split-View (`/candidates/:id`)** [All]: Sticky header (stage switcher, anonymize toggle, Generate Interview). Left: embedded PDF viewer (zoom/download). Right: 4 tabs — *AI Match & XAI* (animated score ring, 4-pillar chart, hard-gate alert, matched/missing skills, rationale), *Parsed Profile*, *Audit Timeline*, *Interviews*.
13. **AI Screening (`/screening`)** [All]: Single CV-to-JD match tester with live weight sliders + side-by-side ranked leaderboards per job.
14. **Kanban Pipeline (`/pipeline`)** [All]: 7 draggable columns (`NEW`, `SCREENING`, `SHORTLISTED`, `INTERVIEW`, `OFFER`, `HIRED`, `REJECTED`). Cards show candidate, job, score, and skills. Moving to `REJECTED` or `OFFER` opens a reason or offer modal.
15. **Interviews List (`/interviews`)** [All]: Filterable interview kits (`DRAFT`, `REVIEWED`, `COMPLETED`) + `+ Generate Kit` modal.
16. **AI Interview Scorecard (`/interviews/:id`)** [All — Graded by HM]: RAG questions in 4 groups (*Clarification, Technical Deep-Dive, Skill Gap, Behavioral STAR*). Cards show CV context, editable question, key points checklist, 3-tier rubric (*Poor/Acceptable/Excellent*), 1–5 score, notes, and Markdown/Text/JSON export.
17. **Assessments (`/assessments`)** [Admin, Recruiter, HM]: Form builder for technical coding/competency tests linked to jobs and candidates.
18. **Analytics (`/analytics`)** [All — Full for Admin/HR]: Job/date filters, KPIs, 7-stage funnel, score brackets (`<50%`, `50–75%`, `>75%`), Top 5 Skill Gaps, daily trend chart, and job table.
19. **Profile & Settings (`/profile`, `/settings`)** [All]: Account info, password update, notifications, theme default, and Sign Out.

## Admin Screens (`ADMIN`, read-only for `HR_MANAGER`)
20. **Users & Roles (`/admin/users`)**: User table with role pills, status toggles, `+ Create User` modal.
21. **AI Engine (`/admin/ai-engine`)**: Live health/latency cards for Gemini, OpenAI, Heuristic Fallback, and Tesseract OCR.
22. **Audit Logs (`/admin/audit-logs`)**: Searchable security log of logins, stage changes, PII unmasks, and deletions.
