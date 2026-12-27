# Security

## Tell us about a problem

Please don't open a public issue. Write to ltrocc@gmail.com with what you did and what happened.

## What FreeMove does to keep people safe

- **There is little to steal.** No accounts, no passwords, no database and no server code. The site is a set of files.
- **Progress stays on the device.** It is saved in the browser and never sent.
- **Nothing from outside.** The built page has a content security policy that only allows files from the site itself.
- **Saved data is checked.** Workouts read back from the browser must pass the same checks as our own, or they are ignored.
- **Careful publishing.** GitHub Actions are pinned to exact versions and get only the permissions they need. If a test
  fails, the site isn't updated.

## What to know

- Anyone who uses the same browser on the same device can see the progress saved there.
- A host such as GitHub Pages doesn't let us set every security header. The policy above is inside the page instead, and
  it can't stop another site from showing FreeMove in a frame.
- `npm audit` reports problems in the tools used to build and test (Vite, Vitest). None of them is part of the website.
- Nobody outside the project has checked its security yet.
