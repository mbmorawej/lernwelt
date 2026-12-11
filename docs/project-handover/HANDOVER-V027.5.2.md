# آرشیو تاریخی — وضعیت پیش از V027.5.3

# سند انتقال و ادامه پروژه LernfachIT
**نسخه سند: 2026-12-11 | آخرین نسخه آزمایش‌شده Studio: V027.5.2 | مرحله پیشنهادی بعدی: V027.5.3**

این سند برای ارسال به چت جدید ChatGPT تهیه شده است. هدف آن حفظ تمام تصمیم‌های مهم، وضعیت واقعی پروژه، مسیر کدها، نتایج آزمون‌ها، اشکالات باز و دستور ادامه کار است. این سند جایگزین فایل‌های اصلی GitHub یا گزارش خام نیست؛ بسته کامل انتقال شامل گزارش‌ها و فایل‌های همراه است. اطلاعات شخصی غیرمرتبط، رمز، PAT، کلید SSH و سایر اسرار عمداً در سند قرار نگرفته‌اند.

## 0. دستور مستقیم برای دستیار چت جدید

- این سند را کامل بخوان و آن را مبنای ادامه پروژه قرار بده. اسم پروژه **LernfachIT** است، نه LernWelt؛ نام مخزن و URL قدیمی عمداً حفظ شده‌اند.
- قبل از تغییر، آخرین وضعیت مخزن `mbmorawej/lernwelt`، شاخه `main`، فایل‌های مربوطه و آخرین Pages deployment را با GitHub connector بررسی کن. اگر GitHub در دسترس نبود، صریح اعلام کن؛ دسترسی یا اجرای انجام‌نشده را ادعا نکن. اطلاعات اتصال حساب از طریق خود ChatGPT/Plugins مدیریت می‌شود؛ سند انتقال مجوز جدید یا رمز نیست.
- آخرین نسخه Studio، V027.5.2، در GitHub ثبت و منتشر شده و کاربر آزمون‌های تعامل را انجام داده است. دوباره از V027.4 یا نسخه‌های قدیمی شروع نکن. کار بعدی V027.5.3 است: Hardware Geometry Calibration & Repair. این نسخه هنوز ساخته نشده است.
- دستور اجرای تغییرات/انتشار کاربر «برو بریم» است؛ در صورت تأیید صریح معادل آن نیز اجرا کن. پیشنهاد یا ارسال گزارش به معنای مجوز تغییر نیست. هنگام انتقال چت، بدون تأیید جدید روی GitHub چیزی تغییر نده. اگر فرمان اجرا صریح است، دوباره سؤال تأیید نپرس.
- از نسخه موجود محافظت کن. قبل از تغییر تولیدی، پشتیبان معتبر بگیر، SHA را ثبت کن. قاعده پشتیبان‌گیری مورد نظر کاربر حداکثر دو نسخه فعال است؛ نسخه‌های آرشیوی تاریخی موجود را بدون اجازه پاک نکن. توسعه را به صورت نسخه جدید و غیرمخرب انجام بده. مدل‌های GLB اصلی، LF1، داشبورد و کتابخانه قدیمی نباید از بین بروند.
- زبان پاسخ به کاربر فارسی، UI و اصطلاحات آموزشی آلمانی (واژه‌های فنی آلمانی/انگلیسی به همان شکل) است. راهنما واضح و کوتاه، با دکمه دقیق و محل آن باشد. مراحل منوی سمت چپ را بی‌دلیل دوباره تغییر نده. کاربر از رفت‌وبرگشت میان منوها، پیام‌های مبهم و تست‌های تکراری ناراضی است.
- بعد از هر نسخه: لینک مستقیم قابل استفاده، وضعیت واقعی commit/Pages، تفاوت‌ها، آزمون‌های واقعاً اجراشده و انجام‌نشده، راهنمای تست مختصر با نتیجه مورد انتظار و نام فایل خروجی بده. هر ایراد یا محدودیت را بگو. از ادعای کار پس‌زمینه یا وعده زمان تحویل خودداری کن.
- در پایان هر مرحله مهم، مخصوصاً انتشار و دریافت گزارش آزمون، سند انتقال به‌روز را به‌عنوان فایل قابل دریافت بساز. این سند باید آخرین وضعیت واقعی، SHA، شواهد، اقدامات باقی‌مانده و مجوز اجرا را منعکس کند. دستیار نمی‌تواند زمان پر شدن چت یا شروع چت جدید را از پیش تضمین کند؛ این فایل‌ها باید به‌طور منظم در نقاط توقف تولید شوند.

## 1. هدف محصول و اصول طراحی

LernfachIT پلتفرم آموزش تعاملی IT برای Fachinformatiker Systemintegration و آمادگی AP1/AP2 است. آموزش آلمانی، محیط سه‌بعدی واقعی، تمرین عملی و سنجش پیشرفت، به جای تصاویر تزئینی یا مدل‌های ساختگی. هر قطعه واقعی باید قابلیت بررسی، کلیک روی بخش‌ها برای درس مربوطه، نصب صحیح، اتصال و در نهایت شبیه‌سازی عملکرد داشته باشد.

