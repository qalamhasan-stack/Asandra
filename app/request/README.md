# Consultation delivery

The form uses the server route `/api/consultations`. Run the Next.js server to handle requests. Configure the following server environment variables at deployment, or place them in an uncommitted `.env.local` file during development.

| Variable | Purpose |
| --- | --- |
| `CONSULTATION_WEBHOOK_URL` | The practice’s approved HTTPS endpoint for new consultation requests. The route rejects URL credentials and redirects. |
| `CONSULTATION_WEBHOOK_TOKEN` | Optional bearer token for a receiver that accepts the HTTP Authorization header. |

Keep these values private. Do not use the `NEXT_PUBLIC_` prefix. The destination will receive contact information and a selected care topic. Confirm that the practice approves this destination for that information before enabling delivery. Avoid storing request bodies in infrastructure logs.

The browser checks availability with a same-origin GET before it sends form values. Without a configured HTTPS destination, the visitor sees click-to-call options for both offices and their entries stay in the browser. The server has no local request store.

The destination receives a JSON POST with these fields. The example uses fictitious data.

```json
{
  "location": "Beverly Hills",
  "topic": "Perimenopause",
  "firstName": "Jane",
  "lastName": "Example",
  "email": "jane@example.test",
  "phone": "(310) 555-0100",
  "time": "Morning",
  "consent": true
}
```

The receiver should respond with HTTP 2xx only after accepting a request. A timeout after eight seconds or any non-2xx response shows a contact-by-phone message. There are no automatic retries. The “Change my request” button reopens the form. Submitting again sends a new request and does not retract the original.

Use `/request?topic=Low%20testosterone` to preselect a topic. The value must match a label, ignoring case or hyphens between words.
