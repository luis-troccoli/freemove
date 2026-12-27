# Contributing to FreeMove

Found a bug, a wrong instruction or a move that could hurt someone? Open an issue. Say which move or page it is and what
should change. Nothing below applies to issues: only to code or text you send in a pull request.

## Changing the code

You need Node 24 or newer.

```
npm install
npm test
npm run build
```

- **Safety first.** Every move needs an easier version, a form tip and the joints to be careful with.
- **Both languages.** Every text has English and Spanish. The Spanish says "tú" and works for any gender.
- **Nothing leaves the device.** No accounts, tracking or files from other sites.
- **Adding moves:** put them in `src/content/library`, then run `npm run gen:moves`. The tests check every field.
- New behavior needs a test. A bug fix needs a test that failed before.

## Contributor License Agreement

By submitting a pull request to this repository, you agree to the following terms:

1. You grant Luis Troccoli a perpetual, worldwide, non-exclusive, royalty-free,
   irrevocable license to use, reproduce, modify, distribute, and sublicense
   your contribution as part of FreeMove, under any license terms the author
   chooses, including future versions of the license.
2. You confirm that your contribution is your original work and that you have
   the right to submit it under these terms.
3. You understand that your contribution may be modified, rejected, or
   incorporated in whole or in part at the sole discretion of the author.
4. You understand that submitting a contribution does not guarantee it will
   be merged or that you will receive credit, though attribution will be
   given where reasonable.

All accepted contributions become part of FreeMove and are governed by the
same license terms as the rest of the project.
