# Waitlist setup: Google Form

The landing page waitlist sends each signup straight to a Google Form.
The visitor fills the form on the page and clicks **Join the waitlist** once.
The page posts every answer to the form's `formResponse` URL.
Google stores the answer in the form's **Responses** tab.
No second form to fill in.

## 1. The form

Current form: **COLLECTLY WAIT-LIST**
<https://docs.google.com/forms/d/e/1FAIpQLSdre2pj5DEwgx73_D0r9EJBsnmi-1oMJduX6OhiuH6lOqsm3Q/viewform>

The form must accept responses and must be open to anyone with the link.
Check this in the form editor: **Send → link icon → Anyone with the link**.

## 2. Field map

Open `landing/app.js`. At the top you will see:

```javascript
const WAITLIST_FORM_URL = "https://docs.google.com/forms/d/e/.../viewform";
const WAITLIST_FORM_RESPONSE_URL = "https://docs.google.com/forms/d/e/.../formResponse";
const WAITLIST_PREFILL = {
  name: "entry.1130402675",
  email: "entry.73210412",
  company: "entry.1649073115",
  pain: "entry.707565822",
  tools: "entry.27846805",
  monthlyInvoices: "entry.279263572",
  timeToPay: "entry.1006529645",
  wouldPay: "entry.2019626740"
};
```

Each `entry.` value is the field ID of one Google Form question:

| Site field | Google Form question | Entry |
| --- | --- | --- |
| Name | Name | `entry.1130402675` |
| Work email | Work Email | `entry.73210412` |
| Company | Company | `entry.1649073115` |
| Pain | What is the biggest pain you have with unpaid invoices | `entry.707565822` |
| Tools | What do you use to follow up unpaid invoices today | `entry.27846805` |
| Monthly invoices | How many invoices do you send in a typical month | `entry.279263572` |
| Time to pay | How long does it usually take you to get paid | `entry.1006529645` |
| Would pay | Would you pay for a tool that handles this for you | `entry.2019626740` |

`wouldPay` is a multiple-choice question. Send only the exact option text:
`Yes`, `No` or `Maybe`.

`WAITLIST_FORM_URL` is used only for the fallback link. It is the form's public
link without `?usp=publish-editor`.

If you add or rename a question in Google Forms, update the entry IDs here.
To find an entry ID, open the form editor, use **Get pre-filled link**, type a
test value, click **Get link**, and read the `entry.NUMBER` in the URL.

## 3. Test it

1. From the `landing/` folder, run `python3 -m http.server 3000`.
2. Open <http://localhost:3000> and go to the waitlist section.
3. Fill the fields and click **Join the waitlist**.
4. The page shows "You're on the list."
5. Open the form's **Responses** tab. A new row should have all answers.

The page sends with `fetch` in `no-cors` mode and
`Content-Type: application/x-www-form-urlencoded`. Browsers allow this simple
request without a CORS preflight. Google does not let the page read the reply,
so the page cannot tell if Google rejected a response. Keep the required
questions in the form to Name and Work Email only. The page enforces those two.
If Google rejects the send, the page offers a link to the same form with all
answers pre-filled.

`vercel.json` must keep `https://docs.google.com` in `connect-src`. Without it,
the browser blocks the send on Vercel.
