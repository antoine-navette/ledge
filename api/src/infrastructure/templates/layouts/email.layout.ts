// Escapes everything inserted into the HTML, so that a value typed by a user (an email address) can't add markup or
// links to an email sent by the app. Safe by default: a template can't forget it, at the cost of any deliberate markup
// in a text. & first, or the entities of the others would be escaped again
const escapeHtml = (value: string) =>
    value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

// Shared by every email. Inline styles only, the one kind of styling every email client keeps, and the colours of the
// app (Tailwind's blue-600 and grays)
export const emailLayout = (content: {
    language: 'en' | 'fr';
    title: string;
    text: string;
    // None for a notice with nothing to do
    button?: {
        label: string;
        link: string;
        // Introduces the raw link below, for clients that block the button
        fallback: string;
    };
    // Below the button if any, in small: when the link expires, what to do if the email wasn't expected...
    note: string;
}) => {
    const language = escapeHtml(content.language);
    const title = escapeHtml(content.title);
    const text = escapeHtml(content.text);
    const note = escapeHtml(content.note);

    const button = content.button && {
        label: escapeHtml(content.button.label),
        link: escapeHtml(content.button.link),
        fallback: escapeHtml(content.button.fallback),
    };
    const buttonHtml = button
        ? `<a href="${button.link}" style="display: inline-block; padding: 10px 20px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600">${button.label}</a>`
        : '';
    const fallbackHtml = button
        ? `<p style="margin: 16px 0 0; font-size: 12px; line-height: 1.5; color: #9ca3af">
                ${button.fallback}<br />
                <a href="${button.link}" style="color: #6b7280; word-break: break-all">${button.link}</a>
            </p>`
        : '';

    return `<!doctype html>
<html lang="${language}">
    <body style="margin: 0; padding: 24px; background: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937">
        <div style="max-width: 480px; margin: 0 auto; padding: 32px; background: #ffffff; border-radius: 8px">
            <p style="margin: 0 0 24px; font-size: 20px; font-weight: 700">Ledge</p>
            <h1 style="margin: 0 0 12px; font-size: 18px">${title}</h1>
            <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.5">${text}</p>
            ${buttonHtml}
            <p style="margin: ${button ? '24px 0 0' : '0'}; font-size: 13px; line-height: 1.5; color: #6b7280">${note}</p>
            ${fallbackHtml}
        </div>
    </body>
</html>`;
};
