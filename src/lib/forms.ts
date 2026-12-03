/**
 * Netlify Forms — the site's form backend. Submissions are stored in the
 * Netlify dashboard (Forms tab) and can be emailed to you automatically.
 * The matching hidden <form> definitions in index.html let Netlify detect
 * the fields at deploy time. Returns false anywhere Netlify isn't serving
 * the site (local dev, other hosts) so the UI can fall back gracefully.
 */
export async function submitNetlifyForm(formName: string, data: Record<string, string>): Promise<boolean> {
  try {
    const body = new URLSearchParams({ 'form-name': formName, ...data }).toString();
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    // Netlify answers 200 for a captured submission; other hosts return 404/405 for POST /
    return res.ok;
  } catch {
    return false;
  }
}