هدف LF1: Switch واقعی Cisco با Portهای قابل کلیک، Monitor، Tablet/Stele، درس‌ها و داشبورد سه‌بعدی؛ حالت خاموش اولیه Monitor همراه صوت راهنما؛ شروع با Fachrichtung → Kurs/AP1/AP2 → Lernfeld؛ نمایش واقعی محتوا روی صفحه Monitor؛ Glass Dock پایین مانند Instagram با آیکون‌ها، بدون منوی جانبی مزاحم؛ Zoom فقط مدل، Browser Zoom کنترل‌شده؛ برگشت از درس به Lernfeld؛ نمایش Sources، Text lesen، Markieren/Notiz؛ پیشرفت درس‌ها بدون تکرار کارت‌های آماری، XP/Level/Regeln حفظ شوند. طراحی Responsive در Portrait/Landscape، به‌خصوص iPhone/Safari. صفحه ورودی مدرن و انیمیشن با کیفیت (طرح ترکیبی AB)، نام سایت مشخص. این ویژگی‌ها در توسعه‌های قدیمی وجود داشتند یا به‌عنوان خواسته ثبت شدند؛ وضعیت فعلی همه آن‌ها مستقلاً دوباره تست نشده است. هنگام توسعه LF2 آن‌ها را حذف نکن.

هدف LF2: Hardware Campus شامل کتابخانه قطعات، PC-Konfigurator (انتخاب Mainboard و نمایش قطعات سازگار)، Meine Projekte و Montage-Labor. استفاده از مدل واقعی Case, Mainboard, CPU, RAM, GPU, SSD, CPU-Kühler, Netzteil، پیچ‌ها، قفل‌ها، کابل‌ها، پنل کیس، مسیر هوا. مقیاس واقعی، نصب دقیق در نقاط اتصال، تشخیص برخورد، امکان باز/بسته کردن واقعی درب و مکانیزم‌ها، دسترسی به Rear I/O و کارت‌های توسعه. هیچ کوچک‌کردن برای جا شدن یا نمایش نصب غلط به‌عنوان موفق مجاز نیست.

هدف بلندمدت: Workstation با Monitor قابل روشن شدن، POST/BIOS مبتنی بر وضعیت مونتاژ، سپس محیط واقعی Windows 11 / Windows Server و تمرین Hyper-V، نصب VM و خدمات سرور. این بخش VM واقعی هنوز پیاده نشده است؛ یک UI شبیه‌سازی را ماشین مجازی واقعی معرفی نکن. نیاز به زیرساخت مجاز، مجوز سیستم‌عامل، منابع، امنیت، احراز هویت و بررسی Nested Virtualization دارد. ابتدا تکمیل هندسه، مکانیک و اتصال‌های سخت‌افزار.

## 2. مخزن، آدرس‌ها و دسترسی (بررسی مجدد در همین نوبت)

- GitHub repository: https://github.com/mbmorawej/lernwelt
- Owner / repo: `mbmorawej/lernwelt`، شاخه `main`؛ مخزن عمومی گزارش شده است.
- Production Pages: https://mbmorawej.github.io/lernwelt/
- آخرین Studio مستقیم: https://mbmorawej.github.io/lernwelt/engineering-workflow-v027-5-2.html
- Studio آرشیو/ورودی جدید: https://mbmorawej.github.io/lernwelt/engineering-studio-v027-4-1.html
- Studio قدیمی که index فعلاً به آن لینک دارد: https://mbmorawej.github.io/lernwelt/engineering-studio-v027-4.html
- Pages runs: https://github.com/mbmorawej/lernwelt/actions
- API وضعیت انتشار: `https://api.github.com/repos/mbmorawej/lernwelt/actions/runs?per_page=5`

GitHub connector قبلاً خواندن، ایجاد، به‌روزرسانی و Git tree/commit/ref را انجام داده است؛ در نوبت ایجاد این سند خواندن فایل‌ها و Actions دوباره موفق بود. مجوز نوشتن در این نوبت با تغییر آزمایشی تست نشده، چون هیچ تغییر GitHub درخواست نشده است. در چت جدید از connector متصل GitHub استفاده کن، نه حدس زدن محتوای فایل‌ها. ابزارهای کشف‌شده در محیط پیشین: `mcp__GitHub__fetch_file({repository_full_name,path})`، `mcp__GitHub__create_file({repository_full_name,path,content,message})`، `mcp__GitHub__update_file({repository_full_name,path,sha,content,message})`، `mcp__GitHub__fetch({url})`؛ `.result.content` و `.result.sha` در پاسخ خواندن. ابزارها را از فهرست موجود در چت جدید کشف و schema آن‌ها را بررسی کن. برای فایل باینری بزرگ محدودیت connector وجود داشته؛ از تحلیل مرورگری یا فایل واقعی قابل دسترس استفاده کن. Git tree کم‌سطح قبلاً Pages را خودکار فعال نکرده بود؛ commit معمولی فایل HTML باعث اجرای Pages شده است. موفق بودن build با تست WebGL در مرورگر یکسان نیست.

**آخرین وضعیت بررسی شده 11.12.2026:** Pages build and deployment برای commit `fcd863860d6c11a9b38e8e2f89ed8ae22e40d831` موفق، پایان 19:50:29 UTC. این commit لینک Studio جدید را به V027.5.2 تغییر داد. نسخه صفحه بعد از اصلاح جداسازی: commit `3df3ce9e149be3bf10db00d08947f3e72adc7e0d`، Pages موفق 19:49:35 UTC. هیچ commit جدیدی برای این سند ایجاد نشده است.

**نکته مهم مسیر ورود:** `index.html` هنوز نسخه V027.4.0 است و لینک آن `engineering-studio-v027-4.html` می‌باشد. نسخه جدید workflow در `engineering-studio-v027-4-1.html` لینک شده، نه الزاماً در Studio قدیمی یا index. بنابراین صفحه جدید با لینک مستقیم در دسترس است، اما اتصال کامل مسیر تولیدی هنوز کار باز است و باید پس از تأیید کاربر انجام شود. برای جلوگیری از حذف قابلیت‌های LF1، فعلاً index تغییر نکند.

