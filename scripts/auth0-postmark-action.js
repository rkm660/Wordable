/**
 * Auth0 Custom Email Provider Action for Postmark
 * 
 * This action sends Auth0's premade email templates through Postmark.
 * 
 * Setup:
 * 1. Create this action in Auth0 Dashboard > Actions > Flows > Custom Email Provider
 * 2. Add secret: POSTMARK_SERVER_TOKEN (your Postmark server token)
 * 3. Verify your "From" email address in Postmark (or update the default below)
 */

exports.onExecuteCustomEmailProvider = async (event, api) => {
  const POSTMARK_API_URL = 'https://api.postmarkapp.com/email';
  const POSTMARK_SERVER_TOKEN = event.secrets.POSTMARK_SERVER_TOKEN;
  
  if (!POSTMARK_SERVER_TOKEN) {
    throw new Error('POSTMARK_SERVER_TOKEN secret is not configured');
  }

  // Get recipient email - try multiple sources
  const userEmail = event.user?.email || event.notification?.to;
  
  if (!userEmail) {
    throw new Error('No recipient email address found in event');
  }

  const fromEmail = 'hello@uselively.com'; // Update this to your verified Postmark sender

  // Validate required fields
  if (!event.notification?.subject) {
    throw new Error('Email subject is missing');
  }

  // Get email content - Auth0 provides html and text fields
  const htmlBody = event.notification.html;
  const textBody = event.notification.text;

  // If we only have text, convert it to basic HTML for better rendering
  let finalHtmlBody = htmlBody;
  if (!finalHtmlBody && textBody) {
    // Convert plain text to basic HTML (preserve line breaks)
    finalHtmlBody = '<html><body><pre style="font-family: sans-serif; white-space: pre-wrap;">' + 
                    textBody.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + 
                    '</pre></body></html>';
  }

  // Build Postmark email payload
  const emailPayload = {
    From: fromEmail,
    To: userEmail,
    Subject: event.notification.subject,
    MessageStream: 'outbound'
  };

  // Always include HtmlBody if we have HTML (preferred)
  if (finalHtmlBody && finalHtmlBody.trim().length > 0) {
    emailPayload.HtmlBody = finalHtmlBody;
  }

  // Include TextBody as well (for email clients that prefer plain text)
  if (textBody && textBody.trim().length > 0) {
    emailPayload.TextBody = textBody;
  }

  // Ensure at least one body type is provided
  if (!finalHtmlBody && !textBody) {
    throw new Error('No email content found (neither HTML nor text)');
  }

  // Send email via Postmark API using Auth0's rendered email content
  const response = await fetch(POSTMARK_API_URL, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-Postmark-Server-Token': POSTMARK_SERVER_TOKEN
    },
    body: JSON.stringify(emailPayload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Postmark API error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  console.log(`Email sent successfully via Postmark: ${result.MessageID} for ${event.notification.message_type || 'unknown'}`);
  
  // Email sent successfully - function completes normally (Auth0 will know it succeeded)
};

