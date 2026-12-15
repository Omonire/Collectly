# Waitlist setup: Google Form

The landing page waitlist hands off to a Google Form.
The visitor enters name, work email and company on the page.
On submit, the page opens the Google Form with those three answers pre-filled.
The visitor answers the rest of the questions and submits the form.
Google stores every answer in the form's **Responses** tab.

## 1. The form

Current form: **COLLECTLY WAIT-LIST**
<https://docs.google.com/forms/d/e/1FAIpQLSdre2pj5DEwgx73_D0r9EJBsnmi-1oMJduX6OhiuH6lOqsm3Q/viewform>

Check that the form is public. In the form editor, click **Send**, then the link icon,
and confirm **Anyone with the link** can respond. Do not share the editor link.

## 2. The page config

Open `landing/app.js`. At the top you will see:

```javascript
const WAITLIST_FORM_URL = "https://docs.google.com/forms/d/e/.../viewform";
const WAITLIST_PREFILL = {
  name: "entry.1130402675",
  email: "entry.73210412",
  company: "entry.1649073115"
};
```

`WAITLIST_FORM_URL` is the form's public link, without `?usp=publish-editor`.

The three `entry.` values are the pre-fill field IDs for the Name, Work Email and
Company questions. The current values match the COLLECTLY WAIT-LIST form. To confirm
them for a form:

1. Open the form editor and click the **pre-fill** icon (or **Get pre-filled link**).
2. Type test values in Name, Work Email and Company.
3. Click **Get link** and copy it.
4. The link contains `entry.NUMBER=...` for each field, for example
   `...viewform?usp=pp_url&entry.1130402675=Sam&entry.73210412=sam%40firm.com&entry.1649073115=Northwind`.
5. Put each number in `WAITLIST_PREFILL`.

If you change the form questions, update these IDs. If the IDs do not match,
the form still opens, but the answers are not pre-filled.

## 3. Test it

1. From the `landing/` folder, run `python3 -m http.server 3000`.
2. Open <http://localhost:3000> and go to the waitlist section.
3. Enter a test name, email and company, then click **Join the waitlist**.
4. The Google Form opens with Name, Work Email and Company filled in.
5. Answer the remaining questions and submit. Then check **Responses** in the form.

The page cannot read the form response, so it shows no "You're on the list" message.
The Google Form shows its own confirmation after the visitor submits.