### SHAهای تأییدشده (blob SHA، نه commit SHA)

| فایل | SHA |
|---|---|
| `index.html` | `4ad6bcd7fb720eae78ce7ebc5ff282e727ad6d2b` |
| `backup-production-v026-8-before-v027-4.html` | `740a56424f8d484489ff4da0f5b5a96d3fdc02e4` |
| `engineering-studio-v027-4.html` | `4b51f3d47fb10c68251f871ae146f22c7d2e532` (اصلاح: مقدار معتبر در خط بعد) |

مقدار معتبر `engineering-studio-v027-4.html`: `4b51f3d47fb10c68251f871ae146f22c7d2e532`.

| فایل | SHA |
|---|---|
| `engineering-studio-v027-4-1.html` | `c0bae8cf466b8869d2585fa0fb6895e83ce99b0f` |
| `engineering-workflow-v027-5-2.html` | `1f36a6bd54a6913e432be786c6586e3515d7ad81` |
| `hardware/catalog/components-v027-4-1.json` | `28312a56baf13bf0f7c8f7a003a55c7d30a8e388` |
| `hardware/engine/display-isolation-v027-5-2.js` | `65e837602e80d78cabbf0d0a34fbd88939a21696` |
| `hardware/connector-engine-v026-0.js` | `94e0359661f2aeeda83f60ace6935c4f80461dfb` |
| `hardware-preview-v025-6.js` | `06fbf3f1cde2642325082bb41a3265a47ced45ff` |
| `montage-projects-v026-3.html` | `2e86da877d5d4ccab312d5e6c26873bdebcc39d4` |
| `hardware-lab-v027-3.html` | `be888e82cafe0a771b4da6ba479b77307b600159` |

پشتیبان تولیدی قبل از V027.4: commit `9b35337edf197685839165f089c48ab92d0848e7`؛ index جدید V027.4.0 commit `b5cfee994861ffbbb356e448a1249b48383b41cb`. نسخه‌های تاریخی دیگر باقی مانده‌اند.

## 3. معماری مصوب UHEE

**UHEE = Universal Hardware Engineering Engine**. موتور مشترک پشت صحنه، نه سایت مستقل، با Hardware Campus برای یادگیرنده و Engineering Studio برای مدیر. کنترل دسترسی واقعی مدیر هنوز پیاده نشده است؛ پنهان کردن لینک یا عنوان Administration احراز هویت نیست.

- کتابخانه مرکزی و Registry استانداردها، شناسنامه دیجیتال قطعه با نسخه/منبع/مجوز/SHA-256/مدل/ابعاد معتبر/شواهد؛ داده فنی مستقل از هندسه. Anchor شامل type, gender, positionMm, quaternion, mating tolerance، حالت تأیید و شواهد. وضعیت‌ها compatible, conditional, incompatible, unknown. unknown هرگز تأیید خودکار نیست.
- Geometry extractor، تشخیص Mesh و نقاط اتصال، تشخیص سوراخ/پایه، تبدیل صلب (proper rotation + translation)، سپس BVH و مسیر ورود، دسترسی واقعی کانکتور، قفل، پیچ، کابل، توان، جریان هوا، تشخیص خطا، POST/BIOS. یکپارچه با ذخیره پروژه. از کد قبلی به جای ساخت موتورهای موازی استفاده کن.
- هندسه glTF معمولاً متر، گزارش mm، right-handed Y-up. محور و واحد را بررسی کن؛ یک GLB عمومی مدرک فنی Socket، DDR، BIOS یا Pinout نیست.
- `hardware/connector-engine-v026-0.js`: connectorTypes، validateAnchor، checkConnection، validateProfile؛ نوع/gender، allowedTargets، ولتاژ/جریان، اشغال، طول، زاویه/فاصله، برخورد. طرح قدیمی position در مقابل positionMm جدید؛ مهاجرت دقیق لازم است.
- `hardware-preview-v025-6.js`: renderer مشترک و lazy preview، gzip، allowlist، dispose. `montage-projects-v026-3.html`: localStorage پروژه، انتخاب draft؛ مکانیک کامل هنوز ذخیره نمی‌شود. `hardware-lab-v027-3.html`: آموزش CPU/GPU/RAM/SSD/cooler، قفل و پیچ و انیمیشن، برخی نقاط hardcoded؛ موتور عمومی نیست. `workstation-v026-8.html` مقیاس کل مجموعه را برای جا شدن تغییر می‌داد؛ نباید مبنای مونتاژ معتبر باشد.

## 4. کتابخانه مدل‌ها (مسیرهای واقعی در ریشه repo)

کاتالوگ فعلی `hardware/catalog/components-v027-4-1.json`، از کاتالوگ‌های قبلی `components-v025-6.json` و `components-v027-4.json` به شکل افزایشی ایجاد شده. منبع و مجوز طبق کاتالوگ (تأیید مجدد مستقل مجوز انجام نشده):

| ID | فایل | مجوز/منبع |
|---|---|---|
| board-atx | atx-motherboard-optimized.glb | CC0-1.0; https://innerscene.com/ |
| case-open-atx | open-mid-tower-pc-case.glb | CC0-1.0; https://www.innerscene.com/tools/library/3d-parts/open-mid-tower-pc-case-089c34c8 |
| cpu-7600x | ryzen-7600x-fit.glb.gz | CC-BY-4.0; https://skfb.ly/pKoWp |
| ram-ddr5 | ram-corsair-ddr5.glb.gz | CC-BY-4.0; https://skfb.ly/pIONC |
| gpu-black | gpu-black.glb.gz | CC-BY-4.0; https://skfb.ly/pKosX |
| ssd-sn7100 | ssd-wd-sn7100.glb.gz | CC-BY-4.0; https://skfb.ly/pK9YD |
| cooler-wraith | cooler-wraith-stealth.glb.gz | CC-BY-4.0; https://skfb.ly/pJXNM |
| cooler-vinish | cpu-cooler.glb | CC-BY-4.0; https://vinish.dev/free-3d-models/ |
| psu-basic | power_supply_-_basic.glb | CC-BY-4.0; https://skfb.ly/6WMWT |

