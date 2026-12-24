
## এই আপডেটে নতুন

1. **Basketball upload** — সব PDF/ছবি আপলোড জায়গায় (voter-slip, pdf-image-tools, photo-studio, id-tools, up-sonod, office, index সেবা ছবি)
2. **Shredder delete** — অ্যাডমিন মুছুন + voter সব মুছুন
3. **Dovetail OTP UI** — লগইন রেজিস্ট্রেশন OTP (ইন্টারলকিং বক্স)
4. **পাসওয়ার্ড রিসেট** — Gmail OTP → নতুন পাসওয়ার্ড (`passwordResetStart/Verify/Complete`)
5. **প্রিমিয়াম OTP ইমেইল** — HTML টেমপ্লেট, আলাদা ডিজিট বক্স

### ডিপ্লয়
- সব ফাইল একসাথে আপলোড (বিশেষ করে `bball-upload.js`, `shredder-delete.js`, `dovetail-otp.js`, `welcome.js`, `login.html`, `Code.gs`)
- Apps Script-এ `Code.gs` পেস্ট করে `setup` Run করুন
- Hard refresh: Ctrl+Shift+R

# মক্কা কম্পিউটার — আপডেট প্যাকেজ

লাইভ: https://makkahpc.vercel.app/  
GitHub: https://github.com/makkahcomputer17-hub/makkah

## এই প্যাকেজে যা আছে

### ব্যাকএন্ড
- **Code.gs** — আপডেটেড Apps Script
  - `users` শিট: নাম, মোবাইল, ইমেইল, পাসওয়ার্ড (SHA-256), verified, OTP
  - রেজিস্ট্রেশন: `registerStart` → OTP Gmail → `registerVerify` → `registerComplete`
  - ইউজার লগইন: `userLogin`
  - `births` এ নতুন কলাম `pdf` (সনদ/আইডি PDF)
  - অ্যাডমিন পাসওয়ার্ড সিস্টেম আগের মতো

### নতুন / আপডেটেড পেজ
| ফাইল | কাজ |
|------|-----|
| `login.html` | ইউজার লগইন + ৩ ধাপের রেজিস্ট্রেশন (OTP শুধু Gmail) |
| `index.html` | টুলস লিংক, লগইন বাটন, অ্যাডমিন লুকানো (⚙️ / `#admin`), births এ PDF আপলোড, স্টিকি টেবিল কলাম |
| `id-tools.html` | আইডি ক্রপ, পাসপোর্ট ক্রপ, NID জোড়া, BDRIS, বানান |
| `photo-studio.html` | AI/ম্যানুয়াল জয়েন্ট-পাসপোর্ট, লেআউট, ভিসা, টেলিটক |
| `pdf-image-tools.html` | স্বাক্ষর, BG রিমুভ, PDF⇄ছবি, OCR, A4 স্ক্যান |
| `office-education-tools.html` | A4 রাইটার, OMR, ফন্ট কনভার্টার |
| `calculators-portals.html` | মুদ্রা, বয়স, BMI, জমি, প্রিন্ট খরচ, পোর্টাল |
| `voter-slip.html` / `up-sonod.html` | আগের টুলস |

## ডিপ্লয় ধাপ

1. **Apps Script**
   - পুরোনো `Code.gs` এর জায়গায় নতুন `Code.gs` পেস্ট করুন
   - একবার `setup` ফাংশন Run করুন (users শিট + births.pdf কলাম তৈরি হবে)
   - MailApp এর জন্য প্রথমবার অনুমতি দিন (Gmail পাঠানোর জন্য)
   - Deploy → Manage deployments → নতুন version (Web app, Anyone)

2. **Vercel / static host**
   - এই ফোল্ডারের সব HTML/PNG/JS/JSON আপলোড করুন
   - `logo.png`, `icon-192.png`, `icon-512.png` আছে

3. **অ্যাডমিন খোলা**
   - হোমে ⚙️ বাটন খুব হালকা দেখা যায়
   - অথবা সরাসরি: `https://yoursite/#admin`
   - পাসওয়ার্ড আগের মতো (Script Properties `PASSWORD`)

4. **ইউজার**
   - `/login.html` → রেজিস্ট্রেশন → Gmail OTP → পাসওয়ার্ড → লগইন

## জন্মসনদ PDF (অ্যাডমিন)

অনলাইন আবেদন ট্যাবে প্রতিটি রোতে:
- **PDF যোগ** — সম্পন্ন সনদ/আইডির PDF আপলোড (≈৩৫০ KB এর কম)
- **দেখুন / বদলান**
- টেবিলের বাম কলাম স্টিকি — নিচে না গিয়েও ক্রম ও নাম দেখা যায়

## নোট
- OTP শুধু ইমেইলে যায় (SMS নয়)
- ইউজার পাসওয়ার্ড শিটে হ্যাশ হিসেবে থাকে; অ্যাডমিন `list` এ পাসওয়ার্ড পাঠানো হয় না
- ব্র্যান্ড রং/লোগো/ঠিকানা অপরিবর্তিত

## লগইন ফ্লো (আপডেটেড)

1. সাইট খুললে প্রথমে **`login.html`** (পুতুল অ্যানিমেশন + runaway বাটন — আপনার দেওয়া ডিজাইন হুবহু)
2. লগইন সফল হলে **`index.html`** এ ঢোকে
3. লগইন ছাড়া শুধু **`index.html#check`** — আবেদনের অবস্থা যাচাই
4. অ্যাডমিন আলাদা: **`index.html#admin`** (ইউজার লগইন লাগে না)
5. রেজিস্ট্রেশন: নাম+মোবাইল+Gmail → OTP ইমেইল → পাসওয়ার্ড+কনফার্ম

PWA `start_url` = `login.html`


## Basketball PDF Upload (নতুন)

সব PDF আপলোড জায়গায় Drag & Drop Basketball অ্যানিমেশন:
- `bball-upload.js` — শেয়ার্ড কম্পোনেন্ট
- `voter-slip.html` — ভোটার তালিকা PDF
- `pdf-image-tools.html` — PDF → ছবি
- `index.html` অ্যাডমিন — জন্মসনদ/আইডি PDF (মডাল)

ব্যবহার: ফাইল টেনে হুপে ছুড়ুন বা Browse Files।
