# মক্কা কম্পিউটার — আপডেট প্যাক

## Basketball PDF Upload

`bball-upload.js` — সব PDF আপলোড জায়গায় Drag & Drop Basketball অ্যানিমেশন।

### যেখানে লাগানো
- `voter-slip.html` — ভোটার তালিকা PDF
- `pdf-image-tools.html` — PDF → ছবি
- `index.html` অ্যাডমিন — জন্মসনদ/আইডি PDF (মডাল)

### লগইন ফ্লো
1. `login.html` আগে (পুতুল অ্যানিমেশন)
2. লগইন সফল → `index.html`
3. লগইন ছাড়া শুধু `#check`
4. অ্যাডমিন: `#admin`

### ডিপ্লয়
1. Apps Script-এ `Code.gs` পেস্ট → `setup` Run → MailApp অনুমতি
2. Vercel/static: সব HTML + `bball-upload.js` + icons
3. পূর্ণ প্যাক: লোকাল `makkah-update.zip`

Repo: https://github.com/makkahcomputer17-hub/makkah
Live: https://makkahpc.vercel.app/
