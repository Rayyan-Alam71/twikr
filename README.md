# AI Resume Tweaker

AI Resume Tweaker is an AI-powered resume optimization platform that helps job seekers tailor their resumes for specific job opportunities. Users upload an existing resume in PDF format and provide a target job description. The system extracts and structures resume data, analyzes the job requirements, identifies skill and experience gaps, and generates an optimized, ATS-friendly version of the resume.

# Functional Requirements

1. **User Authentication**

   * Users can sign up and log in using Google OAuth.
   * Each user has access to their own resumes, analyses, and generated resume versions.

2. **Resume Upload**

   * Users can upload an existing resume in PDF format.
   * The system validates and stores the uploaded resume.

3. **Job Description Submission**

   * Users can paste a target job description for analysis.

4. **Resume Extraction**

   * The system extracts information from the uploaded resume and converts it into a structured JSON format containing:

     * Personal Information
     * Education
     * Experience
     * Projects
     * Skills
     * Certifications
     * Achievements

5. **Resume Review & Correction**

   * Users can review extracted information.
   * Users can manually correct extraction errors before analysis.

6. **Resume-JD Analysis**

   * The system analyzes the structured resume against the job description.
   * The system identifies skill gaps, missing keywords, weak sections, and areas for improvement.

7. **Resume Optimization**

   * The system generates optimized resume content tailored to the job description.
   * The system improves wording, structure, and relevance while preserving factual accuracy.

8. **Resume Generation**

   * The system returns the optimized resume in a structured format.
   * The structured data is rendered using predefined resume templates.

9. **PDF Export**

   * The system generates a downloadable PDF version of the optimized resume.

10. **Resume Version Management**

   * The system stores generated resume versions and allows users to access previous versions.

# API Design

1. Upload Resume

   POST /api/resumes/upload

   RESPONSE:
   {
     "resumeId": string
   }

2. Analyze Resume

   POST /api/workflows/analyze-resume

   REQUEST:
   {
     "resumeId": string,
     "jobDescription": string
   }

   RESPONSE:
   {
     "analysisId": "an_123",
     "matchScore": 78,
     "missingSkills": [
       "Redis",
       "Docker"
     ],
     "improvements": [...]
   }

3. Update Extracted Resume

   If extraction made mistakes:

   PATCH /api/resumes/{resumeId}/structured -> user edits and saves

4. Generate Optimized Resume

   POST /api/workflows/generate-resume

   REQUEST:
   {
     "analysisId": string
   }

   RESPONSE:
   {
     "resumeVersionId": string
   }

5. Download Resume

   GET /api/resume-version/{versionId}/download

## Current implementation notes

The sections below summarize the code that is actually present in the repository today.

- Google OAuth is wired through NextAuth.
- Prisma is used as the auth adapter, so users, accounts, and sessions are persisted in Postgres.
- The home page includes a sign-in button, a job description textarea, and an UploadThing PDF uploader.
- `/api/workflows/analyze-resume` creates an `Analyses` row for the signed-in user, stores the resume URL and job description, and sends an Inngest event.
- The Inngest workflow fetches the PDF, extracts text and links with `unpdf`, and marks the analysis as `PROCESSING`.
- `lib/ai/helper.ts` and `lib/ai/model.ts` are present but empty, so the LLM step is not implemented yet.
- The result page is a placeholder.
- The `/api/write` route is just a local file-writing test hook.

## What is left to do

1. Implement the LLM analysis step that turns the extracted resume text into structured output.
2. Persist the final analysis result back into the `Analyses` table and mark jobs as `COMPLETED` or `FAILED`.
3. Connect the upload flow to the actual analysis workflow end to end and remove the mismatched placeholder event name.
4. Build the resume extraction review and correction UI so users can fix parsing mistakes before optimization.
5. Add the resume generation flow, including structured output, templating, and PDF export.
6. Implement resume version storage and retrieval for previous optimized versions.
7. Replace the placeholder result page with a real analysis/result view.
8. Align the README API examples with the routes that are actually implemented in the repo.

## Recent project updates reflected in the codebase

- Google OAuth authentication is integrated.
- Prisma is connected to Postgres with the generated client output under `app/generated/prisma`.
- The `User`, `Account`, `Session`, `VerificationToken`, `Authenticator`, and `Analyses` tables are modeled and migrated.
- UploadThing is set up for PDF uploads.
- Inngest is added for background analysis processing.
- PDF parsing is already wired through `unpdf`.

## Planned MVP flow

1. User signs in with Google.
2. User uploads a resume PDF.
3. User pastes a job description.
4. The app stores an analysis record and starts background processing.
5. The PDF is extracted into structured data.
6. An LLM generates gap analysis and optimization output.
7. The optimized resume is saved and rendered for download.

## Tech Stack

- Next.js 16
- React 19
- NextAuth
- Prisma + PostgreSQL
- Inngest
- UploadThing
- `unpdf` for PDF extraction

## API surface currently in the repo

- `POST /api/workflows/analyze-resume` starts an analysis for the signed-in user.
- `GET /api/workflows/analyze-resume` returns the current session object.
- `GET` and `POST` `/api/inngest` serve the Inngest functions.
- `GET` and `POST` `/api/uploadthing` handle file uploads.
- `GET /api/write` writes a sample file to `data/output.txt`.

## Notes

This README keeps the original MVP description intact and appends the current implementation state below it so the project history stays visible as the app grows.
