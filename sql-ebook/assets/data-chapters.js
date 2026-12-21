window.SQL_EBOOK_CHAPTERS = [
  {
    id: "chapter-1",
    num: "Chương 1",
    shortTitle: "1. Tư Duy SQL, SELECT & WHERE",
    title: "Tư Duy Truy Vấn SQL, Thứ Tự Thực Thi & Lọc Dữ Liệu Với SELECT / WHERE",
    lead: "Nắm chắc bản chất khai báo (declarative) của SQL, thứ tự thực thi logic 7 bước của câu lệnh truy vấn và cách lọc dữ liệu an toàn kể cả khi có giá trị NULL.",
    sections: [
      {
        heading: "1.1. Thứ tự viết vs Thứ tự thực thi thực sự trong SQL",
        html: `
          <p>Khác với Python/C++ chạy tuần tự từng dòng lệnh, SQL là ngôn ngữ <strong>khai báo (declarative)</strong>: bạn mô tả <em>muốn lấy gì</em>, còn hệ quản trị CSDL (MySQL / SQL Server) tự lập kế hoạch thực thi theo đúng thứ tự logic sau:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Thứ tự chạy</th>
                  <th>Mệnh đề</th>
                  <th>Vai trò thực sự</th>
                  <th>Hệ quả cực quan trọng khi code</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1</strong></td>
                  <td><code>FROM / JOIN</code></td>
                  <td>Xác định các bảng nguồn &amp; nối bảng</td>
                  <td>Tạo bảng tạm kết hợp ban đầu (đặt bí danh bảng <code>AS</code> tại đây).</td>
                </tr>
                <tr>
                  <td><strong>2</strong></td>
                  <td><code>WHERE</code></td>
                  <td>Lọc từng dòng thô trước khi gom nhóm</td>
                  <td><strong>Không dùng được</strong> hàm gom nhóm (<code>SUM</code>, <code>COUNT</code>) và <strong>không dùng được bí danh cột</strong> đặt ở <code>SELECT</code>!</td>
                </tr>
                <tr>
                  <td><strong>3</strong></td>
                  <td><code>GROUP BY</code></td>
                  <td>Gom các dòng cùng khóa vào 1 nhóm</td>
                  <td>Mỗi cột không nằm trong hàm tổng hợp ở <code>SELECT</code> phải có mặt trong <code>GROUP BY</code>.</td>
                </tr>
                <tr>
                  <td><strong>4</strong></td>
                  <td><code>HAVING</code></td>
                  <td>Lọc trên từng nhóm sau khi đã gom</td>
                  <td>Dùng để lọc <code>HAVING COUNT(*) >= 2</code>, <code>HAVING SUM(amount) > 500</code>.</td>
                </tr>
                <tr>
                  <td><strong>5</strong></td>
                  <td><code>SELECT</code></td>
                  <td>Chọn cột, tính biểu thức &amp; đặt bí danh <code>AS</code></td>
                  <td>Bí danh cột sinh ra tại đây nên chỉ dùng được ở bước 6 (<code>ORDER BY</code>).</td>
                </tr>
                <tr>
                  <td><strong>6</strong></td>
                  <td><code>DISTINCT</code></td>
                  <td>Loại bỏ các dòng trùng lặp hoàn toàn</td>
                  <td>Tác động lên toàn bộ tổ hợp cột trong <code>SELECT</code>.</td>
                </tr>
                <tr>
                  <td><strong>7</strong></td>
                  <td><code>ORDER BY / LIMIT</code></td>
                  <td>Sắp xếp kết quả &amp; cắt lấy Top K dòng</td>
                  <td><code>ASC</code> tăng dần (mặc định), <code>DESC</code> giảm dần; trong SQL Server dùng <code>TOP K</code>.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout tip">
            <div class="callout-title">💡 Quy tắc vàng khi đọc đề bài DB-Lab</div>
            Luôn kiểm tra kỹ <strong>tên cột đầu ra</strong> (dùng <code>AS ten_cot</code> khớp từng chữ cái) và <strong>thứ tự sắp xếp</strong> đề yêu cầu. Nếu đề không nói thứ tự, vẫn nên sắp xếp gọn gàng theo khóa chính khi tự kiểm tra.
          </div>
        `
      },
      {
        heading: "1.2. Toán tử lọc WHERE, mẫu LIKE & bẫy NULL kinh điển",
        html: `
          <ul>
            <li><strong>So sánh cơ bản</strong>: <code>=</code>, <code>!=</code> hoặc <code>&lt;&gt;</code>, <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code>.</li>
            <li><strong>Kết hợp điều kiện</strong>: <code>AND</code> (ưu tiên cao hơn) và <code>OR</code>. Khi trộn <code>AND</code> với <code>OR</code>, <strong>luôn bọc dấu ngoặc đơn <code>(...)</code></strong> để tránh sai thứ tự ưu tiên!</li>
            <li><strong>Tập giá trị &amp; Khoảng</strong>: <code>col IN ('CS', 'IS')</code>, <code>price BETWEEN 100 AND 500</code> (lấy cả 2 đầu mút <code>&gt;= 100 AND &lt;= 500</code>).</li>
            <li><strong>Khớp mẫu chuỗi <code>LIKE</code></strong>: <code>%</code> đại diện cho 0 hoặc nhiều ký tự bất kỳ; <code>_</code> đại diện đúng 1 ký tự (ví dụ <code>title LIKE 'Introduction%'</code> ở bài <code>SQL110</code>, hoặc <code>number LIKE '4__'</code> cho mã môn 4xx ở <code>SQL107</code>).</li>
            <li><strong>Kiểm tra <code>NULL</code></strong>: <code>NULL</code> nghĩa là <em>chưa biết</em>, nên <code>referee_id != 2</code> sẽ trả về <code>UNKNOWN</code> (bị loại bỏ!) khi <code>referee_id</code> là <code>NULL</code>. Bắt buộc viết <code>referee_id != 2 OR referee_id IS NULL</code> (hoặc <code>COALESCE(referee_id, -1) != 2</code>).</li>
          </ul>
        `,
        code: {
          title: "Thử nghiệm SELECT, WHERE, LIKE, IS NULL & ORDER BY",
          schema: `CREATE TABLE Customer (
  id INT PRIMARY KEY,
  name VARCHAR(50),
  referee_id INT
);
INSERT INTO Customer VALUES
  (1, 'Will', NULL),
  (2, 'Jane', NULL),
  (3, 'Alex', 2),
  (4, 'Bill', NULL),
  (5, 'Zack', 1),
  (6, 'Mark', 2);`,
          snippet: `-- Tìm khách hàng KHÔNG được giới thiệu bởi khách có id = 2 (Bài SQL099)
SELECT name
FROM Customer
WHERE referee_id != 2 OR referee_id IS NULL
ORDER BY id ASC;`
        }
      },
      {
        heading: "1.3. Sắp xếp nhiều tiêu chí & Giới hạn bản ghi (LIMIT / OFFSET)",
        html: `
          <p>Nhiều bài DB-Lab yêu cầu xếp hạng theo nhiều tiêu chí phụ (ví dụ: điểm trung bình giảm dần, nếu bằng nhau thì xếp tên tăng dần theo thứ tự từ điển ở <code>SQL134</code>):</p>
          <ul>
            <li>Viết <code>ORDER BY rating DESC, title ASC</code> — mỗi cột có hướng <code>ASC</code>/<code>DESC</code> riêng!</li>
            <li>Lấy <code>K</code> dòng đầu trong MySQL: <code>LIMIT K</code>; bỏ qua <code>M</code> dòng đầu rồi lấy <code>K</code> dòng: <code>LIMIT K OFFSET M</code> (hoặc <code>LIMIT M, K</code>).</li>
          </ul>
        `,
        code: {
          title: "Sắp xếp đa tiêu chí & cắt Top 2 bản ghi (Bài SQL101 / SQL103)",
          schema: `CREATE TABLE Cinema (
  id INT PRIMARY KEY,
  movie VARCHAR(50),
  description VARCHAR(50),
  rating DECIMAL(3,1)
);
INSERT INTO Cinema VALUES
  (1, 'War', 'great 3D', 8.9),
  (2, 'Science', 'fiction', 8.5),
  (3, 'irish', 'boring', 6.2),
  (4, 'Ice song', 'Fantacy', 8.6),
  (5, 'House card', 'Interesting', 9.1);`,
          snippet: `-- Phim có id lẻ, mô tả không phải 'boring', xếp rating giảm dần (SQL101)
SELECT id, movie, description, rating
FROM Cinema
WHERE MOD(id, 2) = 1 AND description != 'boring'
ORDER BY rating DESC;`
        }
      }
    ]
  },
  {
    id: "chapter-2",
    num: "Chương 2",
    shortTitle: "2. Chuỗi, Số Học, Ngày & CASE WHEN",
    title: "Hàm Xử Lý Chuỗi, Số Học, Ngày Tháng & Biểu Thức Điều Kiện CASE WHEN",
    lead: "Làm chủ bộ hàm dựng sẵn cực hay gặp trong các bài DB-Lab: cắt chuỗi, tính độ dài, làm tròn số thực, so sánh ngày hôm qua / quý / năm và phân nhánh giá trị bằng CASE WHEN.",
    sections: [
      {
        heading: "2.1. Các hàm xử lý chuỗi hay gặp trên DB-Lab (SQL110–SQL113)",
        html: `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Hàm (MySQL)</th>
                  <th>Tác dụng</th>
                  <th>Ví dụ áp dụng DB-Lab</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>LENGTH(s)</code> / <code>CHAR_LENGTH(s)</code></td>
                  <td>Độ dài byte / số ký tự của chuỗi</td>
                  <td><code>SELECT title, LENGTH(title) AS LENGTH FROM Class</code> (<code>SQL112</code>).</td>
                </tr>
                <tr>
                  <td><code>LEFT(s, n)</code> / <code>SUBSTRING(s, 1, n)</code></td>
                  <td>Cắt lấy <code>n</code> ký tự đầu tiên</td>
                  <td><code>LEFT(title, 12) AS short_title</code> (<code>SQL113</code>). Lưu ý SQL đánh chỉ số bắt đầu từ <strong>1</strong>!</td>
                </tr>
                <tr>
                  <td><code>REPLACE(s, old, new)</code></td>
                  <td>Thay thế chuỗi con bị gõ sai</td>
                  <td><code>REPLACE(title, 'Compuer', 'Computer')</code> (<code>SQL111</code>).</td>
                </tr>
                <tr>
                  <td><code>CONCAT(a, ' ', b)</code></td>
                  <td>Ghép nhiều chuỗi lại với nhau</td>
                  <td><code>CONCAT(fname, ' ', lname) AS full_name</code>.</td>
                </tr>
                <tr>
                  <td><code>UPPER(s)</code> / <code>LOWER(s)</code> / <code>TRIM(s)</code></td>
                  <td>In hoa / in thường / bỏ dấu cách thừa 2 đầu</td>
                  <td>Chuẩn hóa tên hoặc so sánh không phân biệt hoa thường.</td>
                </tr>
              </tbody>
            </table>
          </div>
        `,
        code: {
          title: "Thực hành hàm chuỗi LENGTH, LEFT, REPLACE trên bảng Class",
          schema: `CREATE TABLE Class (
  dept VARCHAR(6),
  number INT,
  title VARCHAR(75)
);
INSERT INTO Class VALUES
  ('CSE', 378, 'Machine Organization and Assembly Language'),
  ('CSE', 451, 'Introduction to Operating Systems'),
  ('CSE', 461, 'Introduction to Computer Communication Networks');`,
          snippet: `SELECT
  dept,
  number,
  LEFT(title, 12) AS short_title,
  LENGTH(title) AS title_len
FROM Class
WHERE title LIKE 'Introduction%';`
        }
      },
      {
        heading: "2.2. Hàm Ngày Tháng (Date) & Phép toán số học chính xác",
        html: `
          <ul>
            <li><strong>So sánh 2 ngày liền kề (hôm nay vs hôm qua — <code>SQL102</code>)</strong>:
              <ul>
                <li>Trong MySQL: <code>DATEDIFF(w1.recordDate, w2.recordDate) = 1</code> (tham số 1 <strong>trừ</strong> tham số 2!).</li>
                <li>Trong SQL Server: <code>DATEDIFF(day, w2.recordDate, w1.recordDate) = 1</code> (tham số 3 <strong>trừ</strong> tham số 2 — <em>ngược chiều với MySQL!</em>).</li>
                <li>Hoặc dùng <code>w1.recordDate = DATE_ADD(w2.recordDate, INTERVAL 1 DAY)</code> (MySQL) — rất an toàn và tận dụng được Index!</li>
              </ul>
            </li>
            <li><strong>Lọc theo năm / tháng / quý (<code>SQL114</code>, <code>SQL134</code>, <code>SQL2717</code>)</strong>:
              <ul>
                <li>Lọc cả năm 2024: <code>order_date BETWEEN '2024-01-01' AND '2024-12-31'</code> hoặc <code>YEAR(order_date) = 2024</code>.</li>
                <li>Lọc Quý 2 năm 2021: <code>date BETWEEN '2021-04-01' AND '2021-06-30'</code>.</li>
              </ul>
            </li>
            <li><strong>Làm tròn &amp; tránh chia nguyên</strong>:
              <ul>
                <li>Luôn nhân <code>1.0</code> hoặc <code>100.0</code> trước khi chia: <code>ROUND(100.0 * num / den, 2)</code> để không bị mất phần thập phân (đặc biệt trên SQL Server &amp; SQLite).</li>
                <li>Tránh lỗi chia cho 0 bằng <code>NULLIF(den, 0)</code> và gán mặc định 0 bằng <code>COALESCE(..., 0)</code>!</li>
              </ul>
            </li>
          </ul>
        `
      },
      {
        heading: "2.3. Biểu thức phân nhánh CASE WHEN & IFNULL / COALESCE",
        html: `
          <p><code>CASE WHEN</code> là công cụ mạnh nhất để phân loại giá trị, tính toán có điều kiện (Conditional Aggregation) hoặc gán hạng khách hàng:</p>
          <ul>
            <li>Cú pháp: <code>CASE WHEN cond1 THEN val1 WHEN cond2 THEN val2 ELSE val_default END</code>.</li>
            <li>Thay giá trị <code>NULL</code> bằng giá trị mặc định: <code>COALESCE(col, 0)</code> (chuẩn ANSI SQL, chạy được trên <strong>cả MySQL, SQL Server, PostgreSQL và SQLite</strong>!).</li>
          </ul>
        `,
        code: {
          title: "Tính tỷ lệ xác nhận bằng CASE WHEN + COALESCE + ROUND (Bài SQL126)",
          schema: `CREATE TABLE Signups (user_id INT PRIMARY KEY);
CREATE TABLE Confirmations (user_id INT, action VARCHAR(20));
INSERT INTO Signups VALUES (2), (3), (6), (7);
INSERT INTO Confirmations VALUES
  (3, 'timeout'), (3, 'timeout'),
  (7, 'confirmed'), (7, 'confirmed'), (7, 'confirmed'),
  (2, 'confirmed'), (2, 'timeout');`,
          snippet: `SELECT
  s.user_id,
  ROUND(
    COALESCE(AVG(CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0.0 END), 0),
    2
  ) AS confirmation_rate
FROM Signups s
LEFT JOIN Confirmations c ON s.user_id = c.user_id
GROUP BY s.user_id
ORDER BY s.user_id;`
        }
      }
    ]
  },
  {
    id: "chapter-3",
    num: "Chương 3",
    shortTitle: "3. Kết Bảng: INNER, LEFT, CROSS & SELF JOIN",
    title: "Thành Thạo Mọi Kiểu Kết Bảng: INNER JOIN, LEFT JOIN, CROSS JOIN & SELF JOIN",
    lead: "Hơn 60% bài truy vấn trên DB-Lab yêu cầu ghép từ 2 đến 4 bảng. Nắm vững bản chất từng loại JOIN giúp bạn không bao giờ bị mất bản ghi hay nhân đôi số liệu.",
    sections: [
      {
        heading: "3.1. Phân biệt 4 loại JOIN trọng tâm trong DB-Lab",
        html: `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Loại JOIN</th>
                  <th>Giữ những dòng nào?</th>
                  <th>Khi nào dùng trên DB-Lab?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>INNER JOIN</code></td>
                  <td>Chỉ giữ các cặp dòng khớp điều kiện <code>ON</code> ở cả 2 bảng.</td>
                  <td>Khi chỉ cần bản ghi có dữ liệu liên kết ở cả 2 bên (ví dụ đơn hàng kèm tên khách: <code>DEMO-002</code>, <code>SQL2717</code>).</td>
                </tr>
                <tr>
                  <td><code>LEFT JOIN</code></td>
                  <td>Giữ <strong>100% bảng trái</strong>; bên phải không khớp sẽ điền <code>NULL</code>.</td>
                  <td>Khi đề yêu cầu "hiển thị <em>mỗi nhân viên/khách hàng</em>, nếu không có thì trả về <code>NULL</code> hoặc <code>0</code>" (<code>SQL096</code>, <code>SQL126</code>, <code>SQL133</code>, <code>DEMO-005</code>).</td>
                </tr>
                <tr>
                  <td><code>CROSS JOIN</code></td>
                  <td>Tích Đề-các mọi dòng bảng A ghép với mọi dòng bảng B ($|A| \\times |B|$).</td>
                  <td>Khi cần liệt kê đầy đủ <strong>mọi cặp (Học sinh, Môn học)</strong> kể cả chưa thi lần nào (<code>SQL136</code>).</td>
                </tr>
                <tr>
                  <td><code>SELF JOIN</code></td>
                  <td>Nối một bảng với chính nó qua 2 bí danh khác nhau (<code>a</code> và <code>b</code>).</td>
                  <td>So sánh dòng hiện tại với dòng liền trước/liền sau (<code>SQL102</code> Rising Temperature, <code>SQL094</code> Consecutive Numbers, <code>SQL097</code> start/end).</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout danger">
            <div class="callout-title">🚨 Quy tắc sống còn với LEFT JOIN</div>
            Điều kiện lọc trên <strong>bảng bên phải</strong> (như <code>u.purchase_date BETWEEN p.start_date AND p.end_date</code> ở bài <code>SQL133</code>) <strong>PHẢI đặt trong mệnh đề <code>ON</code></strong>, KHÔNG đặt ở <code>WHERE</code>! Nếu đặt ở <code>WHERE</code>, các dòng không khớp (có giá trị <code>NULL</code>) sẽ bị lọc mất sạch, biến <code>LEFT JOIN</code> thành <code>INNER JOIN</code>!
          </div>
        `
      },
      {
        heading: "3.2. Anti-Join: Tìm bản ghi CHƯA TỪNG có liên kết (DEMO-005)",
        html: `
          <p>Để tìm "khách hàng chưa từng có đơn hàng nào", ta dùng <code>LEFT JOIN</code> kết hợp kiểm tra khóa bên phải <code>IS NULL</code> (hoặc dùng <code>NOT EXISTS</code> — cả hai đều miễn nhiễm với bẫy <code>NULL</code>):</p>
        `,
        code: {
          title: "Anti-Join tìm khách hàng chưa từng đặt đơn (Bài DEMO-005)",
          schema: `CREATE TABLE Customer (CustID INT PRIMARY KEY, CustomerName VARCHAR(50));
CREATE TABLE SaleOrder (OrderID INT PRIMARY KEY, CustID INT);
INSERT INTO Customer VALUES (1, 'An'), (2, 'Binh'), (3, 'Chi');
INSERT INTO SaleOrder VALUES (101, 1), (102, 1);`,
          snippet: `SELECT c.CustID, c.CustomerName
FROM Customer c
LEFT JOIN SaleOrder o ON c.CustID = o.CustID
WHERE o.OrderID IS NULL
ORDER BY c.CustID;`
        }
      },
      {
        heading: "3.3. SELF JOIN & CROSS JOIN trong thực chiến (SQL102 & SQL136)",
        html: `
          <p>Khi bảng <code>Activity</code> lưu <code>'start'</code> và <code>'end'</code> trên 2 dòng riêng biệt (<code>SQL097</code>), hoặc bảng <code>Weather</code> cần so sánh ngày hôm nay với ngày hôm qua (<code>SQL102</code>), chỉ cần <code>SELF JOIN</code> bảng với chính nó!</p>
        `,
        code: {
          title: "SELF JOIN tìm ngày có nhiệt độ cao hơn hôm qua (Bài SQL102)",
          schema: `CREATE TABLE Weather (id INT PRIMARY KEY, recordDate DATE, temperature INT);
INSERT INTO Weather VALUES
  (1, '2015-01-01', 10),
  (2, '2015-01-02', 25),
  (3, '2015-01-03', 20),
  (4, '2015-01-04', 30);`,
          snippet: `SELECT w1.id
FROM Weather w1
JOIN Weather w2
  ON DATEDIFF(w1.recordDate, w2.recordDate) = 1
WHERE w1.temperature > w2.temperature;`
        }
      }
    ]
  },
  {
    id: "chapter-4",
    num: "Chương 4",
    shortTitle: "4. GROUP BY, HAVING & Phép Chia",
    title: "Gom Nhóm Thống Kê: GROUP BY, HAVING, Conditional Aggregation & Phép Chia",
    lead: "Nắm chắc các hàm tổng hợp, cách đếm đúng không bị tính nhầm NULL khi LEFT JOIN, lọc nhóm bằng HAVING và kỹ thuật biểu diễn phép chia quan hệ trong SQL.",
    sections: [
      {
        heading: "4.1. Phân biệt COUNT(*), COUNT(col) và COUNT(DISTINCT col)",
        html: `
          <ul>
            <li><code>COUNT(*)</code>: Đếm <strong>tổng số dòng</strong> trong nhóm, kể cả dòng có toàn bộ cột <code>NULL</code>. <strong>Cẩn thận</strong>: sau <code>LEFT JOIN</code>, người chưa có đơn vẫn tạo ra 1 dòng nên <code>COUNT(*)</code> ra <strong>1</strong> thay vì <strong>0</strong>!</li>
            <li><code>COUNT(o.OrderID)</code>: Chỉ đếm những dòng mà <code>o.OrderID IS NOT NULL</code> → trả về đúng <strong>0</strong> cho khách chưa có đơn!</li>
            <li><code>COUNT(DISTINCT p.product_key)</code>: Đếm số giá trị <strong>phân biệt khác NULL</strong> — chìa khóa vàng cho các bài phép chia như <code>SQL131</code> và <code>SQL2267</code>!</li>
          </ul>
        `
      },
      {
        heading: "4.2. Phép chia quan hệ trong SQL (Mua TẤT CẢ sản phẩm — SQL131)",
        html: `
          <p>Trong Đại số quan hệ ta có phép chia $R \\div S$. Trong SQL, cách viết ngắn gọn, dễ nhớ và chạy nhanh nhất là đếm số phần tử phân biệt khớp được bằng với tổng số phần tử của bảng chuẩn:</p>
          <div class="formula-box">
            <strong>Khuôn mẫu Phép Chia:</strong> <code>GROUP BY customer_id HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product)</code>
          </div>
        `,
        code: {
          title: "Tìm khách hàng đã mua TẤT CẢ sản phẩm (Bài SQL131)",
          schema: `CREATE TABLE Product (product_key INT PRIMARY KEY);
CREATE TABLE Customer (customer_id INT, product_key INT);
INSERT INTO Product VALUES (5), (6);
INSERT INTO Customer VALUES (1, 5), (2, 6), (3, 5), (3, 6), (1, 6), (1, 6);`,
          snippet: `SELECT customer_id
FROM Customer
GROUP BY customer_id
HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product);`
        }
      },
      {
        heading: "4.3. Conditional Aggregation — Tổng hợp nhiều điều kiện trong 1 lần quét",
        html: `
          <p>Rất nhiều bài khó trên DB-Lab (<code>SQL2430</code>, <code>DEMO-036</code>, <code>SQL126</code>) yêu cầu tính đồng thời nhiều chỉ số khác nhau trên cùng 1 nhóm (ví dụ: tổng chi tiêu năm 2023 $\\ge 500$ VÀ năm 2024 $\\ge 500$; hoặc tỷ lệ nhân viên Nam và Nữ của từng công ty). Thay vì JOIN nhiều bảng con phức tạp, hãy dùng <code>SUM(CASE WHEN ... THEN ... ELSE 0 END)</code>!</p>
        `,
        code: {
          title: "Lọc khách chi tiêu >= 500 ở CẢ năm 2023 và 2024 (Bài DEMO-036)",
          schema: `CREATE TABLE Customer (CustID INT PRIMARY KEY, CustomerName VARCHAR(50));
CREATE TABLE SaleOrder (OrderID INT PRIMARY KEY, CustID INT, OrderDate DATE);
CREATE TABLE Payment (PaymentID INT PRIMARY KEY, OrderID INT, Amount DECIMAL(10,2), Status VARCHAR(20));
INSERT INTO Customer VALUES (1, 'Nguyen Van A'), (2, 'Tran Thi B'), (3, 'Le Van C');
INSERT INTO SaleOrder VALUES (10, 1, '2023-01-10'), (11, 1, '2024-02-20'), (12, 2, '2023-03-15'), (13, 3, '2024-04-01');
INSERT INTO Payment VALUES (100, 10, 600, 'PAID'), (101, 11, 700, 'PAID'), (102, 12, 400, 'PAID'), (103, 13, 800, 'PAID');`,
          snippet: `SELECT c.CustID, c.CustomerName
FROM Customer c
JOIN SaleOrder o ON c.CustID = o.CustID
JOIN Payment p ON o.OrderID = p.OrderID
WHERE p.Status = 'PAID'
GROUP BY c.CustID, c.CustomerName
HAVING
  SUM(CASE WHEN YEAR(o.OrderDate) = 2023 THEN p.Amount ELSE 0 END) >= 500
  AND SUM(CASE WHEN YEAR(o.OrderDate) = 2024 THEN p.Amount ELSE 0 END) >= 500;`
        }
      }
    ]
  },
  {
    id: "chapter-5",
    num: "Chương 5",
    shortTitle: "5. Subquery, EXISTS, UNION & CTE",
    title: "Truy Vấn Lồng (Subquery), EXISTS, Gộp Tập Kết Quả (UNION) & CTE (WITH)",
    lead: "Chia nhỏ bài toán SQL phức tạp nhiều bước thành các khối logic trong sáng bằng CTE (WITH), tránh bẫy NOT IN với NULL bằng NOT EXISTS và gộp kết quả nhiều bảng bằng UNION ALL.",
    sections: [
      {
        heading: "5.1. IN / NOT IN vs EXISTS / NOT EXISTS",
        html: `
          <ul>
            <li><code>WHERE id IN (SELECT ...)</code>: Gọn gàng khi truy vấn con không có <code>NULL</code>.</li>
            <li><code>WHERE NOT EXISTS (SELECT 1 FROM ... WHERE ...)</code>: <strong>An toàn tuyệt đối</strong> khi kiểm tra "không tồn tại bản ghi thỏa mãn điều kiện" (như bài <code>DEMO-030</code>: khách chi tiêu lớn nhưng không có đơn bị hủy; <code>DEMO-009</code>: xóa khách không có đơn hàng). Không bao giờ bị rỗng oan do giá trị <code>NULL</code>!</li>
          </ul>
        `
      },
      {
        heading: "5.2. UNION vs UNION ALL — Gộp nhiều nguồn dữ liệu",
        html: `
          <ul>
            <li><code>UNION</code>: Gộp kết quả 2 câu <code>SELECT</code> (cùng số cột) và <strong>tự động loại bỏ dòng trùng</strong>.</li>
            <li><code>UNION ALL</code>: Gộp và <strong>giữ nguyên mọi dòng</strong> (nhanh hơn, và <strong>bắt buộc</strong> phải dùng khi 2 nhánh có thể vô tình trả về cùng 1 giá trị như bài <code>SQL134</code> Movie Rating hoặc gộp doanh thu 2 kênh <code>DEMO-035</code>!).</li>
          </ul>
          <div class="callout warn">
            <div class="callout-title">⚠️ Bẫy chết người ở bài SQL134 &amp; DEMO-035</div>
            Trong <code>DEMO-035</code>, nếu 2 đơn hàng ở cùng thành phố có cùng <code>Amount</code> mà bạn dùng <code>UNION</code> thay vì <code>UNION ALL</code>, hệ thống sẽ xóa mất 1 đơn gây thiếu tổng doanh thu! Trong <code>SQL134</code>, nếu tên người dùng trùng với tên bộ phim mà dùng <code>UNION</code> sẽ chỉ còn 1 dòng thay vì 2 dòng!
          </div>
        `,
        code: {
          title: "Gộp 2 kênh bán hàng bằng CTE + UNION ALL (Bài DEMO-035)",
          schema: `CREATE TABLE OnlineOrder (OnlineID INT, City VARCHAR(50), Amount DECIMAL(10,2));
CREATE TABLE StoreOrder (StoreID INT, City VARCHAR(50), Amount DECIMAL(10,2));
INSERT INTO OnlineOrder VALUES (1, 'Ha Noi', 100), (2, 'Ha Noi', 200), (3, 'Da Nang', 150);
INSERT INTO StoreOrder VALUES (10, 'Ha Noi', 300), (11, 'Da Nang', 100), (12, 'Hue', 250);`,
          snippet: `WITH AllSales AS (
  SELECT City, Amount FROM OnlineOrder
  UNION ALL
  SELECT City, Amount FROM StoreOrder
)
SELECT City, SUM(Amount) AS TotalRevenue
FROM AllSales
GROUP BY City
ORDER BY City ASC;`
        }
      },
      {
        heading: "5.3. CTE (Common Table Expression) — Bí quyết viết SQL sạch cho bài Khó",
        html: `
          <p>Từ MySQL 8.0 và SQL Server, cú pháp <code>WITH cte_name AS (SELECT ...) SELECT ... FROM cte_name</code> cho phép đặt tên cho từng bảng tạm trung gian, đọc từ trên xuống dưới như code Python thay vì lồng 3–4 tầng ngoặc khó sửa lỗi.</p>
        `
      }
    ]
  },
  {
    id: "chapter-6",
    num: "Chương 6",
    shortTitle: "6. Window Functions (RANK, LAG/LEAD)",
    title: "Hàm Cửa Sổ (Window Functions): ROW_NUMBER, RANK, DENSE_RANK & LAG / LEAD",
    lead: "Vũ khí tối thượng cho các bài xếp hạng Top-K theo từng nhóm (xét đồng hạng), so sánh dòng liền kề và tính tổng lũy tiến mà không làm mất chi tiết từng dòng.",
    sections: [
      {
        heading: "6.1. Sự khác biệt giữa ROW_NUMBER, RANK và DENSE_RANK",
        html: `
          <p>Giả sử trong một thành phố có 3 khách với tổng chi tiêu là <code>[1000, 1000, 800]</code>:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Hàm cửa sổ</th>
                  <th>Kết quả hạng</th>
                  <th>Khi nào dùng?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>ROW_NUMBER() OVER (...)</code></td>
                  <td><code>1, 2, 3</code></td>
                  <td>Cần đánh số thứ tự duy nhất (không trùng hạng) hoặc xóa bản ghi trùng giữ lại đúng 1 dòng.</td>
                </tr>
                <tr>
                  <td><code>RANK() OVER (...)</code></td>
                  <td><code>1, 1, 3</code></td>
                  <td>Xếp hạng thể thao (2 người đồng hạng 1 thì người tiếp theo hạng 3).</td>
                </tr>
                <tr>
                  <td><code>DENSE_RANK() OVER (...)</code></td>
                  <td><code>1, 1, 2</code></td>
                  <td><strong>Chuẩn nhất</strong> cho bài "lấy tất cả khách chi tiêu cao nhất / cao thứ 2 trong từng thành phố" (<code>DEMO-032</code>).</td>
                </tr>
              </tbody>
            </table>
          </div>
        `,
        code: {
          title: "Xếp hạng khách chi tiêu cao nhất từng thành phố có đồng hạng (DEMO-032)",
          schema: `CREATE TABLE CustomerSpend (CustID INT, Name VARCHAR(50), City VARCHAR(50), TotalPaid DECIMAL(10,2));
INSERT INTO CustomerSpend VALUES
  (1, 'An', 'Ha Noi', 1000),
  (2, 'Binh', 'Ha Noi', 1000),
  (3, 'Chi', 'Ha Noi', 700),
  (4, 'Dung', 'HCM', 900),
  (5, 'Em', 'HCM', 600);`,
          snippet: `WITH Ranked AS (
  SELECT
    CustID, Name, City, TotalPaid,
    DENSE_RANK() OVER (PARTITION BY City ORDER BY TotalPaid DESC) AS rnk
  FROM CustomerSpend
)
SELECT CustID, Name, City, TotalPaid
FROM Ranked
WHERE rnk = 1;`
        }
      },
      {
        heading: "6.2. LAG() và LEAD() — So sánh với dòng trước / dòng sau",
        html: `
          <p>Thay vì phải <code>SELF JOIN</code> 3 lần cho bài <code>SQL094</code> (tìm số xuất hiện liên tiếp 3 lần), hàm <code>LAG(num, 1) OVER (ORDER BY id)</code> và <code>LEAD(num, 1) OVER (ORDER BY id)</code> nhìn thẳng vào dòng liền trước và liền sau chỉ trong 1 lần duyệt bảng!</p>
        `,
        code: {
          title: "Dùng LAG / LEAD tìm số xuất hiện 3 lần liên tiếp (Bài SQL094)",
          schema: `CREATE TABLE Logs (id INT PRIMARY KEY, num INT);
INSERT INTO Logs VALUES (1,1),(2,1),(3,1),(4,2),(5,1),(6,2),(7,2);`,
          snippet: `WITH Neighbor AS (
  SELECT
    num,
    LAG(num, 1) OVER (ORDER BY id) AS prev_num,
    LEAD(num, 1) OVER (ORDER BY id) AS next_num
  FROM Logs
)
SELECT DISTINCT num AS ConsecutiveNums
FROM Neighbor
WHERE num = prev_num AND num = next_num
ORDER BY ConsecutiveNums ASC;`
        }
      }
    ]
  },
  {
    id: "chapter-7",
    num: "Chương 7",
    shortTitle: "7. DDL: CREATE TABLE & ALTER TABLE",
    title: "Thiết Kế & Chỉnh Sửa Cấu Trúc Bảng: CREATE TABLE & ALTER TABLE",
    lead: "21/91 bài trên DB-Lab là bài DDL (12 CREATE + 9 ALTER). Nắm chắc từng kiểu dữ liệu, khóa chính kép, khóa ngoại và cú pháp sửa cột để ăn trọn điểm tuyệt đối.",
    sections: [
      {
        heading: "7.1. Kiểu dữ liệu & Ràng buộc (Constraints) chuẩn DB-Lab MySQL",
        html: `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Thành phần</th>
                  <th>Cú pháp chuẩn MySQL</th>
                  <th>Ghi chú hay gặp trên DB-Lab</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Khóa chính tự tăng</td>
                  <td><code>product_id INT AUTO_INCREMENT PRIMARY KEY</code></td>
                  <td>Bài <code>SQL109</code>, <code>DEMO-015</code>. (SQL Server dùng <code>INT IDENTITY(1,1) PRIMARY KEY</code>).</td>
                </tr>
                <tr>
                  <td>Khóa chính kép (N–N)</td>
                  <td><code>PRIMARY KEY (SID, CID)</code></td>
                  <td>Khai báo ở cuối thân <code>CREATE TABLE</code> (bài <code>DEMO-011</code>).</td>
                </tr>
                <tr>
                  <td>Khóa ngoại (FK)</td>
                  <td><code>FOREIGN KEY (SID) REFERENCES STUDENT(SID)</code></td>
                  <td>Kiểu dữ liệu cột FK phải <strong>trùng khớp</strong> kiểu của PK bên bảng cha (<code>SQL118</code>, <code>DEMO-011</code>).</td>
                </tr>
                <tr>
                  <td>Tiền tệ / số thực chính xác</td>
                  <td><code>DECIMAL(10, 2)</code></td>
                  <td>Tổng 10 chữ số, trong đó 2 chữ số sau dấu phẩy.</td>
                </tr>
                <tr>
                  <td>Thời gian mặc định hiện tại</td>
                  <td><code>created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP</code></td>
                  <td>Hoặc <code>DATETIME DEFAULT CURRENT_TIMESTAMP</code> theo đúng yêu cầu đề (<code>SQL109</code>, <code>DEMO-015</code>).</td>
                </tr>
                <tr>
                  <td>Ràng buộc miền giá trị</td>
                  <td><code>CHECK (price &gt;= 0)</code> / <code>NOT NULL</code> / <code>UNIQUE</code></td>
                  <td>Đọc kỹ từng dòng mô tả đề xem có yêu cầu <code>NOT NULL</code> hay <code>DEFAULT</code> không!</td>
                </tr>
              </tbody>
            </table>
          </div>
        `,
        code: {
          title: "Tạo bảng có khóa chính kép & 2 khóa ngoại (Bài DEMO-011)",
          schema: `CREATE TABLE STUDENT (
  SID INT PRIMARY KEY,
  FullName VARCHAR(100) NOT NULL
);
CREATE TABLE COURSE (
  CID INT PRIMARY KEY,
  Title VARCHAR(100) NOT NULL
);`,
          snippet: `CREATE TABLE ENROLL (
  SID INT NOT NULL,
  CID INT NOT NULL,
  EnrollmentDate DATE NOT NULL,
  PRIMARY KEY (SID, CID),
  FOREIGN KEY (SID) REFERENCES STUDENT(SID),
  FOREIGN KEY (CID) REFERENCES COURSE(CID)
);`,
          verifySql: `INSERT INTO STUDENT VALUES (1, 'Nguyen Van A');
INSERT INTO COURSE VALUES (101, 'Co So Du Lieu');
INSERT INTO ENROLL VALUES (1, 101, '2026-09-01');
SELECT * FROM ENROLL;`
        }
      },
      {
        heading: "7.2. Chỉnh sửa cấu trúc bảng bằng ALTER TABLE (MySQL)",
        html: `
          <p>Máy chấm DB-Lab kiểm tra cấu trúc bảng sau lệnh <code>ALTER</code> qua <code>INFORMATION_SCHEMA.COLUMNS</code> (kiểm tra cả <code>COLUMN_TYPE</code>, <code>IS_NULLABLE</code>, <code>COLUMN_DEFAULT</code>, <code>KEY_TYPE</code>). Hãy ghi nhớ 5 lệnh kinh điển sau:</p>
          <ul>
            <li><strong>Đổi kiểu dữ liệu / ràng buộc cột (giữ nguyên tên cột)</strong>: <code>ALTER TABLE tbl MODIFY COLUMN col NEW_TYPE NOT NULL;</code></li>
            <li><strong>Đổi cả tên cột và kiểu dữ liệu</strong>: <code>ALTER TABLE tbl CHANGE COLUMN old_col new_col NEW_TYPE;</code></li>
            <li><strong>Thêm cột mới</strong>: <code>ALTER TABLE tbl ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;</code></li>
            <li><strong>Xóa cột</strong>: <code>ALTER TABLE tbl DROP COLUMN old_col;</code></li>
            <li><strong>Thêm khóa chính / khóa ngoại</strong>: <code>ALTER TABLE tbl ADD PRIMARY KEY (id);</code> / <code>ALTER TABLE tbl ADD CONSTRAINT fk_name FOREIGN KEY (cid) REFERENCES Parent(cid);</code></li>
          </ul>
          <div class="callout warn">
            <div class="callout-title">⚠️ Bẫy mất ràng buộc khi dùng MODIFY COLUMN</div>
            Trong MySQL, <code>MODIFY COLUMN</code> sẽ <strong>ghi đè toàn bộ định nghĩa cột</strong>. Nếu cột vốn đang có <code>NOT NULL</code> mà bạn chỉ viết <code>MODIFY COLUMN email VARCHAR(255)</code> thì <code>NOT NULL</code> sẽ bị mất! Luôn ghi đầy đủ mọi ràng buộc của cột khi <code>MODIFY</code>.
          </div>
        `
      }
    ]
  },
  {
    id: "chapter-8",
    num: "Chương 8",
    shortTitle: "8. DML: INSERT, UPDATE & DELETE",
    title: "Thao Tác Dữ Liệu Thực Chiến: INSERT, UPDATE & DELETE Nâng Cao",
    lead: "Chinh phục trọn vẹn các bài thao tác dữ liệu (2 INSERT, 5 UPDATE, 5 DELETE trên DB-Lab): từ chép dữ liệu có lọc, cập nhật theo tổng hợp nhóm đến xóa trùng lặp không dính lỗi MySQL Error 1093.",
    sections: [
      {
        heading: "8.1. INSERT INTO ... SELECT — Chèn dữ liệu từ kết quả truy vấn",
        html: `
          <p>Các bài <code>INSERT</code> trên DB-Lab (<code>DEMO-021</code>, <code>DEMO-031</code>) đều yêu cầu lấy dữ liệu đã lọc/tổng hợp từ bảng khác để chèn sang bảng đích:</p>
          <ul>
            <li>Luôn liệt kê rõ danh sách cột ở bảng đích: <code>INSERT INTO TargetTable (col1, col2) SELECT ...</code> để không bao giờ bị lệch thứ tự cột.</li>
          </ul>
        `,
        code: {
          title: "Thêm cựu sinh viên tốt nghiệp vào bảng ALUMNI (Bài DEMO-021)",
          schema: `CREATE TABLE STUDENT (SID INT PRIMARY KEY, FullName VARCHAR(100) NOT NULL, Graduated TINYINT);
CREATE TABLE ALUMNI (SID INT PRIMARY KEY, FullName VARCHAR(100) NOT NULL);
INSERT INTO STUDENT VALUES (1, 'Nguyen An', 1), (2, 'Tran Binh', 0), (3, 'Le Chi', 1);`,
          snippet: `INSERT INTO ALUMNI (SID, FullName)
SELECT SID, FullName
FROM STUDENT
WHERE Graduated = 1;`,
          verifySql: `SELECT * FROM ALUMNI ORDER BY SID;`
        }
      },
      {
        heading: "8.2. UPDATE có điều kiện đơn & UPDATE theo kết quả GROUP BY / Window",
        html: `
          <ul>
            <li><strong>UPDATE cơ bản (<code>DEMO-008</code>)</strong>: <code>UPDATE EMPLOYEE SET Salary = Salary * 1.10 WHERE Dept = 'IT';</code> — <strong>không bao giờ quên <code>WHERE</code></strong> nếu không toàn bộ bảng sẽ bị sửa!</li>
            <li><strong>UPDATE theo bảng tổng hợp (<code>DEMO-006</code>, <code>DEMO-032</code>)</strong>: Dùng <code>WHERE EmpID IN (SELECT EmpID FROM SALEORDER WHERE Status = 'COMPLETED' GROUP BY EmpID HAVING SUM(TotalAmount) > 50000)</code> — chạy chuẩn trên cả MySQL lẫn SQL Server!</li>
          </ul>
        `,
        code: {
          title: "Tăng lương 10% cho nhân viên có tổng đơn COMPLETED > 50000 (DEMO-006)",
          schema: `CREATE TABLE EMPLOYEE (EmpID INT PRIMARY KEY, FullName VARCHAR(50), Dept VARCHAR(20), Salary DECIMAL(10,2));
CREATE TABLE SALEORDER (OrderID INT PRIMARY KEY, EmpID INT, TotalAmount DECIMAL(10,2), Status VARCHAR(20));
INSERT INTO EMPLOYEE VALUES (1, 'An', 'Sales', 1000), (2, 'Binh', 'Sales', 1000);
INSERT INTO SALEORDER VALUES (10, 1, 30000, 'COMPLETED'), (11, 1, 25000, 'COMPLETED'), (12, 2, 60000, 'CANCELLED');`,
          snippet: `UPDATE EMPLOYEE
SET Salary = Salary * 1.10
WHERE EmpID IN (
  SELECT EmpID
  FROM SALEORDER
  WHERE Status = 'COMPLETED'
  GROUP BY EmpID
  HAVING SUM(TotalAmount) > 50000
);`,
          verifySql: `SELECT * FROM EMPLOYEE ORDER BY EmpID;`
        }
      },
      {
        heading: "8.3. DELETE an toàn — Xóa bản ghi trùng & xóa bản ghi không liên kết",
        html: `
          <ul>
            <li><strong>Xóa khách hàng chưa có đơn nào (<code>DEMO-009</code>)</strong>: Dùng <code>DELETE FROM CUSTOMER WHERE NOT EXISTS (SELECT 1 FROM SALEORDER o WHERE o.CustID = CUSTOMER.CustID);</code>.</li>
            <li><strong>Xóa email trùng giữ id nhỏ nhất (<code>SQL098</code>)</strong>: Dùng cú pháp <code>DELETE p1 FROM Person p1 JOIN Person p2 ON p1.email = p2.email AND p1.id &gt; p2.id;</code> (chuẩn MySQL, không bị Error 1093!).</li>
          </ul>
        `,
        code: {
          title: "Xóa email trùng lặp giữ lại dòng có id nhỏ nhất (Bài SQL098)",
          schema: `CREATE TABLE Person (id INT PRIMARY KEY, email VARCHAR(100));
INSERT INTO Person VALUES (1, 'john@example.com'), (2, 'bob@example.com'), (3, 'john@example.com');`,
          snippet: `DELETE p1
FROM Person p1
JOIN Person p2
  ON p1.email = p2.email
WHERE p1.id > p2.id;`,
          verifySql: `SELECT * FROM Person ORDER BY id;`
        }
      }
    ]
  }
];