مدل‌های دیگر: `atx-motherboard.glb` (نسخه خام)، `tower-workstation-pc.glb` (کیس بسته، برای مونتاژ دقیق رد شده)، `desktop-monitor-24-inch.glb` (مدل مانیتور واقعی، 16:9، صفحه تقریباً 527×296 mm، ابعاد اسمی 540.88×180×416.37 mm). دو فایل tower و monitor در Project نیز موجود و در بسته انتقال کپی شده‌اند. `open-mid-tower-pc-case.glb` حدود 21.4 MB و board optimized حدود 8.3 MB؛ به علت محدودیت باینری connector تحلیل مرورگر استفاده شد. فایل GLBهای دیگر از GitHub تهیه شوند. قبلاً انتقال raw از Library مشکل داشت؛ با فایل‌های مستقیم و repo حل شد. این سند هیچ credential حمل نمی‌کند.

## 5. تاریخچه مهندسی و محل کدها

تمام مسیرهای HTML در ریشه مخزن، JSهای جدید زیر `hardware/engine/` مگر خلافش ذکر شود.

| نسخه | فایل/ماژول اصلی و دستاورد |
|---|---|
| V027.3.1 | `preview-v027-3-1-geometry.html` اندازه‌گیری Mesh/AABB و نقطه‌سنجی A/B |
| V027.3.2 | `preview-v027-3-2-alignment.html` تلاش دستی reflect کیس و موقعیت اولیه board؛ fitVerified false |
| V027.3.3 | `preview-v027-3-3-precision.html` نمایش نقاط مسدود، کاندید سوراخ و تفکیک محافظ اسلات |
| V027.4.0 | `engineering-studio-v027-4.html`، `core-v027-4.js`، `README.md`، foundation و انتقال ابزارهای قبلی، backup index |
| V027.4.1 | `engineering-studio-v027-4-1.html`، `core-v027-4-1.js`، `tests-v027-4-1.js`؛ passport، pair/build check، جلوگیری از power approval |
| V027.4.2 | `geometry-v027-4-2.js`، `tests-geometry-v027-4-2.js`، `geometry-analyzer-v027-4-2.html`؛ loadModel GLB/gzip، SHA-256، AABB دقیق از vertexهای ثابت، نام و path، mm، کاندید نامی، JSON |
| V027.4.3 | `anchors-v027-4-3.js`، `anchor-analyzer-v027-4-3.html`؛ boundary loop، circle fit، axis ambiguous، candidate نه anchor تأییدشده |
| V027.4.4 | `mounting-v027-4-4.js`، `mounting-analyzer-v027-4-4.html`؛ weld/islands، hex tips، جفت سوراخ، rigid match، 9/9 ولی جهت غلط |
| V027.4.5 | `orientation-v027-4-5.js`، `mechanical-validation-v027-4-5.html`؛ جهت، contact، I/O plane و half-space؛ رد موقعیت اصلی |
| V027.4.5.1 | `mechanical-validation-v027-4-5-1.html`؛ تفکیک JSON، role guards، مراحل شماره‌دار |
| V027.4.5.2 | `mechanical-validation-v027-4-5-2.html`؛ زبانه‌های عمودی، نمای 3D ثابت، حفظ وضعیت، ولی کاربر همچنان از پیچیدگی مسیر ناراضی |
| V027.4.6 | `placement-v027-4-6.js`، `mechanical-validation-v027-4-6.html`؛ searchRigid با normal constraint؛ جهت صحیح فقط 6/9، gap 11 mm، بدون تأیید |
| V027.4.7 | `repair-v027-4-7.js`، `collision-audit-v027-4-7.js`، `mechanical-validation-v027-4-7.html`؛ repair مخصوص دو SHA، انعکاس X کیس و انتقال standoffs، BVH |
| V027.5.0 | `engineering-workflow-v027-5-0.html`؛ Unified Engineering Workflow، اجرای خودکار مراحل، repair با انتخاب کاربر، گزارش واحد، سه محیط |
| V027.5.1 | `engineering-workflow-v027-5-1.html`، `collision-audit-v027-5-1.js`؛ نور، Tür، Röntgen، نمای استاندارد، انتخاب/فوکوس تقاطع، خطوط نمونه و کادر تقریبی، Rear I/O گروهی، PCIe cover، history و 20 selftests |
| V027.5.2 | `engineering-workflow-v027-5-2.html`، `display-isolation-v027-5-2.js`؛ canonical vs display clones، drag، چرخش، touch mode، reset، ثبت isolation، GPU geometry و rear diagnostics |
| V027.5.3 | هنوز پیاده نشده: calibration و repair عمومی، مطابق بخش 9 |

