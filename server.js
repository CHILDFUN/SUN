const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// 1. تشغيل الملفات الثابتة (مثل ملفات الـ HTML والـ CSS) إذا كانت داخل مجلد اسمه public
app.use(express.static(path.join(__dirname, 'public')));

// 2. حل مشكلة الخطأ: عند دخول الرابط الرئيسي، يرسل رسالة ترحيبية أو يفتح ملف index.html
app.get('/', (req, res) => {
    // إذا كان لديك ملف index.html داخل مجلد public سيعرضه تلقائياً
    // وإذا لم يكن موجوداً، سيرسل الرسالة بالأسفل للرد على المتصفح
    res.send('<h1>السيرفر يعمل بنجاح وبدون أخطاء! 🚀</h1>');
});

// 3. تشغيل السيرفر على البورت المحدد
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
