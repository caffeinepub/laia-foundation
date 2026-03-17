# LAIA Foundation

## Current State
New project — no existing code.

## Requested Changes (Diff)

### Add
- Full public-facing website with hero, about, courses, and contact sections
- Role-based authentication (admin / student) with login and register
- Student dashboard with progress bars, charts, and animated sidebar
- Admin panel for managing students (add, assign standard, track performance)
- Chat system (student-to-admin messaging)
- Futuristic, glassmorphism UI with Three.js 3D hero, Framer Motion animations, GSAP scroll effects

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
1. Authorization component for role-based access (admin / student roles)
2. User profile store: name, email, role, standard (8th or 10th)
3. Student management API: list, add, update, delete students (admin only)
4. Message store: sender, receiver, message text, timestamp
5. Message API: get conversation, post message
6. Student performance data: subject scores, progress percentage

### Frontend (React + Three.js + Framer Motion)
1. Landing page
   - Fullscreen hero with Three.js animated 3D orb + floating particles
   - Framer Motion animated headline and CTA buttons
   - About section with animated timeline and floating info blocks
   - Courses section: 8th Standard + 10th Standard glassmorphism cards with 3D icon, hover glow, tilt effect
   - Footer
2. Auth pages: Login and Register with animated glassmorphism forms
3. Student dashboard
   - Animated sidebar with nav tabs
   - Progress bars per subject
   - Interactive bar/radar charts
   - Chat panel (student view: message admin)
4. Admin panel
   - Student list table with add/edit/delete
   - Standard assignment
   - Chat panel (admin view: message any student)
5. Smooth page transitions, parallax scrolling, GSAP scroll triggers throughout
