# خريطة الربط بين Figma والكود — Design-to-Code Mapping

| شاشة Figma | Route | مكوّن/صفحة React | الملف | البيانات | الدور | ملاحظات Backend/API |
|---|---|---|---|---|---|---|
| U01 الرئيسية | `/` | `HomePage` | `src/pages/user/HomePage.jsx` | عقارات، مؤشرات المنطقة، سعر الصرف | عام | `GET /api/properties`، `GET /api/fx/current` (مقترح) |
| U02 الاستكشاف (قائمة) | `/properties` | `ExplorePage` + `PropertyFilters` | `pages/user/ExplorePage.jsx` | عقارات + فلاتر | عام | فلترة على الخادم عبر query params |
| U03 الخريطة | `/properties/map` | `MapPage` + `MapView` | `pages/user/MapPage.jsx` | عقارات + مواقع على مستوى المنطقة | عام | يحتاج إحداثيات موثوقة قبل خريطة حقيقية |
| U04 تفاصيل العقار | `/properties/:id` | `PropertyDetailsPage` | `pages/user/PropertyDetailsPage.jsx` | عقار، تقدير، مصدر، مشابهات | عام | `GET /api/properties/:id` |
| U05 التقييم (نموذج) | `/valuation` | `ValuationPage` + `ValuationForm` | `pages/user/ValuationPage.jsx` | مدخلات المستخدم | عام (حفظ للـ User) | `POST /api/valuations` |
| U06 نتيجة التقييم | `/valuation/result` | `ValuationResultPage` + `ValuationResult` | `pages/user/ValuationResultPage.jsx` | نطاق، فرق، سعر صرف، مقارنات | عام | يجب أن يعيد الخادم سعر الصرف المستخدم ومصدره |
| U07/U08 البحث بالصورة | `/visual-search` | `VisualSearchPage` + `ImageUploadPanel` | `pages/user/VisualSearchPage.jsx` | ملف صورة، نتائج | User (الزائر معاينة) | `POST /api/visual-search` (multipart) |
| U09 المستشار | `/assistant` | `AssistantPage` | `pages/user/AssistantPage.jsx` | سياق عقار، رسائل | User (الزائر 3 رسائل) | `POST /api/assistant/messages` |
| U10 المقارنة | `/compare` | `ComparePage` | `pages/user/ComparePage.jsx` | قائمة مقارنة المستخدم | User | تخزين قائمة المقارنة لكل مستخدم |
| U11 أسعار الصرف | `/currency` | `CurrencyPage` | `pages/user/CurrencyPage.jsx` | القيمة الحالية والسجل | عام (قراءة فقط) | `GET /api/fx/current`، `GET /api/fx/history` |
| U12 لوحتي | `/dashboard` | `DashboardPage` | `pages/user/AccountPages.jsx` | بيانات المستخدم الحالي | User | `GET /api/me/*` (مالك البيانات فقط) |
| U13 المفضلة | `/dashboard/favorites` | `FavoritesPage` | `pages/user/AccountPages.jsx` | مفضلة المستخدم | User | `GET/POST/DELETE /api/me/favorites` |
| U14 سجل التقييمات | `/dashboard/valuations` | `ValuationHistoryPage` | `pages/user/AccountPages.jsx` | تقييمات + سعر الصرف وقتها | User | `GET /api/me/valuations` |
| U15 سجل المحادثات | `/dashboard/conversations` | `ConversationsPage` | `pages/user/AccountPages.jsx` | محادثات المستخدم | User | لا يطّلع عليها Admin افتراضياً |
| U16 الإعدادات | `/dashboard/settings` | `SettingsPage` | `pages/user/AccountPages.jsx` | ملف المستخدم | User | الدور والبريد غير قابلين للتعديل |
| S01–S03 المصادقة | `/login`، `/register`، `/forgot-password` | `LoginPage`، `RegisterPage`، `ForgotPasswordPage` | `pages/auth/AuthPages.jsx` | — | زائر | التوجيه حسب الدور المخزن في الحساب |
| S04 403 | `/403` وأي `/admin/*` لغير المدير | `AccessDeniedPage` | `pages/system/SystemPages.jsx` | — | — | الخادم يعيد 403 أيضاً |
| S05 404 | أي مسار غير معروف | `NotFoundPage` | `pages/system/SystemPages.jsx` | — | — | — |
| S06 انتهاء الجلسة | `/session-expired` | `SessionExpiredPage` | `pages/system/SystemPages.jsx` | — | — | انتهاء التوكن ← 401 |
| S07 الحالات | (مكوّنات) | `EmptyState`، `LoadingState`، `ErrorState`، `Note`، Toasts | `components/ui/Feedback.jsx` | — | — | — |
| S08 حوار التأكيد | (مكوّن) | `ConfirmDialog` | `components/ui/Feedback.jsx` | — | Admin | الإجراءات الحساسة تُسجّل Audit |
| A01 نظرة عامة | `/admin` | `AdminOverview` | `pages/admin/AdminCore.jsx` | مؤشرات تشغيل (Demo) | Admin | — |
| A02/A03 المستخدمون | `/admin/users`، `/admin/users/:id` | `AdminUsers`، `AdminUserDetail` | `pages/admin/AdminCore.jsx` | حسابات وحالاتها | Admin | `PATCH /api/admin/users/:id/status` |
| A04 الأدوار والصلاحيات | `/admin/permissions` | `AdminPermissions` | `pages/admin/AdminCore.jsx` | `PERMISSION_MATRIX` | Admin | للعرض فقط — لا أدوار جديدة |
| A05/A06 بيانات العقارات | `/admin/properties`، `/admin/properties/:id` | `AdminProperties`، `AdminRecordReview` | `pages/admin/AdminData.jsx` | سجلات خام ومستخرجة | Admin | `GET /api/admin/records` |
| A07 مصادر الجمع | `/admin/data-sources` | `AdminDataSources` | `pages/admin/AdminData.jsx` | مصادر | Admin | الإضافة معطّلة حتى يدعمها الخادم |
| A08 خط المعالجة | `/admin/pipeline` | `AdminPipeline` | `pages/admin/AdminData.jsx` | مراحل وتشغيلات | Admin | `GET /api/admin/pipeline/runs` |
| A09 أسعار الصرف | `/admin/currency` | `AdminCurrency` | `pages/admin/AdminData.jsx` | سجل الأسعار | Admin | `POST /api/admin/fx` (مخطط) |
| A10 نماذج AI | `/admin/ai-models` | `AdminModels` | `pages/admin/AdminData.jsx` | إصدارات ومقاييس | Admin | التدريب/النشر معطّل |
| A11 المراقبة | `/admin/monitoring` | `AdminMonitoring` | `pages/admin/AdminData.jsx` | خدمات وسجلات | Admin | `GET /api/admin/logs` |
| A12 سجل التدقيق | `/admin/activity` | `AdminActivity` | `pages/admin/AdminData.jsx` | Audit (Demo) | Admin | فقط إن دعمه الخادم |
| A13 حساب المدير | `/admin/profile` | `AdminProfile` | `pages/admin/AdminCore.jsx` | بيانات المدير | Admin | لا رفع صلاحيات ذاتي |

