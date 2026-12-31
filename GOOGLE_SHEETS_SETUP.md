# Connect Order Form to Google Sheets + Gmail (2 Minutes, Free)

Every website order submitted on `https://resumefixr.vikashgupta.online/` is sent to `/api/order` (a Cloudflare Pages Function), which forwards it to your Google Sheet and emails you.

### Step 1: Create a Google Sheet
1. Go to [sheets.google.com](https://sheets.google.com) and create a new sheet named **ResumeFixr Orders**.
2. In Row 1, add these headers: `Timestamp` | `Name` | `Email` | `Phone` | `Service` | `Notes`

### Step 2: Add the Apps Script
1. In the Google Sheet, click **Extensions** → **Apps Script**.
2. Replace everything in `Code.gs` with:

```javascript
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data.name || '',
    data.email || '',
    data.phone || '',
    data.service || '',
    data.notes || ''
  ]);

  MailApp.sendEmail({
    to: 'vg608154@gmail.com',
    subject: 'New ResumeFixr Order: ' + (data.service || '') + ' (' + (data.name || '') + ')',
    body:
      'Name: ' + data.name + '\n' +
      'Email: ' + data.email + '\n' +
      'Phone: ' + data.phone + '\n' +
      'Service: ' + data.service + '\n' +
      'Notes: ' + data.notes
  });

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Step 3: Deploy as Web App
1. Click **Deploy** → **New deployment** → select type **Web app**.
2. Set **Execute as:** `Me` and **Who has access:** `Anyone`.
3. Click **Deploy**, authorize permissions, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

### Step 4: Add to Cloudflare Pages
1. Open **Cloudflare Dashboard** → **Workers & Pages** → `resumefixr` → **Settings** → **Environment variables**.
2. Add variable:
   - **Name:** `GOOGLE_SHEETS_WEBHOOK_URL`
   - **Value:** *(paste your Web app URL)*
3. Click **Save** and trigger a **Retry deployment** (or push any commit).
