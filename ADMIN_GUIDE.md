# Rooprang — Live karne aur Admin Panel ki Guide

(Roman Urdu mein; English summary neeche hai.)

Is project ke 3 hisse hain:

| Hissa | Kya hai | Kahan |
|---|---|---|
| **Frontend** | Animated website jo customers dekhte hain | `src/`, `public/images/` |
| **Admin panel** | Login karke text, photos, products, WhatsApp number waghera badalna | `aapki-site.netlify.app/admin` |
| **Backend** | Login (Netlify Identity), content save hona (GitHub), stitching inquiries aur newsletter (Netlify Forms) | Netlify + GitHub |

---

## Step 1 — Code GitHub pe daalein (ek dafa)

1. `rooprang-website.zip` ko **unzip** karein.
2. GitHub pe apni repo **RoopRang** kholein, phir **Add file → Upload files**.
3. Unzip kiye hue folder ke **andar ki saari cheezein** drag karein: `src`, `content`, `public`, `scripts`, `index.html`, `package.json`, `netlify.toml` waghera.
   - `.gitignore` chhupi file hai. Agar woh nazar na aaye to koi masla nahi.
4. Neeche **Commit changes** dabayein.

> Tip: GitHub ek dafa mein 100 files tak upload karta hai. Agar zyada hon to do baar mein karein: pehle `public` folder, phir baqi sab.

## Step 2 — Netlify ko GitHub se jorein (ek dafa)

1. **https://app.netlify.com** pe jayein, phir **Add new project → Import an existing project → GitHub**.
2. **RoopRang** repo chunein.
3. Netlify khud `netlify.toml` parh lega. Build command `npm run build` aur publish folder `dist` hai, kuch badalna nahi.
4. **Deploy** dabayein. 2-3 minute mein site live ho jayegi.
5. **Project configuration → Change project name** mein `rooprang` likhein. Agar naam free hua to link `rooprang.netlify.app` ban jayega.

## Step 3 — Admin login on karein (ek dafa)

1. Netlify mein apne project ke andar jayein: **Project configuration → Identity → Enable Identity**.
2. **Registration** ko **Invite only** kar dein, taake koi aur sign up na kar sake.
3. **Identity → Services → Git Gateway → Enable Git Gateway**.
4. **Identity tab → Invite users** mein apni email dalein.
5. Email mein aaye link pe click karein, password banayein, aur aap admin panel mein pahunch jayenge.

Iske baad hamesha **`https://rooprang.netlify.app/admin`** pe ja kar login karein.

## Step 4 — Forms ki emails on karein

1. Netlify project mein **Forms → Enable form detection**, phir ek dafa **Deploys → Trigger deploy** karein.
2. **Forms** tab mein **inquiry** aur **newsletter** nazar aayenge. Har stitching inquiry yahan save hogi.
3. **Forms → Form notifications → Add notification → Email notification**. Is se har nayi inquiry aapki email pe bhi aayegi.

---

## Admin panel se kya kya badal sakte hain

| Menu | Kya badalta hai |
|---|---|
| 🛍️ **Products / Dresses** | Naya dress add karein: naam, rang, description, **price** (optional), 4 photos (front, editorial, side, back). Naya product khud **Explore** ke shade switcher, **inquiry form** aur **search** mein aa jata hai. |
| 🏠 **1 · Hero** | Sab se upar wali headline, buttons, aur slideshow ki photos |
| 🏠 **2 · Brand statement** | Bari lines, paragraph, 2 photos |
| 🏠 **3 · New Collections** | Arched cards: naye cards add, hata ya order badal sakte hain |
| 🏠 **4 · Explore** | Title (photos Products se aati hain) |
| 🏠 **5 · Art of Stitching** | Zoom wali photo aur details. "Zoom point" se batayein ke photo mein kahan zoom ho |
| 🏠 **6 · Signature Pieces** | Grid tiles, 4-4 ke group mein sab se acha lagta hai |
| 🏠 **7 · Custom Stitching** | Steps, form ki heading, measurement options |
| 🏠 **8 · Our Story** | Kahani ka text aur photos |
| 🏠 **9 · Closing** | Aakhri bari lines aur footer ka text |
| ⚙️ **Settings & contact** | **WhatsApp number**, phone, email, Instagram, Facebook, TikTok, YouTube |

**Save kaise karein:** change karein, phir upar **Publish → Publish now** dabayein. 1-2 minute mein live site update ho jayegi.

**Photo tips:**
- 1200–1600 pixel chauri JPG ya WebP photo behtar hai. 5 MB wali bari photo site ko slow karegi.
- Portrait (lambi) photos is design mein sab se achi lagti hain.
- Photo kabhi stretch nahi hogi; site usay frame ke hisaab se crop karti hai.

**WhatsApp:** Settings mein number is tarah likhein: `923001234567` (bina + aur spaces ke). Iske baad inquiry form ke baad "Send on WhatsApp" button aur footer mein WhatsApp icon khud aa jayega.

---

## English summary

- **Frontend:** React + TypeScript site; all content is read from `content/*.json` at build time.
- **Admin:** Decap CMS at `/admin` (`public/admin/config.yml`). Login uses Netlify Identity + Git Gateway. Every *Publish* commits to GitHub, and Netlify rebuilds automatically. Uploads go to `public/uploads/`.
- **Backend:** Netlify Forms stores the `inquiry` and `newsletter` submissions (spam honeypot included), with email notifications. Optional WhatsApp hand-off comes from Settings.
- **One-time setup:** push to GitHub → import the repo in Netlify → enable Identity (invite-only) + Git Gateway → invite yourself → enable form detection + email notifications.
- **Local editing (optional):** uncomment `local_backend: true` in `public/admin/config.yml`, run `npx decap-server` and `npm run dev`, then open `http://localhost:5173/admin/`.
