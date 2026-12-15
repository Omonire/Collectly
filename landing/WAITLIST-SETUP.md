# Waitlist setup: Google Sheet + Apps Script

The waitlist form sends each signup to a Google Sheet through a Google Apps Script Web App.
This takes about 5 minutes.

## 1. Create the Google Sheet

1. Go to <https://sheets.new>.
2. Name it something like **Collectly Waitlist**.
3. Keep the first tab. The script adds the header row by itself on the first signup, or you can add it now in row 1:
   `Timestamp | Name | Email | Company`

## 2. Open the script editor

1. In the Sheet, click **Extensions → Apps Script**.
2. Delete any code in `Code.gs`.
3. Paste this exact code:

```javascript
/**
 * Collectly waitlist receiver.
 * Appends [Timestamp, Name, Email, Company] to the active sheet
 * and returns JSON.
 */
function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var name = String(data.name || "").trim();
    var email = String(data.email || "").trim();
    var company = String(data.company || "").trim();

    if (!name || !email) {
      return jsonResponse({ result: "error", message: "Name and email are required." });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Name", "Email", "Company"]);
    }

    sheet.appendRow([new Date(), name, email, company]);

    return jsonResponse({ result: "success" });
  } catch (err) {
    return jsonResponse({ result: "error", message: String(err) });
  }
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Click **Save** (the disk icon). Name the project if Google asks.

## 3. Deploy the Web App

1. Click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Fill in:
   - **Description:** `Collectly waitlist`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Click **Deploy**.
5. Google asks for authorization:
   - Click **Authorize access**, pick your Google account.
   - Click **Advanced → Go to (project name) (unsafe)** if the warning appears. This warning is normal for your own script.
   - Click **Allow**.
6. Copy the **Web app URL**. It ends in `/exec`.

> If you change the script later, use **Deploy → Manage deployments → Edit → Version: New version → Deploy**, then keep the same `/exec` URL. A new deployment can get a new URL.

## 4. Paste the URL into the site

Open `landing/app.js`. At the top you will see:

```javascript
const WAITLIST_ENDPOINT = "PASTE_YOUR_APPS_SCRIPT_URL_HERE";
```

Replace the placeholder text with your Web app URL. Keep the quotes:

```javascript
const WAITLIST_ENDPOINT = "https://script.google.com/macros/s/ABC123.../exec";
```

Save the file. That is the only line you need to change.

## 5. Test it

1. Preview the site locally (see `README.md`).
2. Submit the form with a test name and email.
3. You should see "You're on the list." on the page.
4. Open the Google Sheet. A new row with the timestamp, name, email and company should be there.

### If it does not work

- **"The waitlist is not connected yet"** — the URL constant is still the placeholder, or it does not start with `https://`. Paste the `/exec` URL again.
- **"We could not reach the waitlist"** — check that the deployment access is **Anyone**, and that you used the `/exec` URL (not `/dev`). Check the Apps Script editor under **Executions** for error details.
- **A row appears, but the page shows an error** — the signup was saved. Confirm the deployment is on the newest version.

The form sends `Content-Type: text/plain` on purpose. This keeps it a simple request, so the browser sends no CORS preflight (Apps Script does not answer preflight requests).
