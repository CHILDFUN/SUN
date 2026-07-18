const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// توفير الملفات الثابتة من مجلد public
app.use(express.static(path.join(__dirname, 'public')));

// كلمة السر الخاصة بـ لوحة تحكم الأدمن (يمكنك تغييرها من هنا)
const ADMIN_PASSWORD = "ADMIN_SECRET_PASSWORD";

// تتبع الرسائل النشطة لإرسالها للمستخدمين الجدد عند الدخول
let messageHistory = [];
const MAX_HISTORY = 100; // الاحتفاظ بآخر 100 رسالة فقط

io.on('connection', (socket) => {
    console.log('مستخدم جديد اتصل بالشات');

    // إرسال تاريخ الرسائل السابقة للمستخدم الجديد فور اتصاله
    socket.emit('loadHistory', messageHistory);

    // استقبال الرسائل العادية من الأعضاء وإعادة توجيهها للجميع
    socket.on('chatMessage', (data) => {
        const msgObject = {
            id: Date.now() + Math.random().toString(36).substr(2, 5),
            user: data.user,
            text: data.text,
            time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        };
        
        messageHistory.push(msgObject);
        if (messageHistory.length > MAX_HISTORY) messageHistory.shift();

        io.emit('message', msgObject); 
    });

    // استقبال طلبات التحقق من كلمة سر الأدمن
    socket.on('adminLogin', (password) => {
        if (password === ADMIN_PASSWORD) {
            socket.emit('adminAuthResult', { success: true });
        } else {
            socket.emit('adminAuthResult', { success: false, error: "كلمة السر خاطئة!" });
        }
    });

    // ميزة الأدمن: حذف رسالة معينة
    socket.on('deleteMessage', (data) => {
        if (data.password === ADMIN_PASSWORD) {
            messageHistory = messageHistory.filter(msg => msg.id !== data.msgId);
            io.emit('messageDeleted', data.msgId); // إبلاغ الجميع بحذف الرسالة فوراً
        } else {
            socket.emit('adminAuthResult', { success: false, error: "غير مصرح لك بإجراء هذا العمل!" });
        }
    });

    // ميزة الأدمن: تصفير وتطهير الشات بالكامل
    socket.on('clearChat', (password) => {
        if (password === ADMIN_PASSWORD) {
            messageHistory = [];
            io.emit('chatCleared'); // إبلاغ الجميع بتطهير الشات
        }
    });

    socket.on('disconnect', () => {
        console.log('أحد المستخدمين غادر الشات');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`السيرفر يعمل بنجاح على المنفذ: ${PORT}`);
});