## المكوّنات المشتركة ↔ مكوّنات Figma
| Figma | React |
|---|---|
| `Icon/*` | `components/ui/Icon.jsx` (نفس المسارات) |
| `Button` (Type × State) | `components/ui/Button.jsx` |
| `StatusBadge`، `DemoTag` | `components/ui/Badge.jsx` |
| `Input` | `components/ui/Form.jsx` (`TextField`، `SelectField`، `ChoiceField`، `Checkbox`) |
| `PropertyCard`، `Photo` | `components/property/PropertyCard.jsx`، `PropertyImage.jsx` |
| `CurrencyRateIndicator` | `components/layout/CurrencyRateIndicator.jsx` |
| `SearchBar` | `components/property/SearchBar.jsx` |
| `Sidebar/User`، `TopBar/User`، `BottomNav` | `components/layout/UserLayout.jsx` |
| `Sidebar/Admin`، `TopBar/Admin` | `components/layout/AdminLayout.jsx` |
| `KPI Card`، `Tab`، AdminTable | `components/ui/Data.jsx` |
| `ChatBubble` | `.msg-user` / `.msg-assistant` في `AssistantPage.jsx` |
| `State` | `components/ui/Feedback.jsx` |
| `MapPin` | `components/property/MapView.jsx` |
| Variables (Color/Spacing/Radius) | `src/styles/theme.css` |
