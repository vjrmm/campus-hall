// 📂 文件位置: server/index.js
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import multer from 'multer'; // 操作文件
import path from 'path';     // 路径
import cron from 'node-cron';

const app = express();
app.use(cors());
app.use(express.json());

// 允许前端通过网址查看上传的图片
app.use('/uploads', express.static('uploads'));

// ==========================================
// 🌟 1. 数据库连接池与文件上传配置
// ==========================================
const pool = mysql.createPool({
    host: 'localhost', 
    user: 'root', 
    password: 'root123', 
    database: 'reservation_system'
});

// 配置 multer，文件名称存放地址
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); 
    },
    filename: function (req, file, cb) {
        // 根据时间戳命名，防止图片重名
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});
const upload = multer({ storage: storage });

// ==========================================
// 🌟 2. 账号与认证模块
// ==========================================
// 注册接口（支持图片上传）
app.post('/api/register', upload.single('file'), async (req, res) => {
    const { username, password, userType } = req.body;
    const typeNum = parseInt(userType);
    const auditStatus = typeNum === 1 ? 0 : 1; // 校外默认待审，校内直接通过
    const certPath = req.file ? req.file.path : null;

    try {
        const [exist] = await pool.query('SELECT * FROM users WHERE user_name = ?', [username]);
        if (exist.length > 0) {
            return res.json({ success: false, message: '手慢了，该账号已被注册！' });
        }

        await pool.query(
            `INSERT INTO users (user_name, password, user_type, credit, certificate, audit_status) VALUES (?, ?, ?, 100, ?, ?)`,
            [username, password, typeNum, certPath, auditStatus]
        );
        res.json({ success: true, message: typeNum === 1 ? '注册成功！请等待审核。' : '注册成功！快去登录吧！' });
    } catch (error) {
        res.json({ success: false, message: '注册失败，数据库开小差了！' });
    }
});

// 登录接口
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // 🚨 拦截回收站(is_deleted=1)的账号
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE user_name = ? AND password = ? AND is_deleted = 0',
            [username, password]
        );

        if (rows.length > 0) {
            const user = rows[0];
            if (user.audit_status === 0) return res.json({ success: false, message: '您的账号凭证还在审核中！' });
            if (user.audit_status === 2) return res.json({ success: false, message: '抱歉，账号已被封禁或驳回！' });
            
            res.json({
                success: true,
                message: '登录成功！',
                userData: { user_id: user.user_id, user_name: user.user_name, user_type: user.user_type, credit: user.credit }
            });
        } else {
            res.json({ success: false, message: '账号或密码错误，请重试！' });
        }
    } catch (error) {
        res.json({ success: false, message: '登录验证失败！' });
    }
});

// ==========================================
// 🌟 3. 普通用户：场馆查询与预约模块
// ==========================================
// 获取场馆列表 (仅展示正常营业且未被删除的)
app.get('/api/venues', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM venues WHERE status = 0 AND is_deleted = 0');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取场馆数据失败！' });
    }
});

// 提交预约请求与核心防冲突检测
app.post('/api/reserve', async (req, res) => {
    const { venue_id, user_id, start_time, end_time } = req.body;
    try {
        // 🚨 回收站里的预约单不参与冲突检测
        const [conflicts] = await pool.query(
            `SELECT * FROM reservations WHERE venue_id = ? AND status IN (0, 1) AND is_deleted = 0 AND start_time < ? AND end_time > ?`,
            [venue_id, end_time, start_time]
        );

        if (conflicts.length > 0) return res.json({ success: false, message: '撞车啦！该时间段已被占用！' });

        await pool.query(
            `INSERT INTO reservations (venue_id, user_id, start_time, end_time, status) VALUES (?, ?, ?, ?, 0)`,
            [venue_id, user_id, start_time, end_time]
        );
        res.json({ success: true, message: '预约请求已提交，等待管理员审核！' });
    } catch (error) {
        res.json({ success: false, message: '系统开小差了，请稍后重试！' });
    }
});

