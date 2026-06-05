# Task Manager

A full-stack, real-time Kanban board application built for high performance and excellent developer experience.

## Tech Stack
- **Framework:** Next.js 14+ (App Router)
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (Google OAuth)
- **Styling:** Tailwind CSS + Shadcn UI
- **Drag and Drop:** `@hello-pangea/dnd`

## Features
- **Real-time Drag and Drop:** Drag columns and tasks seamlessly with optimistic UI updates.
- **Role-Based Access Control:** Invite members to projects and enforce strict Row Level Security (RLS) policies.
- **Task Management:** Create tasks, assign them to members, set urgencies, and add detailed descriptions.
- **Advanced Filtering:** Instantly filter boards by keyword, assignee, or urgency level.
- **Auto-Provisioning:** Instantly spin up new boards with standard phases (To Do, In Progress, Review, Done).

## Setup Instructions

1. Clone the repository.
2. Install dependencies with `npm install`.
3. Set up a Supabase project and apply the required SQL schemas.
4. Copy `.env.local.example` to `.env.local` and fill in your Supabase URL and Anon Key.
5. Run the development server with `npm run dev`.

## Deployment
This project is optimized for deployment on Vercel:
1. Push your repository to GitHub.
2. Import the repository into your Vercel dashboard.
3. Add the `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables.
4. Click Deploy!