ماژول‌های پایه: `geometry-v027-4-2.js` exports loadModel, analyzeGeometry, disposeModel؛ limit فایل محلی 100 MB/بعد از unpack 150 MB، Three.js r170 + GLTFLoader از esm.sh. `anchors-v027-4-3.js`: fitCircularLoop, boundaryLoops, detectAnchors, runAnchorTests؛ هندسه watertight ممکن است تشخیص داده نشود، maxTriangles 250000. `mounting-v027-4-4.js`: splitComponents, analyzeMounting, matchPatterns, runMountTests؛ first noncollinear triple، pairing greedy، ambiguity ناقص. `orientation-v027-4-5.js`: inferSurfaces, transformPoint/Vector, validatePlacement, runOrientationTests؛ معنایی، AABB، plane checks؛ `placement-v027-4-6.js`: solvePlacement, searchRigid, runPlacementTests، normal constraint، proper rigid only؛ `repair-v027-4-7.js`: supportsRepair, repairScene, repairedSolution, validateClearance؛ `collision-audit-v027-5-1.js`: inspectAssembly با three-mesh-bvh@0.8.3 و Three r170، نمونه تقاطع و raycast، نه solid/containment یا insertion path کامل. `display-isolation-v027-5-2.js`: makeAssembly, snapshotEngineering, screenDelta, rotateDisplay, summarizeRear, inspectGpuGeometry, runDisplayTests. قبل از توسعه، source دقیق را باز کن؛ این فهرست جایگزین contract کد نیست.

## 6. گردش کار فعلی UI (حفظ شود)

سه محیط در نوار Studio: Bibliothek، Komponentenprüfung، Montageprüfung. Repair و Freigabe درون workflow هستند، نه منوی پراکنده. مسیر 10 مرحله‌ای سمت چپ:

1. Bauteilauswahl (انتخاب mainboard + case یا فایل محلی)
2. Modellprüfung
3. Ankerpunkte
4. Kompatibilität
5. Positionierung
6. Mechanische Prüfung
7. Fehlerbehebung (تصمیم آگاهانه کاربر درباره repair)
8. Endprüfung
9. Freigabe
10. Prüfbericht

با Analyse starten مراحل 1 تا 6 خودکار، سپس پیشنهاد repair در همان مرحله، Reparatur simulieren & erneut prüfen، آزمون مجدد خودکار، پایان/گزارش. دکمه اصلی پایین، نما در سمت راست؛ JSON فقط در details جمع‌شده گزارش. وضعیت Erledigt با Bestanden فرق دارد؛ Ungeprüft و Korrigiert معادل Freigabe نیستند. LocalStorage کلید `lernfachit.uhee.workflow.0275` فقط انتخاب و خلاصه مراحل، نه گزارش کامل یا session کامل. JSON خروجی به نام نسخه؛ عوض کردن قطعه نتایج وابسته را باطل می‌کند. مونتاژ خودکار فعلاً فقط board+case؛ بقیه قطعات تک‌مدلی قابل تحلیل هستند. تکمیل مدل داده و ذخیره پروژه هنوز لازم است.

نوار 3D: Tür (مخفی/نمایش صرفاً بصری، نه مکانیزم واقعی)، Licht (3 level)، Röntgen (شفافیت)، Kollisionen، Fokus، Ansicht (داخل/پشت/جلو/بالا/ایزومتریک)، Vollbild، Anker، Einpassen. V027.5.2: کلیک چپ و drag روی مدل = pan دوربین، فضای خالی = orbit، scroll = zoom، Shift+Drag = حرکت نمایشی قطعه، Alt+Drag = چرخش نمایشی حول مرکز، دوبار کلیک = focus، dropdown Maus/Touch برای گوشی، Ansicht zurücksetzen. Canonical roots خارج از renderer، cloneهای جداگانه برای display و audit، هندسه/texture مشترک ولی immutable، display transforms و مواد خصوصی؛ هیچ dispose از منابع مشترک clone انجام نشود. در حرکت قطعه markers/collisions مخفی تا reset. Snapshot شامل transforms اصلی و poseMap/validation/audits قبل و بعد حرکت؛ در mismatch حرکت قفل شود. تغییر واقعی مونتاژ ابزار مستقل آگاهانه می‌خواهد و هنوز پیاده نشده است. Touch واقعی جداگانه تأیید نشده.

## 7. یافته‌های هندسی مهم و علت repair

Board اصلی: `atx-motherboard-optimized.glb`, SHA-256 `b21d4ca8391b6ab35c024aa3aa128461dd7d75daf271f5a0d39ed71cc3a67938`؛ 84 meshes، 20473 vertices، 14468 triangles. Overall 305.01×44.45×252.34 mm. PCB 305.01×1.6×244.009؛ local X حدود 0..305، Y .61..2.21، Z -244..0. 13 سوراخ PCB (9 ATX، 4 cooler محتمل)؛ 9 نقاط نصب (X,Z): (16.51,-233.84)، (140.97,-233.84)، (298.45,-210.98)، (16.51,-78.90)، (140.97,-78.90)، (298.45,-78.90)، (16.51,-6.51)، (140.97,-6.51)، (298.45,-6.51)؛ radius ~1.98 mm. 4 سوراخ cooler (197,-111)، (197,-189)، (275,-111)، (275,-189)؛ فاصله 78 mm دلیل کافی برای AM5 نیست. Rear I/O shield local X146..304.75,Y0..44.45,Z-245..-244.6. PCIe local X مرکز slots 1/3/4/6 به ترتیب 128.297،87.657،67.337،26.697؛ pitch20.32 mm. Socket مدل عمومی است، نوع و DDR و BIOS باید با مرجع معتبر تأیید شوند.

