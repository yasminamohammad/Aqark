# عقار AI — Aqaar AI (real-estate-pwa)

منصة ذكية لتقييم العقارات والتنبؤ بمتوسط أسعارها في السوق السوري، مع مستشار استثماري حواري.
الواجهة مبنية بـ **Vite + React** كتطبيق PWA يدوي (`public/manifest.json` + `public/sw.js`)،
وتطابق تصميم Figma المعتمد: https://www.figma.com/design/PmZCoCImz3lZT5cY3J6t0R

## التشغيل
```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview
```
لا توجد مكتبات إضافية غير `react` و`react-dom` (التوجيه مكتوب داخل `src/router/Router.jsx`).

### حسابات تجريبية
| الدور | البريد | كلمة المرور |
|---|---|---|
| User | `user@aqaar.ai` | `demo1234` |
| Admin | `admin@aqaar.ai` | `admin1234` |

الدور يُقرأ من سجل الحساب بعد الدخول — لا يوجد اختيار للدور في الواجهة، والتسجيل العام ينشئ `User` فقط.

## بنية الملفات
```
real-estate-pwa/
├─ public/            icons/, favicon.svg, icons.svg, manifest.json, sw.js
├─ src/
│  ├─ assets/         (أصول ثابتة عند الحاجة)
│  ├─ components/
│  │  ├─ layout/      UserLayout (Sidebar+TopBar+BottomNav), AdminLayout, AuthLayout, Brand, CurrencyRateIndicator
│  │  ├─ ui/          Icon, Button, Badge/DemoTag, Form, Feedback (States, ConfirmDialog), Data (KPI, Table, Tabs), Charts
│  │  ├─ property/    PropertyCard, PropertyImage, PropertyFilters, SearchBar, MapView, ImageUploadPanel
│  │  └─ valuation/   ValuationForm, ValuationResult
│  ├─ context/        AuthContext (جلسة ودور)، AppDataContext (بيانات المستخدم، التنبيهات، سعر الصرف)
│  ├─ data/           demo.js (كل البيانات التجريبية)، photos.js (صور Unsplash توضيحية)
│  ├─ i18n/           translations.js، I18nProvider.jsx (عربي RTL / إنجليزي LTR)
│  ├─ pages/          user/، admin/، auth/، system/
│  ├─ router/         Router.jsx (History API)، routes.jsx (جدول المسارات والصلاحيات)
│  ├─ services/       api.js (عقود API مقترحة)، valuationEngine.js، advisorEngine.js، propertyQuery.js، storage.js
│  ├─ styles/         theme.css (نفس متغيرات Figma)
│  ├─ App.css، App.jsx، index.css، main.jsx
├─ index.html، vite.config.js، package.json، .oxlintrc.json، .gitignore
```

## المسارات
**عامة/مستخدم:** `/`، `/properties`، `/properties/map`، `/properties/:id`، `/valuation`، `/valuation/result`،
`/visual-search`، `/assistant`، `/compare`، `/currency`
**حسابي (User):** `/dashboard`، `/dashboard/favorites`، `/dashboard/valuations`، `/dashboard/conversations`، `/dashboard/settings`
**المصادقة والنظام:** `/login`، `/register`، `/forgot-password`، `/session-expired`، `/403`، وأي مسار آخر ← 404
**Admin فقط:** `/admin`، `/admin/users`، `/admin/users/:id`، `/admin/permissions`، `/admin/properties`، `/admin/properties/:id`،
`/admin/data-sources`، `/admin/pipeline`، `/admin/currency`، `/admin/ai-models`، `/admin/monitoring`، `/admin/activity`، `/admin/profile`

## الصلاحيات (RBAC)
- زائر يفتح مسار حساب أو إدارة ← تحويل إلى `/login?next=…`.
- User يفتح `/admin/*` ← صفحة 403 داخل واجهة المستخدم، دون عرض أي بيانات إدارية.
- بيانات المفضلة والتقييمات والمحادثات مخزنة باسم المستخدم الحالي فقط، ولا يوجد مسار يختار مستخدماً آخر.
- **مهم:** هذه حماية على مستوى الواجهة فقط. يجب أن يتحقق الـ Backend من التوكن والدور وملكية البيانات في كل طلب.

## ما هو تجريبي (Demo) وما يحتاج Backend
- كل الأسعار وسعر الصرف وأرقام السوق ومقاييس النماذج في `src/data/demo.js` وموسومة «بيانات تجريبية» في الواجهة.
- `services/valuationEngine.js`: معادلة شفافة مؤقتة بدل نموذج التنبؤ — النتيجة دائماً **نطاق متوقع** ولا تُعرض نسبة ثقة.
- `services/advisorEngine.js`: ردود مبنية على قواعد بدل خدمة المحادثة — يفصل العائد الإجمالي عن الصافي ولا يضمن الربح.
- البحث بالصورة: يتحقق من نوع/حجم الملف ويعرض معاينة، والنتائج تجريبية بلا درجة تشابه.
- `services/api.js`: كل الـ endpoints **مقترحة** (status: proposed). عند ضبط `VITE_API_BASE` تُستدعى بدلاً من البيانات التجريبية.
- الأزرار غير المدعومة (إضافة مصدر، إعادة التدريب، نشر إصدار، تصدير CSV) معطّلة وموسومة Demo.

## الصور
`src/data/photos.js` يستخدم روابط Unsplash (رخصة مجانية) كصور توضيحية، ومعها في الواجهة ملاحظة
«صور توضيحية — ليست إعلانات عقارية فعلية». إذا فشل تحميل صورة يظهر بديل بهوية المنصة تلقائياً.

## قواعد التصميم المطبقة
- لا توجد أي حركة: `index.css` يلغي كل `transition` و`animation`؛ حالات Hover/Focus تغيّر اللون أو الحدود فقط.
- RTL حقيقي عبر `dir` على `<html>` وخصائص CSS المنطقية (inline-start/end)؛ الأيقونات الاتجاهية تنعكس تلقائياً.
- Desktop 1440، Tablet (الشريط الجانبي يطوى لأيقونات ≤1024)، Mobile (شريط سفلي بخمس وجهات ≤767).

## دمج هذه النسخة مع مشروعك
الملفات التي تحمل نفس أسماء ملفاتك (`App.css`، `App.jsx`، `index.css`، `main.jsx`، `styles/theme.css`،
`i18n/translations.js`، `public/manifest.json`، `public/sw.js`، `index.html`، `package.json`) هي نسخ كاملة جديدة.
قارنيها بملفاتك (Compare في VS Code) قبل الاستبدال، خصوصاً `package.json` إذا كانت لديك إصدارات أو سكربتات مختلفة.
القاعدة `.primary-btn` الموجودة سابقاً في `App.css` محفوظة.
