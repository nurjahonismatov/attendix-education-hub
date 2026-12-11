# Attendix Education Hub

Continue and finish the Attendix education management platform using the attached Attendix-source.zip (import all its code), following the attached "ATTENDIX — MASTER DEVELOPMENT PROMPT" and the attached "Attendix — davom ettirish prompti" (continuation prompt: fix the failing build in src/components/attendix/shared.tsx line 48 first; user decisions: save user name, avatar and personal settings; SMS provider Eskiz (eskiz.uz) with secrets, demo mode writing only to sms_logs when not configured).

CRITICAL REQUIREMENT — FUNCTIONAL IMPLEMENTATION

Do not create buttons, menus, pages, forms or dashboard components that are only visual.

EVERY feature must have a working implementation.

Every button must perform its intended action.

Every form must validate and save real data to the database.

Every dashboard must display real data belonging to the authenticated user.

Every navigation link must open the correct page.

Every CRUD operation must work: Create, Read, Update and Delete, with appropriate permissions.

Every search, filter, sorting and pagination control must work.

Every attendance change must persist in PostgreSQL.

Monthly and yearly statistics must be calculated from actual attendance records.

Parent accounts must only access their verified children.

Student accounts must only access their own records.

Teacher accounts must only access assigned classes and students.

SMS must use a real configured provider; otherwise clearly show DEMO mode.

AI must use actual authorized database information; never invent statistics.

All errors must be handled properly.

All pages must work on mobile and desktop.

Before declaring the project complete:

Test every user role.

Test every major feature.

Test database persistence.

Test permissions and data isolation.

Test attendance calculations.

Test the complete parent notification workflow.

Fix all critical errors.

Do not mark a feature as completed unless it has actually been implemented and tested.

If a feature is incomplete, explicitly list what remains unfinished.

FINAL RULE: Functional implementation is more important than visual appearance.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4a76cd31-8acd-44b9-853f-226070120398).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