Case اصلی: `open-mid-tower-pc-case.glb`, SHA-256 `3c3c94cd948f91285110e57324067c7f827efa278b2f210ea8cae137e282bde7`؛ 54 meshes، 30743 vertices، 23944 triangles. Y-up، front +Z، rear -Z، بازشو +X قبل reflect. Overall ~476.76×491.6×475.8 mm، بدنه عرض230.01. Rear plane Z=-235؛ tray X=-85، tips X=-78.65، ارتفاع standoff 6.35. 9 tips با Y=181.51/305.97/463.45، Z=-212.84 برای دو پایه و -189.98 برای سوم، ردیف‌های -57.90 و 14.49. Original rigid fit 9/9 با RMS .0006036 mm ولی board normal به سمت tray و gap 11mm. V027.4.6 جستجوی جهت صحیح: 6/9، eligible0، gap11 و موقعیت نامناسب. ناسازگاری chirality/offset مدل، نه صرفاً دوربین.

Repair پیشنهادی پذیرفته‌شده در تست: `case-handedness-and-standoff-offset-v1` فقط برای دو SHA بالا، reflect X کل کیس، انتقال دو mesh standoff به `[0,-3.3,-11]` mm در مختصات قبل انعکاس. فایل اصلی دست نخورده؛ این یک variant تشخیصی است، نه ATX certification. پس از reflect نرمال داخل کیس -X. Board transform واقعی گزارش: R=[[0,-1,0],[0.9999999999994182,0,-0.0000010787621059456513],[0.0000010787621059456513,0,0.9999999999994182]]؛ translationMm=[79.26000520819798,161.69966152440003,9.99980929088423]. 9/9، RMS=0.000603587435275094 mm، max error=0.0009426508147062985 mm. Normal dot=1، contact delta≈4.64e-8 mm، rear plane gap=0 mm. clearance estimate 6.349995−0.610000=5.739995 mm؛ half-space unknown نه collision PASS. Rear shield world bounds X34.8100..79.2600، Y307.6999..466.4499، Z-235.00003..-234.59986. داده‌ها از گزارش V027.5.2 استخراج شده‌اند؛ دقت عددی محاسبه به معنای تلرانس ساخت واقعی نیست.

## 8. آخرین آزمون واقعی کاربر و وضعیت دقیق (11.12.2026)

منبع اصلی: `UHEE-027.5.2-Pruefbericht.json`، reportId `5e56a320-7a8e-4c00-80aa-3329587fa0b4`، export `2026-12-11T19:58:28.111Z`. کاربر هر 7 مرحله تعامل را انجام داده: Analyse starten، Gesamtsystem verschieben، Bauteil verschieben، Bauteil drehen، Doppelklick، Ansicht zurücksetzen، Prüfbericht. تصویر `image(20261211-195702).webp` حالت چرخیده/جابجا شده نمایشی را نشان می‌دهد، نه مدرک موقعیت نهایی واقعی. فایل گزارش نهایی displayedPose=repair، displayedView=repair، repairDecision=accepted، auditPose=alternative (کلید audit اولیه).

- 24/24 Engine Selbsttests PASS: 5 circle/anchor، 6 mounting، 5 orientation، 4 placement، 4 display. 7/7 آزمون اضافه توسعه‌دهنده با Three.js واقعی r170 نیز موفق بود (4 مورد مشترک + pivot, canonical mesh, screen delta). تست مرورگری همه ابزارها توسط دستیار انجام نشده؛ کاربر 7/7 را گزارش کرده است.
- 19/19 checks واقعی حرکت در view=alternative: 10 pan، 6 part، 3 rotate. automaticTest PASS روی clone repair، fault=false، displayOnlyMoved=false در export. این شواهد snapshot و تجربه کاربر است، نه تضمین مطلق تمام حالت‌های دستگاه/مرورگر یا تغییرناپذیری byteهای geometry. روی repair تعامل دستی ثبت نشده؛ touch، رفتار multi-touch، و regression های بیشتر باز هستند.
- وضعیت workflow: Bauteilauswahl done؛ Modellprüfung unknown؛ Ankerpunkte unknown؛ Kompatibilität unknown؛ Positionierung corrected؛ Mechanische Prüfung unknown (اولیه ناموفق)؛ Fehlerbehebung done؛ Endprüfung unknown؛ Freigabe unknown؛ Prüfbericht done. `approval:false`.
- Alternative: 63 جفت Mesh با تقاطع، 91/160 rear-plane sample مسدود، Audio group 24/64. Repair: 13 جفت، 0/160 sample کلی (فقط پنل نمونه)، 8/64 Audio در آزمون گروهی پنل‌ها. هر دو audit errors=0 و skipped=0. 0/160 با 8/64 تناقض نیست؛ دو روش نمونه‌برداری متفاوت‌اند.
- 13 جفت repair: 2 standoff/PCB (Printed_circuit_board_1 و _3، تماس احتمالی نه تأییدشده)، 7 audio/steel (panel_1 با Audio_jacks_1,_2,_5,_7؛ panel_2 با _2,_5,_7)، 4 shield/steel (هر یک از panel_1 و _2 با Rear_IO_shield_1 و _2). جفت Mesh شمارش شده، نه تعداد نقاط برخورد یا حجم نفوذ. 63→13، کاهش حدود 79.4%. خطوط تقاطع نمونه‌برداری محدود، boxهای موازی تقریب هستند.
- Audio intersection samples bounds X=50.050003..77.050005، Y=308.949937..311.000905، Z=-235.000014..-234.200001 mm. 8 نقطه مسدود همگی Y=310.043661. سایر گروه‌های Antenne/Taster، LAN و Weitere I/O-Portgehäuse هرکدام 0/64. احتمال تداخل لبه پایین بازشو؛ هنوز محل دقیق برش/تلرانس و هندسه سوراخ‌های واقعی معلوم نیست.
- Rear_IO_shield_2: 4 vertices، 2 triangles، یک مستطیل کامل 158.75×44.45×0 mm در local Z=-245. احتمال پوشاندن کانکتورها؛ قبل از تغییر با هندسه واقعی و semantics بررسی شود. Rear_IO_shield_1 نیز بدنه کم‌جزئیات دارد. برد را جابه‌جا نکن تا فقط تقاطع از بین برود، 9 پایه حفظ شوند.
- PCIe: 7 cover candidates. اختلاف Y مرکز slot/nearest cover در repair به ترتیب گزارش [-3.30242723565,-3.30246065689,-3.30244859056,-3.30245206191] mm، spread .0000334212 mm. ترتیب گزارش slots 3,1,4,6 است، نه ترتیب شماره. یکنواختی offset دلیل کافی برای خطا نیست؛ center-to-center با bracket واقعی یکی نیست.
- GPU `gpu-black.glb.gz`, SHA-256 decompressed GLB `94015425c5f0d703a5cc2bf45d2bea75eee66047b44814b3f38b9fa4c391d815`؛ ابعاد خام با فرض متر [3100.669,13215.558,27527.237] mm؛ 14 mesh نام عمومی Object_9 تا Object_22؛ bracketCandidates=[]، edgeCandidates=[]، scaleVerified=false. طول 27.5 متر نتیجه فرض unit فعلی است و مقیاس فیزیکی غلط به نظر می‌رسد. ضریب 0.01 می‌تواند حدود [31.00669,132.15558,275.27237] mm بدهد ولی فقط فرضیه است؛ اندازه سازنده/مرجع مدل و نقاط واقعی را تعیین کن. روش قدیمی `.085/7.09326` معتبر نیست. کارت بدون bracket/edge anchors تأیید نشود.

