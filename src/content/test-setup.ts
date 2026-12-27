import { loadLibrary } from './catalog';

// The app loads the library index when it opens; tests get the full catalog up front.
await loadLibrary();
