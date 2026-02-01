# دليل إعداد Firebase - خطوة بخطوة

## الخطوة 1: إنشاء حساب Firebase

1. اذهب إلى: https://console.firebase.google.com/
2. سجل الدخول بحساب Google الخاص بك
3. إذا لم يكن لديك حساب، أنشئ حساب Google جديد

## الخطوة 2: إنشاء مشروع جديد

1. انقر على "إضافة مشروع" أو "Add project"
2. أدخل اسم المشروع: `abo-shair-shop` (أو أي اسم تفضله)
3. انقر "متابعة"
4. (اختياري) يمكنك تعطيل Google Analytics - اختر "تعطيل" ثم "إنشاء المشروع"
5. انتظر حتى يكتمل إنشاء المشروع (حوالي 30 ثانية)
6. انقر "متابعة"

## الخطوة 3: إنشاء قاعدة بيانات Firestore

1. من القائمة اليمنى، اختر "Firestore Database"
2. انقر "إنشاء قاعدة بيانات" أو "Create database"
3. اختر موقع قاعدة البيانات:
   - للشرق الأوسط: اختر `europe-west1` (بلجيكا) - الأقرب
   - أو اختر أي موقع آخر
4. اختر "البدء في وضع الاختبار" أو "Start in test mode"
   - هذا يسمح بالقراءة والكتابة بدون قيود (للتطوير فقط)
5. انقر "إنشاء" أو "Create"
6. انتظر حتى يتم إنشاء قاعدة البيانات

## الخطوة 4: إعداد قواعد الأمان

1. في صفحة Firestore، انقر على تبويب "Rules"
2. استبدل القواعد الموجودة بالتالي:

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

3. انقر "نشر" أو "Publish"

⚠️ **تحذير:** هذه القواعد تسمح بالوصول الكامل لأي شخص. للاستخدام التجريبي فقط.

### قواعد أمان أفضل (للإنتاج)

بعد التأكد من عمل التطبيق، استبدل القواعد بالتالي:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // السماح بالقراءة والكتابة فقط من النطاق المحدد
    match /{document=**} {
      allow read, write: if request.auth != null || 
                            request.headers.origin.matches('https://your-app-name.netlify.app');
    }
  }
}
```

استبدل `your-app-name` باسم تطبيقك على Netlify.

## الخطوة 5: الحصول على مفاتيح الاتصال

1. انقر على أيقونة الترس ⚙️ بجانب "Project Overview"
2. اختر "Project settings"
3. انزل لأسفل حتى تجد "Your apps"
4. انقر على أيقونة الويب `</>`
5. أدخل اسم التطبيق: `Abo Shair Shop`
6. **لا تختار** "Also set up Firebase Hosting"
7. انقر "تسجيل التطبيق" أو "Register app"
8. ستظهر لك بيانات `firebaseConfig` - **انسخها بالكامل**

ستبدو هكذا:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "abo-shair-shop.firebaseapp.com",
  projectId: "abo-shair-shop",
  storageBucket: "abo-shair-shop.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

9. انقر "متابعة إلى وحدة التحكم"

## الخطوة 6: تحديث التطبيق

1. افتح ملف `app.js` في محرر النصوص
2. ابحث عن هذه السطور في بداية الملف:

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

3. استبدلها ببيانات مشروعك التي نسختها
4. احفظ الملف

## الخطوة 7: اختبار الاتصال

1. شغّل التطبيق محلياً (راجع README.md)
2. افتح التطبيق في المتصفح
3. سجل الدخول بـ:
   - اسم المستخدم: `admin`
   - كلمة المرور: `shair123`
4. حاول إضافة منتج جديد
5. إذا نجحت العملية، الاتصال يعمل! ✅

## الخطوة 8: التحقق من البيانات

1. ارجع إلى Firebase Console
2. اختر "Firestore Database" من القائمة
3. ستجد مجموعة (Collection) جديدة اسمها `products`
4. افتحها لترى المنتج الذي أضفته

## استكشاف الأخطاء الشائعة

### خطأ: "Permission denied"
**السبب:** قواعد الأمان لا تسمح بالوصول
**الحل:** تأكد من أنك في وضع الاختبار (test mode) أو راجع قواعد الأمان

### خطأ: "Firebase: No Firebase App"
**السبب:** بيانات الاتصال غير صحيحة
**الحل:** تأكد من نسخ جميع بيانات `firebaseConfig` بشكل صحيح

### خطأ: لا يتم حفظ البيانات
**السبب 1:** لا يوجد اتصال بالإنترنت
**السبب 2:** خطأ في بيانات الاتصال
**الحل:** تحقق من الاتصال وافتح Developer Tools (F12) لرؤية الأخطاء

### خطأ: البيانات لا تظهر
**السبب:** قد يكون هناك تأخير في المزامنة
**الحل:** أعد تحميل الصفحة (F5)

## نصائح مهمة

### 1. النسخ الاحتياطي
يمكنك تصدير البيانات من Firestore:
1. اذهب إلى Firestore Database
2. انقر على النقاط الثلاث (...)
3. اختر "Export"

### 2. مراقبة الاستخدام
- Firebase المجاني يسمح بـ 50,000 قراءة/يوم
- راقب الاستخدام من تبويب "Usage"
- للمحلات الصغيرة، هذا أكثر من كافٍ

### 3. تأمين البيانات (مهم جداً!)
بعد الانتهاء من التطوير:
1. غيّر قواعد Firestore للسماح فقط من نطاقك
2. فعّل App Check للحماية من الاستخدام غير المصرح
3. راقب السجلات بانتظام

## روابط مفيدة

- Firebase Console: https://console.firebase.google.com/
- Firebase Docs: https://firebase.google.com/docs
- Firestore Pricing: https://firebase.google.com/pricing

## الحصول على المساعدة

إذا واجهت مشاكل:
1. تأكد من اتباع الخطوات بالترتيب
2. افتح Developer Tools (F12) وانظر في تبويب Console للأخطاء
3. تأكد من أن بيانات Firebase صحيحة 100%
4. جرب إعادة إنشاء المشروع من الصفر

---

بالتوفيق! 🎉