## 9. کار دقیق بعدی: V027.5.3 — Hardware Geometry Calibration & Repair

**وضعیت: پیشنهاد داده شده؛ اجرا نشده؛ نیاز به «برو بریم».** گزارش جدید کافی است؛ دوباره از کاربر تحلیل قبلی را نخواه. در صورت لازم برای داده vertex اصلی، فایل واقعی یا ابزار تست هدفمند استفاده کن. ابتدا کدهای نسخه فعلی را باز و رفتار را بررسی کن. پیشنهاد پیاده‌سازی زیر با شواهد فعلی تهیه شده و جزئیات فنی جدید تا اجرا و آزمون قطعی نیستند.

### 9.1 کالیبراسیون عمومی مقیاس و شناسنامه
- ماژول مشترک UHEE (نه برنامه مستقل خارج از Studio)، `hardware/engine/`، versioned additive. originalHash، calibrated variant ID، reference source، reference dimension، axis/orientation، unit، scale factor (uniform)، confidence، evidence و approval جدا. امکان import/انتخاب reference، گزارش قبل/بعد، خطای چند اندازه مرجع، هشدار عدم تناسب. بدون مرجع معتبر نتیجه unknown؛ هیچ non-uniform scale یا shrink-to-fit. مدل اصلی تغییر نکند.
- برای GPU ابتدا منبع https://skfb.ly/pKosX و ابعاد واقعی/واحد مدل را بررسی کن. اگر نام محصول واقعی نامعلوم است، از مقیاس تأییدنشده نتیجه واقعی نگیر؛ انتخاب مرجع استاندارد معتبر و مستند یا تعویض مدل با مدل دارای ابعاد معتبر، license و جزئیات واقعی. تحقیقات استاندارد و منابع عمومی در چت جدید در صورت نیاز با web انجام شود؛ از حدس ابعاد خودداری کن.
- تشخیص هندسی component islands/planar plates/edge connector geometry، نه فقط regex نام Mesh. مدل GPU 14 mesh ناشناخته، لازم است هر Object bounds، orientation، vertex/triangle، connected islands، تصاویر نزدیک و reference به صورت گزارش ارائه شود. موقعیت Bracket و gold fingers، key notch، mating face و جهت insertion، صفحه پیچ و نقاط نصب؛ انتخاب دستی توسط مدیر در صورت عدم تشخیص خودکار، با ثبت شواهد و status. پشتیبانی از قطعات دیگر در آینده.

### 9.2 Rear I/O و مکانیک
- بررسی واقعی مثلث‌های `Rear_IO_shield_2` (آیا صفحه کامل و مسدودکننده است؟)، `Rear_IO_shield_1` و پنل فولادی، مرز بازشوها و دسترسی هر پورت. استفاده از اندازه و مختصات گزارش بخش 8، تحلیل لبه پایین Audio، آزمون ray/geometry با جهت صحیح. مسیر ورود plug واقعی و envelope باید در نظر گرفته شود. اگر اصلاح لازم بود تنها در variant مستقل با provenance و تأیید کاربر؛ نه مخفی‌سازی نمایش به‌عنوان رفع برخورد. امکان مقایسه original/repair و ثبت قبل/بعد، آزمون regression 9/9 و plane.
- تفکیک intended contact و penetration؛ برای standoff/PCB فقط پس از اثبات سطح تماس و عمق مناسب مجاز اعلام کن. BVH فعلی triangle surface intersection و sample محدود است، containment و solid interference را کامل نمی‌سنجد. الگوریتم دقیق‌تر و مسیر ورود (swept volume) در backlog.
- PCIe با bracket واقعی کالیبره‌شده و slot anchors، پلیت و سوراخ پیچ و مسیر ورود اندازه‌گیری شود؛ 3.302 mm به‌تنهایی سبب تغییر offset کیس یا board نشود. از آزاد کردن مجازی کارت بدون آزمون جلوگیری کن.

