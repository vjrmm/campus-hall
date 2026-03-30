import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import multer from 'multer'; // 操作文件
import path from 'path';     // 路径
import cron from 'node-cron';

const app = express();

app.use(cors());
app.use(express.json());

// 允许前端通过网址查看
app.use('/uploads', express.static('uploads'));

// 创建数据库连接池
const pool = mysql.createPool({
  host: 'localhost', user: 'root', password: 'root123', database: 'reservation_system'
});


// 配置 multer，文件名称存放地址
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // 存到咱们刚建的 uploads 文件夹
  },
  filename: function (req, file, cb) {
    // 根据时间戳命名 防止重名
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// 注册接口（支持图片上传）
app.post('/api/register', upload.single('file'), async (req, res) => {
    // req.body 文字信息，req.file 图片文件
    const { username, password, userType } = req.body;

    // 强转为数字
    const typeNum = parseInt(userType);

    // 如果是校外人员(1)，状态默认是0(待审核)；校内人员(0)，状态默认是1(正常)
    const auditStatus = typeNum === 1 ? 0 : 1;

    // 图片路径 否则为null
    const certPath = req.file ? req.file.path : null;

    try {
        // 账号重复检测
        const [exist] = await pool.query('SELECT * FROM users WHERE user_name = ?', [username]);
        if (exist.length > 0) {
            return res.json({ success: false, message: '手慢了，该账号已被注册！' });
        }

        // 存入数据库 (信用分默认给 100)
        await pool.query(
            `INSERT INTO users (user_name, password, user_type, credit, certificate, audit_status)
             VALUES (?, ?, ?, 100, ?, ?)`,
            [username, password, typeNum, certPath, auditStatus]
        );

        res.json({
            success: true,
            message: typeNum === 1 ? '注册成功！请等待管理员审核您的凭证。' : '注册成功！快去登录吧！'
        });

    } catch (error) {
        console.error("注册报错：", error);
        res.json({ success: false, message: '注册失败，数据库开小差了！' });
    }
});

// 登录接口
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE user_name = ? AND password = ?',
            [username, password]
        );

        if (rows.length > 0) {
            const user = rows[0];

            // 判断账号审核状态
            if (user.audit_status === 0) {
                // 如果是 0 (待审核)，直接拦截并结束函数
                return res.json({ success: false, message: '您的账号凭证还在审核中，请耐心等待管理员通过！' });
            }

            if (user.audit_status === 2) {
                // 2 代表被管理员拒绝
                return res.json({ success: false, message: '抱歉，您的校外人员身份审核未通过！' });
            }

            // 状态为 1 (正常)，放行并返回用户数据
            res.json({
                success: true,
                message: '登录成功！',
                userData: {
                    user_id: user.user_id,
                    user_name: user.user_name,
                    user_type: user.user_type,
                    credit: user.credit
                }
            });
        } else {
            res.json({ success: false, message: '账号或密码错误，请重试！' });
        }
    } catch (error) {
        console.error("数据库报错啦：", error);
        res.json({ success: false, message: '数据库查询失败！' });
    }
});

