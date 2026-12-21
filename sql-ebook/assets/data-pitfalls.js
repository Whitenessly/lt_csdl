window.SQL_EBOOK_GUIDES = [
  {
    id: "guide-1",
    num: "Chuyên đề 1",
    shortTitle: "1. Máy Chấm DB-Lab & MySQL vs SQL Server",
    title: "Cơ Chế Chấm Bài DB-Lab PTIT & Bảng So Sánh MySQL vs SQL Server",
    lead: "Hiểu rõ máy chấm DB-Lab kiểm tra câu lệnh SELECT, CREATE, ALTER, INSERT, UPDATE, DELETE như thế nào và nắm 10 điểm khác biệt cốt lõi giữa MySQL và SQL Server.",
    verdictTable: [
      {
        code: "AC",
        badge: "badge-easy",
        meaning: "Accepted — Khớp 100% test",
        detail: "Bảng kết quả (SELECT), cấu trúc bảng (CREATE/ALTER) hoặc dữ liệu bảng sau khi sửa (INSERT/UPDATE/DELETE) khớp hoàn toàn mọi bộ test ẩn."
      },
      {
        code: "WA",
        badge: "badge-med",
        meaning: "Wrong Answer — Sai dữ liệu / tên cột",
        detail: "Thường do sai tên bí danh cột (<code>AS</code>), thiếu <code>ORDER BY</code> khi đề yêu cầu sắp xếp, sót <code>NULL</code>, đặt điều kiện bảng phải ở <code>WHERE</code> thay vì <code>ON</code>, hoặc thiếu làm tròn <code>ROUND()</code>."
      },
      {
        code: "Syntax / Err",
        badge: "badge-med",
        meaning: "Lỗi cú pháp / Runtime SQL",
        detail: "Dùng nhầm cú pháp SQL Server trên MySQL (như <code>TOP</code>, <code>ISNULL</code>, <code>IDENTITY</code>), dính <strong>MySQL Error 1093</strong> khi UPDATE/DELETE cùng bảng, hoặc vi phạm <code>ONLY_FULL_GROUP_BY</code>."
      },
      {
        code: "Schema Mismatch",
        badge: "badge-easy-med",
        meaning: "Sai cấu trúc bảng (CREATE / ALTER)",
        detail: "Thiếu <code>NOT NULL</code>, sai độ dài <code>VARCHAR(n)</code> / <code>DECIMAL(10,2)</code>, thiếu <code>AUTO_INCREMENT</code>, hoặc khai báo sai tên cột tham chiếu ở <code>FOREIGN KEY</code>."
      }
    ],
    judgeFacts: [
      "<strong>100% trong 91 bài SQL lớp INT1313 đều chấm được bằng MySQL</strong> (64 bài chỉ có MySQL, 27 bài có cả MySQL và SQL Server). Bạn chỉ cần học chắc <strong>MySQL 8.0</strong> là giải được sạch 91/91 bài!",
      "<strong>Kiểm tra bài <code>CREATE</code> / <code>ALTER</code></strong>: Máy chấm chạy câu lệnh của bạn rồi truy vấn <code>INFORMATION_SCHEMA.COLUMNS</code> để đối chiếu từng cột: <code>COLUMN_NAME</code>, <code>COLUMN_TYPE</code>, <code>IS_NULLABLE</code>, <code>COLUMN_DEFAULT</code>, <code>KEY_TYPE</code>, <code>REFERENCED_COLUMN</code>.",
      "<strong>Kiểm tra bài <code>INSERT</code> / <code>UPDATE</code> / <code>DELETE</code></strong>: Chỉ nộp đúng câu lệnh DML (không cần viết thêm <code>SELECT *</code> phía sau trừ khi đề yêu cầu). Máy chấm tự chạy câu lệnh rồi kiểm tra lại toàn bộ dữ liệu trong bảng.",
      "<strong>Phân biệt chữ hoa / chữ thường ở tên bảng trên Linux</strong>: Máy chủ DB-Lab chạy MySQL trên Ubuntu Linux nên tên bảng <code>Customer</code> khác với <code>customer</code>! Luôn copy <strong>chính xác chữ hoa/thường</strong> của tên bảng và tên cột trong đề."
    ],
    dialectTable: [
      { feature: "Lấy K dòng đầu", mysql: "LIMIT K", sqlserver: "SELECT TOP K ...", note: "MySQL đặt cuối câu, SQL Server đặt ngay sau SELECT." },
      { feature: "Khóa tự tăng", mysql: "INT AUTO_INCREMENT PRIMARY KEY", sqlserver: "INT IDENTITY(1,1) PRIMARY KEY", note: "Gặp nhiều ở các bài CREATE & ALTER." },
      { feature: "Thay giá trị NULL", mysql: "IFNULL(x, 0) / COALESCE(x, 0)", sqlserver: "ISNULL(x, 0) / COALESCE(x, 0)", note: "COALESCE chạy chuẩn trên cả hai!" },
      { feature: "Hiệu 2 ngày (ngày)", mysql: "DATEDIFF(d1, d2) = 1", sqlserver: "DATEDIFF(day, d2, d1) = 1", note: "Cẩn thận: thứ tự tham số ngược nhau hoàn toàn!" },
      { feature: "Cộng/trừ ngày", mysql: "DATE_ADD(d, INTERVAL 1 DAY)", sqlserver: "DATEADD(day, 1, d)", note: "Dùng DATE_SUB / DATEADD với số âm khi trừ ngày." },
      { feature: "Độ dài chuỗi", mysql: "LENGTH(s) / CHAR_LENGTH(s)", sqlserver: "LEN(s)", note: "SQL112 chỉ chấm MySQL -> dùng LENGTH(title)." },
      { feature: "Phép chia số nguyên", mysql: "1 / 2 -> 0.5000 (số thực)", sqlserver: "1 / 2 -> 0 (chia nguyên!)", note: "Luôn nhân 1.0 hoặc 100.0 trước khi chia để an toàn." },
      { feature: "Đổi kiểu cột", mysql: "ALTER TABLE t MODIFY COLUMN c INT", sqlserver: "ALTER TABLE t ALTER COLUMN c INT", note: "Tất cả 9 bài ALTER trên DB-Lab đều chấm bằng MySQL." },
      { feature: "Nối chuỗi", mysql: "CONCAT(a, ' ', b)", sqlserver: "CONCAT(a, ' ', b) hoặc a + ' ' + b", note: "CONCAT chạy chung được cho cả hai." },
      { feature: "Kiểu đúng/sai", mysql: "BOOLEAN / TINYINT(1)", sqlserver: "BIT", note: "MySQL tự chuyển BOOLEAN thành tinyint(1)." }
    ],
    cases: []
  },
  {
    id: "guide-2",
    num: "Chuyên đề 2",
    shortTitle: "2. Bẫy NULL & Logic 3 Giá Trị",
    title: "Bẫy NULL & Logic 3 Giá Trị (TRUE / FALSE / UNKNOWN)",
    lead: "NULL là nguồn gốc gây WA âm thầm nhiều nhất trong SQL: bất kỳ phép so sánh (=, !=, <, >) hay phép toán cộng/nhân với NULL đều cho ra UNKNOWN hoặc NULL.",
    cases: [
      {
        tag: "Bẫy NULL #1 · SQL099",
        title: "So sánh khác (!= / <>) tự động loại bỏ luôn các dòng NULL",
        why: "Khi viết <code>WHERE referee_id != 2</code>, những khách hàng có <code>referee_id IS NULL</code> cho kết quả <code>NULL != 2 -> UNKNOWN</code> nên bị loại sạch khỏi kết quả!",
        badTitle: "❌ Bị WA (Bỏ sót toàn bộ khách hàng có referee_id = NULL)",
        badCode: `SELECT name
FROM Customer
WHERE referee_id != 2;`,
        goodTitle: "✅ Chuẩn AC (Xử lý rõ IS NULL hoặc COALESCE)",
        schema: `CREATE TABLE Customer (id INT, name VARCHAR(50), referee_id INT);
INSERT INTO Customer VALUES (1,'Will',NULL),(2,'Jane',NULL),(3,'Alex',2),(4,'Bill',NULL),(5,'Zack',1),(6,'Mark',2);`,
        goodCode: `SELECT name
FROM Customer
WHERE referee_id != 2 OR referee_id IS NULL;`
      },
      {
        tag: "Bẫy NULL #2 · NOT IN vs NOT EXISTS",
        title: "NOT IN gặp một dòng NULL duy nhất trong Subquery → Trả về RỖNG 0 dòng!",
        why: "Biểu thức <code>x NOT IN (1, 2, NULL)</code> tương đương <code>x != 1 AND x != 2 AND x != NULL</code>. Vì <code>x != NULL</code> luôn là <code>UNKNOWN</code>, toàn bộ điều kiện không bao giờ <code>TRUE</code>! Luôn ưu tiên <code>NOT EXISTS</code> hoặc lọc <code>IS NOT NULL</code> bên trong subquery.",
        badTitle: "❌ Rất nguy hiểm nếu bảng con có dòng NULL",
        badCode: `SELECT CustID, CustomerName
FROM Customer
WHERE CustID NOT IN (SELECT CustID FROM SaleOrder);`,
        goodTitle: "✅ Chuẩn AC (NOT EXISTS miễn nhiễm 100% với NULL)",
        schema: `CREATE TABLE Customer (CustID INT, CustomerName VARCHAR(50));
CREATE TABLE SaleOrder (OrderID INT, CustID INT);
INSERT INTO Customer VALUES (1,'An'),(2,'Binh');
INSERT INTO SaleOrder VALUES (10,1),(11,NULL);`,
        goodCode: `SELECT c.CustID, c.CustomerName
FROM Customer c
WHERE NOT EXISTS (
  SELECT 1
  FROM SaleOrder o
  WHERE o.CustID = c.CustID
);`
      }
    ]
  },
  {
    id: "guide-3",
    num: "Chuyên đề 3",
    shortTitle: "3. Bẫy LEFT JOIN + WHERE & Fan-out",
    title: "Bẫy JOIN: Phá Hỏng LEFT JOIN Bằng WHERE & Lỗi Nhân Bản Dòng (Fan-out)",
    lead: "Hai lỗi kinh điển khiến bài truy vấn nhiều bảng ra sai số tổng tiền hoặc thiếu hoàn toàn sản phẩm / khách hàng chưa phát sinh giao dịch.",
    cases: [
      {
        tag: "Bẫy JOIN #1 · SQL133",
        title: "Đặt điều kiện lọc bảng phải ở WHERE biến LEFT JOIN thành INNER JOIN",
        why: "Khi sản phẩm chưa bán được đơn nào, các cột của bảng <code>UnitsSold</code> là <code>NULL</code>. Nếu đặt <code>u.purchase_date BETWEEN p.start_date AND p.end_date</code> ở <code>WHERE</code>, dòng <code>NULL</code> bị loại mất ngay lập tức! Hãy chuyển điều kiện đó lên mệnh đề <code>ON</code>.",
        badTitle: "❌ Bị WA (Mất sản phẩm chưa bán được đơn nào)",
        badCode: `SELECT p.product_id,
       ROUND(COALESCE(SUM(p.price * u.units) * 1.0 / SUM(u.units), 0), 2) AS average_price
FROM Prices p
LEFT JOIN UnitsSold u ON p.product_id = u.product_id
WHERE u.purchase_date BETWEEN p.start_date AND p.end_date
GROUP BY p.product_id;`,
        goodTitle: "✅ Chuẩn AC (Đặt điều kiện bảng phải ngay trong ON)",
        schema: `CREATE TABLE Prices (product_id INT, start_date DATE, end_date DATE, price INT);
CREATE TABLE UnitsSold (product_id INT, purchase_date DATE, units INT);
INSERT INTO Prices VALUES (1,'2019-02-17','2019-02-28',5),(1,'2019-03-01','2019-03-22',20),(3,'2019-01-01','2019-12-31',10);
INSERT INTO UnitsSold VALUES (1,'2019-02-25',100),(1,'2019-03-01',15);`,
        goodCode: `SELECT p.product_id,
       ROUND(COALESCE(SUM(p.price * u.units) * 1.0 / NULLIF(SUM(u.units), 0), 0), 2) AS average_price
FROM Prices p
LEFT JOIN UnitsSold u
  ON p.product_id = u.product_id
  AND u.purchase_date BETWEEN p.start_date AND p.end_date
GROUP BY p.product_id;`
      },
      {
        tag: "Bẫy JOIN #2 · SQL136",
        title: "Dùng COUNT(*) sau LEFT JOIN làm học sinh chưa thi vẫn bị đếm thành 1",
        why: "Khi <code>LEFT JOIN</code> không khớp, dòng bên trái vẫn tồn tại 1 lần (với cột bảng phải là <code>NULL</code>). Do đó <code>COUNT(*)</code> trả về <code>1</code> thay vì <code>0</code>! Phải đếm cột không rỗng của bảng phải: <code>COUNT(e.student_id)</code>.",
        badTitle: "❌ Bị WA (Học sinh không thi bị đếm thành 1 lần)",
        badCode: `SELECT st.student_id, st.student_name, sb.subject_name,
       COUNT(*) AS attended_exams
FROM Students st
CROSS JOIN Subjects sb
LEFT JOIN Examinations e
  ON st.student_id = e.student_id AND sb.subject_name = e.subject_name
GROUP BY st.student_id, st.student_name, sb.subject_name;`,
        goodTitle: "✅ Chuẩn AC (Đếm đúng cột bảng bên phải COUNT(e.subject_name))",
        schema: `CREATE TABLE Students (student_id INT, student_name VARCHAR(50));
CREATE TABLE Subjects (subject_name VARCHAR(50));
CREATE TABLE Examinations (student_id INT, subject_name VARCHAR(50));
INSERT INTO Students VALUES (1,'Alice'),(6,'Alex');
INSERT INTO Subjects VALUES ('Math'),('Physics');
INSERT INTO Examinations VALUES (1,'Math'),(1,'Math');`,
        goodCode: `SELECT st.student_id, st.student_name, sb.subject_name,
       COUNT(e.subject_name) AS attended_exams
FROM Students st
CROSS JOIN Subjects sb
LEFT JOIN Examinations e
  ON st.student_id = e.student_id AND sb.subject_name = e.subject_name
GROUP BY st.student_id, st.student_name, sb.subject_name
ORDER BY st.student_id, sb.subject_name;`
      }
    ]
  },
  {
    id: "guide-4",
    num: "Chuyên đề 4",
    shortTitle: "4. Bẫy GROUP BY, Chia Nguyên & Đồng Hạng",
    title: "Bẫy ONLY_FULL_GROUP_BY, Chia Nguyên, Làm Tròn & Bỏ Sót Đồng Hạng",
    lead: "Những lỗi tinh vi nhất khiến câu SQL chạy được ở máy cá nhân nhưng lại báo lỗi hoặc WA ở test ẩn trên DB-Lab.",
    cases: [
      {
        tag: "Bẫy Thống Kê #1 · SQL2430 / SQL2220",
        title: "Chia số nguyên (Integer Division) & Quên nhân 100.0 khi tính phần trăm",
        why: "Trong SQL Server và SQLite, phép chia <code>COUNT(a) / COUNT(b)</code> giữa 2 số nguyên tự cắt cụt phần thập phân thành <code>0</code>! Nhân với <code>100.0</code> trước khi chia giúp chạy đúng trên mọi hệ quản trị.",
        badTitle: "❌ Nguy cơ ra 0% trên SQL Server / SQLite",
        badCode: `SELECT c.company_name,
       ROUND(SUM(CASE WHEN e.gender = 'Female' THEN 1 ELSE 0 END) / COUNT(e.employee_id) * 100, 2) AS female_percentage
FROM companies c
JOIN departments d ON c.company_id = d.company_id
JOIN employees e ON d.dept_id = e.dept_id
GROUP BY c.company_id, c.company_name;`,
        goodTitle: "✅ Chuẩn AC (Nhân 100.0 trước khi chia + NULLIF chống chia 0)",
        schema: `CREATE TABLE companies (company_id INT, company_name VARCHAR(50));
CREATE TABLE departments (dept_id INT, company_id INT);
CREATE TABLE employees (employee_id INT, dept_id INT, gender VARCHAR(10));
INSERT INTO companies VALUES (1, 'PTIT Tech');
INSERT INTO departments VALUES (10, 1);
INSERT INTO employees VALUES (1, 10, 'Female'), (2, 10, 'Male'), (3, 10, 'Male');`,
        goodCode: `SELECT c.company_name,
       ROUND(100.0 * SUM(CASE WHEN e.gender = 'Female' THEN 1 ELSE 0 END) / NULLIF(COUNT(e.employee_id), 0), 2) AS female_percentage,
       ROUND(100.0 * SUM(CASE WHEN e.gender = 'Male' THEN 1 ELSE 0 END) / NULLIF(COUNT(e.employee_id), 0), 2) AS male_percentage
FROM companies c
JOIN departments d ON c.company_id = d.company_id
JOIN employees e ON d.dept_id = e.dept_id
GROUP BY c.company_id, c.company_name;`
      },
      {
        tag: "Bẫy Xếp Hạng #2 · DEMO-032",
        title: "Dùng ROW_NUMBER() hoặc LIMIT 1 làm mất các người đồng hạng cao nhất",
        why: "Khi đề bài ghi rõ <em>'nếu có nhiều khách hàng cùng đạt tổng chi tiêu cao nhất thì chọn tất cả'</em>, <code>ROW_NUMBER()</code> chỉ gán hạng 1 cho 1 người duy nhất. Phải dùng <code>DENSE_RANK()</code> (hoặc <code>RANK()</code>)!",
        badTitle: "❌ Bị WA khi có 2 khách hàng bằng điểm cao nhất",
        badCode: `WITH Ranked AS (
  SELECT CustID, City, TotalPaid,
         ROW_NUMBER() OVER (PARTITION BY City ORDER BY TotalPaid DESC) AS rn
  FROM CustomerTotals
)
SELECT CustID FROM Ranked WHERE rn = 1;`,
        goodTitle: "✅ Chuẩn AC (Dùng DENSE_RANK giữ trọn đồng hạng 1)",
        schema: `CREATE TABLE CustomerTotals (CustID INT, City VARCHAR(50), TotalPaid DECIMAL(10,2));
INSERT INTO CustomerTotals VALUES (1,'Ha Noi',500),(2,'Ha Noi',500),(3,'Ha Noi',300);`,
        goodCode: `WITH Ranked AS (
  SELECT CustID, City, TotalPaid,
         DENSE_RANK() OVER (PARTITION BY City ORDER BY TotalPaid DESC) AS rnk
  FROM CustomerTotals
)
SELECT CustID, City, TotalPaid
FROM Ranked
WHERE rnk = 1;`
      }
    ]
  },
  {
    id: "guide-5",
    num: "Chuyên đề 5",
    shortTitle: "5. Bẫy Error 1093 (UPDATE/DELETE) & ALTER",
    title: "Bẫy MySQL Error 1093 Khi UPDATE/DELETE Cùng Bảng & Bẫy ALTER TABLE",
    lead: "Một trong những lỗi khiến sinh viên hoang mang nhất trên MySQL DB-Lab: câu truy vấn hoàn toàn đúng logic nhưng MySQL báo lỗi không cho đọc lại bảng đang sửa/xóa!",
    cases: [
      {
        tag: "MySQL Error 1093 · SQL098",
        title: "You can't specify target table 'Person' for update in FROM clause",
        why: "Trong MySQL, bạn <strong>không thể</strong> trực tiếp <code>DELETE FROM Person WHERE id NOT IN (SELECT MIN(id) FROM Person ...)</code> vì subquery đang đọc trực tiếp bảng <code>Person</code> đang bị xóa! Cách khắc phục chuẩn: dùng <code>DELETE p1 FROM Person p1 JOIN Person p2 ...</code> hoặc bọc subquery thêm 1 lớp <code>SELECT * FROM (...) AS tmp</code>.",
        badTitle: "❌ Lỗi Error 1093 trên MySQL!",
        badCode: `DELETE FROM Person
WHERE id NOT IN (
  SELECT MIN(id) FROM Person GROUP BY email
);`,
        goodTitle: "✅ Chuẩn AC (Bọc thêm lớp bảng tạm hoặc dùng DELETE JOIN)",
        schema: `CREATE TABLE Person (id INT PRIMARY KEY, email VARCHAR(100));
INSERT INTO Person VALUES (1,'a@b.com'),(2,'c@d.com'),(3,'a@b.com');`,
        goodCode: `DELETE FROM Person
WHERE id NOT IN (
  SELECT min_id FROM (
    SELECT MIN(id) AS min_id
    FROM Person
    GROUP BY email
  ) AS tmp
);`,
        verifySql: `SELECT * FROM Person ORDER BY id;`
      },
      {
        tag: "Bẫy ALTER TABLE · DEMO-015",
        title: "Quên giữ lại ràng buộc cũ khi MODIFY COLUMN trên MySQL",
        why: "Lệnh <code>ALTER TABLE Students MODIFY COLUMN student_id INT AUTO_INCREMENT;</code> sẽ báo lỗi nếu chưa đặt <code>PRIMARY KEY</code>, hoặc mất <code>NOT NULL</code> nếu bạn không viết tường minh. Luôn viết đầy đủ cả kiểu dữ liệu lẫn ràng buộc!",
        badTitle: "❌ Thiếu PRIMARY KEY hoặc mất NOT NULL khi MODIFY",
        badCode: `ALTER TABLE Students MODIFY COLUMN student_id INT AUTO_INCREMENT;`,
        goodTitle: "✅ Chuẩn AC MySQL (Gộp rõ ràng trong 1 hoặc nhiều mệnh đề ALTER)",
        goodCode: `ALTER TABLE Students
  MODIFY COLUMN student_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  MODIFY COLUMN birth_date DATE,
  MODIFY COLUMN email VARCHAR(255) NOT NULL,
  MODIFY COLUMN phone VARCHAR(50) NOT NULL,
  ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;`
      }
    ]
  },
  {
    id: "guide-6",
    num: "Chuyên đề 6",
    shortTitle: "6. Sáu Khung Query Mẫu Bất Tử",
    title: "Sáu Khuôn Mẫu SQL Bất Tử Bao Phủ 91 Bài DB-Lab PTIT",
    lead: "Bộ khung chuẩn hóa đã kiểm chứng cho từng nhóm dạng bài: đọc đề nhận diện đúng mẫu và điền tên bảng/cột để AC ngay từ lần nộp đầu tiên.",
    templates: [
      {
        name: "Mẫu 1 — Thống kê giữ đủ mọi đối tượng (LEFT JOIN + COALESCE + GROUP BY)",
        schema: `CREATE TABLE Customer (CustID INT, Name VARCHAR(50));
CREATE TABLE Orders (OrderID INT, CustID INT, Amount DECIMAL(10,2), Status VARCHAR(20));
INSERT INTO Customer VALUES (1,'An'),(2,'Binh');
INSERT INTO Orders VALUES (10,1,500,'PAID'),(11,1,200,'CANCELLED');`,
        code: `SELECT
  c.CustID,
  c.Name,
  COUNT(o.OrderID) AS PaidOrders,
  COALESCE(SUM(o.Amount), 0) AS TotalPaid
FROM Customer c
LEFT JOIN Orders o
  ON c.CustID = o.CustID AND o.Status = 'PAID'
GROUP BY c.CustID, c.Name
ORDER BY TotalPaid DESC, c.CustID ASC;`
      },
      {
        name: "Mẫu 2 — Top-K theo từng nhóm có xét đồng hạng (CTE + DENSE_RANK)",
        schema: `CREATE TABLE Sales (City VARCHAR(50), CustID INT, Amount DECIMAL(10,2));
INSERT INTO Sales VALUES ('HN',1,400),('HN',1,300),('HN',2,700),('HCM',3,500);`,
        code: `WITH Totals AS (
  SELECT City, CustID, SUM(Amount) AS TotalAmount
  FROM Sales
  GROUP BY City, CustID
),
Ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY City ORDER BY TotalAmount DESC) AS rnk
  FROM Totals
)
SELECT City, CustID, TotalAmount
FROM Ranked
WHERE rnk = 1
ORDER BY City, CustID;`
      },
      {
        name: "Mẫu 3 — Phép chia quan hệ: Tìm đối tượng thỏa mãn TẤT CẢ (SQL131)",
        schema: `CREATE TABLE Product (product_key INT);
CREATE TABLE Customer (customer_id INT, product_key INT);
INSERT INTO Product VALUES (1),(2);
INSERT INTO Customer VALUES (10,1),(10,2),(20,1);`,
        code: `SELECT customer_id
FROM Customer
GROUP BY customer_id
HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product);`
      },
      {
        name: "Mẫu 4 — Tạo bảng chuẩn DDL có Khóa chính kép, Khóa ngoại & Default",
        schema: `CREATE TABLE STUDENT (SID INT PRIMARY KEY);
CREATE TABLE COURSE (CID INT PRIMARY KEY);`,
        code: `CREATE TABLE ENROLL (
  SID INT NOT NULL,
  CID INT NOT NULL,
  Score DECIMAL(4,2) DEFAULT 0.00,
  EnrolledAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (SID, CID),
  FOREIGN KEY (SID) REFERENCES STUDENT(SID),
  FOREIGN KEY (CID) REFERENCES COURSE(CID)
);`,
        verifySql: `INSERT INTO STUDENT VALUES (1);
INSERT INTO COURSE VALUES (101);
INSERT INTO ENROLL (SID, CID, Score) VALUES (1, 101, 9.5);
SELECT * FROM ENROLL;`
      },
      {
        name: "Mẫu 5 — UPDATE dựa trên bảng tổng hợp (Chạy chuẩn cả MySQL & SQL Server)",
        schema: `CREATE TABLE Customer (CustID INT PRIMARY KEY, Tier VARCHAR(20));
CREATE TABLE Orders (OrderID INT, CustID INT, Amount DECIMAL(10,2));
INSERT INTO Customer VALUES (1,'NORMAL'),(2,'NORMAL');
INSERT INTO Orders VALUES (10,1,3000),(11,2,500);`,
        code: `UPDATE Customer
SET Tier = 'VIP'
WHERE CustID IN (
  SELECT CustID
  FROM Orders
  GROUP BY CustID
  HAVING SUM(Amount) >= 2000
);`,
        verifySql: `SELECT * FROM Customer ORDER BY CustID;`
      },
      {
        name: "Mẫu 6 — DELETE bản ghi trùng lặp hoặc không có liên kết (Không dính Error 1093)",
        schema: `CREATE TABLE Customer (CustID INT PRIMARY KEY, Name VARCHAR(50));
CREATE TABLE Orders (OrderID INT, CustID INT);
INSERT INTO Customer VALUES (1,'An'),(2,'Binh');
INSERT INTO Orders VALUES (10,1);`,
        code: `-- Xóa khách hàng không có bất kỳ đơn hàng nào
DELETE FROM Customer
WHERE NOT EXISTS (
  SELECT 1 FROM Orders o WHERE o.CustID = Customer.CustID
);`,
        verifySql: `SELECT * FROM Customer;`
      }
    ]
  }
];
