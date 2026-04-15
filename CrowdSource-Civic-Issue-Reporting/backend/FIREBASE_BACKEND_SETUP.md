# Firebase Backend Setup – Step by Step

Backend ko Firebase se connect karne ke liye ye steps follow karo. **Sirf tum Firebase Console se credentials le sakte ho** – main access nahi kar sakta.

---

## Step 1: Firebase Console kholo

1. Browser mein jao: **https://console.firebase.google.com**
2. Apna project select karo (jaise **green-grass-471818** ya jo bhi project name hai)
3. Left side se **Project Settings** pe click karo (gear icon ⚙️)

---

## Step 2: Service Account JSON download karo

1. **Service accounts** tab pe jao
2. Neeche **"Generate new private key"** button pe click karo
3. Confirm karo
4. Ek JSON file download hogi (naam kuch aisa hoga: `green-grass-471818-firebase-adminsdk-xxxxx.json`)

---

## Step 3: File ko sahi jagah rakho

1. Downloaded JSON file ko **rename** karo: `firebase-service-account.json`
2. Is file ko **`backend`** folder mein move/copy karo

Final path hona chahiye:
```
CrowdSource-Civic-Issue-Reporting/backend/firebase-service-account.json
```

---

## Step 4: Backend restart karo

```bash
cd backend
npm run dev
```

Console mein aisa message dikhega:
```
Firebase Admin SDK initialized (from JSON file)
```

---

## Mujhe kya bataana hai?

**Agar error aaye** toh mujhe ye details bhejo:

| Info | Kahan milega |
|------|--------------|
| **Project ID** | Firebase Console > Project Settings > General (top) |
| **File add ki?** | Haan/Nahi – `backend/firebase-service-account.json` present hai? |
| **Backend restart kiya?** | Haan/Nahi |
| **Exact error message** | Console ya terminal mein jo error dikh raha hai |

**Important:** Private key ya JSON file ka content **kabhi share mat karo**. Sirf Project ID, error message, aur basic info bhejo.