// 普通用户：获取个人预约记录
app.get('/api/user/reservations', async (req, res) => {
    const { user_id } = req.query;
    try {
        const [rows] = await pool.query(`
            SELECT r.*, v.venue_name FROM reservations r
            JOIN venues v ON r.venue_id = v.venue_id
            WHERE r.user_id = ? AND r.is_deleted = 0 ORDER BY r.start_time DESC
        `, [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取个人预约记录失败！' });
    }
});

// 普通用户：主动取消预约
app.post('/api/user/cancel_reservation', async (req, res) => {
    const { reservation_id, user_id } = req.body;
    try {
        await pool.query('UPDATE reservations SET status = 3 WHERE reservation_id = ? AND user_id = ?', [reservation_id, user_id]);
        res.json({ success: true, message: '预约已成功取消！' });
    } catch(error) {
        res.json({ success: false, message: '取消失败，请重试！' });
    }
});

// ==========================================
// 🌟 4. 管理员：大后台基础查询接口 (自动过滤回收站)
// ==========================================
app.get('/api/admin/reservations', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT r.reservation_id, r.start_time, r.end_time, r.status, u.user_name, v.venue_name
            FROM reservations r
            JOIN users u ON r.user_id = u.user_id
            JOIN venues v ON r.venue_id = v.venue_id
            WHERE r.is_deleted = 0 ORDER BY r.start_time DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取预约列表失败！' });
    }
});

app.get('/api/admin/all_users', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT user_id, user_name, user_type, credit, audit_status FROM users WHERE user_type != 2 AND user_name != "admin" AND is_deleted = 0 ORDER BY user_id ASC'
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取全部用户列表失败！' });
    }
});

app.get('/api/admin/venues', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM venues WHERE is_deleted = 0 ORDER BY status ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取场馆数据失败！' });
    }
});

