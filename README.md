# Smart 137 - Full Stack (React + Spring Boot)

این پروژه شامل دو بخش مجزا است:
- `frontend/` : اپ React + Vite
- `backend/` : Spring Boot REST API

هر بخش جداگانه اجرا می‌شود ولی از طریق API با هم سینک هستند.

---

## پیش‌نیازها

### فرانت
- Node.js 18 یا بالاتر
- npm (همراه Node نصب می‌شود)

### بک‌اند
- Java 17
- Maven 3.8+

---

## اجرای بک‌اند (Spring Boot)

1. وارد پوشه بک‌اند شوید:

```bash
cd backend
```

2. پکیج‌ها را دانلود و پروژه را اجرا کنید:

```bash
mvn spring-boot:run
```

3. بک‌اند روی این آدرس بالا می‌آید:

```
http://localhost:8080/api
```

### دیتابیس
بک‌اند به صورت پیش‌فرض از **H2 file database** استفاده می‌کند و فایل دیتابیس در مسیر `backend/data/` ساخته می‌شود.

- با اولین اجرا دیتابیس ساخته می‌شود و نیازی نیست از قبل داده‌ای داشته باشید.
- اگر دیتابیس خالی باشد، یک کاربر ادمین به صورت خودکار ساخته می‌شود:

| phoneNumber | password  | role |
|------------|-----------|------|
| admin      | admin123  | ADMIN |

> می‌توانید بعدا این seed را از فایل  
`backend/src/main/java/com/example/smart137/config/DataInitializer.java`
حذف یا تغییر دهید.

برای دیدن دیتابیس:
```
http://localhost:8080/h2-console
JDBC URL: jdbc:h2:file:./data/smart137db
User: sa
Password: (خالی)
```

---

## اجرای فرانت (React)

1. وارد پوشه فرانت شوید:

```bash
cd frontend
```

2. نصب وابستگی‌ها:

```bash
npm install
```

3. اجرای محیط توسعه:

```bash
npm run dev
```

4. فرانت روی آدرس زیر بالا می‌آید (معمولا):

```
http://localhost:5173
```

فرانت به صورت پیش‌فرض به بک‌اند روی پورت 8080 وصل می‌شود.  
در فایل `frontend/services/api.ts` مقدار `USE_REAL_API = true` تنظیم شده است.  
اگر خواستید بدون بک‌اند کار کنید آن را `false` کنید تا از LocalStorage استفاده شود.

---

## تست سریع هماهنگی فرانت و بک‌اند

1. بک‌اند را بالا بیاورید.
2. بعد فرانت را اجرا کنید.
3. داخل فرانت با کاربر ادمین لاگین کنید:
   - Phone: `admin`
   - Password: `admin123`
4. از پنل ادمین می‌توانید لیست گزارش‌ها (reports) را ببینید و آپدیت کنید.
5. با ثبت‌نام کاربر جدید، `/auth/register` صدا زده می‌شود و کاربر در دیتابیس ذخیره خواهد شد.

اگر خطای `Failed to fetch` دیدید:
- مطمئن شوید بک‌اند روی پورت 8080 در حال اجراست.
- فایروال یا پروکسی جلوی درخواست‌ها را نگرفته باشد.
- آدرس API در `frontend/services/api.ts` همان `http://localhost:8080/api` باشد.

---

## ساخت نسخه Production فرانت

```bash
cd frontend
npm run build
npm run preview
```

---

## تغییر دیتابیس به MySQL (اختیاری)

اگر خواستید MySQL بگذارید:
1. در `backend/pom.xml` dependency مربوط به mysql-connector را اضافه کنید.
2. در `application.properties` تنظیمات datasource را عوض کنید.
3. `spring.jpa.hibernate.ddl-auto=update` را نگه دارید تا جداول خودکار ساخته شوند.

---

موفق باشید 🌱
