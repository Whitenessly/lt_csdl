const DBLAB_COURSE_ID = "58ae8646-c598-4cb4-a41d-8a0e2e8357a2";
const DBLAB_SQL_URL = `https://db.ptit.edu.vn/exercise/sql/${DBLAB_COURSE_ID}`;
const dblabQuestionUrl = (qid) =>
  `https://db.ptit.edu.vn/question-detail/${qid}?courseId=${DBLAB_COURSE_ID}&from=%2Fexercise%2Fsql%2F${DBLAB_COURSE_ID}`;

window.SQL_EBOOK_PROBLEMS = [
  // ==================== 1. SELECT CƠ BẢN & LỌC DỮ LIỆU ====================
  {
    code: "SQL100",
    name: "Recycle and Low Fat Products",
    sqlType: "SELECT",
    level: "easy",
    levelText: "Dễ",
    category: "SELECT & Lọc WHERE",
    algoTag: "Lọc điều kiện AND trên ENUM",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("242cc8a1-17d1-49ef-9153-9b43f097d379"),
    statement: [
      "Cho bảng <code>Products(product_id, low_fats, recyclable)</code> trong đó <code>low_fats</code> và <code>recyclable</code> nhận giá trị <code>'Y'</code> hoặc <code>'N'</code>.",
      "Viết câu lệnh SQL tìm tất cả <code>product_id</code> của các sản phẩm vừa ít béo (<code>'Y'</code>) vừa có thể tái chế (<code>'Y'</code>)."
    ],
    schemaSpec: "<code>Products(product_id INT PK, low_fats ENUM('Y','N'), recyclable ENUM('Y','N'))</code>",
    outputSpec: "Trả về 1 cột <code>product_id</code> theo thứ tự bất kỳ.",
    sampleInput: `+------------+----------+------------+
| product_id | low_fats | recyclable |
+------------+----------+------------+
| 0          | Y        | N          |
| 1          | Y        | Y          |
| 2          | N        | Y          |
| 3          | Y        | Y          |
+------------+----------+------------+`,
    sampleOutput: `+------------+
| product_id |
+------------+
| 1          |
| 3          |
+------------+`,
    setupSql: `CREATE TABLE Products (product_id INT PRIMARY KEY, low_fats ENUM('Y','N'), recyclable ENUM('Y','N'));
INSERT INTO Products VALUES (0,'Y','N'),(1,'Y','Y'),(2,'N','Y'),(3,'Y','Y');`,
    formula: "Lọc đồng thời 2 điều kiện bằng toán tử <code>AND</code> trong mệnh đề <code>WHERE</code>.",
    hints: [
      "Chỉ chọn đúng cột <code>product_id</code> theo yêu cầu đầu ra.",
      "Kết hợp 2 điều kiện <code>low_fats = 'Y' AND recyclable = 'Y'</code>."
    ],
    trap: "Giá trị chuỗi trong SQL bắt buộc bọc dấu nháy đơn <code>'Y'</code> (tránh dùng nháy kép trên SQL Server).",
    solution: `SELECT product_id
FROM Products
WHERE low_fats = 'Y' AND recyclable = 'Y';`
  },
  {
    code: "SQL095",
    name: "Big Countries",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "SELECT & Lọc WHERE",
    algoTag: "Lọc điều kiện OR (area / population)",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("5a948be2-3de7-4985-b94b-06d6db1c4163"),
    statement: [
      "Một quốc gia trong bảng <code>World</code> được coi là lớn nếu có diện tích ít nhất 3 triệu km² (<code>area &gt;= 3000000</code>) <strong>hoặc</strong> dân số ít nhất 25 triệu người (<code>population &gt;= 25000000</code>).",
      "Liệt kê <code>name</code>, <code>population</code> và <code>area</code> của các quốc gia lớn."
    ],
    schemaSpec: "<code>World(name VARCHAR PK, continent VARCHAR, area INT, population INT, gdp BIGINT)</code>",
    outputSpec: "Trả về 3 cột đúng thứ tự: <code>name, population, area</code>.",
    sampleInput: `+-------------+-----------+---------+------------+
| name        | continent | area    | population |
+-------------+-----------+---------+------------+
| Afghanistan | Asia      | 652230  | 25500100   |
| Albania     | Europe    | 28748   | 2831741    |
| Algeria     | Africa    | 2381741 | 37100000   |
+-------------+-----------+---------+------------+`,
    sampleOutput: `+-------------+------------+---------+
| name        | population | area    |
+-------------+------------+---------+
| Afghanistan | 25500100   | 652230  |
| Algeria     | 37100000   | 2381741 |
+-------------+------------+---------+`,
    setupSql: `CREATE TABLE World (name VARCHAR(50) PRIMARY KEY, continent VARCHAR(50), area INT, population INT, gdp BIGINT);
INSERT INTO World VALUES ('Afghanistan','Asia',652230,25500100,20343000000),('Albania','Europe',28748,2831741,12960000000),('Algeria','Africa',2381741,37100000,188681000000);`,
    formula: "Dùng toán tử <code>OR</code> kết hợp <code>&gt;=</code> cho 2 ngưỡng diện tích và dân số.",
    hints: [
      "Chú ý đề ghi <em>ít nhất</em> nên phải dùng <code>&gt;=</code> (không phải <code>&gt;</code>).",
      "Đặt đúng thứ tự 3 cột đầu ra: <code>name, population, area</code>."
    ],
    trap: "Đếm kỹ số chữ số 0: 3 triệu là <code>3000000</code> (6 số 0), 25 triệu là <code>25000000</code> (6 số 0).",
    solution: `SELECT name, population, area
FROM World
WHERE area >= 3000000 OR population >= 25000000;`
  },
  {
    code: "SQL099",
    name: "Find Customer Referee",
    sqlType: "SELECT",
    level: "easy",
    levelText: "Dễ",
    category: "SELECT & Lọc WHERE",
    algoTag: "Bẫy NULL trong điều kiện !=",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("5f06da94-ad81-4241-80b3-4acad7cc6414"),
    statement: [
      "Cho bảng <code>Customer(id, name, referee_id)</code> lưu thông tin khách hàng và mã người giới thiệu (<code>referee_id</code> có thể <code>NULL</code>).",
      "Tìm tên (<code>name</code>) của tất cả khách hàng <strong>không được giới thiệu bởi khách hàng có id = 2</strong>."
    ],
    schemaSpec: "<code>Customer(id INT PK, name VARCHAR, referee_id INT)</code>",
    outputSpec: "Trả về 1 cột <code>name</code> (bao gồm cả khách có <code>referee_id IS NULL</code>).",
    sampleInput: `+----+------+------------+
| id | name | referee_id |
+----+------+------------+
| 1  | Will | NULL       |
| 2  | Jane | NULL       |
| 3  | Alex | 2          |
| 4  | Bill | NULL       |
| 5  | Zack | 1          |
| 6  | Mark | 2          |
+----+------+------------+`,
    sampleOutput: `+------+
| name |
+------+
| Will |
| Jane |
| Bill |
| Zack |
+------+`,
    setupSql: `CREATE TABLE Customer (id INT PRIMARY KEY, name VARCHAR(50), referee_id INT);
INSERT INTO Customer VALUES (1,'Will',NULL),(2,'Jane',NULL),(3,'Alex',2),(4,'Bill',NULL),(5,'Zack',1),(6,'Mark',2);`,
    formula: "Bắt buộc kiểm tra tường minh <code>referee_id != 2 OR referee_id IS NULL</code> (hoặc <code>COALESCE(referee_id, -1) != 2</code>).",
    hints: [
      "Trong SQL, <code>NULL != 2</code> không trả về TRUE mà trả về UNKNOWN nên sẽ bị <code>WHERE</code> loại bỏ.",
      "Thêm nhánh <code>OR referee_id IS NULL</code> để giữ lại những khách hàng không có người giới thiệu."
    ],
    trap: "90% người mới học SQL viết <code>WHERE referee_id != 2</code> và bị WA ngay ở bộ test đầu tiên!",
    solution: `SELECT name
FROM Customer
WHERE referee_id != 2 OR referee_id IS NULL;`
  },
  {
    code: "SQL101",
    name: "Not Boring Movies",
    sqlType: "SELECT",
    level: "hard",
    levelText: "Khó",
    category: "SELECT & Lọc WHERE",
    algoTag: "Chia dư MOD(id,2) & ORDER BY DESC",
    dbs: "MySQL",
    url: dblabQuestionUrl("f4818a0c-4b6e-4b52-804a-d29bab7f0b20"),
    statement: [
      "Cho bảng <code>Cinema(id, movie, description, rating)</code>.",
      "Liệt kê tất cả các bộ phim có <code>id</code> là <strong>số lẻ</strong> và mô tả <code>description</code> không phải là <code>'boring'</code>, sắp xếp theo <code>rating</code> giảm dần."
    ],
    schemaSpec: "<code>Cinema(id INT PK, movie VARCHAR, description VARCHAR, rating DECIMAL)</code>",
    outputSpec: "Trả về đầy đủ 4 cột <code>id, movie, description, rating</code> sắp xếp theo <code>rating DESC</code>.",
    sampleInput: `+----+------------+-------------+--------+
| id | movie      | description | rating |
+----+------------+-------------+--------+
| 1  | War        | great 3D    | 8.9    |
| 2  | Science    | fiction     | 8.5    |
| 3  | irish      | boring      | 6.2    |
| 4  | Ice song   | Fantacy     | 8.6    |
| 5  | House card | Interesting | 9.1    |
+----+------------+-------------+--------+`,
    sampleOutput: `+----+------------+-------------+--------+
| id | movie      | description | rating |
+----+------------+-------------+--------+
| 5  | House card | Interesting | 9.1    |
| 1  | War        | great 3D    | 8.9    |
+----+------------+-------------+--------+`,
    setupSql: `CREATE TABLE Cinema (id INT PRIMARY KEY, movie VARCHAR(50), description VARCHAR(50), rating DECIMAL(3,1));
INSERT INTO Cinema VALUES (1,'War','great 3D',8.9),(2,'Science','fiction',8.5),(3,'irish','boring',6.2),(4,'Ice song','Fantacy',8.6),(5,'House card','Interesting',9.1);`,
    formula: "Số lẻ: <code>MOD(id, 2) = 1</code> (hoặc <code>id % 2 = 1</code>), kết hợp <code>description != 'boring'</code> và <code>ORDER BY rating DESC</code>.",
    hints: [
      "Kiểm tra <code>id</code> lẻ bằng <code>id % 2 = 1</code> hoặc <code>MOD(id, 2) = 1</code>.",
      "Đừng quên <code>ORDER BY rating DESC</code> ở cuối câu lệnh."
    ],
    trap: "Thiếu <code>ORDER BY rating DESC</code> sẽ khiến thứ tự phim bị ngược (id 1 đứng trước id 5) và bị WA.",
    solution: `SELECT id, movie, description, rating
FROM Cinema
WHERE id % 2 = 1 AND description != 'boring'
ORDER BY rating DESC;`
  },
  {
    code: "SQL113",
    name: "Chuẩn hóa cắt tên các khóa học về 12 ký tự",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "Hàm Chuỗi & Ngày Tháng",
    algoTag: "LEFT / SUBSTRING & Alias cột",
    dbs: "MySQL",
    url: dblabQuestionUrl("2dce3ac9-4859-47db-b424-3ea9c58af5d6"),
    statement: [
      "Cho bảng <code>Class(dept, number, title)</code> lưu danh sách khóa học.",
      "Hãy liệt kê <code>dept</code>, <code>number</code> và tên khóa học được cắt gọn còn đúng <strong>12 ký tự đầu tiên</strong> với tên cột kết quả là <code>short_title</code>."
    ],
    schemaSpec: "<code>Class(dept VARCHAR(6), number INT, title VARCHAR(75))</code>",
    outputSpec: "Trả về 3 cột: <code>dept, number, short_title</code>.",
    sampleInput: `+------+--------+-----------------------------------------------+
| dept | number | title                                         |
+------+--------+-----------------------------------------------+
| CSE  | 378    | Machine Organization and Assembly Language    |
| CSE  | 451    | Introduction to Operating Systems             |
| CSE  | 461    | Introduction to Computer Communication Net... |
+------+--------+-----------------------------------------------+`,
    sampleOutput: `+------+--------+--------------+
| dept | number | short_title  |
+------+--------+--------------+
| CSE  | 378    | Machine Orga |
| CSE  | 451    | Introduction |
| CSE  | 461    | Introduction |
+------+--------+--------------+`,
    setupSql: `CREATE TABLE Class (dept VARCHAR(6), number INT, title VARCHAR(75));
INSERT INTO Class VALUES ('CSE',378,'Machine Organization and Assembly Language'),('CSE',451,'Introduction to Operating Systems'),('CSE',461,'Introduction to Computer Communication Networks');`,
    formula: "Dùng <code>LEFT(title, 12) AS short_title</code> hoặc <code>SUBSTRING(title, 1, 12) AS short_title</code>.",
    hints: [
      "Trong SQL, vị trí ký tự đầu tiên là <strong>1</strong> (không phải 0 như Python!).",
      "Bắt buộc đặt bí danh chính xác <code>AS short_title</code> khớp tên cột mẫu."
    ],
    trap: "Viết <code>SUBSTRING(title, 0, 12)</code> trong MySQL sẽ trả về chuỗi rỗng! Luôn bắt đầu từ vị trí <code>1</code> hoặc dùng <code>LEFT(title, 12)</code>.",
    solution: `SELECT dept, number, LEFT(title, 12) AS short_title
FROM Class;`
  },

  // ==================== 2. JOIN, LEFT JOIN, CROSS JOIN & SELF JOIN ====================
  {
    code: "SQL096",
    name: "Replace Employee ID With Unique Identifier",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "JOIN & Kết Bảng",
    algoTag: "LEFT JOIN giữ bản ghi NULL",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("5f64fb51-eea8-46ec-865d-97f3e992575b"),
    statement: [
      "Cho hai bảng <code>Employees(id, name)</code> và <code>EmployeeUNI(id, unique_id)</code>.",
      "Hiển thị <code>unique_id</code> và <code>name</code> của mỗi nhân viên. Nếu nhân viên chưa có <code>unique_id</code> thì hiển thị <code>NULL</code>."
    ],
    schemaSpec: "<code>Employees(id INT PK, name VARCHAR)</code> · <code>EmployeeUNI(id INT, unique_id INT)</code>",
    outputSpec: "Trả về 2 cột: <code>unique_id, name</code>.",
    sampleInput: `Employees: (1,Alice), (7,Bob), (11,Meir), (90,Winston), (3,Jonathan)
EmployeeUNI: (3,1), (11,2), (90,3)`,
    sampleOutput: `+-----------+----------+
| unique_id | name     |
+-----------+----------+
| NULL      | Alice    |
| NULL      | Bob      |
| 2         | Meir     |
| 3         | Winston  |
| 1         | Jonathan |
+-----------+----------+`,
    setupSql: `CREATE TABLE Employees (id INT PRIMARY KEY, name VARCHAR(50));
CREATE TABLE EmployeeUNI (id INT, unique_id INT, PRIMARY KEY (id, unique_id));
INSERT INTO Employees VALUES (1,'Alice'),(7,'Bob'),(11,'Meir'),(90,'Winston'),(3,'Jonathan');
INSERT INTO EmployeeUNI VALUES (3,1),(11,2),(90,3);`,
    formula: "Dùng <code>Employees LEFT JOIN EmployeeUNI ON Employees.id = EmployeeUNI.id</code> để giữ trọn mọi nhân viên.",
    hints: [
      "Bảng <code>Employees</code> nằm bên trái vì ta cần giữ tất cả nhân viên.",
      "Nếu dùng <code>INNER JOIN</code> sẽ làm mất Alice và Bob."
    ],
    trap: "Chú ý thứ tự cột đầu ra là <code>unique_id, name</code> (đừng đảo ngược thành <code>name, unique_id</code>).",
    solution: `SELECT u.unique_id, e.name
FROM Employees e
LEFT JOIN EmployeeUNI u ON e.id = u.id;`
  },
  {
    code: "SQL102",
    name: "Rising Temperature",
    sqlType: "SELECT",
    level: "easy",
    levelText: "Dễ",
    category: "JOIN & Kết Bảng",
    algoTag: "SELF JOIN + DATEDIFF = 1",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("6381ce26-8c37-4b93-ae00-65825d844122"),
    statement: [
      "Cho bảng <code>Weather(id, recordDate, temperature)</code> lưu nhiệt độ từng ngày.",
      "Tìm tất cả <code>id</code> của các ngày có nhiệt độ <strong>cao hơn hẳn so với ngày hôm trước</strong> (cách đúng 1 ngày)."
    ],
    schemaSpec: "<code>Weather(id INT PK, recordDate DATE, temperature INT)</code>",
    outputSpec: "Trả về 1 cột <code>id</code>.",
    sampleInput: `+----+------------+-------------+
| id | recordDate | temperature |
+----+------------+-------------+
| 1  | 2015-01-01 | 10          |
| 2  | 2015-01-02 | 25          |
| 3  | 2015-01-03 | 20          |
| 4  | 2015-01-04 | 30          |
+----+------------+-------------+`,
    sampleOutput: `+----+
| id |
+----+
| 2  |
| 4  |
+----+`,
    setupSql: `CREATE TABLE Weather (id INT PRIMARY KEY, recordDate DATE, temperature INT);
INSERT INTO Weather VALUES (1,'2015-01-01',10),(2,'2015-01-02',25),(3,'2015-01-03',20),(4,'2015-01-04',30);`,
    formula: "Nối bảng <code>Weather w1</code> (hôm nay) với <code>Weather w2</code> (hôm qua) khi <code>DATEDIFF(w1.recordDate, w2.recordDate) = 1</code> và <code>w1.temperature &gt; w2.temperature</code>.",
    hints: [
      "Không được so sánh <code>w1.id = w2.id + 1</code> vì các dòng trong test ẩn có thể không theo thứ tự ngày hoặc bị thiếu ngày giữa chừng!",
      "So sánh bằng hiệu ngày <code>DATEDIFF(w1.recordDate, w2.recordDate) = 1</code>."
    ],
    trap: "Bẫy kinh điển: nếu thiếu ngày 2015-01-02 thì <code>LAG()</code> theo <code>recordDate</code> sẽ so sánh ngày 03 với ngày 01 (cách 2 ngày → WA!). Phải kiểm tra khoảng cách đúng bằng 1 ngày!",
    solution: `SELECT w1.id
FROM Weather w1
JOIN Weather w2
  ON DATEDIFF(w1.recordDate, w2.recordDate) = 1
WHERE w1.temperature > w2.temperature;`,
    sqlServerNote: "Trong SQL Server, hàm <code>DATEDIFF</code> có tham số ngược chiều: viết <code>DATEDIFF(day, w2.recordDate, w1.recordDate) = 1</code>."
  },
  {
    code: "SQL097",
    name: "Average Time of Process per Machine",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "JOIN & Kết Bảng",
    algoTag: "SELF JOIN ghép cặp start/end + AVG",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("df5664b3-a36a-4078-92f2-e42a9edc4861"),
    statement: [
      "Cho bảng <code>Activity(machine_id, process_id, activity_type, timestamp)</code> trong đó mỗi tiến trình có đúng 1 dòng <code>'start'</code> và 1 dòng <code>'end'</code>.",
      "Tính thời gian trung bình hoàn thành một tiến trình của mỗi máy (<code>processing_time</code>), làm tròn đến <strong>3 chữ số thập phân</strong>."
    ],
    schemaSpec: "<code>Activity(machine_id INT, process_id INT, activity_type ENUM('start','end'), timestamp FLOAT)</code>",
    outputSpec: "Trả về <code>machine_id, processing_time</code> (làm tròn 3 chữ số thập phân).",
    sampleInput: `machine 0: p0(0.712->1.520), p1(3.140->4.120)
machine 1: p0(0.550->1.550), p1(0.430->1.420)
machine 2: p0(4.100->4.512), p1(2.500->5.000)`,
    sampleOutput: `+------------+-----------------+
| machine_id | processing_time |
+------------+-----------------+
| 0          | 0.894           |
| 1          | 0.995           |
| 2          | 1.456           |
+------------+-----------------+`,
    setupSql: `CREATE TABLE Activity (machine_id INT, process_id INT, activity_type VARCHAR(10), timestamp FLOAT);
INSERT INTO Activity VALUES
  (0,0,'start',0.712),(0,0,'end',1.520),(0,1,'start',3.140),(0,1,'end',4.120),
  (1,0,'start',0.550),(1,0,'end',1.550),(1,1,'start',0.430),(1,1,'end',1.420),
  (2,0,'start',4.100),(2,0,'end',4.512),(2,1,'start',2.500),(2,1,'end',5.000);`,
    formula: "Ghép <code>a1</code> (<code>'start'</code>) với <code>a2</code> (<code>'end'</code>) cùng <code>machine_id</code> và <code>process_id</code>, rồi tính <code>ROUND(AVG(a2.timestamp - a1.timestamp), 3)</code>.",
    hints: [
      "<code>SELF JOIN</code> trên cả 2 cột khóa: <code>a1.machine_id = a2.machine_id AND a1.process_id = a2.process_id</code>.",
      "Lọc <code>a1.activity_type = 'start' AND a2.activity_type = 'end'</code> để mỗi tiến trình còn đúng 1 dòng.",
      "Gom nhóm <code>GROUP BY a1.machine_id</code> và dùng <code>ROUND(AVG(...), 3)</code>."
    ],
    trap: "Quên điều kiện <code>a1.process_id = a2.process_id</code> sẽ ghép chéo các tiến trình khác nhau trên cùng máy gây sai số!",
    solution: `SELECT
  a1.machine_id,
  ROUND(AVG(a2.timestamp - a1.timestamp), 3) AS processing_time
FROM Activity a1
JOIN Activity a2
  ON a1.machine_id = a2.machine_id
  AND a1.process_id = a2.process_id
  AND a1.activity_type = 'start'
  AND a2.activity_type = 'end'
GROUP BY a1.machine_id;`
  },
  {
    code: "SQL136",
    name: "Students and Examinations",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "JOIN & Kết Bảng",
    algoTag: "CROSS JOIN + LEFT JOIN + COUNT(col)",
    dbs: "MySQL",
    url: dblabQuestionUrl("f1e0ae26-bb38-42d4-aa3d-356da7974fbf"),
    statement: [
      "Cho 3 bảng <code>Students(student_id, student_name)</code>, <code>Subjects(subject_name)</code> và <code>Examinations(student_id, subject_name)</code>.",
      "Đếm số lần mỗi học sinh tham dự kỳ thi của <strong>từng môn học</strong> (kể cả khi số lần bằng 0), sắp xếp theo <code>student_id</code> và <code>subject_name</code>."
    ],
    schemaSpec: "<code>Students</code>, <code>Subjects</code>, <code>Examinations</code> (có thể chứa dòng trùng).",
    outputSpec: "Trả về <code>student_id, student_name, subject_name, attended_exams</code> sắp xếp tăng dần.",
    sampleInput: `Students: (1,Alice), (2,Bob), (6,Alex)
Subjects: Math, Physics
Examinations: (1,Math)x2, (1,Physics)x1, (2,Math)x1`,
    sampleOutput: `+------------+--------------+--------------+----------------+
| student_id | student_name | subject_name | attended_exams |
+------------+--------------+--------------+----------------+
| 1          | Alice        | Math         | 2              |
| 1          | Alice        | Physics      | 1              |
| 2          | Bob          | Math         | 1              |
| 2          | Bob          | Physics      | 0              |
| 6          | Alex         | Math         | 0              |
| 6          | Alex         | Physics      | 0              |
+------------+--------------+--------------+----------------+`,
    setupSql: `CREATE TABLE Students (student_id INT PRIMARY KEY, student_name VARCHAR(50));
CREATE TABLE Subjects (subject_name VARCHAR(50) PRIMARY KEY);
CREATE TABLE Examinations (student_id INT, subject_name VARCHAR(50));
INSERT INTO Students VALUES (1,'Alice'),(2,'Bob'),(6,'Alex');
INSERT INTO Subjects VALUES ('Math'),('Physics');
INSERT INTO Examinations VALUES (1,'Math'),(1,'Math'),(1,'Physics'),(2,'Math');`,
    formula: "Bước 1: <code>Students CROSS JOIN Subjects</code> tạo đủ mọi cặp. Bước 2: <code>LEFT JOIN Examinations</code>. Bước 3: <code>COUNT(e.subject_name)</code>.",
    hints: [
      "<code>CROSS JOIN</code> đảm bảo học sinh chưa thi môn nào (như Alex) vẫn xuất hiện đủ mọi môn.",
      "Đếm bằng <code>COUNT(e.subject_name)</code> (tuyệt đối không dùng <code>COUNT(*)</code>)."
    ],
    trap: "Dùng <code>COUNT(*)</code> sẽ trả về <code>1</code> thay vì <code>0</code> cho các môn học sinh chưa tham dự thi!",
    solution: `SELECT
  st.student_id,
  st.student_name,
  sb.subject_name,
  COUNT(e.subject_name) AS attended_exams
FROM Students st
CROSS JOIN Subjects sb
LEFT JOIN Examinations e
  ON st.student_id = e.student_id
  AND sb.subject_name = e.subject_name
GROUP BY st.student_id, st.student_name, sb.subject_name
ORDER BY st.student_id, sb.subject_name;`
  },
  {
    code: "DEMO-005",
    name: "Tìm khách hàng chưa từng có đơn hàng",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "JOIN & Kết Bảng",
    algoTag: "Anti-Join (LEFT JOIN + IS NULL)",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("96bcc914-ca04-457b-a0d2-c33a20633d05"),
    statement: [
      "Hệ thống bán hàng gồm 2 bảng <code>Customer(CustID, CustomerName)</code> và <code>SaleOrder(OrderID, CustID)</code>.",
      "Liệt kê <code>CustID</code> và <code>CustomerName</code> của những khách hàng <strong>chưa từng đặt bất kỳ đơn hàng nào</strong>."
    ],
    schemaSpec: "<code>Customer(CustID PK, CustomerName)</code> · <code>SaleOrder(OrderID PK, CustID FK)</code>",
    outputSpec: "Trả về <code>CustID, CustomerName</code> của khách chưa có đơn hàng.",
    sampleInput: `Customer: (1, Nguyen An), (2, Tran Binh), (3, Le Chi)
SaleOrder: (101, 1), (102, 1)`,
    sampleOutput: `+--------+--------------+
| CustID | CustomerName |
+--------+--------------+
| 2      | Tran Binh    |
| 3      | Le Chi       |
+--------+--------------+`,
    setupSql: `CREATE TABLE Customer (CustID INT PRIMARY KEY, CustomerName VARCHAR(100));
CREATE TABLE SaleOrder (OrderID INT PRIMARY KEY, CustID INT);
INSERT INTO Customer VALUES (1,'Nguyen An'),(2,'Tran Binh'),(3,'Le Chi');
INSERT INTO SaleOrder VALUES (101,1),(102,1);`,
    formula: "<code>LEFT JOIN SaleOrder o ON c.CustID = o.CustID WHERE o.OrderID IS NULL</code> (hoặc <code>WHERE NOT EXISTS (...)</code>).",
    hints: [
      "Khi khách không có đơn, toàn bộ cột từ bảng <code>SaleOrder</code> sau <code>LEFT JOIN</code> đều mang giá trị <code>NULL</code>.",
      "Kiểm tra khóa chính <code>o.OrderID IS NULL</code> để lọc chính xác khách chưa có đơn."
    ],
    trap: "Tránh dùng <code>NOT IN (SELECT CustID FROM SaleOrder)</code> nếu không chắc cột <code>CustID</code> trong bảng đơn hàng cấm <code>NULL</code>.",
    solution: `SELECT c.CustID, c.CustomerName
FROM Customer c
LEFT JOIN SaleOrder o ON c.CustID = o.CustID
WHERE o.OrderID IS NULL
ORDER BY c.CustID;`
  },

  // ==================== 3. GROUP BY, HAVING, PHÉP CHIA, UNION, CTE & WINDOW ====================
  {
    code: "SQL094",
    name: "Consecutive Numbers",
    sqlType: "SELECT",
    level: "easy",
    levelText: "Dễ",
    category: "Window & CTE",
    algoTag: "LAG/LEAD hoặc 3-way Self Join",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("6b3ec22e-7dde-46e1-83c3-0c44622faefe"),
    statement: [
      "Cho bảng <code>Logs(id, num)</code> với <code>id</code> tăng dần.",
      "Tìm tất cả các số <code>num</code> xuất hiện <strong>ít nhất 3 lần liên tiếp</strong>, trả về cột <code>ConsecutiveNums</code> theo thứ tự tăng dần."
    ],
    schemaSpec: "<code>Logs(id INT PK AUTO_INCREMENT, num VARCHAR)</code>",
    outputSpec: "Trả về 1 cột <code>ConsecutiveNums</code> (không trùng lặp, tăng dần).",
    sampleInput: `+----+-----+
| id | num |
+----+-----+
| 1  | 1   |
| 2  | 1   |
| 3  | 1   |
| 4  | 2   |
| 5  | 1   |
| 6  | 2   |
| 7  | 2   |
+----+-----+`,
    sampleOutput: `+-----------------+
| ConsecutiveNums |
+-----------------+
| 1               |
+-----------------+`,
    setupSql: `CREATE TABLE Logs (id INT PRIMARY KEY, num INT);
INSERT INTO Logs VALUES (1,1),(2,1),(3,1),(4,2),(5,1),(6,2),(7,2);`,
    formula: "Dùng <code>LAG(num, 1)</code> và <code>LEAD(num, 1)</code> qua <code>OVER (ORDER BY id)</code> (hoặc nối 3 bảng <code>l1, l2, l3</code> với <code>l2.id = l1.id + 1</code> và <code>l3.id = l2.id + 1</code>).",
    hints: [
      "Đừng quên <code>DISTINCT</code> vì nếu một số xuất hiện 4 lần liên tiếp, nó sẽ khớp 2 lần!",
      "Tên cột đầu ra bắt buộc là <code>ConsecutiveNums</code> và sắp xếp <code>ASC</code>."
    ],
    trap: "Quên <code>DISTINCT</code> sẽ in trùng số khi số đó xuất hiện liên tiếp từ 4 lần trở lên.",
    solution: `WITH Neighbor AS (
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
  },
  {
    code: "SQL126",
    name: "Confirmation Rate",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "GROUP BY & Thống Kê",
    algoTag: "LEFT JOIN + Conditional AVG + ROUND",
    dbs: "MySQL",
    url: dblabQuestionUrl("381fd68a-456e-4545-aa45-e2d4b322a82e"),
    statement: [
      "Cho bảng <code>Signups(user_id, time_stamp)</code> và <code>Confirmations(user_id, time_stamp, action)</code> với <code>action</code> nhận <code>'confirmed'</code> hoặc <code>'timeout'</code>.",
      "Tính tỷ lệ xác nhận (<code>confirmation_rate</code>) của <strong>mỗi người dùng</strong> (làm tròn 2 chữ số thập phân; người chưa gửi yêu cầu nào thì tỷ lệ là <code>0.00</code>)."
    ],
    schemaSpec: "<code>Signups(user_id PK)</code> · <code>Confirmations(user_id FK, action ENUM)</code>",
    outputSpec: "Trả về <code>user_id, confirmation_rate</code>.",
    sampleInput: `Signups: 2, 3, 6, 7
Confirmations: (3,timeout)x2, (7,confirmed)x3, (2,confirmed), (2,timeout)`,
    sampleOutput: `+---------+-------------------+
| user_id | confirmation_rate |
+---------+-------------------+
| 2       | 0.5               |
| 3       | 0                 |
| 6       | 0                 |
| 7       | 1                 |
+---------+-------------------+`,
    setupSql: `CREATE TABLE Signups (user_id INT PRIMARY KEY);
CREATE TABLE Confirmations (user_id INT, action VARCHAR(20));
INSERT INTO Signups VALUES (2),(3),(6),(7);
INSERT INTO Confirmations VALUES (3,'timeout'),(3,'timeout'),(7,'confirmed'),(7,'confirmed'),(7,'confirmed'),(2,'confirmed'),(2,'timeout');`,
    formula: "<code>ROUND(COALESCE(AVG(CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0.0 END), 0), 2)</code> kết hợp <code>LEFT JOIN</code>.",
    hints: [
      "Dùng <code>LEFT JOIN</code> từ <code>Signups</code> sang <code>Confirmations</code> để giữ người dùng 6 chưa gửi yêu cầu nào.",
      "Bọc <code>CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0.0 END</code> bên trong <code>AVG(...)</code> sẽ cho ngay tỷ lệ!"
    ],
    trap: "Nếu dùng <code>SUM(...) / COUNT(*)</code> mà không kiểm tra <code>c.action</code>, người dùng 6 có <code>COUNT(*) = 1</code> còn <code>SUM = 0</code> (vẫn đúng tình cờ) nhưng rất dễ sai nếu quên <code>COALESCE</code>.",
    solution: `SELECT
  s.user_id,
  ROUND(
    COALESCE(AVG(CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0.0 END), 0),
    2
  ) AS confirmation_rate
FROM Signups s
LEFT JOIN Confirmations c ON s.user_id = c.user_id
GROUP BY s.user_id
ORDER BY s.user_id;`
  },
  {
    code: "SQL131",
    name: "Customers Who Bought All Products",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "GROUP BY & Thống Kê",
    algoTag: "Phép chia quan hệ · HAVING COUNT(DISTINCT)",
    dbs: "MySQL",
    url: dblabQuestionUrl("00315685-bcaa-444c-8100-2c8c34f88a45"),
    statement: [
      "Cho bảng <code>Customer(customer_id, product_key)</code> (có thể chứa dòng trùng) và bảng danh mục <code>Product(product_key)</code>.",
      "Liệt kê <code>customer_id</code> của những khách hàng đã mua <strong>tất cả các sản phẩm</strong> có trong bảng <code>Product</code>."
    ],
    schemaSpec: "<code>Customer(customer_id INT, product_key INT FK)</code> · <code>Product(product_key INT PK)</code>",
    outputSpec: "Trả về 1 cột <code>customer_id</code>.",
    sampleInput: `Product: 5, 6
Customer: (1,5), (2,6), (3,5), (3,6), (1,6)`,
    sampleOutput: `+-------------+
| customer_id |
+-------------+
| 1           |
| 3           |
+-------------+`,
    setupSql: `CREATE TABLE Product (product_key INT PRIMARY KEY);
CREATE TABLE Customer (customer_id INT, product_key INT);
INSERT INTO Product VALUES (5),(6);
INSERT INTO Customer VALUES (1,5),(2,6),(3,5),(3,6),(1,6);`,
    formula: "Gom theo <code>customer_id</code> rồi lọc <code>HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product)</code>.",
    hints: [
      "Vì <code>Customer</code> có thể chứa dòng trùng (mua 1 sản phẩm nhiều lần), bắt buộc phải dùng <code>COUNT(DISTINCT product_key)</code>.",
      "So sánh với tổng số sản phẩm <code>(SELECT COUNT(*) FROM Product)</code>."
    ],
    trap: "Quên từ khóa <code>DISTINCT</code> sẽ khiến khách mua 2 lần sản phẩm 5 (chưa mua 6) bị đếm nhầm thành 2 sản phẩm!",
    solution: `SELECT customer_id
FROM Customer
GROUP BY customer_id
HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product);`
  },
  {
    code: "SQL133",
    name: "Average Selling Price",
    sqlType: "SELECT",
    level: "medium",
    levelText: "Trung bình",
    category: "GROUP BY & Thống Kê",
    algoTag: "LEFT JOIN + BETWEEN trong ON (Lưu ý bug chấm DB-Lab)",
    dbs: "MySQL",
    url: dblabQuestionUrl("0302d83c-97ef-494c-aebe-ef1d871f67bf"),
    statement: [
      "Cho bảng <code>Prices(product_id, start_date, end_date, price)</code> và <code>UnitsSold(product_id, purchase_date, units)</code>.",
      "Tính giá bán trung bình có trọng số <code>average_price = SUM(price * units) / SUM(units)</code> cho từng sản phẩm (làm tròn 2 chữ số; đề ghi chưa bán trả về <code>0</code> nhưng đáp án chấm thực tế trên DB-Lab lại không bọc <code>IFNULL/COALESCE</code>)."
    ],
    schemaSpec: "<code>Prices(product_id, start_date, end_date, price)</code> · <code>UnitsSold(product_id, purchase_date, units)</code>",
    outputSpec: "Trả về <code>product_id, average_price</code>.",
    sampleInput: `Prices: (1, Feb17..28, 5), (1, Mar01..22, 20), (2, Feb01..20, 15), (2, Feb21..Mar31, 30)
UnitsSold: (1, Feb25, 100), (1, Mar01, 15), (2, Feb10, 200), (2, Mar22, 30)`,
    sampleOutput: `+------------+---------------+
| product_id | average_price |
+------------+---------------+
| 1          | 6.96          |
| 2          | 16.96         |
+------------+---------------+`,
    setupSql: `CREATE TABLE Prices (product_id INT, start_date DATE, end_date DATE, price INT);
CREATE TABLE UnitsSold (product_id INT, purchase_date DATE, units INT);
INSERT INTO Prices VALUES (1,'2019-02-17','2019-02-28',5),(1,'2019-03-01','2019-03-22',20),(2,'2019-02-01','2019-02-20',15),(2,'2019-02-21','2019-03-31',30);
INSERT INTO UnitsSold VALUES (1,'2019-02-25',100),(1,'2019-03-01',15),(2,'2019-02-10',200),(2,'2019-03-22',30);`,
    formula: "<code>FROM Prices p LEFT JOIN UnitsSold u ON p.product_id = u.product_id AND u.purchase_date BETWEEN p.start_date AND p.end_date</code> + <code>ROUND(SUM(p.price * u.units) * 1.0 / SUM(u.units), 2)</code>.",
    hints: [
      "Bảng gốc phải là <code>Prices</code> (không phải <code>UnitsSold</code>) và đặt điều kiện <code>BETWEEN</code> ngay trong mệnh đề <code>ON</code> của <code>LEFT JOIN</code>.",
      "CẢNH BÁO TEST DB-LAB: Đề bài dịch từ LeetCode 1251 nói sản phẩm chưa bán trả về 0, NHƯNG đáp án mẫu trên DB-Lab PTIT quên <code>IFNULL/COALESCE(..., 0)</code> nên trả về <code>NULL</code>. Nếu bọc <code>IFNULL/COALESCE</code> sẽ bị WA 2/3!"
    ],
    trap: "Bẫy đặc thù DB-Lab PTIT: (1) Nếu chọn <code>UnitsSold</code> làm bảng trái hoặc dùng <code>INNER JOIN</code> sẽ bị WA 2/3 vì thiếu sản phẩm chưa bán; (2) Nếu bọc <code>IFNULL(..., 0)</code> hay <code>COALESCE(..., 0)</code> theo đúng đề bài cũng bị WA 2/3 vì bộ test chấm trên DB-Lab mong đợi <code>NULL</code>! Bỏ <code>IFNULL/COALESCE</code> đi mới AC 3/3.",
    solution: `SELECT
  p.product_id,
  ROUND(SUM(p.price * u.units) * 1.0 / SUM(u.units), 2) AS average_price
FROM Prices p
LEFT JOIN UnitsSold u
  ON p.product_id = u.product_id
  AND u.purchase_date BETWEEN p.start_date AND p.end_date
GROUP BY p.product_id;`
  },
  {
    code: "SQL134",
    name: "Movie Rating",
    sqlType: "SELECT",
    level: "hard",
    levelText: "Khó",
    category: "Subquery & UNION",
    algoTag: "UNION ALL 2 truy vấn xếp hạng Top 1",
    dbs: "MySQL",
    url: dblabQuestionUrl("16233627-ab8d-4757-9c9a-bec118308510"),
    statement: [
      "Cho 3 bảng <code>Movies(movie_id, title)</code>, <code>Users(user_id, name)</code> và <code>MovieRating(movie_id, user_id, rating, created_at)</code>.",
      "Trả về 1 cột <code>results</code> gồm đúng 2 dòng: (1) tên người dùng đánh giá nhiều phim nhất (hòa thì lấy tên nhỏ hơn theo thứ tự từ điển), và (2) tên bộ phim có điểm trung bình cao nhất trong <strong>tháng 02/2020</strong> (hòa thì lấy tên phim nhỏ hơn theo thứ tự từ điển)."
    ],
    schemaSpec: "<code>Movies</code>, <code>Users</code>, <code>MovieRating(movie_id, user_id, rating, created_at)</code>",
    outputSpec: "Trả về 1 cột <code>results</code> gồm đúng 2 dòng.",
    sampleInput: `Movies: (1,Avengers), (2,Frozen 2), (3,Joker)
Users: (1,Daniel), (2,Monica), (3,Maria)
MovieRating: Daniel & Monica đều đánh giá 3 phim; tháng 2/2020 Frozen 2 & Joker cùng TB 3.5`,
    sampleOutput: `+----------+
| results  |
+----------+
| Daniel   |
| Frozen 2 |
+----------+`,
    setupSql: `CREATE TABLE Movies (movie_id INT PRIMARY KEY, title VARCHAR(50));
CREATE TABLE Users (user_id INT PRIMARY KEY, name VARCHAR(50));
CREATE TABLE MovieRating (movie_id INT, user_id INT, rating INT, created_at DATE);
INSERT INTO Movies VALUES (1,'Avengers'),(2,'Frozen 2'),(3,'Joker');
INSERT INTO Users VALUES (1,'Daniel'),(2,'Monica'),(3,'Maria'),(4,'James');
INSERT INTO MovieRating VALUES
  (1,1,3,'2020-01-12'),(1,2,4,'2020-02-11'),(1,3,2,'2020-02-12'),(1,4,1,'2020-01-01'),
  (2,1,5,'2020-02-17'),(2,2,2,'2020-02-01'),(2,3,2,'2020-03-01'),
  (3,1,3,'2020-02-22'),(3,2,4,'2020-02-25');`,
    formula: "Viết 2 truy vấn con lấy Top 1 (có <code>ORDER BY ..., name ASC LIMIT 1</code>), sau đó ghép bằng <code>UNION ALL</code>.",
    hints: [
      "Nhánh 1: JOIN <code>Users</code> và <code>MovieRating</code>, <code>GROUP BY u.user_id, u.name ORDER BY COUNT(*) DESC, u.name ASC LIMIT 1</code>.",
      "Nhánh 2: lọc <code>created_at BETWEEN '2020-02-01' AND '2020-02-29'</code>, <code>GROUP BY m.movie_id, m.title ORDER BY AVG(rating) DESC, m.title ASC LIMIT 1</code>.",
      "Bắt buộc dùng <code>UNION ALL</code> (nhớ 2020 là năm nhuận có 29 ngày tháng 2!)."
    ],
    trap: "Dùng <code>UNION</code> thay vì <code>UNION ALL</code> sẽ bị WA ở bộ test mà tên user trùng đúng tên bộ phim!",
    solution: `SELECT results FROM (
  SELECT u.name AS results
  FROM Users u
  JOIN MovieRating mr ON u.user_id = mr.user_id
  GROUP BY u.user_id, u.name
  ORDER BY COUNT(*) DESC, u.name ASC
  LIMIT 1
) t1
UNION ALL
SELECT results FROM (
  SELECT m.title AS results
  FROM Movies m
  JOIN MovieRating mr ON m.movie_id = mr.movie_id
  WHERE mr.created_at BETWEEN '2020-02-01' AND '2020-02-29'
  GROUP BY m.movie_id, m.title
  ORDER BY AVG(mr.rating) DESC, m.title ASC
  LIMIT 1
) t2;`
  },
  {
    code: "SQL2430",
    name: "Tỷ lệ nhân viên nữ và nam của từng công ty",
    sqlType: "SELECT",
    level: "hard",
    levelText: "Khó",
    category: "GROUP BY & Thống Kê",
    algoTag: "JOIN 3 bảng + Conditional Aggregation %",
    dbs: "MySQL",
    url: dblabQuestionUrl("b577964b-107a-4ad1-8bf1-4e34cdb24dd5"),
    statement: [
      "Cho 3 bảng <code>companies(company_id, company_name)</code>, <code>departments(dept_id, dept_name, company_id)</code> và <code>employees(employee_id, employee_name, dept_id, gender)</code>.",
      "Xác định tỷ lệ phần trăm (khoảng 0–100) nhân viên <code>'Female'</code> và <code>'Male'</code> của từng công ty."
    ],
    schemaSpec: "<code>companies → departments → employees(gender: 'Male'/'Female')</code>",
    outputSpec: "Trả về <code>company_name, female_percentage, male_percentage</code>.",
    sampleInput: `companies: (1, Alpha), (2, Beta)
employees: Alpha có 1 Female + 3 Male; Beta có 2 Female + 0 Male`,
    sampleOutput: `+--------------+-------------------+-----------------+
| company_name | female_percentage | male_percentage |
+--------------+-------------------+-----------------+
| Alpha        | 25                | 75              |
| Beta         | 100               | 0               |
+--------------+-------------------+-----------------+`,
    setupSql: `CREATE TABLE companies (company_id INT PRIMARY KEY, company_name VARCHAR(100));
CREATE TABLE departments (dept_id INT PRIMARY KEY, dept_name VARCHAR(100), company_id INT);
CREATE TABLE employees (employee_id INT PRIMARY KEY, employee_name VARCHAR(100), dept_id INT, gender VARCHAR(10));
INSERT INTO companies VALUES (1,'Alpha'),(2,'Beta');
INSERT INTO departments VALUES (10,'IT',1),(20,'HR',2);
INSERT INTO employees VALUES (1,'A',10,'Female'),(2,'B',10,'Male'),(3,'C',10,'Male'),(4,'D',10,'Male'),(5,'E',20,'Female'),(6,'F',20,'Female');`,
    formula: "<code>ROUND(100.0 * SUM(CASE WHEN e.gender = 'Female' THEN 1 ELSE 0 END) / COUNT(e.employee_id), 2)</code>",
    hints: [
      "Nối tuần tự <code>companies → departments → employees</code>.",
      "Dùng <code>SUM(CASE WHEN e.gender = 'Female' THEN 1 ELSE 0 END)</code> đếm số nữ và tương tự cho số nam trong cùng 1 câu lệnh."
    ],
    trap: "Nếu có công ty không có nhân viên nào, hãy dùng <code>LEFT JOIN</code> kết hợp <code>COALESCE(..., 0)</code> và <code>NULLIF(COUNT(e.employee_id), 0)</code> để không bị chia cho 0.",
    solution: `SELECT
  c.company_name,
  ROUND(COALESCE(100.0 * SUM(CASE WHEN e.gender = 'Female' THEN 1 ELSE 0 END) / NULLIF(COUNT(e.employee_id), 0), 0), 2) AS female_percentage,
  ROUND(COALESCE(100.0 * SUM(CASE WHEN e.gender = 'Male' THEN 1 ELSE 0 END) / NULLIF(COUNT(e.employee_id), 0), 0), 2) AS male_percentage
FROM companies c
LEFT JOIN departments d ON c.company_id = d.company_id
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY c.company_id, c.company_name;`
  },
  {
    code: "SQL2717",
    name: "Top 3 nhà cung cấp năng lượng gió Midwest (Q2/2021)",
    sqlType: "SELECT",
    level: "hard",
    levelText: "Khó",
    category: "GROUP BY & Thống Kê",
    algoTag: "JOIN 4 bảng + Lọc ngày Q2 + SUM + LIMIT",
    dbs: "MySQL",
    url: dblabQuestionUrl("cfc753dd-8a33-4ea1-8cb0-f4766c6c6695"),
    statement: [
      "Cho 4 bảng <code>region(id, name)</code>, <code>provider(id, name, region_id)</code>, <code>renewable_source(id, name, provider_id)</code> và <code>power_generation(id, date, source_id, power_generated)</code>.",
      "Xác định <strong>3 nhà cung cấp</strong> năng lượng gió (<code>'Wind'</code>) hàng đầu theo tổng sản lượng điện tạo ra tại khu vực <code>'Midwest'</code> trong Quý 2 năm 2021 (<code>2021-04-01</code> đến <code>2021-06-30</code>), sắp xếp giảm dần."
    ],
    schemaSpec: "<code>region → provider → renewable_source → power_generation</code>",
    outputSpec: "Trả về <code>provider_name, total_power_generated</code> (giảm dần, tối đa 3 dòng).",
    sampleInput: `Midwest Wind Q2/2021: WindCo A (1500), WindCo B (900), WindCo C (1200), WindCo D (400)`,
    sampleOutput: `+---------------+-----------------------+
| provider_name | total_power_generated |
+---------------+-----------------------+
| WindCo A      | 1500                  |
| WindCo C      | 1200                  |
| WindCo B      | 900                   |
+---------------+-----------------------+`,
    setupSql: `CREATE TABLE region (id INT PRIMARY KEY, name VARCHAR(50));
CREATE TABLE provider (id INT PRIMARY KEY, name VARCHAR(50), region_id INT);
CREATE TABLE renewable_source (id INT PRIMARY KEY, name VARCHAR(50), provider_id INT);
CREATE TABLE power_generation (id INT PRIMARY KEY, date DATE, source_id INT, power_generated INT);
INSERT INTO region VALUES (1,'Midwest'),(2,'West');
INSERT INTO provider VALUES (1,'WindCo A',1),(2,'WindCo B',1),(3,'WindCo C',1),(4,'WindCo D',1);
INSERT INTO renewable_source VALUES (10,'Wind',1),(20,'Wind',2),(30,'Wind',3),(40,'Wind',4);
INSERT INTO power_generation VALUES
  (1,'2021-04-10',10,800),(2,'2021-05-12',10,700),
  (3,'2021-06-01',20,900),(4,'2021-04-20',30,1200),(5,'2021-05-05',40,400);`,
    formula: "JOIN chuỗi 4 bảng theo khóa ngoại → <code>WHERE r.name = 'Midwest' AND rs.name = 'Wind' AND pg.date BETWEEN '2021-04-01' AND '2021-06-30'</code> → <code>GROUP BY p.id, p.name ORDER BY total_power_generated DESC LIMIT 3</code>.",
    hints: [
      "Đọc kỹ phần <em>Nhiệm vụ</em> của đề bài DB-Lab (tiêu đề ghi 5 nhưng phần Nhiệm vụ yêu cầu <strong>3 nhà cung cấp</strong>!).",
      "Quý 2 năm 2021 là từ <code>'2021-04-01'</code> đến <code>'2021-06-30'</code>."
    ],
    trap: "Đặt đúng bí danh cột <code>provider_name</code> và <code>total_power_generated</code> theo phần Output của đề.",
    solution: `SELECT
  p.name AS provider_name,
  SUM(pg.power_generated) AS total_power_generated
FROM region r
JOIN provider p ON r.id = p.region_id
JOIN renewable_source rs ON p.id = rs.provider_id
JOIN power_generation pg ON rs.id = pg.source_id
WHERE r.name = 'Midwest'
  AND rs.name = 'Wind'
  AND pg.date BETWEEN '2021-04-01' AND '2021-06-30'
GROUP BY p.id, p.name
ORDER BY total_power_generated DESC
LIMIT 3;`
  },
  {
    code: "DEMO-035",
    name: "Tổng doanh thu theo thành phố từ 2 kênh bán hàng",
    sqlType: "SELECT",
    level: "easy",
    levelText: "Dễ",
    category: "Subquery & UNION",
    algoTag: "CTE + UNION ALL + SUM + ORDER BY",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("dd1e86b2-e87c-4cb9-b5dc-3d9b9d703bd8"),
    statement: [
      "Cho 2 bảng doanh thu <code>OnlineOrder(OnlineID, OrderDate, City, Amount)</code> và <code>StoreOrder(StoreID, SaleDate, City, Amount)</code>.",
      "Tính tổng doanh thu (<code>TotalRevenue</code>) của mỗi thành phố (<code>City</code>) từ cả 2 kênh và sắp xếp theo <code>City</code> tăng dần."
    ],
    schemaSpec: "<code>OnlineOrder(City, Amount)</code> · <code>StoreOrder(City, Amount)</code>",
    outputSpec: "Trả về <code>City, TotalRevenue</code> sắp xếp theo <code>City ASC</code>.",
    sampleInput: `OnlineOrder: (Ha Noi, 100), (Ha Noi, 200), (Da Nang, 150)
StoreOrder: (Ha Noi, 300), (Da Nang, 100), (Hue, 250)`,
    sampleOutput: `+---------+--------------+
| City    | TotalRevenue |
+---------+--------------+
| Da Nang | 250          |
| Ha Noi  | 600          |
| Hue     | 250          |
+---------+--------------+`,
    setupSql: `CREATE TABLE OnlineOrder (OnlineID INT, OrderDate DATE, City VARCHAR(50), Amount DECIMAL(10,2));
CREATE TABLE StoreOrder (StoreID INT, SaleDate DATE, City VARCHAR(50), Amount DECIMAL(10,2));
INSERT INTO OnlineOrder VALUES (1,'2024-01-01','Ha Noi',100),(2,'2024-01-02','Ha Noi',200),(3,'2024-01-03','Da Nang',150);
INSERT INTO StoreOrder VALUES (10,'2024-01-01','Ha Noi',300),(11,'2024-01-02','Da Nang',100),(12,'2024-01-03','Hue',250);`,
    formula: "Gộp 2 bảng bằng <code>UNION ALL</code> trong CTE rồi <code>GROUP BY City</code> tính <code>SUM(Amount)</code>.",
    hints: [
      "Dùng <code>UNION ALL</code> để không bị mất các đơn trùng số tiền ở cùng thành phố.",
      "Không dùng <code>JOIN</code> theo <code>City</code> vì sẽ tạo tích Đề-các nhân đôi tiền và bỏ sót thành phố chỉ bán ở 1 kênh (như Huế)!"
    ],
    trap: "Dùng <code>UNION</code> (thiếu <code>ALL</code>) là sai vì nếu Online và Store đều có đơn 100 ở Hà Nội, <code>UNION</code> sẽ xóa bớt 1 đơn!",
    solution: `WITH Combined AS (
  SELECT City, Amount FROM OnlineOrder
  UNION ALL
  SELECT City, Amount FROM StoreOrder
)
SELECT City, SUM(Amount) AS TotalRevenue
FROM Combined
GROUP BY City
ORDER BY City ASC;`
  },
  {
    code: "DEMO-036",
    name: "Khách hàng chi tiêu cao trong cả năm 2023 và 2024",
    sqlType: "SELECT",
    level: "easy",
    levelText: "Dễ",
    category: "GROUP BY & Thống Kê",
    algoTag: "Conditional HAVING theo từng năm",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("21869b8f-93fb-401a-82de-fc3f6a47b063"),
    statement: [
      "Cho 3 bảng <code>Customer</code>, <code>SaleOrder</code> và <code>Payment</code>.",
      "Liệt kê <code>CustID, CustomerName</code> của những khách hàng có tổng tiền thanh toán thành công (<code>Status = 'PAID'</code>) đạt <strong>&gt;= 500 trong năm 2023</strong> VÀ <strong>&gt;= 500 trong năm 2024</strong>."
    ],
    schemaSpec: "<code>Customer → SaleOrder(OrderDate) → Payment(Amount, Status)</code>",
    outputSpec: "Trả về <code>CustID, CustomerName</code>.",
    sampleInput: `Customer 1 (Nguyen Van A): 2023 PAID 600, 2024 PAID 700
Customer 2 (Tran Thi B): 2023 PAID 400
Customer 3 (Le Van C): 2024 PAID 800`,
    sampleOutput: `+--------+--------------+
| CustID | CustomerName |
+--------+--------------+
| 1      | Nguyen Van A |
+--------+--------------+`,
    setupSql: `CREATE TABLE Customer (CustID INT PRIMARY KEY, CustomerName VARCHAR(100), City VARCHAR(50));
CREATE TABLE SaleOrder (OrderID INT PRIMARY KEY, CustID INT, OrderDate DATE);
CREATE TABLE Payment (PaymentID INT PRIMARY KEY, OrderID INT, Amount DECIMAL(10,2), Status VARCHAR(20));
INSERT INTO Customer VALUES (1,'Nguyen Van A','Ha Noi'),(2,'Tran Thi B','Da Nang'),(3,'Le Van C','HCM');
INSERT INTO SaleOrder VALUES (10,1,'2023-01-10'),(11,1,'2024-02-20'),(12,2,'2023-03-15'),(13,3,'2024-04-01');
INSERT INTO Payment VALUES (100,10,600,'PAID'),(101,11,700,'PAID'),(102,12,400,'PAID'),(103,13,800,'PAID');`,
    formula: "Lọc <code>WHERE p.Status = 'PAID'</code>, <code>GROUP BY c.CustID, c.CustomerName</code> và đặt 2 tổng <code>SUM(CASE WHEN YEAR(o.OrderDate) = ... THEN p.Amount ELSE 0 END) &gt;= 500</code> trong <code>HAVING</code>.",
    hints: [
      "Lọc trước <code>p.Status = 'PAID'</code> ở mệnh đề <code>WHERE</code>.",
      "Trong <code>HAVING</code> tách riêng tổng năm 2023 và tổng năm 2024 bằng <code>CASE WHEN</code>."
    ],
    trap: "Đừng kiểm tra <code>WHERE YEAR(o.OrderDate) = 2023 AND YEAR(o.OrderDate) = 2024</code> vì không có dòng nào vừa thuộc 2023 vừa thuộc 2024!",
    solution: `SELECT c.CustID, c.CustomerName
FROM Customer c
JOIN SaleOrder o ON c.CustID = o.CustID
JOIN Payment p ON o.OrderID = p.OrderID
WHERE p.Status = 'PAID'
GROUP BY c.CustID, c.CustomerName
HAVING
  SUM(CASE WHEN YEAR(o.OrderDate) = 2023 THEN p.Amount ELSE 0 END) >= 500
  AND SUM(CASE WHEN YEAR(o.OrderDate) = 2024 THEN p.Amount ELSE 0 END) >= 500;`
  },

  // ==================== 4. DDL: CREATE TABLE & ALTER TABLE ====================
  {
    code: "SQL109",
    name: "Quản lý bảng products",
    sqlType: "CREATE",
    level: "easy",
    levelText: "Dễ",
    category: "DDL · CREATE & ALTER",
    algoTag: "CREATE TABLE + AUTO_INCREMENT + TIMESTAMP",
    dbs: "MySQL",
    url: dblabQuestionUrl("b10573f0-6714-46e2-9522-6eb4fd063b25"),
    statement: [
      "Tạo bảng <code>products</code> gồm các cột: <code>product_id</code> (INT, tự động tăng, khóa chính), <code>product_name</code> (VARCHAR(255), NOT NULL), <code>category</code> (VARCHAR(100)), <code>price</code> (DECIMAL(10,2)), <code>stock_quantity</code> (INT), <code>created_at</code> (TIMESTAMP, mặc định là thời gian hiện tại)."
    ],
    schemaSpec: "Cơ sở dữ liệu trống — cần tạo mới bảng <code>products</code>.",
    outputSpec: "Bảng <code>products</code> khớp đầy đủ 6 cột, kiểu dữ liệu, PK, NOT NULL và DEFAULT.",
    sampleInput: `Tạo bảng products và thử chèn 1 sản phẩm ('Laptop', 'Tech', 1500.00, 10)`,
    sampleOutput: `+------------+--------------+----------+------+----------------+
| product_id | product_name | category | price| stock_quantity |
+------------+--------------+----------+------+----------------+
| 1          | Laptop       | Tech     | 1500 | 10             |
+------------+--------------+----------+------+----------------+`,
    setupSql: ``,
    verifySql: `INSERT INTO products (product_name, category, price, stock_quantity) VALUES ('Laptop','Tech',1500.00,10);
SELECT product_id, product_name, category, price, stock_quantity FROM products;`,
    formula: "Khai báo đầy đủ kiểu dữ liệu, <code>AUTO_INCREMENT PRIMARY KEY</code>, <code>NOT NULL</code> và <code>DEFAULT CURRENT_TIMESTAMP</code>.",
    hints: [
      "Viết đúng chính tả từng tên cột có dấu gạch dưới: <code>product_id</code>, <code>product_name</code>, <code>stock_quantity</code>, <code>created_at</code>.",
      "Giá trị mặc định thời gian hiện tại trong MySQL là <code>TIMESTAMP DEFAULT CURRENT_TIMESTAMP</code>."
    ],
    trap: "Quên <code>NOT NULL</code> ở <code>product_name</code> hoặc sai tham số <code>DECIMAL(10, 2)</code> sẽ bị máy chấm báo lỗi Schema Mismatch.",
    solution: `CREATE TABLE products (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  price DECIMAL(10, 2),
  stock_quantity INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    code: "SQL118",
    name: "Tạo bảng Enrollments có 2 khóa ngoại",
    sqlType: "CREATE",
    level: "easy",
    levelText: "Dễ",
    category: "DDL · CREATE & ALTER",
    algoTag: "CREATE TABLE + FOREIGN KEY REFERENCES",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("e91d40fc-c564-4a91-9eeb-969aa9beceeb"),
    statement: [
      "Trong CSDL đã có sẵn 2 bảng <code>Students(student_id PK, ...)</code> và <code>Courses(course_id PK, ...)</code>.",
      "Tạo bảng <code>Enrollments</code> gồm: <code>enrollment_id</code> (INT, PK), <code>student_id</code> (INT, FK tham chiếu <code>Students</code>), <code>course_id</code> (INT, FK tham chiếu <code>Courses</code>), <code>enrollment_date</code> (DATE)."
    ],
    schemaSpec: "Đã tồn tại sẵn 2 bảng <code>Students(student_id)</code> và <code>Courses(course_id)</code>.",
    outputSpec: "Bảng <code>Enrollments</code> có đủ PK và 2 FK tham chiếu đúng bảng cha.",
    sampleInput: `Students: (1, An) · Courses: (101, CSDL)
Chèn Enrollments: (1, 1, 101, '2026-09-01')`,
    sampleOutput: `+---------------+------------+-----------+-----------------+
| enrollment_id | student_id | course_id | enrollment_date |
+---------------+------------+-----------+-----------------+
| 1             | 1          | 101       | 2026-09-01      |
+---------------+------------+-----------+-----------------+`,
    setupSql: `CREATE TABLE Students (student_id INT PRIMARY KEY, student_name VARCHAR(100) NOT NULL, age INT);
CREATE TABLE Courses (course_id INT PRIMARY KEY, course_name VARCHAR(100) NOT NULL, credit_hours INT);
INSERT INTO Students VALUES (1,'An',20);
INSERT INTO Courses VALUES (101,'CSDL',3);`,
    verifySql: `INSERT INTO Enrollments VALUES (1,1,101,'2026-09-01');
SELECT * FROM Enrollments;`,
    formula: "Dùng <code>FOREIGN KEY (col) REFERENCES ParentTable(pk_col)</code> ở cuối câu lệnh <code>CREATE TABLE</code>.",
    hints: [
      "Không tạo lại bảng <code>Students</code> và <code>Courses</code> vì đề đã tạo sẵn!",
      "Đặt đúng chữ hoa chữ thường của tên bảng tham chiếu: <code>Students(student_id)</code> và <code>Courses(course_id)</code>."
    ],
    trap: "Viết lại lệnh <code>CREATE TABLE Students</code> sẽ gây lỗi <code>Table 'Students' already exists</code>.",
    solution: `CREATE TABLE Enrollments (
  enrollment_id INT PRIMARY KEY,
  student_id INT,
  course_id INT,
  enrollment_date DATE,
  FOREIGN KEY (student_id) REFERENCES Students(student_id),
  FOREIGN KEY (course_id) REFERENCES Courses(course_id)
);`
  },
  {
    code: "DEMO-011",
    name: "Tạo bảng ENROLL với khóa chính kép (SID, CID)",
    sqlType: "CREATE",
    level: "easy",
    levelText: "Dễ",
    category: "DDL · CREATE & ALTER",
    algoTag: "Composite Primary Key (N–N)",
    dbs: "MySQL",
    url: dblabQuestionUrl("d11eb0f8-9a15-4d70-88b2-07d6ac680088"),
    statement: [
      "Đã có sẵn 2 bảng <code>STUDENT(SID PK, FullName)</code> và <code>COURSE(CID PK, Title)</code>.",
      "Tạo bảng <code>ENROLL(SID, CID, EnrollmentDate)</code> với cả 3 cột đều <code>NOT NULL</code>, <strong>khóa chính kép</strong> <code>(SID, CID)</code> và 2 khóa ngoại tham chiếu <code>STUDENT(SID)</code>, <code>COURSE(CID)</code>."
    ],
    schemaSpec: "Đã tồn tại <code>STUDENT(SID INT PK)</code> và <code>COURSE(CID INT PK)</code>.",
    outputSpec: "Bảng <code>ENROLL</code> mô hình hóa quan hệ N–N với khóa chính kép <code>(SID, CID)</code>.",
    sampleInput: `STUDENT(1, 'Nguyen An'), COURSE(10, 'CSDL')
Chèn ENROLL(1, 10, '2026-09-05')`,
    sampleOutput: `+-----+-----+----------------+
| SID | CID | EnrollmentDate |
+-----+-----+----------------+
| 1   | 10  | 2026-09-05     |
+-----+-----+----------------+`,
    setupSql: `CREATE TABLE STUDENT (SID INT PRIMARY KEY, FullName VARCHAR(100) NOT NULL);
CREATE TABLE COURSE (CID INT PRIMARY KEY, Title VARCHAR(100) NOT NULL);
INSERT INTO STUDENT VALUES (1,'Nguyen An');
INSERT INTO COURSE VALUES (10,'CSDL');`,
    verifySql: `INSERT INTO ENROLL VALUES (1,10,'2026-09-05');
SELECT * FROM ENROLL;`,
    formula: "Khóa chính kép bắt buộc khai báo ở cấp bảng: <code>PRIMARY KEY (SID, CID)</code>.",
    hints: [
      "Không thể viết <code>PRIMARY KEY</code> ngay sau 2 cột riêng lẻ (SQL sẽ báo lỗi Multiple primary key defined).",
      "Khai báo <code>PRIMARY KEY (SID, CID)</code> ở cuối định nghĩa bảng."
    ],
    trap: "Quên <code>NOT NULL</code> ở cột <code>EnrollmentDate</code> (đề ghi <em>không được trống</em>) sẽ bị trừ điểm schema!",
    solution: `CREATE TABLE ENROLL (
  SID INT NOT NULL,
  CID INT NOT NULL,
  EnrollmentDate DATE NOT NULL,
  PRIMARY KEY (SID, CID),
  FOREIGN KEY (SID) REFERENCES STUDENT(SID),
  FOREIGN KEY (CID) REFERENCES COURSE(CID)
);`
  },
  {
    code: "SQL117",
    name: "Sửa kiểu dữ liệu sai trong bảng party_guests",
    sqlType: "ALTER",
    level: "easy",
    levelText: "Dễ",
    category: "DDL · CREATE & ALTER",
    algoTag: "ALTER TABLE MODIFY COLUMN",
    dbs: "MySQL",
    url: dblabQuestionUrl("23289965-0b9a-43af-80f0-a469dbd9ad89"),
    statement: [
      "Bảng <code>party_guests</code> hiện có 2 cột bị sai kiểu dữ liệu: <code>age VARCHAR(3)</code> và <code>drinks_count VARCHAR(5)</code>.",
      "Dùng câu lệnh <code>ALTER TABLE</code> để đổi kiểu dữ liệu của cả 2 cột sang <code>INT</code>."
    ],
    schemaSpec: "<code>party_guests(guest_id INT PK, guest_name VARCHAR(100), age VARCHAR(3), rsvp BOOLEAN, drinks_count VARCHAR(5))</code>",
    outputSpec: "Cột <code>age</code> và <code>drinks_count</code> chuyển thành kiểu <code>int</code>.",
    sampleInput: `age: VARCHAR(3) -> INT
drinks_count: VARCHAR(5) -> INT`,
    sampleOutput: `✔ age -> int (YES)
✔ drinks_count -> int (YES)`,
    setupSql: `CREATE TABLE party_guests (guest_id INT PRIMARY KEY, guest_name VARCHAR(100), age VARCHAR(3), rsvp TINYINT, drinks_count VARCHAR(5));`,
    formula: "<code>ALTER TABLE party_guests MODIFY COLUMN age INT, MODIFY COLUMN drinks_count INT;</code>",
    hints: [
      "Trong MySQL, đổi kiểu dữ liệu mà giữ nguyên tên cột ta dùng <code>MODIFY COLUMN</code>.",
      "Có thể gộp nhiều <code>MODIFY COLUMN</code> trong cùng một câu lệnh <code>ALTER TABLE</code> cách nhau bởi dấu phẩy."
    ],
    trap: "Đừng dùng cú pháp <code>ALTER COLUMN ... TYPE</code> (của PostgreSQL) hay <code>ALTER COLUMN age INT</code> (của SQL Server) vì bài này chỉ chấm MySQL!",
    solution: `ALTER TABLE party_guests
  MODIFY COLUMN age INT,
  MODIFY COLUMN drinks_count INT;`
  },
  {
    code: "DEMO-015",
    name: "Chỉnh sửa toàn diện cấu trúc bảng Students",
    sqlType: "ALTER",
    level: "medium",
    levelText: "Trung bình",
    category: "DDL · CREATE & ALTER",
    algoTag: "ALTER TABLE: PK + AUTO_INCREMENT + ADD COLUMN",
    dbs: "MySQL",
    url: dblabQuestionUrl("4f9b616f-639b-4158-bf16-20e32fdaea29"),
    statement: [
      "Bảng <code>Students(student_id INT, full_name VARCHAR(255), email VARCHAR(255), birth_date VARCHAR(20), phone VARCHAR(50))</code> chưa có khóa chính và bị sai kiểu.",
      "Hãy chỉnh sửa bảng: (1) đặt <code>student_id</code> là <code>PRIMARY KEY, NOT NULL, AUTO_INCREMENT</code>; (2) đổi <code>birth_date</code> sang <code>DATE</code>; (3) đặt <code>email</code> và <code>phone</code> là <code>NOT NULL</code>; (4) thêm cột <code>created_at DATETIME DEFAULT CURRENT_TIMESTAMP</code>."
    ],
    schemaSpec: "Bảng <code>Students</code> đã tồn tại sẵn với 5 cột chưa có ràng buộc.",
    outputSpec: "Cấu trúc bảng <code>Students</code> cập nhật đủ 5 yêu cầu trên.",
    sampleInput: `Students ban đầu chưa có PK, birth_date là VARCHAR(20), thiếu created_at`,
    sampleOutput: `✔ student_id: INT NOT NULL AUTO_INCREMENT PK
✔ birth_date: DATE | email, phone: NOT NULL
✔ created_at: DATETIME DEFAULT CURRENT_TIMESTAMP`,
    setupSql: `CREATE TABLE Students (student_id INT, full_name VARCHAR(255), email VARCHAR(255), birth_date VARCHAR(20), phone VARCHAR(50));`,
    formula: "Kết hợp <code>MODIFY COLUMN</code> và <code>ADD COLUMN</code> trong lệnh <code>ALTER TABLE Students</code>.",
    hints: [
      "Trong MySQL, cột muốn có <code>AUTO_INCREMENT</code> bắt buộc phải là <code>PRIMARY KEY</code> (hoặc KEY).",
      "Khi thêm <code>NOT NULL</code> cho <code>email</code> và <code>phone</code>, phải giữ nguyên độ dài <code>VARCHAR(255)</code> và <code>VARCHAR(50)</code>."
    ],
    trap: "Nếu viết <code>MODIFY COLUMN email VARCHAR(100) NOT NULL</code> (đổi nhầm độ dài 255 sang 100) sẽ bị WA ở bước kiểm tra <code>CHARACTER_MAXIMUM_LENGTH</code>!",
    solution: `ALTER TABLE Students
  MODIFY COLUMN student_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  MODIFY COLUMN birth_date DATE,
  MODIFY COLUMN email VARCHAR(255) NOT NULL,
  MODIFY COLUMN phone VARCHAR(50) NOT NULL,
  ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;`
  },

  // ==================== 5. DML: INSERT, UPDATE & DELETE ====================
  {
    code: "DEMO-021",
    name: "Thêm cựu sinh viên vào bảng ALUMNI",
    sqlType: "INSERT",
    level: "easy",
    levelText: "Dễ",
    category: "DML · INSERT, UPDATE, DELETE",
    algoTag: "INSERT INTO ... SELECT ... WHERE",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("7f89b2e4-04e2-4f01-b235-153ce0f6b941"),
    statement: [
      "Cho bảng <code>STUDENT(SID, FullName, Graduated)</code> (<code>Graduated = 1</code> là đã tốt nghiệp) và bảng <code>ALUMNI(SID, FullName)</code>.",
      "Thêm vào bảng <code>ALUMNI</code> tất cả sinh viên đã tốt nghiệp từ bảng <code>STUDENT</code>."
    ],
    schemaSpec: "<code>STUDENT(SID PK, FullName, Graduated)</code> · <code>ALUMNI(SID PK, FullName)</code>",
    outputSpec: "Bảng <code>ALUMNI</code> chứa đầy đủ các sinh viên có <code>Graduated = 1</code>.",
    sampleInput: `STUDENT: (1, 'Nguyen An', 1), (2, 'Tran Binh', 0), (3, 'Le Chi', 1)`,
    sampleOutput: `+-----+-----------+
| SID | FullName  |
+-----+-----------+
| 1   | Nguyen An |
| 3   | Le Chi    |
+-----+-----------+`,
    setupSql: `CREATE TABLE STUDENT (SID INT PRIMARY KEY, FullName VARCHAR(100) NOT NULL, Graduated TINYINT);
CREATE TABLE ALUMNI (SID INT PRIMARY KEY, FullName VARCHAR(100) NOT NULL);
INSERT INTO STUDENT VALUES (1,'Nguyen An',1),(2,'Tran Binh',0),(3,'Le Chi',1);`,
    verifySql: `SELECT * FROM ALUMNI ORDER BY SID;`,
    formula: "<code>INSERT INTO ALUMNI (SID, FullName) SELECT SID, FullName FROM STUDENT WHERE Graduated = 1;</code>",
    hints: [
      "Không dùng từ khóa <code>VALUES</code> khi chèn dữ liệu lấy từ câu lệnh <code>SELECT</code>.",
      "Số cột và thứ tự cột ở <code>SELECT</code> phải khớp với danh sách cột sau <code>INSERT INTO ALUMNI(...)</code>."
    ],
    trap: "Viết nhầm <code>INSERT INTO ALUMNI VALUES (SELECT ...)</code> là lỗi cú pháp!",
    solution: `INSERT INTO ALUMNI (SID, FullName)
SELECT SID, FullName
FROM STUDENT
WHERE Graduated = 1;`
  },
  {
    code: "DEMO-031",
    name: "Thêm danh sách khách hàng VIP theo tổng chi tiêu 2024",
    sqlType: "INSERT",
    level: "medium",
    levelText: "Trung bình",
    category: "DML · INSERT, UPDATE, DELETE",
    algoTag: "INSERT INTO ... SELECT + JOIN + GROUP BY + HAVING",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("f9f1b77b-91fb-47d3-9e00-324b802f4d89"),
    statement: [
      "Cho 3 bảng <code>Customer(CustID, CustomerName, City)</code>, <code>SaleOrder(OrderID, CustID, OrderDate, TotalAmount)</code> và <code>VipCustomer(CustID, CustomerName, City, TotalSpent2024)</code>.",
      "Chèn vào <code>VipCustomer</code> những khách hàng có tổng tiền đơn hàng trong <strong>năm 2024</strong> lớn hơn hoặc bằng <strong>2000</strong>."
    ],
    schemaSpec: "<code>Customer</code> · <code>SaleOrder</code> · <code>VipCustomer(CustID, CustomerName, City, TotalSpent2024)</code>",
    outputSpec: "Bảng <code>VipCustomer</code> chứa các khách thỏa điều kiện cùng đúng <code>TotalSpent2024</code>.",
    sampleInput: `Customer 1 (An, HN): 2024 tổng 2500
Customer 2 (Binh, HCM): 2024 tổng 1200, 2023 tổng 3000`,
    sampleOutput: `+--------+--------------+------+---------------+
| CustID | CustomerName | City | TotalSpent2024|
+--------+--------------+------+---------------+
| 1      | An           | HN   | 2500          |
+--------+--------------+------+---------------+`,
    setupSql: `CREATE TABLE Customer (CustID INT PRIMARY KEY, CustomerName VARCHAR(100), City VARCHAR(50));
CREATE TABLE SaleOrder (OrderID INT PRIMARY KEY, CustID INT, OrderDate DATE, TotalAmount DECIMAL(10,2));
CREATE TABLE VipCustomer (CustID INT PRIMARY KEY, CustomerName VARCHAR(100), City VARCHAR(50), TotalSpent2024 DECIMAL(10,2));
INSERT INTO Customer VALUES (1,'An','HN'),(2,'Binh','HCM');
INSERT INTO SaleOrder VALUES (10,1,'2024-03-10',1500),(11,1,'2024-08-20',1000),(12,2,'2024-05-01',1200),(13,2,'2023-11-01',3000);`,
    verifySql: `SELECT * FROM VipCustomer ORDER BY CustID;`,
    formula: "Kết hợp <code>INSERT INTO VipCustomer (...) SELECT ... JOIN ... WHERE YEAR(OrderDate) = 2024 GROUP BY ... HAVING SUM(TotalAmount) &gt;= 2000</code>.",
    hints: [
      "Lọc năm 2024 bằng <code>o.OrderDate BETWEEN '2024-01-01' AND '2024-12-31'</code> hoặc <code>YEAR(o.OrderDate) = 2024</code>.",
      "Trong <code>GROUP BY</code> phải liệt kê đủ 3 cột <code>c.CustID, c.CustomerName, c.City</code> để tuân thủ <code>ONLY_FULL_GROUP_BY</code>."
    ],
    trap: "Quên lọc năm 2024 sẽ cộng dồn cả đơn năm 2023 khiến khách số 2 bị thêm nhầm vào <code>VipCustomer</code>!",
    solution: `INSERT INTO VipCustomer (CustID, CustomerName, City, TotalSpent2024)
SELECT
  c.CustID,
  c.CustomerName,
  c.City,
  SUM(o.TotalAmount) AS TotalSpent2024
FROM Customer c
JOIN SaleOrder o ON c.CustID = o.CustID
WHERE o.OrderDate BETWEEN '2024-01-01' AND '2024-12-31'
GROUP BY c.CustID, c.CustomerName, c.City
HAVING SUM(o.TotalAmount) >= 2000;`
  },
  {
    code: "DEMO-006",
    name: "Tăng lương cho nhân viên có tổng doanh số vượt ngưỡng",
    sqlType: "UPDATE",
    level: "hard",
    levelText: "Khó",
    category: "DML · INSERT, UPDATE, DELETE",
    algoTag: "UPDATE ... WHERE IN (Subquery GROUP BY)",
    dbs: "MySQL",
    url: dblabQuestionUrl("76f0a73d-f6ad-47c2-80a3-7f069df42856"),
    statement: [
      "Cho bảng <code>EMPLOYEE(EmpID, FullName, Dept, Salary)</code> và <code>SALEORDER(OrderID, EmpID, TotalAmount, Status)</code>.",
      "Tăng lương <strong>10%</strong> cho các nhân viên có tổng doanh số các đơn hàng đã hoàn tất (<code>Status = 'COMPLETED'</code>) <strong>lớn hơn 50000</strong>. Các nhân viên khác giữ nguyên."
    ],
    schemaSpec: "<code>EMPLOYEE(EmpID PK, Salary)</code> · <code>SALEORDER(OrderID PK, EmpID FK, TotalAmount, Status)</code>",
    outputSpec: "Cập nhật trực tiếp cột <code>Salary = Salary * 1.10</code> trong bảng <code>EMPLOYEE</code>.",
    sampleInput: `EMPLOYEE: (1, An, 1000), (2, Binh, 1000)
SALEORDER: An COMPLETED 55000; Binh CANCELLED 60000`,
    sampleOutput: `+-------+----------+------+--------+
| EmpID | FullName | Dept | Salary |
+-------+----------+------+--------+
| 1     | An       | Sales| 1100   |
| 2     | Binh     | Sales| 1000   |
+-------+----------+------+--------+`,
    setupSql: `CREATE TABLE EMPLOYEE (EmpID INT PRIMARY KEY, FullName VARCHAR(100), Dept VARCHAR(50), Salary DECIMAL(10,2));
CREATE TABLE SALEORDER (OrderID INT PRIMARY KEY, EmpID INT, TotalAmount DECIMAL(10,2), Status VARCHAR(20));
INSERT INTO EMPLOYEE VALUES (1,'An','Sales',1000),(2,'Binh','Sales',1000);
INSERT INTO SALEORDER VALUES (10,1,30000,'COMPLETED'),(11,1,25000,'COMPLETED'),(12,2,60000,'CANCELLED');`,
    verifySql: `SELECT * FROM EMPLOYEE ORDER BY EmpID;`,
    formula: "<code>UPDATE EMPLOYEE SET Salary = Salary * 1.10 WHERE EmpID IN (SELECT EmpID FROM SALEORDER WHERE Status = 'COMPLETED' GROUP BY EmpID HAVING SUM(TotalAmount) &gt; 50000);</code>",
    hints: [
      "Subquery đọc từ bảng khác (<code>SALEORDER</code>) nên không bị vướng MySQL Error 1093.",
      "Đề ghi <em>lớn hơn 50000</em> nên dùng dấu <code>&gt; 50000</code>."
    ],
    trap: "Quên lọc <code>Status = 'COMPLETED'</code> sẽ tính cả đơn bị hủy (<code>CANCELLED</code>) và đơn mới (<code>NEW</code>)!",
    solution: `UPDATE EMPLOYEE
SET Salary = Salary * 1.10
WHERE EmpID IN (
  SELECT EmpID
  FROM SALEORDER
  WHERE Status = 'COMPLETED'
  GROUP BY EmpID
  HAVING SUM(TotalAmount) > 50000
);`
  },
  {
    code: "DEMO-032",
    name: "Cập nhật Tier cho khách chi tiêu cao nhất từng thành phố",
    sqlType: "UPDATE",
    level: "hard",
    levelText: "Khó",
    category: "DML · INSERT, UPDATE, DELETE",
    algoTag: "UPDATE + CTE + DENSE_RANK (xét đồng hạng)",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("0113b463-c4cc-4bce-9981-2c3a6aca1779"),
    statement: [
      "Cho 3 bảng <code>Customer(CustID, CustomerName, City, Tier)</code>, <code>SaleOrder(OrderID, CustID, OrderDate)</code> và <code>Payment(PaymentID, OrderID, Amount, Status)</code>.",
      "Cập nhật <code>Tier = 'TOP_CITY'</code> cho tất cả khách hàng có tổng tiền thanh toán thành công (<code>Status = 'PAID'</code>) <strong>cao nhất trong thành phố của họ</strong> (nếu hòa nhau thì cập nhật tất cả những khách đồng hạng 1)."
    ],
    schemaSpec: "<code>Customer(CustID, City, Tier) → SaleOrder → Payment(Amount, Status)</code>",
    outputSpec: "Cập nhật cột <code>Tier</code> trong bảng <code>Customer</code>.",
    sampleInput: `HN: An PAID 1000, Binh PAID 1000, Chi PAID 500
HCM: Dung PAID 800, Em PAID 300`,
    sampleOutput: `+--------+--------------+------+----------+
| CustID | CustomerName | City | Tier     |
+--------+--------------+------+----------+
| 1      | An           | HN   | TOP_CITY |
| 2      | Binh         | HN   | TOP_CITY |
| 3      | Chi          | HN   | NORMAL   |
| 4      | Dung         | HCM  | TOP_CITY |
| 5      | Em           | HCM  | NORMAL   |
+--------+--------------+------+----------+`,
    setupSql: `CREATE TABLE Customer (CustID INT PRIMARY KEY, CustomerName VARCHAR(50), City VARCHAR(50), Tier VARCHAR(20));
CREATE TABLE SaleOrder (OrderID INT PRIMARY KEY, CustID INT, OrderDate DATE);
CREATE TABLE Payment (PaymentID INT PRIMARY KEY, OrderID INT, Amount DECIMAL(10,2), Status VARCHAR(20));
INSERT INTO Customer VALUES (1,'An','HN','NORMAL'),(2,'Binh','HN','NORMAL'),(3,'Chi','HN','NORMAL'),(4,'Dung','HCM','NORMAL'),(5,'Em','HCM','NORMAL');
INSERT INTO SaleOrder VALUES (10,1,'2024-01-01'),(11,2,'2024-01-02'),(12,3,'2024-01-03'),(13,4,'2024-01-04'),(14,5,'2024-01-05');
INSERT INTO Payment VALUES (1,10,1000,'PAID'),(2,11,1000,'PAID'),(3,12,500,'PAID'),(4,13,800,'PAID'),(5,14,300,'PAID');`,
    verifySql: `SELECT * FROM Customer ORDER BY CustID;`,
    formula: "Tính tổng PAID theo từng khách → dùng <code>DENSE_RANK() OVER (PARTITION BY City ORDER BY TotalPaid DESC)</code> → cập nhật <code>WHERE CustID IN (SELECT CustID FROM Ranked WHERE rnk = 1)</code> (bọc lớp bảng tạm để tránh Error 1093 trên MySQL!).",
    hints: [
      "Vì bảng <code>Customer</code> xuất hiện cả trong mệnh đề <code>UPDATE</code> lẫn trong subquery, cần bọc thêm 1 lớp <code>SELECT CustID FROM (...) AS top_c</code> để tránh lỗi Error 1093 trên MySQL!",
      "Dùng <code>DENSE_RANK()</code> (hoặc <code>RANK()</code>) thay vì <code>ROW_NUMBER()</code> để cập nhật đủ mọi khách đồng hạng cao nhất."
    ],
    trap: "Quên bọc bảng trung gian sẽ gặp ngay MySQL Error 1093 (<code>You can't specify target table 'Customer' for update in FROM clause</code>)!",
    solution: `UPDATE Customer
SET Tier = 'TOP_CITY'
WHERE CustID IN (
  SELECT CustID FROM (
    SELECT
      c.CustID,
      DENSE_RANK() OVER (
        PARTITION BY c.City
        ORDER BY SUM(p.Amount) DESC
      ) AS rnk
    FROM Customer c
    JOIN SaleOrder o ON c.CustID = o.CustID
    JOIN Payment p ON o.OrderID = p.OrderID
    WHERE p.Status = 'PAID'
    GROUP BY c.CustID, c.City
  ) AS ranked
  WHERE rnk = 1
);`
  },
  {
    code: "SQL098",
    name: "Delete Duplicate Emails",
    sqlType: "DELETE",
    level: "easy",
    levelText: "Dễ",
    category: "DML · INSERT, UPDATE, DELETE",
    algoTag: "DELETE Self-Join tránh MySQL Error 1093",
    dbs: "MySQL · SQL Server",
    url: dblabQuestionUrl("c30da897-442d-445e-9153-3f0818862286"),
    statement: [
      "Cho bảng <code>Person(id, email)</code>.",
      "Viết câu lệnh <code>DELETE</code> để xóa tất cả các dòng có <code>email</code> trùng lặp, chỉ giữ lại <strong>1 dòng duy nhất có <code>id</code> nhỏ nhất</strong> cho mỗi email."
    ],
    schemaSpec: "<code>Person(id INT PK, email VARCHAR)</code>",
    outputSpec: "Xóa trực tiếp trên bảng <code>Person</code> (không dùng <code>SELECT</code>).",
    sampleInput: `+----+------------------+
| id | email            |
+----+------------------+
| 1  | john@example.com |
| 2  | bob@example.com  |
| 3  | john@example.com |
+----+------------------+`,
    sampleOutput: `+----+------------------+
| id | email            |
+----+------------------+
| 1  | john@example.com |
| 2  | bob@example.com  |
+----+------------------+`,
    setupSql: `CREATE TABLE Person (id INT PRIMARY KEY, email VARCHAR(100));
INSERT INTO Person VALUES (1,'john@example.com'),(2,'bob@example.com'),(3,'john@example.com');`,
    verifySql: `SELECT * FROM Person ORDER BY id;`,
    formula: "<code>DELETE p1 FROM Person p1 JOIN Person p2 ON p1.email = p2.email AND p1.id &gt; p2.id;</code> (hoặc bọc subquery thêm 1 lớp <code>AS tmp</code>).",
    hints: [
      "Nếu một dòng <code>p1</code> có cùng email với dòng <code>p2</code> nào đó mà <code>p1.id &gt; p2.id</code> thì <code>p1</code> chắc chắn không phải dòng nhỏ nhất → xóa <code>p1</code>!",
      "Cách viết bọc 2 tầng <code>DELETE FROM Person WHERE id NOT IN (SELECT min_id FROM (SELECT MIN(id) AS min_id FROM Person GROUP BY email) AS tmp)</code> chạy được trên <strong>cả MySQL lẫn SQL Server</strong>!"
    ],
    trap: "Viết 1 tầng <code>DELETE FROM Person WHERE id NOT IN (SELECT MIN(id) FROM Person GROUP BY email)</code> sẽ dính lỗi <strong>MySQL Error 1093</strong>!",
    solution: `DELETE FROM Person
WHERE id NOT IN (
  SELECT min_id FROM (
    SELECT MIN(id) AS min_id
    FROM Person
    GROUP BY email
  ) AS tmp
);`,
    sqlServerNote: "Cách viết bọc 2 tầng <code>AS tmp</code> ở trên chạy AC đồng thời trên cả MySQL lẫn SQL Server!"
  },
  {
    code: "DEMO-009",
    name: "Xóa khách hàng không có bất kỳ đơn hàng nào",
    sqlType: "DELETE",
    level: "medium",
    levelText: "Trung bình",
    category: "DML · INSERT, UPDATE, DELETE",
    algoTag: "DELETE ... WHERE NOT EXISTS",
    dbs: "MySQL",
    url: dblabQuestionUrl("242b82d1-87fc-48a1-b4af-f3fd8f6d6d3b"),
    statement: [
      "Cho 2 bảng <code>CUSTOMER(CustID, CustomerName)</code> và <code>SALEORDER(OrderID, CustID)</code>.",
      "Xóa khỏi bảng <code>CUSTOMER</code> tất cả các khách hàng <strong>không có bất kỳ đơn hàng nào</strong> trong <code>SALEORDER</code>."
    ],
    schemaSpec: "<code>CUSTOMER(CustID PK, CustomerName)</code> · <code>SALEORDER(OrderID PK, CustID FK)</code>",
    outputSpec: "Xóa trực tiếp các khách hàng không có đơn khỏi <code>CUSTOMER</code>.",
    sampleInput: `CUSTOMER: (1, An), (2, Binh), (3, Chi)
SALEORDER: (101, 1), (102, 3)`,
    sampleOutput: `+--------+--------------+
| CustID | CustomerName |
+--------+--------------+
| 1      | An           |
| 3      | Chi          |
+--------+--------------+`,
    setupSql: `CREATE TABLE CUSTOMER (CustID INT PRIMARY KEY, CustomerName VARCHAR(100));
CREATE TABLE SALEORDER (OrderID INT PRIMARY KEY, CustID INT);
INSERT INTO CUSTOMER VALUES (1,'An'),(2,'Binh'),(3,'Chi');
INSERT INTO SALEORDER VALUES (101,1),(102,3);`,
    verifySql: `SELECT * FROM CUSTOMER ORDER BY CustID;`,
    formula: "<code>DELETE FROM CUSTOMER WHERE NOT EXISTS (SELECT 1 FROM SALEORDER o WHERE o.CustID = CUSTOMER.CustID);</code>",
    hints: [
      "Dùng <code>NOT EXISTS</code> vừa nhanh, vừa an toàn tuyệt đối kể cả khi bảng đơn hàng có giá trị <code>NULL</code>.",
      "Hoặc dùng <code>DELETE c FROM CUSTOMER c LEFT JOIN SALEORDER o ON c.CustID = o.CustID WHERE o.OrderID IS NULL;</code>."
    ],
    trap: "Đừng nhầm điều kiện thành <code>EXISTS</code> kẻo xóa ngược toàn bộ khách có đơn (và bị lỗi ràng buộc Foreign Key)!",
    solution: `DELETE FROM CUSTOMER
WHERE NOT EXISTS (
  SELECT 1
  FROM SALEORDER o
  WHERE o.CustID = CUSTOMER.CustID
);`
  }
];