// 获取场馆列表的接口
// 普通用户的场馆列表接口
app.get('/api/venues', async (req, res) => {
    try {
        // WHERE status = 0，只查开放中的场馆
        const [rows] = await pool.query('SELECT * FROM venues WHERE status = 0');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("数据库查询场地失败：", error);
        res.json({ success: false, message: '获取场馆数据失败！' });
    }
});
// 管理员的场馆列表接口
app.get('/api/admin/venues', async (req, res) => {
    try {
        // 可查看全部营业中的排前面 (status=0)
        const [rows] = await pool.query('SELECT * FROM venues ORDER BY status ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("管理员查询场地失败：", error);
        res.json({ success: false, message: '获取全部场馆数据失败！' });
    }
});

// 提交预约请求与核心防冲突检测接口
app.post('/api/reserve', async (req, res) => {
    const { venue_id, user_id, start_time, end_time } = req.body;

    try {
        const [conflicts] = await pool.query(
            `SELECT * FROM reservations
             WHERE venue_id = ?
             AND status IN (0, 1)  -- 只拦截状态是 0(待审核) 和 1(已通过) 的
             AND start_time < ?
             AND end_time > ?`,
            [venue_id, end_time, start_time]
        
        );

        if (conflicts.length > 0) {
            return res.json({
                success: false,
                message: '撞车啦！该时间段已被占用，系统建议您调整预约时间！'
            });
        }

        await pool.query(
            `INSERT INTO reservations (venue_id, user_id, start_time, end_time, status)
             VALUES (?, ?, ?, ?, 0)`,
            [venue_id, user_id, start_time, end_time]
        );

        res.json({ success: true, message: '预约请求已提交，等待管理员审核！' });

    } catch (error) {
        console.error("预约失败，数据库报错：", error);
        res.json({ success: false, message: '系统开小差了，请稍后重试！' });
    }
});

// 管理员：获取所有预约订单（包含申请人和场馆名字）
app.get('/api/admin/reservations', async (req, res) => {
    try {
        // 多表联合查询 (JOIN)
        const [rows] = await pool.query(`
            SELECT
                r.reservation_id, r.start_time, r.end_time, r.status,
                u.user_name,
                v.venue_name
            FROM reservations r
            JOIN users u ON r.user_id = u.user_id
            JOIN venues v ON r.venue_id = v.venue_id
            ORDER BY r.start_time DESC
        `);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("查询预约记录失败：", error);
        res.json({ success: false, message: '获取预约列表失败！' });
    }
});

// 管理员：审批订单（通过并下发入场码，或驳回） 
// --- 🌟 修复版：管理员审批订单（通过并下发入场码，或驳回） ---
app.post('/api/admin/audit', async (req, res) => {
    const { reservation_id, status } = req.body;

    try {
        // 🎓 ES6 修复：把入场码的变量声明放在大括号外面，用 let 允许它被修改
        let checkCode = ''; 

        if (status === 1) {
            checkCode = Math.random().toString(36).slice(-6).toUpperCase();
            
            await pool.query(
                'UPDATE reservations SET status = ?, check_code = ? WHERE reservation_id = ?',
                [status, checkCode, reservation_id]
            );
        } else {
            await pool.query(
                'UPDATE reservations SET status = ? WHERE reservation_id = ?',
                [status, reservation_id]
            );
        }

        // 现在这里就能安全地读取到 checkCode 啦！
        res.json({
            success: true,
            message: status === 1 ? `已通过！入场码 ${checkCode} 已下发！` : '已残忍驳回！'
        });
    } catch (error) {
        console.error("审批报错：", error);
        res.json({ success: false, message: '审批操作开小差了！' });
    }
});

// 普通用户：预约记录 
app.get('/api/user/reservations', async (req, res) => {
    const { user_id } = req.query;
    if (!user_id) return res.json({ success: false, message: '不知道你是谁，无法查询！' });

    try {
        // 🌟 修改点：把 r.reservation_id 等散装字段，改成 r.* (拉取预约表的所有字段)
        const [rows] = await pool.query(`
            SELECT r.*, v.venue_name
            FROM reservations r
            JOIN venues v ON r.venue_id = v.venue_id
            WHERE r.user_id = ?
            ORDER BY r.start_time DESC
        `, [user_id]);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("查询个人预约失败：", error);
        res.json({ success: false, message: '获取个人预约记录失败！' });
    }
});

// 管理员：获取校外人员信息（包含凭证图片路径） 
app.get('/api/admin/users', async (req, res) => {
    try {
        // 只查校外人员 待审核的 (audit_status = 0) 排在最前面
        const [rows] = await pool.query(`
            SELECT user_id, user_name, certificate, audit_status
            FROM users
            WHERE user_type = 1
            ORDER BY audit_status ASC, user_id DESC
        `);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("获取校外人员名单失败：", error);
        res.json({ success: false, message: '获取名单失败！' });
    }
});

// 管理员：审批校外人员账号 
app.post('/api/admin/audit_user', async (req, res) => {
    const { user_id, audit_status } = req.body;

    try {
        // 更新数据库
        await pool.query(
            'UPDATE users SET audit_status = ? WHERE user_id = ?',
            [audit_status, user_id]
        );

        res.json({
            success: true,
            message: audit_status === 1 ? '已批准该用户登录！' : '已残忍驳回！'
        });
    } catch (error) {
        console.error("审核用户报错：", error);
        res.json({ success: false, message: '审批操作开小差了！' });
    }
});


// 普通用户：提交反馈或报修 
app.post('/api/user/feedback', async (req, res) => {
    const { user_id, type, content } = req.body;

    try {
        await pool.query(
            'INSERT INTO feedbacks (user_id, type, content) VALUES (?, ?, ?)',
            [user_id, type, content]
        );

        res.json({ success: true, message: '提交成功，感谢您的反馈！' });
    } catch (error) {
        console.error("提交反馈报错：", error);
        res.json({ success: false, message: '提交失败，请稍后重试！' });
    }
});

// 管理员：获取用户反馈
app.get('/api/admin/feedbacks', async (req, res) => {
    try {
        
        const [rows] = await pool.query(`
            SELECT f.*, u.user_name
            FROM feedbacks f
            JOIN users u ON f.user_id = u.user_id
            ORDER BY f.status ASC, f.created_at DESC
        `);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("获取反馈列表报错：", error);
        res.json({ success: false, message: '获取反馈列表失败！' });
    }
});

// 管理员：处理反馈并进行信誉分奖惩 
app.post('/api/admin/handle_feedback', async (req, res) => {
    // 接收：反馈单ID、被奖惩的用户ID、管理员回复的内容、信誉分变动值(如 -10 或 +5)
    const { feedback_id, target_user_id, admin_reply, credit_change } = req.body;

    try {
        // 反馈单，标记为"已处理"
        await pool.query(
            'UPDATE feedbacks SET status = 1, admin_reply = ? WHERE feedback_id = ?',
            [admin_reply, feedback_id]
        );

        // 若有信誉分修改则更新用户的分数
        if (credit_change && credit_change !== 0) {
            await pool.query(
                'UPDATE users SET credit = credit + ? WHERE user_id = ?',
                [credit_change, target_user_id]
            );
        }

        res.json({ success: true, message: '处理完毕，信誉分已同步更新！' });
    } catch (error) {
        console.error("处理反馈报错：", error);
        res.json({ success: false, message: '处理操作开小差了！' });
    }
});


// 管理员：新增场馆（包含图片上传） ---
// upload.single('file')们复用了之前配置好的 multer 中间件
// 所属文件：server/index.js

// --- 🌟 修改 1：管理员新增场馆接口 ---
app.post('/api/admin/add_venue', upload.single('file'), async (req, res) => {
    // 🌟 核心改动：把 location 从 req.body 里解构出来
    const { venue_name, capacity, location, open_time, close_time, description } = req.body;
    const imagePath = req.file ? req.file.path : null;

    try {
        await pool.query(
            // 🌟 核心改动：SQL 语句里加上 location
            `INSERT INTO venues (venue_name, capacity, location, open_time, close_time, description, image_url, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
            [venue_name, capacity, location, open_time, close_time, description, imagePath]
        );
        res.json({ success: true, message: '🎉 新场馆添加成功！' });
    } catch (error) {
        console.error("添加场馆报错：", error);
        res.json({ success: false, message: '添加失败，数据库开小差了！' });
    }
});

// --- 🌟 修改 2：管理员编辑场馆信息接口 ---
// --- 🌟 修改 2：管理员编辑场馆信息接口 ---
app.post('/api/admin/edit_venue', upload.single('file'), async (req, res) => {
    // 🌟 核心改动：接收 location 字段 (名字和容量按要求不能改，所以不接)
    const { venue_id, location, open_time, close_time, description } = req.body;
    
    try {
        if (req.file) {
            await pool.query(
                `UPDATE venues 
                 SET location=?, open_time=?, close_time=?, description=?, image_url=? 
                 WHERE venue_id=?`,
                [location, open_time, close_time, description, req.file.path, venue_id]
            );
        } else {
            await pool.query(
                `UPDATE venues 
                 SET location=?, open_time=?, close_time=?, description=? 
                 WHERE venue_id=?`,
                [location, open_time, close_time, description, venue_id]
            );
        }
        res.json({ success: true, message: '🎉 场馆信息修改成功！' });
    } catch (error) {
        console.error("修改场馆报错：", error);
        res.json({ success: false, message: '修改失败，数据库开小差了！' });
    }
});

// 管理员：一键停用/恢复营业 ---
app.post('/api/admin/toggle_venue_status', async (req, res) => {
    // 接收要操作的场馆 ID，以及要改成的新状态（0或1）
    const { venue_id, status } = req.body;

    try {
        await pool.query(
            'UPDATE venues SET status = ? WHERE venue_id = ?',
            [status, venue_id]
        );
        res.json({ 
            success: true, 
            message: status === 0 ? '✅ 场馆已恢复营业！' : '🚧 场馆已设为停用/维护状态！' 
        });
    } catch (error) {
        console.error("修改场馆状态报错：", error);
        res.json({ success: false, message: '操作失败！' });
    }
});

// 管理员：编辑场馆信息（限定修改范围） ---
app.post('/api/admin/edit_venue', upload.single('file'), async (req, res) => {
    // 接收前端传来的数据，注意这里没有 venue_name 和 capacity，因为咱们不让改
    const { venue_id, open_time, close_time, description } = req.body;
    
    try {
        if (req.file) {
            // 情况 A：管理员重新上传了新图片，连带 image_url 一起更新
            await pool.query(
                `UPDATE venues 
                 SET open_time=?, close_time=?, description=?, image_url=? 
                 WHERE venue_id=?`,
                [open_time, close_time, description, req.file.path, venue_id]
            );
        } else {
            // 情况 B：没传新图片，保留数据库里原来的老图片
            await pool.query(
                `UPDATE venues 
                 SET open_time=?, close_time=?, description=? 
                 WHERE venue_id=?`,
                [open_time, close_time, description, venue_id]
            );
        }
        res.json({ success: true, message: '🎉 场馆信息修改成功！' });
    } catch (error) {
        console.error("修改场馆报错：", error);
        res.json({ success: false, message: '修改失败，数据库开小差了！' });
    }
});

// ==========================================
// 🌟 进阶大计划：用户管理与个人中心专属接口
// ==========================================

// index.js (后端)
// --- 👑 管理员：获取系统里的所有普通用户（不区分校内外，排除管理员） ---
app.get('/api/admin/all_users', async (req, res) => {
    try {
        // 🌟 修改：WHERE user_type != 2 排除同行，ORDER BY user_id ASC 实现编号递增
        const [rows] = await pool.query(
            'SELECT user_id, user_name, user_type, credit, audit_status FROM users WHERE user_type != 2 AND user_name != "admin" ORDER BY user_id ASC'
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取全部用户列表失败！' });
    }
});

// --- 👑 管理员：直接修改指定用户的信誉分 ---
app.post('/api/admin/update_credit', async (req, res) => {
    const { user_id, new_credit } = req.body;
    try {
        await pool.query('UPDATE users SET credit = ? WHERE user_id = ?', [new_credit, user_id]);
        res.json({ success: true, message: '✨ 信誉分修改成功！' });
    } catch (error) {
        res.json({ success: false, message: '信誉分修改失败！' });
    }
});

// --- 👑 管理员：批量操作用户 (审核通过、封禁、毕业删除) ---
app.post('/api/admin/batch_users_action', async (req, res) => {
    // 接收前端传来的 ID 数组和具体动作
    const { user_ids, action } = req.body;

    // 🎓 企业级防呆：如果前端没传数据，直接拦截
    if (!user_ids || user_ids.length === 0) {
        return res.json({ success: false, message: '请至少选择一个用户！' });
    }

    try {
        // 🎓 ES6 基础复习：利用 map 快速生成 SQL 所需的占位符 (?, ?, ?)
        const placeholders = user_ids.map(() => '?').join(',');

        if (action === 'delete') {
            // 场景：学生毕业 / 老师退休，直接物理删除
            await pool.query(`DELETE FROM users WHERE user_id IN (${placeholders})`, user_ids);
            
        } else if (action === 'approve') {
            // 场景：新生批量入驻，一键通过审核
            await pool.query(`UPDATE users SET audit_status = 1 WHERE user_id IN (${placeholders})`, user_ids);
            
        } else if (action === 'ban') {
            // 场景：批量违规处理，一键封禁
            await pool.query(`UPDATE users SET audit_status = 2 WHERE user_id IN (${placeholders})`, user_ids);
        }

        res.json({ success: true, message: '🎉 批量操作执行成功！' });
    } catch (error) {
        console.error("批量操作报错：", error);
        res.json({ success: false, message: '批量操作失败，数据库开小差了！' });
    }
});

// --- 👑 管理员：通过粘贴 Excel 数据批量导入新用户 ---
app.post('/api/admin/batch_add_users', async (req, res) => {
    // 接收前端解析好的用户数组: [{ user_name, password, user_type }]
    const { users } = req.body; 

    if (!users || users.length === 0) {
        return res.json({ success: false, message: '没有接收到有效数据！' });
    }

    try {
        // 🎓 ES6: 把对象数组转换成 MySQL 需要的“二维数组”格式
        // 格式大概是: [ ['张三', '123', 0, 100, 1, null], ['李四', '123', 0, 100, 1, null] ]
        const values = users.map(u => [
            u.user_name, 
            u.password, 
            u.user_type, 
            100, // 默认初始信誉分 100
            1,   // 批量导入的师生，默认 audit_status = 1 (直接通过生效)
            null // 凭证图片为空
        ]);

        // 🌟 核心防呆神技：INSERT IGNORE
        // 如果系统里已经有张三了，这批数据里又包含了张三，加了 IGNORE 就会自动跳过张三，只插入新人，绝不报错崩溃！
        const [result] = await pool.query(
            'INSERT IGNORE INTO users (user_name, password, user_type, credit, audit_status, certificate) VALUES ?',
            [values]
        );

        res.json({ 
            success: true, 
            // result.affectedRows 可以精准告诉你，剔除重复后，实际成功录入了多少人
            message: `🎉 批量导入完毕！共接收 ${users.length} 条，实际成功新增 ${result.affectedRows} 名用户（已自动过滤重复账号）。` 
        });
    } catch (error) {
        console.error("批量导入报错：", error);
        res.json({ success: false, message: '批量导入失败，数据库开小差了！' });
    }
});

// --- 👑 管理员：给指定用户发送单向留言 ---
app.post('/api/admin/send_message', async (req, res) => {
    const { user_id, content } = req.body;
    try {
        await pool.query('INSERT INTO messages (user_id, content) VALUES (?, ?)', [user_id, content]);
        res.json({ success: true, message: '✉️ 留言发送成功！' });
    } catch (error) {
        res.json({ success: false, message: '发送留言失败！' });
    }
});

// --- 👤 普通用户：获取自己提交过的所有意见反馈 ---
app.get('/api/user/my_feedbacks', async (req, res) => {
    const { user_id } = req.query; // GET 请求从地址栏参数取值
    try {
        const [rows] = await pool.query('SELECT * FROM feedbacks WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取反馈记录失败！' });
    }
});

// --- 👤 普通用户：获取管理员发给自己的所有系统留言 ---
app.get('/api/user/messages', async (req, res) => {
    const { user_id } = req.query;
    try {
        const [rows] = await pool.query('SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.json({ success: false, message: '获取留言失败！' });
    }
});

// --- 👤 普通用户：点击留言时，将其标记为"已读" ---
app.post('/api/user/read_message', async (req, res) => {
    const { message_id } = req.body;
    try {
        await pool.query('UPDATE messages SET is_read = 1 WHERE message_id = ?', [message_id]);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false }); // 这个只是消红点，失败了也不用给用户弹窗报错
    }
});

// ---普通用户开放接口：获取特定场馆未来的占用档期 ---
app.get('/api/venues/reservations', async (req, res) => {
    // GET 请求，从 URL 地址栏的 ? 后面取 venue_id
    const { venue_id } = req.query;

    try {
        // 核心 SQL：查出该场馆未来所有状态为 0(待审) 或 1(已通过) 的单子
        // 加上 end_time > NOW()，把过去的历史订单过滤掉，只看未来的
        const [rows] = await pool.query(`
            SELECT start_time, end_time 
            FROM reservations 
            WHERE venue_id = ? 
            AND status IN (0, 1) 
            AND end_time > NOW()
            ORDER BY start_time ASC
        `, [venue_id]);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("获取档期失败：", error);
        res.json({ success: false, message: '获取近期档期失败！' });
    }
});


// --- 🌟 普通用户开放接口：一次性拉取全校所有场馆的未来占用档期 (解决 N+1 查询问题) ---
app.get('/api/venues/all_future_reservations', async (req, res) => {
    try {
        // 核心 SQL：不再限制 venue_id，而是直接把全系统里，未来状态为 0(待审)或 1(已过) 的单子全拉出来
        const [rows] = await pool.query(`
            SELECT venue_id, start_time, end_time 
            FROM reservations 
            WHERE status IN (0, 1) AND end_time > NOW()
            ORDER BY start_time ASC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("获取全局档期失败：", error);
        res.json({ success: false, message: '获取全局档期失败！' });
    }
});

// --- 🌟 高级查询：根据用户选择的时间段，筛选出空闲的场馆 ---
// 所属文件：server/index.js

// --- 🌟 高级查询：根据用户选择的时间段，筛选出真正空闲的场馆 ---
// 所属文件：server/index.js

// --- 🌟 高级查询：根据用户选择的时间段，筛选出真正空闲的场馆 ---
app.post('/api/venues/available', async (req, res) => {
    const { search_start, search_end } = req.body;

    // 🌟 核心修复：把带有 'T' 的 ISO 时间字符串，洗成 MySQL 认识的标准格式
    // 比如把 "2026-03-24T08:33" 变成 "2026-03-24 08:33"
    const clean_start = search_start.replace('T', ' ');
    const clean_end = search_end.replace('T', ' ');

    try {
        const query = `
            SELECT * FROM venues 
            WHERE status = 0 
            AND TIME(?) >= open_time 
            AND TIME(?) <= close_time
            AND venue_id NOT IN (
                SELECT venue_id FROM reservations
                WHERE status IN (0, 1)
                AND start_time < ? 
                AND end_time > ?
            )
        `;
        // 注意：这里传给 SQL 的参数，全部换成清洗后的 clean_start 和 clean_end ！！！
        const [rows] = await pool.query(query, [clean_start, clean_end, clean_end, clean_start]);
        
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("高级筛选查询失败：", error);
        res.json({ success: false, message: '筛选失败，数据库开小差了！' });
    }
});

// 普通用户：主动取消预约 (将状态设为 3)
app.post('/api/user/cancel_reservation', async (req, res) => {
    const { reservation_id, user_id } = req.body;
    try {
        await pool.query(
            'UPDATE reservations SET status = 3 WHERE reservation_id = ? AND user_id = ?',
            [reservation_id, user_id]
        );
        res.json({ success: true, message: '预约已成功取消！' });
    } catch(error) {
        console.error("取消预约报错：", error);
        res.json({ success: false, message: '取消失败，请重试！' });
    }
});



// ==========================================
// 🌟 终极加分项 1：入场核销凭证接口
// ==========================================
app.post('/api/admin/verify_code', async (req, res) => {
    const { check_code } = req.body;
    try {
        // 查找状态为 1(已通过) 的对应订单
        const [rows] = await pool.query('SELECT * FROM reservations WHERE check_code = ? AND status = 1', [check_code]);
        if (rows.length === 0) return res.json({ success: false, message: '无效的入场码或订单不在生效期！' });
        
        const r = rows[0];
        if (r.is_used === 1) return res.json({ success: false, message: '⚠️ 该入场码已被核销过，请勿重复使用！' });

        // 核销成功，将 is_used 置为 1
        await pool.query('UPDATE reservations SET is_used = 1 WHERE reservation_id = ?', [r.reservation_id]);
        res.json({ success: true, message: '✅ 核销成功！允许入场。' });
    } catch (error) {
        res.json({ success: false, message: '核销失败，请重试！' });
    }
});

// ==========================================
// 🌟 终极加分项 2：大屏数据看板接口
// ==========================================
app.get('/api/admin/dashboard_data', async (req, res) => {
    try {
        // 1. 饼图：各场馆预约热度
        const [pieData] = await pool.query(`
            SELECT v.venue_name AS name, COUNT(r.reservation_id) AS value
            FROM reservations r
            JOIN venues v ON r.venue_id = v.venue_id
            GROUP BY r.venue_id
        `);

        // 2. 折线图：近 7 天预约走势 (按日期分组统计)
        const [lineData] = await pool.query(`
            SELECT DATE_FORMAT(start_time, '%m-%d') as date, COUNT(*) as count
            FROM reservations
            GROUP BY DATE_FORMAT(start_time, '%m-%d')
            ORDER BY date ASC
            LIMIT 7
        `);

        res.json({ success: true, pieData, lineData });
    } catch (error) {
        res.json({ success: false, message: '获取看板数据失败！' });
    }
});

// ==========================================
// 🌟 终极加分项 3：Node-Cron 自动化巡检守护进程
// ==========================================
// 魔法指令 '* * * * *' 代表每过 1 分钟执行一次
cron.schedule('* * * * *', async () => {
    try {
        // 1. 正常履约的订单 (已核销 且 时间已结束) -> 设为 4(已完成)
        await pool.query(`
            UPDATE reservations SET status = 4 
            WHERE status = 1 AND is_used = 1 AND end_time <= NOW()
        `);

        // 2. 违约的订单 (未核销 且 时间已结束) -> 揪出来挨个惩罚
        const [missed] = await pool.query(`
            SELECT * FROM reservations 
            WHERE status = 1 AND is_used = 0 AND end_time <= NOW()
        `);

        if (missed.length > 0) {
            for (let r of missed) {
                // 状态设为 5(已违约)
                await pool.query('UPDATE reservations SET status = 5 WHERE reservation_id = ?', [r.reservation_id]);
                // 扣除 10 分信誉分
                await pool.query('UPDATE users SET credit = credit - 10 WHERE user_id = ?', [r.user_id]);
                // 发送系统警告信
                await pool.query(
                    'INSERT INTO messages (user_id, content) VALUES (?, ?)',
                    [r.user_id, `🚨 违约警告：您预约的场地 (订单号:${r.reservation_id}) 超时未核销入场！系统已自动扣除 10 分信誉分，请珍惜公共资源。`]
                );
            }
            console.log(`[自动化巡检] 发现 ${missed.length} 个超时违约订单，已完成自动扣分与警告！`);
        }
    } catch (error) {
        console.error("[自动化巡检] 执行报错:", error);
    }
});

app.listen(3000, () => {
    console.log('后端服务器运行在 http://localhost:3000');
});