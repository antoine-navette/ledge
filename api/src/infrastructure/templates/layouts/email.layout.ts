// Shared by every email. Inline styles only, the one kind of styling every email client keeps, and the colours of the
// app (Tailwind's blue-600 and grays)
export const emailLayout = (content: {
    language: 'en' | 'fr';
    title: string;
    text: string;
    button: { label: string; link: string };
    // Below the button, in small: when the link expires, what to do if the email wasn't expected...
    note: string;
    // Introduces the raw link, for clients that block the button
    fallback: string;
}) => `<!doctype html>
<html lang="${content.language}">
    <body style="margin: 0; padding: 24px; background: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937">
        <div style="max-width: 480px; margin: 0 auto; padding: 32px; background: #ffffff; border-radius: 8px">
            <p style="margin: 0 0 24px; font-size: 20px; font-weight: 700">Ledge</p>
            <h1 style="margin: 0 0 12px; font-size: 18px">${content.title}</h1>
            <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.5">${content.text}</p>
            <a href="${content.button.link}" style="display: inline-block; padding: 10px 20px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600">${content.button.label}</a>
            <p style="margin: 24px 0 0; font-size: 13px; line-height: 1.5; color: #6b7280">${content.note}</p>
            <p style="margin: 16px 0 0; font-size: 12px; line-height: 1.5; color: #9ca3af">
                ${content.fallback}<br />
                <a href="${content.button.link}" style="color: #6b7280; word-break: break-all">${content.button.link}</a>
            </p>
        </div>
    </body>
</html>`;
