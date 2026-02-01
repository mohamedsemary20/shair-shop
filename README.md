# معرض أبو شعير للأدوات المنزلية

نظام إدارة متكامل للمخزون والفواتير والأقساط - Progressive Web App (PWA)

## المميزات

✅ إدارة المخزون الكامل
✅ نظام الفواتير (نقدي وأقساط)
✅ متابعة الأقساط بالعميل
✅ تقارير وتصدير CSV
✅ عمل أوفلاين
✅ مزامنة تلقائية
✅ قابل للتثبيت على الهاتف

## المتطلبات

1. حساب Firebase (مجاني)
2. متصفح حديث
3. Netlify للنشر (اختياري)

## إعداد Firebase

### 1. إنشاء مشروع Firebase

1. افتح [Firebase Console](https://console.firebase.google.com/)
2. انقر على "Add project" أو "إضافة مشروع"
3. أدخل اسم المشروع: `abo-shair-shop`
4. اتبع خطوات الإنشاء (يمكن تعطيل Google Analytics)

### 2. إنشاء قاعدة بيانات Firestore

1. من القائمة الجانبية، اختر "Firestore Database"
2. انقر "Create database"
3. اختر موقع قاعدة البيانات (مثلاً: europe-west)
4. ابدأ في وضع الاختبار (Test mode) لسهولة التطوير
5. انقر "Create"

### 3. إعداد قواعد الأمان (Security Rules)

في صفحة Firestore، اذهب إلى تبويب "Rules" وضع القواعد التالية:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**ملاحظة:** هذه القواعد للتطوير فقط. للإنتاج، يجب تأمينها بشكل أفضل.

### 4. الحصول على بيانات الاتصال

1. اذهب إلى Project Settings (أيقونة الترس بجانب "Project Overview")
2. في تبويب "General"، انزل لـ "Your apps"
3. انقر على أيقونة الويب `</>`
4. أدخل اسم التطبيق: `Abo Shair Shop`
5. لا تحتاج Firebase Hosting الآن
6. انقر "Register app"
7. ستظهر بيانات `firebaseConfig` - انسخها

### 5. تحديث ملف app.js

افتح `app.js` وابحث عن السطور التالية:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

استبدلها ببيانات مشروعك من Firebase.

## التشغيل المحلي

### طريقة 1: باستخدام Python

```bash
python -m http.server 8000
```

ثم افتح: `http://localhost:8000`

### طريقة 2: باستخدام Node.js

```bash
npx http-server
```

### طريقة 3: باستخدام Live Server (VS Code)

1. ثبت امتداد "Live Server" في VS Code
2. انقر بزر الماوس الأيمن على `index.html`
3. اختر "Open with Live Server"

## النشر على Netlify

### الطريقة السريعة (Drag & Drop)

1. اذهب إلى [Netlify](https://www.netlify.com/)
2. سجل دخول أو أنشئ حساب
3. اسحب وأفلت المجلد الكامل في Netlify
4. انتظر حتى يكتمل النشر
5. احصل على رابط التطبيق

### الطريقة المتقدمة (Git)

1. أنشئ مستودع Git:
```bash
git init
git add .
git commit -m "Initial commit"
```

2. ارفع على GitHub
3. اربط Netlify بـ GitHub
4. اختر المستودع
5. انشر التطبيق

## بيانات الدخول

- **اسم المستخدم:** `admin`
- **كلمة المرور:** `shair123`

**مهم:** لتغيير بيانات الدخول، عدل السطور التالية في `app.js`:

```javascript
const CREDENTIALS = {
    username: 'admin',
    password: 'shair123'
};
```

## هيكل قاعدة البيانات

### مجموعة `products`
```javascript
{
  serial: "string",
  purchaseDate: "YYYY-MM-DD",
  name: "string",
  supplier: "string",
  quantity: number,
  buyPrice: number,
  sellPrice: number
}
```

### مجموعة `invoices`
```javascript
{
  customerName: "string",
  dateTime: "YYYY-MM-DDTHH:mm",
  paymentType: "cash" | "installment",
  products: [
    {
      productId: "string",
      name: "string",
      quantity: number,
      buyPrice: number,
      sellPrice: number
    }
  ],
  total: number,
  downPayment: number,
  totalPaid: number,
  remaining: number,
  payments: [
    {
      amount: number,
      dateTime: "string",
      note: "string"
    }
  ]
}
```

## الاستخدام

### إدارة المخزون
1. انقر "إضافة منتج"
2. املأ البيانات المطلوبة
3. احفظ
4. استخدم البحث والفلاتر للعثور على المنتجات

### إنشاء فاتورة
1. انقر "فاتورة جديدة"
2. أدخل اسم العميل
3. اختر نوع الدفع (نقدي أو قسط)
4. أضف المنتجات المطلوبة
5. سيتم خصم الكميات تلقائياً من المخزون

### متابعة الأقساط
1. اذهب إلى قسم "الأقساط"
2. ستجد جميع العملاء مجمعين
3. يظهر المتبقي الكلي لكل عميل
4. انقر "إضافة دفعة" لتسجيل دفعة جديدة

### التقارير
1. اذهب إلى قسم "التقارير"
2. اختر نوع التقرير المطلوب
3. حدد التاريخ
4. انقر "تصدير CSV"
5. أو استخدم "تصدير كل التقارير" لتصدير كل شيء

## العمل أوفلاين

- التطبيق يعمل بدون إنترنت
- يتم حفظ التغييرات محلياً
- عند الاتصال بالإنترنت، تتم المزامنة تلقائياً
- ستظهر رسالة "غير متصل" عند عدم وجود إنترنت

## التثبيت على الهاتف

### Android
1. افتح التطبيق في Chrome
2. انقر على القائمة (...)
3. اختر "Add to Home screen"
4. أكد التثبيت

### iPhone
1. افتح التطبيق في Safari
2. انقر زر المشاركة
3. اختر "Add to Home Screen"
4. أكد التثبيت

## الملفات

- `index.html` - الواجهة الرئيسية
- `styles.css` - التنسيقات
- `app.js` - المنطق والوظائف
- `manifest.json` - إعدادات PWA
- `sw.js` - Service Worker للعمل أوفلاين

## استكشاف الأخطاء

### المشكلة: لا يتم تحميل البيانات
**الحل:** تأكد من:
- بيانات Firebase صحيحة في `app.js`
- قواعد Firestore تسمح بالقراءة والكتابة
- الاتصال بالإنترنت متوفر

### المشكلة: لا يعمل أوفلاين
**الحل:** 
- تأكد من تسجيل Service Worker بنجاح
- افتح DevTools > Application > Service Workers
- تأكد من وجود Service Worker نشط

### المشكلة: لا يمكن التثبيت على الهاتف
**الحل:**
- يجب أن يكون الموقع على HTTPS
- Netlify يوفر HTTPS تلقائياً
- تأكد من ملف `manifest.json` موجود

## الدعم

للأسئلة أو المساعدة، يمكنك:
- فتح Issue على GitHub
- مراجعة [Firebase Documentation](https://firebase.google.com/docs)
- مراجعة [PWA Documentation](https://web.dev/progressive-web-apps/)

## الترخيص

هذا المشروع مفتوح المصدر ومتاح للاستخدام الحر.

---

صنع بـ ❤️ لمعرض أبو شعير