### 9.3 معیار پذیرش نسخه بعدی
- 24 selftests قبلی همچنان PASS + تست‌های مشخص جدید calibration (معیار مرجع نامعتبر، عدم تغییر original، واحدها، factor uniform، نام ناشناخته، failure closed)؛ اعداد مورد انتظار فقط پس از پیاده‌سازی اعلام شوند.
- drag/reset/zoom/orbit/door/röntgen/marker/overlay مثل V027.5.2 حفظ شوند. روی repair و دستگاه لمسی نیز تست هدفمند، نه تکرار کامل مراحل کاربر. snapshot ثابت؛ reports کامل و reproducible.
- شواهد واقعی GPU (یا اعلام صریح عدم امکان تعیین مقیاس)، مقایسه دقیق برخوردهای باقی‌مانده و status هر آزمون. `approval:false` تا رفع/تأیید همه پیش‌نیازها. منوی 10مرحله‌ای ثابت؛ کالیبراسیون در Komponentenprüfung/Modellprüfung یا اقدام مربوطه، نه زبانه‌های اضافی پراکنده.
- فایل جدید نام نسخه‌دار، لینک مستقیم، Pages status و راهنمای تست ساده، archive قبلی. نام پیشنهادی `engineering-workflow-v027-5-3.html` و `UHEE-027.5.3-Pruefbericht.json` (هنوز وجود ندارند). پس از گزارش کاربر سند انتقال بعدی را تولید کن.

## 10. Backlog بلندمدت و محدودیت‌های شناخته‌شده

- Registry استانداردها و passports همه قطعات، source/license attribution واقعی؛ Socket/DDR/BIOS/PCIe lane/key/M.2/SATA/PSU کابل و ظرفیت برق؛ anchor orientation/quaternion و gender، اتصال واقعی قفل‌ها، screws، تفکیک meshes و collision، insertion path، airflow/cable management، door mechanics و POST. تشخیص anchors در مدل‌های watertight و نام‌های عمومی هنوز ناقص است. AABB و semantic labels نمی‌توانند certificate باشند.
- موتور compatibility اولیه برخی pairهای نامربوط unknown و duplicate غیرRAM را incompatible می‌کرد؛ اصلاح برای چند GPU/SSD و topology واقعی. Schema connector position vs positionMm، مصرف داده مشترک. تأیید مدل فیزیکی و برق/BIOS مستقل است.
- V027.5.2 cloneهای نمایشی و audit منابع geometry مشترک immutable دارند؛ snapshot تغییر مستقیم geometry buffers را hash نمی‌کند. اگر calibration قرار است vertexها را تغییر دهد، geometry clone مستقل الزامی است؛ به shared geometry دست نزن. Disposal و visibility درست را regression تست کن. مدیریت pointer events/touch، کارایی گوشی و حافظه با مدل‌های بزرگ. Snapshot serialization ممکن است سنگین شود؛ بهینه‌سازی بدون کاهش شواهد.
- ذخیره کامل session/پروژه مکانیکی، migration localStorage، admin-only واقعی، UI ادغام با index و Campus، آزمون LF1 regression و responsive. در حال حاضر index همان نسخه قدیمی و صفحه جدید جدا است؛ نباید نسخه جدید را به عنوان تغییر همه سایت معرفی کرد.
- VM و hypervisor واقعی هنوز ساخته نشده. برنامه بعدی پس از مهندسی سخت‌افزار به سمت V028 integration و V029 VM می‌رفت؛ نسخه‌های جدید UHEE ممکن است شماره‌بندی را تغییر دهند. قبل از پیاده‌سازی واقعی، زیرساخت، لایسنس، ریسک و هزینه را بررسی و تأیید کن.

## 11. بسته شواهد و نحوه ادامه در چت جدید

فایل حاضر Markdown با UTF-8 است؛ برای شروع سریع آن را به چت جدید بده. بسته ZIP کامل شامل همین سند، گزارش‌های خام قابل دسترس (V027.3.1 تا V027.5.2)، تصویر آخر، فایل انتقال قدیمی و دو GLB monitor/tower است. فایل‌های کد اصلی و سایر GLBها در GitHub هستند، نه در ZIP. اگر چت ZIP را مستقیماً تحلیل نکرد، ابتدا همین سند و در صورت نیاز گزارش V027.5.2 را جداگانه ارسال کن. یک manifest از نام فایل‌ها و SHA-256 برای کنترل کامل بودن ZIP تهیه شده است.

متن آماده ارسال به چت جدید:

«این فایل سند کامل انتقال پروژه LernfachIT است. همه اهداف، قوانین اجرا، دسترسی GitHub، وضعیت نسخه V027.5.2 و نتایج آزمون‌ها را مبنا قرار بده. فایل‌های ضمیمه و آخرین وضعیت repo را بررسی کن، منوی Studio و قابلیت‌های قبلی را حفظ کن. مرحله بعد V027.5.3 است؛ قبل از تغییر GitHub منتظر تأیید صریح من (برو بریم) باش. از درخواست دوباره اطلاعات موجود در سند خودداری کن. در پایان هر مرحله مهم، سند انتقال جدید و راهنمای تست همراه لینک واقعی بساز.»

---
پایان سند. وضعیت ثبت‌شده: V027.5.2 منتشر و کاربر آزمون کرده؛ V027.5.3 هنوز اجرا نشده. هیچ تغییر GitHub در جریان ایجاد این فایل انجام نشد. منابع این سند: گفتگوها و تصمیم‌های پروژه، خواندن مستقیم فایل‌های GitHub و workflow runs در 11.12.2026، استخراج JSONهای گزارش بارگذاری‌شده. جزئیات تاریخی که مجدداً از repo باز نشده‌اند، از سوابق پروژه نقل شده‌اند؛ در زمان اجرا source و وضعیت فعلی را دوباره بررسی کن.