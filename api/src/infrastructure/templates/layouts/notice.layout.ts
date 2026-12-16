// For an email that only informs, without anything to click: the same frame as emailLayout, without its button
export const noticeLayout = (content: {
    language: 'en' | 'fr';
    title: string;
    text: string;
    // Below the text, in small: what to do if the email wasn't expected...
    note: string;
}) => `<!doctype html>
<html lang="${content.language}">
    <body style="margin: 0; padding: 24px; background: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937">
        <div style="max-width: 480px; margin: 0 auto; padding: 32px; background: #ffffff; border-radius: 8px">
            <p style="margin: 0 0 24px; font-size: 20px; font-weight: 700">Ledge</p>
            <h1 style="margin: 0 0 12px; font-size: 18px">${content.title}</h1>
            <p style="margin: 0; font-size: 15px; line-height: 1.5">${content.text}</p>
            <p style="margin: 24px 0 0; font-size: 13px; line-height: 1.5; color: #6b7280">${content.note}</p>
        </div>
    </body>
</html>`;