// ==========================================
// 🌟 5. 管理员：统一设置与软删除操作
// ==========================================
// 用户统一操作
app.post('/api/admin/batch_users_action', async (req, res) => {
    const { user_ids, action, value } = req.body; 
    if (!user_ids || user_ids.length === 0) return res.json({ success: false, message: '请选择用户！' });

    try {
        const placeholders = user_ids.map(() => '?').join(',');
        if (action === 'delete') {
            await pool.query(`UPDATE users SET is_deleted = 1 WHERE user_id IN (${placeholders})`, user_ids);
        } else if (action === 'approve') {
            await pool.query(`UPDATE users SET audit_status = 1 WHERE user_id IN (${placeholders})`, user_ids);
        } else if (action === 'ban') {
            await pool.query(`UPDATE users SET audit_status = 2 WHERE user_id IN (${placeholders})`, user_ids);
        } else if (action === 'update_credit') {
            await pool.query(`UPDATE users SET credit = ? WHERE user_id IN (${placeholders})`, [value, ...user_ids]);
        }
        res.json({ success: true, message: '🎉 用户统一操作成功！' });
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// 场馆统一操作
app.post('/api/admin/batch_venues_action', async (req, res) => {
    const { venue_ids, action } = req.body;
    if (!venue_ids || venue_ids.length === 0) return res.json({ success: false, message: '请选择场馆！' });

    try {
        const placeholders = venue_ids.map(() => '?').join(',');
        if (action === 'open') {
            await pool.query(`UPDATE venues SET status = 0 WHERE venue_id IN (${placeholders})`, venue_ids);
        } else if (action === 'close') {
            await pool.query(`UPDATE venues SET status = 1 WHERE venue_id IN (${placeholders})`, venue_ids);
        } else if (action === 'delete') {
            await pool.query(`UPDATE venues SET is_deleted = 1 WHERE venue_id IN (${placeholders})`, venue_ids);
        }
        res.json({ success: true, message: '🎉 场馆状态更新成功！' });
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// 预约移入回收站
app.post('/api/admin/batch_reservations_action', async (req, res) => {
    const { reservation_ids, action } = req.body;
    if (!reservation_ids || reservation_ids.length === 0) return res.json({ success: false, message: '请选择记录！' });
    
    try {
        if (action === 'delete') {
            const placeholders = reservation_ids.map(() => '?').join(',');
            await pool.query(`UPDATE reservations SET is_deleted = 1 WHERE reservation_id IN (${placeholders})`, reservation_ids);
        }
        res.json({ success: true, message: '🎉 记录已移至回收站！' });
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// ==========================================
// 🌟 6. 回收站专用接口
// ==========================================
app.get('/api/admin/recycle_data', async (req, res) => {
    const { type } = req.query; // 'user', 'venue', 'reservation'
    try {
        let rows = [];
        if (type === 'user') {
            [rows] = await pool.query('SELECT user_id AS id, user_name AS name, "用户" AS type_label FROM users WHERE is_deleted = 1');
        } else if (type === 'venue') {
            [rows] = await pool.query('SELECT venue_id AS id, venue_name AS name, "场馆" AS type_label FROM venues WHERE is_deleted = 1');
        } else if (type === 'reservation') {
            [rows] = await pool.query('SELECT reservation_id AS id, CONCAT("订单号: ", reservation_id) AS name, "预约单" AS type_label FROM reservations WHERE is_deleted = 1');
        }
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取回收站失败！' });
    }
});

app.post('/api/admin/recycle_action', async (req, res) => {
    const { ids, type, action } = req.body; 
    if (!ids || ids.length === 0) return res.json({ success: false, message: '请选择数据！' });

    try {
        const placeholders = ids.map(() => '?').join(',');
        let tableName = type === 'user' ? 'users' : (type === 'venue' ? 'venues' : 'reservations');
        let idColumn = type === 'user' ? 'user_id' : (type === 'venue' ? 'venue_id' : 'reservation_id');

        if (action === 'restore') {
            await pool.query(`UPDATE ${tableName} SET is_deleted = 0 WHERE ${idColumn} IN (${placeholders})`, ids);
            res.json({ success: true, message: '♻️ 数据已成功恢复！' });
        } else if (action === 'hard_delete') {
            // 彻底物理删除
            await pool.query(`DELETE FROM ${tableName} WHERE ${idColumn} IN (${placeholders})`, ids);
            res.json({ success: true, message: '❌ 数据已彻底物理销毁！' });
        }
    } catch (error) {
        res.json({ success: false, message: '操作失败！' });
    }
});

// ==========================================
// 🌟 7. 管理员：场馆增改与智能导入
// ==========================================
// 手动新增单条场馆
app.post('/api/admin/add_venue_single', upload.single('file'), async (req, res) => {
    const { venue_name, capacity, location, open_time, close_time, description } = req.body;
    const imagePath = req.file ? req.file.path : null;
    try {
        await pool.query(
            `INSERT INTO venues (venue_name, capacity, location, open_time, close_time, description, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
            [venue_name, capacity, location, open_time, close_time, description, imagePath]
        );
        res.json({ success: true, message: '🎉 新场馆添加成功！' });
    } catch (error) {
        res.json({ success: false, message: '添加失败！' });
    }
});

// 场馆全量修改 (支持换图片)
app.post('/api/admin/edit_venue_full', upload.single('file'), async (req, res) => {
    const { venue_id, venue_name, capacity, location, open_time, close_time, description, status } = req.body;
    try {
        if (req.file) {
            await pool.query(
                `UPDATE venues SET venue_name=?, capacity=?, location=?, open_time=?, close_time=?, description=?, status=?, image_url=? WHERE venue_id=?`,
                [venue_name, capacity, location, open_time, close_time, description, status, req.file.path, venue_id]
            );
        } else {
            await pool.query(
                `UPDATE venues SET venue_name=?, capacity=?, location=?, open_time=?, close_time=?, description=?, status=? WHERE venue_id=?`,
                [venue_name, capacity, location, open_time, close_time, description, status, venue_id]
            );
        }
        res.json({ success: true, message: '🎉 场馆保存成功！' });
    } catch (error) {
        res.json({ success: false, message: '修改失败！' });
    }
});

// 智能批量导入场馆
app.post('/api/admin/batch_add_venues', async (req, res) => {
    const { venues } = req.body;
    if (!venues || venues.length === 0) return res.json({ success: false, message: '数据无效' });
    try {
        const values = venues.map(v => [
            v.venue_name, v.capacity || 50, v.location || '暂无', v.open_time || '08:00', v.close_time || '22:00', v.description || '', v.image_url || null, 0
        ]);
        await pool.query('INSERT INTO venues (venue_name, capacity, location, open_time, close_time, description, image_url, status) VALUES ?', [values]);
        res.json({ success: true, message: `🎉 成功识别导入 ${venues.length} 个新场馆！` });
    } catch (error) {
        res.json({ success: false, message: '导入失败！' });
    }
});

// 智能批量导入用户
app.post('/api/admin/batch_add_users', async (req, res) => {
    const { users } = req.body; 
    if (!users || users.length === 0) return res.json({ success: false, message: '没有接收到有效数据！' });
    try {
        const values = users.map(u => [u.user_name, u.password, u.user_type, 100, 1, null]);
        // INSERT IGNORE 防止同名报错
        const [result] = await pool.query(
            'INSERT IGNORE INTO users (user_name, password, user_type, credit, audit_status, certificate) VALUES ?',
            [values]
        );
        res.json({ success: true, message: `🎉 成功新增 ${result.affectedRows} 名用户。` });
    } catch (error) {
        res.json({ success: false, message: '批量导入失败！' });
    }
});


// ==========================================
// 🌟 8. 意见反馈与系统留言模块
// ==========================================
app.post('/api/user/feedback', async (req, res) => {
    const { user_id, type, content } = req.body;
    try {
        await pool.query('INSERT INTO feedbacks (user_id, type, content) VALUES (?, ?, ?)', [user_id, type, content]);
        res.json({ success: true, message: '提交成功，感谢您的反馈！' });
    } catch (error) {
        res.json({ success: false, message: '提交失败，请稍后重试！' });
    }
});

app.get('/api/user/my_feedbacks', async (req, res) => {
    const { user_id } = req.query; 
    try {
        const [rows] = await pool.query('SELECT * FROM feedbacks WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取反馈记录失败！' });
    }
});

app.get('/api/admin/feedbacks', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT f.*, u.user_name FROM feedbacks f
            JOIN users u ON f.user_id = u.user_id
            ORDER BY f.status ASC, f.created_at DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取反馈列表失败！' });
    }
});

app.post('/api/admin/handle_feedback', async (req, res) => {
    const { feedback_id, target_user_id, admin_reply, credit_change } = req.body;
    try {
        await pool.query('UPDATE feedbacks SET status = 1, admin_reply = ? WHERE feedback_id = ?', [admin_reply, feedback_id]);
        if (credit_change && credit_change !== 0) {
            await pool.query('UPDATE users SET credit = credit + ? WHERE user_id = ?', [credit_change, target_user_id]);
        }
        res.json({ success: true, message: '处理完毕！' });
    } catch (error) {
        res.json({ success: false, message: '处理失败！' });
    }
});

app.post('/api/admin/send_message', async (req, res) => {
    const { user_id, content } = req.body;
    try {
        await pool.query('INSERT INTO messages (user_id, content) VALUES (?, ?)', [user_id, content]);
        res.json({ success: true, message: '✉️ 留言发送成功！' });
    } catch (error) {
        res.json({ success: false, message: '发送留言失败！' });
    }
});

app.get('/api/user/messages', async (req, res) => {
    const { user_id } = req.query;
    try {
        const [rows] = await pool.query('SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取留言失败！' });
    }
});

app.post('/api/user/read_message', async (req, res) => {
    const { message_id } = req.body;
    try {
        await pool.query('UPDATE messages SET is_read = 1 WHERE message_id = ?', [message_id]);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false });
    }
});

// ==========================================
// 🌟 9. 审批、找档期、看板与精简版定时任务
// ==========================================
app.post('/api/admin/audit', async (req, res) => {
    const { reservation_id, status } = req.body;
    try {
        // 🚨 剔除了核销码逻辑，直接改状态
        await pool.query('UPDATE reservations SET status = ? WHERE reservation_id = ?', [status, reservation_id]);
        res.json({ success: true, message: status === 1 ? '审批通过！' : '已驳回！' });
    } catch (error) {
        res.json({ success: false, message: '审批操作失败！' });
    }
});

app.get('/api/venues/all_future_reservations', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT venue_id, start_time, end_time FROM reservations
            WHERE status IN (0, 1) AND is_deleted = 0 AND end_time > NOW() ORDER BY start_time ASC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取全局档期失败！' });
    }
});

app.post('/api/venues/available', async (req, res) => {
    const { search_start, search_end } = req.body;
    const clean_start = search_start.replace('T', ' '); 
    const clean_end = search_end.replace('T', ' ');
    try {
        const [rows] = await pool.query(`
            SELECT * FROM venues WHERE status = 0 AND is_deleted = 0 AND TIME(?) >= open_time AND TIME(?) <= close_time
            AND venue_id NOT IN (
                SELECT venue_id FROM reservations WHERE status IN (0, 1) AND is_deleted = 0 AND start_time < ? AND end_time > ?
            )
        `, [clean_start, clean_end, clean_end, clean_start]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '筛选失败！' });
    }
});

app.get('/api/admin/dashboard_data', async (req, res) => {
    try {
        const [pieData] = await pool.query(`
            SELECT v.venue_name AS name, COUNT(r.reservation_id) AS value FROM reservations r
            JOIN venues v ON r.venue_id = v.venue_id WHERE r.is_deleted = 0 GROUP BY r.venue_id
        `);
        const [lineData] = await pool.query(`
            SELECT DATE_FORMAT(start_time, '%m-%d') as date, COUNT(*) as count FROM reservations
            WHERE is_deleted = 0 GROUP BY DATE_FORMAT(start_time, '%m-%d') ORDER BY date ASC LIMIT 7
        `);
        res.json({ success: true, pieData, lineData });
    } catch (error) {
        res.json({ success: false, message: '获取看板数据失败！' });
    }
});

// 守护进程：移除核销后，只检测审批通过的订单，时间一旦结束，自动标为“已完成” (status = 4)
cron.schedule('* * * * *', async () => {
    try {
        await pool.query(`UPDATE reservations SET status = 4 WHERE status = 1 AND is_deleted = 0 AND end_time <= NOW()`);
    } catch (error) {
        console.error("[定时任务报错]:", error);
    }
});

app.listen(3000, () => {
    console.log('后端服务器运行在 http://localhost:3000');
});