// Bộ 60 Flashcard (48 Hỏi–Đáp + 12 Điền khuyết) & Sổ tay Ôn thi CT176 — Lập trình hướng đối tượng (Java, ĐH Cần Thơ)
// Biên soạn & kiểm chứng theo 3 tài liệu gốc CT176 (Bài tập Lý thuyết 29 câu, Đề cương 50 câu, 4 Đề thi thực hành) và đặc tả JLS.

window.OOP_QA = [
  // =========================================================================
  // CHƯƠNG 1: CƠ BẢN JAVA, KIỂU DỮ LIỆU, PHƯƠNG THỨC & NHẬP XUẤT (1..10)
  // =========================================================================
  {
    id: 1,
    chapter: 1,
    type: "qa",
    q: "Trong Java có bao nhiêu kiểu dữ liệu nguyên thủy (primitive types)? Kể tên đầy đủ từng nhóm và kích thước.",
    a: "Java có đúng 8 kiểu nguyên thủy, chia thành 4 nhóm:\n• Số nguyên (4): byte (1 byte / 8-bit), short (2 byte / 16-bit), int (4 byte / 32-bit), long (8 byte / 64-bit).\n• Số thực (2): float (4 byte / 32-bit), double (8 byte / 64-bit).\n• Ký tự (1): char (2 byte / 16-bit UTF-16 không dấu, 0..65535).\n• Luận lý (1): boolean (true / false).",
    note: "Bẫy kinh điển (PDF 2 · Câu 1): String KHÔNG phải kiểu nguyên thủy mà là lớp tham chiếu (java.lang.String)."
  },
  {
    id: 2,
    chapter: 1,
    type: "qa",
    q: "Vì sao hai khai báo `int a[5];` và `int[] a = new int(3);` bị lỗi biên dịch, còn `String s = null;` và `Integer X;` lại hợp lệ trong Java?",
    code: `int a[5];                 // Lỗi!
int[] b = new int(3);     // Lỗi!
String s = null;          // Hợp lệ
Integer X;                // Hợp lệ`,
    a: "• `int a[5];` sai vì Java không cho ghi kích thước mảng bên trong cặp `[]` ở vế khai báo (cú pháp C/C++). Đúng phải là `int[] a = new int[5];`.\n• `new int(3)` sai vì cấp phát mảng dùng ngoặc vuông `[3]`, không dùng ngoặc tròn `(3)`.\n• `String s = null;` hợp lệ vì `String` là kiểu tham chiếu.\n• `Integer X;` hợp lệ vì `java.lang.Integer` là lớp wrapper tự động import (khác với kiểu nguyên thủy `int`; biến cục bộ chỉ cần khởi tạo trước khi đọc).",
    note: "Lưu ý Errata (PDF 2 · Câu 2): Cả `Integer X;` và `String s = null;` đều biên dịch hợp lệ; khi làm trắc nghiệm ưu tiên chọn `String s = null;` theo ý định người ra đề."
  },
  {
    id: 3,
    chapter: 1,
    type: "qa",
    q: "Giải thích vì sao hai hàm `Ham7()` và `giaTriSo(char c)` bên dưới biên dịch ĐÚNG, còn `giaTriNguyen(char c)` lại bị lỗi biên dịch?",
    code: `char Ham7() { return 1; }                   // Đúng
int giaTriSo(char c) { return (byte) c; }   // Đúng
int giaTriNguyen(char c) { return (long) c; } // Lỗi!`,
    a: "• `char Ham7() { return 1; }` ĐÚNG: Theo JLS §5.2, hằng biên dịch (compile-time constant) kiểu `int` có giá trị `1` nằm trong miền `0..65535` nên được thu hẹp ngầm định sang `char`.\n• `return (byte) c;` trong hàm `int` ĐÚNG: `(byte) c` là ép kiểu tường minh (narrowing) hợp lệ, sau đó `byte` tự động ép kiểu mở rộng ngầm định (widening) lên `int`.\n• `return (long) c;` trong hàm `int` LỖI: không thể tự thu hẹp `long` (64-bit) về `int` (32-bit) mà không ép kiểu tường minh `(int)`.",
    note: "Quy tắc vàng (PDF 1 · Câu 1–2, PDF 2 · Câu 3): Mở rộng (byte → short → int → long → float → double) tự động; thu hẹp phải ép kiểu tường minh `(kieu) bien`, trừ hằng số nguyên nằm trong miền của `byte`/`short`/`char`."
  },
  {
    id: 4,
    chapter: 1,
    type: "blank",
    q: "Điền khuyết: Trong Java, một phương thức có kiểu trả về `void` không được [ ... ], còn mọi phương thức không phải hàm xây dựng (kể cả `static`) đều bắt buộc phải khai báo [ ... ] ngay trước tên phương thức.",
    a: "trả về giá trị bằng lệnh `return <biểu_thức>;`; kiểu dữ liệu trả về (hoặc `void`)",
    full: "Trong Java, một phương thức có kiểu trả về `void` không được trả về giá trị bằng lệnh `return <biểu_thức>;`, còn mọi phương thức không phải hàm xây dựng (kể cả `static`) đều bắt buộc phải khai báo kiểu dữ liệu trả về (hoặc `void`) ngay trước tên phương thức.",
    note: "Gặp trực tiếp ở PDF 1 · Câu 1 (`void` có `return x;`), Câu 2b (`static Ham6(String str)` thiếu kiểu trả về) và Câu 19c (`void layThongTinGV() { return giaovien; }`). Lưu ý: trong hàm `void` vẫn được dùng `return;` rỗng để thoát sớm."
  },
  {
    id: 5,
    chapter: 1,
    type: "qa",
    q: "Cơ chế truyền tham số của Java là gì? Đoạn code dưới đây làm thay đổi `s1, s2` bên ngoài như thế nào?",
    code: `String s2 = "xyz", s1 = "";
void saoChep(String s1, String s2) {
    s1 = s2;
    s2 = "abc";
}`,
    a: "• Về bản chất JLS, Java LUÔN truyền tham trị (pass-by-value): với kiểu nguyên thủy là sao chép giá trị, với kiểu đối tượng là sao chép *giá trị địa chỉ tham chiếu*.\n• Trong `saoChep(s1, s2)`, hai tham số hình thức `s1, s2` che khuất biến ngoài; lệnh `s1 = s2; s2 = \"abc\";` chỉ đổi hướng tham chiếu của bản sao cục bộ và `String` là bất biến (immutable).\n• Do đó: 2 biến bên ngoài KHÔNG ĐỔI (`s1 = \"\"`, `s2 = \"xyz\"`), còn 2 tham số cục bộ ở cuối thân hàm nhận giá trị `s1 = \"xyz\", s2 = \"abc\"`.",
    note: "Phân biệt 2 ngữ cảnh (PDF 1 · Câu 10 & PDF 2 · Câu 4): Giáo trình CT176 gọi truyền đối tượng (`void gan(CBCC c)`) là 'truyền tham chiếu' (và lưu ý Java KHÔNG có cú pháp `int &n` của C++). Ở Câu 4 PDF 2, tác giả dự kiến C (`s1=\"xyz\", s2=\"abc\"`) là giá trị cục bộ cuối hàm."
  },
  {
    id: 6,
    chapter: 1,
    type: "qa",
    q: "Chỉ ra lỗi biên dịch của 3 câu lệnh nhập/xuất rất hay gặp trong trắc nghiệm CT176 dưới đây.",
    code: `Scanner sc = new Scanner(System.out);          // (1)
System.out.print("Thong tin: " + nchuy.in());  // (2)
System.out.printf(ltvpy.soNamKN);              // (3)`,
    a: "• (1) Lỗi: `System.out` là luồng xuất (`PrintStream`), không phải luồng nhập; phải dùng `new Scanner(System.in)`.\n• (2) Lỗi: `in()` có kiểu trả về `void`, không thể nối chuỗi `+` hay truyền vào `print()`/`println()`. Phải gọi tách riêng thành câu lệnh `nchuy.in();`.\n• (3) Lỗi: Tham số đầu tiên của `System.out.printf(...)` bắt buộc là chuỗi định dạng (`String`), không thể truyền trực tiếp biến kiểu `byte` (`soNamKN`).",
    note: "Xuất hiện lặp đi lặp lại ở PDF 1 · Câu 4b, PDF 2 · Câu 31D, 32D, 33B, 38C, 41D."
  },
  {
    id: 7,
    chapter: 1,
    type: "qa",
    q: "Giải thích nguyên nhân 'bẫy trôi lệnh' khi dùng `Scanner.nextLine()` sau `nextInt()` / `nextFloat()` / `nextDouble()` và nêu 2 cách khắc phục chuẩn khi thi thực hành.",
    code: `int nsinh = sc.nextInt();
// Bộ đệm còn sót ký tự '\\n' sau phím Enter!
String odich = sc.nextLine(); // Bị đọc thành chuỗi rỗng ""!`,
    a: "• Nguyên nhân: `nextInt()`, `nextFloat()`, `nextDouble()`, `nextBoolean()` chỉ đọc phần giá trị mà bỏ lại ký tự xuống dòng `'\\n'` trong bộ đệm nhập. Lệnh `sc.nextLine()` kế tiếp sẽ lập tức ăn ký tự `'\\n'` thừa đó và trả về chuỗi rỗng `\"\"`.\n• Cách 1 (Xả đệm): Thêm một dòng `sc.nextLine();` ngay sau mỗi lần đọc số/boolean trước khi gọi `nextLine()`.\n• Cách 2 (An toàn nhất): Luôn đọc cả dòng bằng `sc.nextLine().trim()` rồi ép kiểu bằng `Integer.parseInt(...)`, `Double.parseDouble(...)`, `Float.parseFloat(...)`, `Boolean.parseBoolean(...)`.",
    note: "Bẫy mất điểm số 1 trong 4 đề thi thực hành CT176 (PDF 3): khi `nhap()` của lớp con (`BNCovid`, `QuocGiaPT`, `TPham`) chạy ngay sau `super.nhap()` vừa đọc `cnang`/`GDP`/`slg`!"
  },
  {
    id: 8,
    chapter: 1,
    type: "blank",
    q: "Điền khuyết: Để đọc một ký tự `char` (như loại F0/F1/F2, châu lục `'A','W','M','U','P'`, mức dinh dưỡng `'A'..'E'`) từ `Scanner sc`, ta dùng biểu thức [ ... ], còn để đọc cả dòng chuỗi có khoảng trắng ta dùng [ ... ].",
    a: "`sc.nextLine().trim().charAt(0)` (hoặc `sc.next().charAt(0)`); `sc.nextLine()`",
    full: "Để đọc một ký tự `char` (như loại F0/F1/F2, châu lục `'A','W','M','U','P'`, mức dinh dưỡng `'A'..'E'`) từ `Scanner sc`, ta dùng biểu thức `sc.nextLine().trim().charAt(0)` (hoặc `sc.next().charAt(0)`), còn để đọc cả dòng chuỗi có khoảng trắng ta dùng `sc.nextLine()`.",
    note: "Lưu ý trong PDF 3: `sc.next()` dừng tại khoảng trắng nên KHÔNG dùng để nhập họ tên (`hten`), tên quốc gia (`tenqg`), ổ dịch (`\"Công ty Hosiden\"`); còn dùng `sc.nextLine().trim().charAt(0)` vừa đọc được ký tự vừa không để lại `'\\n'` trong bộ đệm."
  },
  {
    id: 9,
    chapter: 1,
    type: "qa",
    q: "Cách chuyển chuỗi ngày dạng `dd-MM-yyyy` sang đối tượng `LocalDate` và kiểm tra thực phẩm hết hạn sử dụng tính đến `\"21-11-2021\"`?",
    code: `DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MM-yyyy");
LocalDate hanSD = LocalDate.parse(tp.getHansd(), fmt);
LocalDate moc   = LocalDate.parse("21-11-2021", fmt);
boolean hetHan  = !hanSD.isAfter(moc); // hanSD <= moc`,
    a: "• Import `java.time.LocalDate` và `java.time.format.DateTimeFormatter`.\n• Tạo bộ định dạng `DateTimeFormatter.ofPattern(\"dd-MM-yyyy\")` (chú ý `MM` viết HOA là tháng, `mm` viết thường là phút!).\n• Chuyển chuỗi bằng `LocalDate.parse(str, fmt)` và so sánh trực tiếp bằng `isBefore(moc)`, `isAfter(moc)` hoặc `!hanSD.isAfter(moc)` (hết hạn vào hoặc trước ngày mốc).",
    note: "Ứng dụng trực tiếp cho Đề 4 (xóa `TPham` hết hạn tính đến `\"21-11-2021\"`) và Đề 01 (kiểm tra hết hạn cách ly đến `\"18-05-2021\"`) trong PDF 3."
  },
  {
    id: 10,
    chapter: 1,
    type: "qa",
    q: "Làm sao tính số ngày mượn giữa hai chuỗi ngày `nmuon` và `ntra` (Đề 03) và kiểm tra hết 14 ngày cách ly tính đến `18-05-2021` (Đề 01)?",
    code: `long soNgay = ChronoUnit.DAYS.between(
    LocalDate.parse(nmuon, fmt),
    LocalDate.parse(ntra, fmt)
);
LocalDate hetCachLy = LocalDate.parse(ngay, fmt).plusDays(14);
boolean daXong = !hetCachLy.isAfter(LocalDate.parse("18-05-2021", fmt));`,
    a: "• Tính số ngày giữa 2 mốc: `ChronoUnit.DAYS.between(ngayBatDau, ngayKetThuc)` (import `java.time.temporal.ChronoUnit`). Với Đề 03, lọc điều kiện `soNgay > 36` và tìm `maxDays`.\n• Kiểm tra hết 14 ngày cách ly (Đề 01): dùng `ngayCachLy.plusDays(14)` rồi kiểm tra `!hetCachLy.isAfter(moc)` (hoặc `ChronoUnit.DAYS.between(ngayCachLy, moc) >= 14`).",
    note: "Dùng `java.time.LocalDate` + `ChronoUnit.DAYS.between` xử lý chính xác tuyệt đối năm nhuận và số ngày từng tháng (28/29/30/31), tránh sai số khi nhân 30 ngày/tháng thủ công."
  },

  // =========================================================================
  // CHƯƠNG 2: LỚP, ĐỐI TƯỢNG & TÍNH ĐÓNG GÓI (11..20)
  // =========================================================================
  {
    id: 11,
    chapter: 2,
    type: "qa",
    q: "Phân biệt Lớp (Class) và Đối tượng (Object). Giữa `CBCC x;` và `CBCC y = new CBCC();` có khác biệt gì trên bộ nhớ?",
    a: "• Lớp (Class) là bản thiết kế/khuôn mẫu mô tả các thuộc tính (dữ liệu) và phương thức (hành vi) chung của một nhóm thực thể.\n• Đối tượng (Object) là một thể hiện cụ thể (instance) được tạo ra từ lớp trên vùng nhớ Heap.\n• `CBCC x;` chỉ khai báo một biến tham chiếu trên Stack, chưa tạo đối tượng nào trên Heap (và không gọi constructor).\n• `CBCC y = new CBCC();` cấp phát vùng nhớ cho một đối tượng mới trên Heap, gọi hàm xây dựng `CBCC()` và gán địa chỉ vào `y`.",
    note: "Kiểm tra trực tiếp ở PDF 1 · Câu 8c và PDF 2 · Câu 42 (`LTVPython ltvpy4;` không làm tăng biến đếm `soLuong`)."
  },
  {
    id: 12,
    chapter: 2,
    type: "blank",
    q: "Điền khuyết: Theo giáo trình CT176, tính bao gói (Encapsulation) trong Java thể hiện ở 2 mặt: (1) [ ... ] vào chung một lớp hoặc đối tượng, và (2) [ ... ] thông qua các phạm vi truy cập.",
    a: "gom các thuộc tính và phương thức; che giấu thông tin / kiểm soát quyền truy cập",
    full: "Theo giáo trình CT176, tính bao gói (Encapsulation) trong Java thể hiện ở 2 mặt: (1) gom các thuộc tính và phương thức vào chung một lớp hoặc đối tượng, và (2) che giấu thông tin / kiểm soát quyền truy cập thông qua các phạm vi truy cập.",
    note: "Khớp chính xác đáp án PDF 2 · Câu 10 (2 mặt) và Câu 11 (A và C đúng)."
  },
  {
    id: 13,
    chapter: 2,
    type: "qa",
    q: "Liệt kê 4 mức phạm vi truy xuất (Access Modifiers) trong Java theo thứ tự từ hẹp nhất đến rộng nhất.",
    a: "1. `private`: chỉ truy xuất được bên trong chính lớp khai báo.\n2. `default` (package-private, không ghi từ khóa): truy xuất được trong cùng lớp và mọi lớp khác cùng package.\n3. `protected`: truy xuất được trong cùng lớp, mọi lớp cùng package, và lớp con ở khác package (qua kế thừa).\n4. `public`: truy xuất tự do ở mọi nơi trong chương trình (mọi lớp, mọi package).",
    note: "Thứ tự mở rộng khi ghi đè (Overriding): `private` (không ghi đè được) < `default` < `protected` < `public`."
  },
  {
    id: 14,
    chapter: 2,
    type: "qa",
    q: "Sự khác biệt duy nhất giữa phạm vi `default` (package-private) và `protected` nằm ở trường hợp nào?",
    code: `// Trong package goi1:
public class LapTrinhVien {
    String hoTen;              // default
    protected double heSoLuong;// protected
}`,
    a: "• Trong **cùng package**: `default` và `protected` có quyền truy cập GIỐNG NHAU — mọi lớp cùng package (kể cả không kế thừa, như lớp chứa `main()`) đều truy xuất được cả hai.\n• Ở **khác package**: `default` bị chặn hoàn toàn (kể cả lớp con!), trong khi `protected` vẫn cho phép **lớp con ở khác package** thừa hưởng và truy xuất.",
    note: "Rất nhiều sinh viên nhầm tưởng `protected` chỉ dành cho lớp con nên chọn sai ở PDF 1 · Câu 3, 19 và PDF 2 · Câu 37!"
  },
  {
    id: 15,
    chapter: 2,
    type: "qa",
    q: "Trong lớp `CBGD extends CBCC` (cùng package), vì sao lệnh `hoten = new String(\"Nguyen Cong Huy\");` bên trong `ganThongTin()` bị lỗi biên dịch?",
    code: `// CBCC: private String hoten; protected float hesoluong; int namsinh;
public class CBGD extends CBCC {
    public void ganThongTin() {
        hesoluong = 2.15f; namsinh = 1973; // Hợp lệ
        hoten = new String("Nguyen Cong Huy"); // LỖI BIÊN DỊCH!
    }
}`,
    a: "Vì `hoten` được khai báo là `private` trong lớp `CBCC`. Phạm vi `private` chỉ cho phép truy xuất bên trong chính lớp `CBCC` — ngay cả lớp con `CBGD` ở cùng package cũng KHÔNG được truy xuất trực tiếp bằng tên thuộc tính.\nĐể đọc/ghi `hoten` từ lớp con, phải thông qua constructor `super(...)` hoặc phương thức getter/setter (`protected`/`public`) của lớp cha.",
    note: "Trọng tâm PDF 1 · Câu 11c và Câu 13a (copy constructor `CBGD` không được viết `hoten = cb.hoten;` mà phải gọi `super(cb);`)."
  },
  {
    id: 16,
    chapter: 2,
    type: "qa",
    q: "Vì sao hàm `main()` nằm ở lớp khác nhưng **cùng package** lại truy xuất hợp lệ `nchuy.hesoluong` (`protected`) và `ltv.hoTen` (`default`), nhưng bị lỗi khi truy xuất `nchuy.masocb` (`private`)?",
    code: `// Cùng package, khác lớp:
CBCC nchuy = new CBCC();
System.out.print(nchuy.hesoluong); // Hợp lệ (protected, cùng package)
System.out.print(nchuy.namsinh);   // Hợp lệ (default, cùng package)
System.out.print(nchuy.masocb);    // Lỗi (private)`,
    a: "• Trong Java, cả `protected` (`hesoluong`, `soNamKN`) và `default` (`namsinh`, `hoTen`) đều cấp quyền truy cập cho TẤT CẢ các lớp nằm trong **cùng package** (bao gồm cả lớp chứa `main()`).\n• Riêng `private` (`masocb`, `hoten`, `cccd`, `chuyenNganh`) đóng kín trong lớp khai báo, nên mọi truy xuất trực tiếp từ lớp khác đều gây lỗi biên dịch.",
    note: "Chìa khóa giải trọn gói PDF 1 · Câu 3, 14, 19 và PDF 2 · Câu 31, 37, 44."
  },
  {
    id: 17,
    chapter: 2,
    type: "qa",
    q: "Trong `main()` cùng package với `GiangDay`, `CBGD`, `CBCC`, tại sao `gd.giaovien.namsinh` bị lỗi biên dịch dù `namsinh` là default, còn `gd.layGiaoVien().tienLuong()` lại đúng?",
    code: `// GiangDay: private CBGD giaovien; public CBGD layGiaoVien() { return giaovien; }
// Trong main() ở lớp khác cùng package:
gd.giaovien.namsinh;             // LỖI (giaovien là private)
gd.layGiaoVien().tienLuong();    // ĐÚNG!`,
    a: "• `gd.giaovien.namsinh` lỗi ngay ở bước đầu `gd.giaovien` vì thuộc tính `giaovien` được khai báo là `private` trong lớp `GiangDay` — lớp chứa `main()` không thể chạm trực tiếp vào `giaovien`.\n• `gd.layGiaoVien().tienLuong()` đúng vì `layGiaoVien()` là `public` trả về đối tượng `CBGD`, sau đó gọi tiếp `tienLuong()` (`public float` kế thừa từ `CBCC`).",
    note: "Bẫy tương tự ở PDF 2 · Câu 44: `ctw.ltv[0]` bị lỗi trong `main()` vì mảng `ltv` là `private` trong `CongTyWeb`!"
  },
  {
    id: 18,
    chapter: 2,
    type: "qa",
    q: "Nhận diện lỗi cú pháp 'nhầm lẫn giữa thuộc tính và phương thức' trong 4 biểu thức sau từ đề CT176.",
    code: `nchuy.namsinh();              // (1) PDF 1 · Câu 15a
(gd.layGiaoVien()).in;        // (2) PDF 1 · Câu 20a
ltv1.layHeSoLuong == ltv.layHeSoLuong; // (3) PDF 2 · Câu 34B
this.soLuong = ctw.soLuong(); // (4) PDF 2 · Câu 48B`,
    a: "• (1) và (4) SAI: `namsinh` và `soLuong` là **thuộc tính** (biến), không phải phương thức — thêm dấu ngoặc `()` gây lỗi biên dịch.\n• (2) và (3) SAI: `in()` và `layHeSoLuong()` là **phương thức**, bắt buộc có cặp dấu ngoặc `()` khi gọi — bỏ quên `()` sẽ bị trình biên dịch tìm thuộc tính cùng tên và báo lỗi.",
    note: "Mẹo soi đề nhanh: luôn kiểm tra phần ĐẶT VẤN ĐỀ xem tên đó là thuộc tính hay phương thức, và soi kỹ dấu `()` (rất dễ bỏ sót khi đọc lướt!)."
  },
  {
    id: 19,
    chapter: 2,
    type: "blank",
    q: "Điền khuyết: Theo nguyên tắc che giấu thông tin của OOP, các thuộc tính của lớp nên khai báo với phạm vi [ ... ], và cung cấp quyền đọc/cập nhật có kiểm soát cho bên ngoài thông qua các phương thức [ ... ] có phạm vi `public`.",
    a: "`private`; getter (`lay...` / `get...`) và setter (`gan...` / `set...`)",
    full: "Theo nguyên tắc che giấu thông tin của OOP, các thuộc tính của lớp nên khai báo với phạm vi `private`, và cung cấp quyền đọc/cập nhật có kiểm soát cho bên ngoài thông qua các phương thức getter (`lay...` / `get...`) và setter (`gan...` / `set...`) có phạm vi `public`.",
    note: "Trong cả 4 đề thi thực hành PDF 3 (UML dùng dấu `-` cho mọi thuộc tính `private` và `+` cho mọi phương thức `public`), nhớ tự bổ sung các getter cần thiết cho câu truy vấn ở Phần B."
  },
  {
    id: 20,
    chapter: 2,
    type: "qa",
    q: "Trong 3 cách viết hàm tăng lương sau, cách nào đúng về cú pháp và ý nghĩa cập nhật trạng thái đối tượng?",
    code: `// (1) float tangLuong() { return hesoluong + 0.33f; }
// (2) void tangLuong(float h) { hesoluong += h; }
// (3) protected void tangLuong() { this.heSoLuong++; } // heSoLuong: double`,
    a: "• (1) Biên dịch được nhưng SAI ý nghĩa: chỉ trả về giá trị cộng thêm chứ KHÔNG làm thay đổi thuộc tính `hesoluong` của đối tượng.\n• (2) ĐÚNG (PDF 1 · Câu 6c): cập nhật trực tiếp `hesoluong += h;`.\n• (3) ĐÚNG (PDF 2 · Câu 35B): trong Java, toán tử `++` áp dụng hợp lệ cho cả kiểu số thực `float`/`double` (`this.heSoLuong++` tăng thêm `1.0`).",
    note: "Cảnh giác bẫy cú pháp PDF 1 · Câu 6d: `hesoluong + n;` không có phép gán `=`/`+=` nên bị lỗi biên dịch `not a statement`."
  },

  // =========================================================================
  // CHƯƠNG 3: HÀM XÂY DỰNG, SAO CHÉP & STATIC / FINAL (21..30)
  // =========================================================================
  {
    id: 21,
    chapter: 3,
    type: "qa",
    q: "Nêu 3 đặc điểm nhận diện Hàm xây dựng (Constructor) và giải thích bẫy `void CBCC() { ... }` ở Câu 5d PDF 1.",
    code: `public class CBCC {
    CBCC() { ... }        // Hàm xây dựng (Constructor)
    void CBCC() { ... }   // Hợp lệ, nhưng là phương thức THƯỜNG!
}`,
    a: "3 đặc điểm của Constructor:\n(1) Tên trùng KHỚP 100% tên lớp (phân biệt hoa/thường: `cbcc` ≠ `CBCC`).\n(2) KHÔNG có kiểu trả về (kể cả `void`).\n(3) Tự động được gọi khi tạo đối tượng bằng từ khóa `new`.\n• Bẫy `void CBCC()`: vì có kiểu trả về `void`, Java coi đây là **phương thức thường** mang tên trùng tên lớp, KHÔNG phải constructor → vẫn biên dịch hợp lệ và không xung đột với `CBCC()`!",
    note: "Bẫy kinh điển CT176 (PDF 1 · Câu 5d & Câu 7): Đừng nhầm `void CBCC()` là lỗi biên dịch!"
  },
  {
    id: 22,
    chapter: 3,
    type: "blank",
    q: "Điền khuyết: Trình biên dịch Java chỉ tự động sinh hàm xây dựng mặc định không đối số khi lớp [ ... ]; ngay khi lập trình viên tự định nghĩa bất kỳ hàm xây dựng nào khác thì hàm xây dựng mặc định [ ... ].",
    a: "chưa định nghĩa bất kỳ hàm xây dựng nào; sẽ không còn được tự động sinh ra nữa",
    full: "Trình biên dịch Java chỉ tự động sinh hàm xây dựng mặc định không đối số khi lớp chưa định nghĩa bất kỳ hàm xây dựng nào; ngay khi lập trình viên tự định nghĩa bất kỳ hàm xây dựng nào khác thì hàm xây dựng mặc định sẽ không còn được tự động sinh ra nữa.",
    note: "Hệ quả thực hành (PDF 1 · Câu 8b, PDF 3 · Đề 4): Nếu lớp cha chỉ viết constructor có đối số mà quên viết constructor không đối số, thì lớp con gọi ngầm `super();` sẽ báo lỗi biên dịch ngay!"
  },
  {
    id: 23,
    chapter: 3,
    type: "qa",
    q: "Quy tắc sử dụng `this(...)` và `super(...)` trong Constructor là gì? Chỉ ra các cách gọi sai hay bị bẫy trong đề thi.",
    code: `// ĐÚNG:
public LTVJava() { super(); this.soNamKN = 0; }
public CongTyWeb(CongTyWeb c) { this(); /* ... */ }
// SAI cú pháp:
// LapTrinhVien(); | super.LapTrinhVien(); | this.CongTyWeb(); | CBCC(cb);`,
    a: "• `this(...)` gọi constructor khác của cùng lớp; `super(...)` gọi constructor của lớp cha trực tiếp.\n• Cả hai đều BẮT BUỘC phải là **câu lệnh đầu tiên** trong thân constructor, nên KHÔNG thể gọi đồng thời cả `this(...)` và `super(...)` trong cùng 1 constructor.\n• Nếu constructor không gọi tường minh `this(...)` hay `super(...)`, trình biên dịch tự chèn ngầm `super();` ở dòng đầu.\n• Không bao giờ gọi constructor bằng `TenLop()`, `this.TenLop()`, `super.TenLop()`, hay gọi `super()` bên trong phương thức thường như `in()`.",
    note: "Kiểm tra dày đặc ở PDF 1 · Câu 7b, 12a, 13c và PDF 2 · Câu 36, 48."
  },
  {
    id: 24,
    chapter: 3,
    type: "qa",
    q: "Viết Copy Constructor chuẩn cho lớp `CBCC` và giải thích vì sao 3 phương án `this = a;`, `masocb = this.masocb;`, và `this(a);` đều sai?",
    code: `// CHUẨN (PDF 1 · Câu 9c):
CBCC(CBCC c) {
    masocb = new String(c.masocb); hoten = new String(c.hoten);
    namsinh = c.namsinh; hesoluong = c.hesoluong;
}`,
    a: "• `this = a;` lỗi biên dịch: `this` là tham chiếu hằng (final), không thể gán lại.\n• `masocb = this.masocb;` sai logic: tự gán thuộc tính của `this` cho chính nó (đều là `null`/0), hoàn toàn không sao chép dữ liệu từ tham số `c`.\n• `this(a);` lỗi biên dịch: gọi đệ quy vô hạn chính constructor đang định nghĩa (`recursive constructor invocation`).\n• Lưu ý: `c.masocb` (`private`) vẫn truy xuất được bên trong `CBCC(CBCC c)` vì cùng thuộc lớp `CBCC`!",
    note: "Gặp ở PDF 1 · Câu 9 và PDF 2 · Câu 48A. Ghi chú hiện đại: với `String` bất biến, `this.masocb = c.masocb;` cũng an toàn tương đương `new String(c.masocb)`, nhưng đề thi CT176 rất hay dùng `new String(...)` để minh họa sao chép sâu."
  },
  {
    id: 25,
    chapter: 3,
    type: "qa",
    q: "Cách viết Copy Constructor đúng cho lớp con kế thừa (`CBGD`) và lớp kết tập (`TheMuon` chứa `BDoc`)?",
    code: `// 1. Lớp con kế thừa (CBGD):
public CBGD(CBGD cb) { super(cb); hocvi = new String(cb.hocvi); nambdgd = cb.nambdgd; }
// 2. Lớp kết tập has-a (TheMuon chứa BDoc):
public TheMuon(TheMuon tm) {
    this.bdoc = new BDoc(tm.bdoc); // Deep copy đối tượng thành phần!
    this.mst = tm.mst; this.nmuon = tm.nmuon; this.ntra = tm.ntra;
}`,
    a: "• Với lớp con kế thừa: dòng đầu gọi `super(cb);` để nhờ copy constructor lớp cha sao chép các thuộc tính `private` của cha, sau đó mới sao chép các thuộc tính riêng của lớp con.\n• Với lớp kết tập (`has-a`): gọi copy constructor của đối tượng thành phần (`this.bdoc = new BDoc(tm.bdoc);`) để sao chép sâu, tránh việc 2 thẻ mượn dùng chung 1 đối tượng `BDoc`.",
    note: "Cảnh giác lỗi mẫu trong PDF 2 (trang 13): Copy constructor `LTVPython(LTVPython ltvpy)` viết nhầm `this.soNamKN = 0;` thay vì `this.soNamKN = ltvpy.soNamKN;`!"
  },
  {
    id: 26,
    chapter: 3,
    type: "qa",
    q: "Phân biệt 3 khái niệm: Phép gán tham chiếu (`=`), Sao chép nông (Shallow Copy) và Sao chép sâu (Deep Copy).",
    a: "• Phép gán tham chiếu (`g1 = g2;`): KHÔNG tạo đối tượng mới; chỉ sao chép địa chỉ nên `g1` và `g2` cùng trỏ tới 1 đối tượng duy nhất trên Heap.\n• Sao chép nông / cạn (Shallow Copy — ví dụ `(SinhVien) s1.clone()`): tạo đối tượng mới và gán từng thuộc tính bằng `=`. Thuộc tính nguyên thủy độc lập, nhưng thuộc tính kiểu đối tượng/mảng vẫn dùng chung vùng nhớ.\n• Sao chép sâu / đầy đủ (Deep Copy — ví dụ `new GiangDay(g2)` tự cài đặt): tạo đối tượng mới VÀ cấp phát vùng nhớ mới độc lập cho tất cả thuộc tính đối tượng/mảng bên trong.",
    note: "Hỏi liên tiếp 5 câu ở PDF 2 · Câu 26–30 và PDF 1 · Câu 17 (sao chép đúng ngoài lớp `GiangDay` là `g1 = new GiangDay(g2);`)."
  },
  {
    id: 27,
    chapter: 3,
    type: "qa",
    q: "Vì sao `SinhVien S = (SinhVien) S1.clone();` là mẫu chuẩn sao chép cạn bằng `clone()`, còn `g1 = g2.clone();` ở Câu 17 PDF 1 bị lỗi?",
    code: `// Mẫu chuẩn Object.clone() (yêu cầu implements Cloneable):
SinhVien s2 = (SinhVien) s1.clone();
// Lỗi trong Câu 17b PDF 1:
g1 = g2.clone(); // Thiếu ép kiểu, chưa implements Cloneable, clone() protected!`,
    a: "Phương thức mặc định `Object.clone()` trong Java:\n(1) Có phạm vi `protected` và trả về kiểu `Object` → phải ép kiểu `(SinhVien)` (trừ khi lớp đó ghi đè `public SinhVien clone()` dùng covariant return type từ Java 5+).\n(2) Thực hiện sao chép cạn (từng trường).\n(3) Yêu cầu lớp phải cài đặt giao diện đánh dấu `implements Cloneable` (nếu không sẽ ném `CloneNotSupportedException` lúc chạy) và phải xử lý ngoại lệ này.\nLớp `GiangDay` không đáp ứng các điều kiện trên nên `g1 = g2.clone();` lỗi biên dịch.",
    note: "Trích trực tiếp từ PDF 1 · Câu 17b và PDF 2 · Câu 26."
  },
  {
    id: 28,
    chapter: 3,
    type: "qa",
    q: "Thuộc tính `static` là gì? Cho biết giá trị của `LTVPython.soLuong` sau 4 câu lệnh dưới đây (mỗi constructor `LTVPython` có `soLuong++`).",
    code: `LTVPython ltvpy1 = new LTVPython();       // Gọi constructor mặc định
LTVPython ltvpy2 = new LTVPython(ltvpy1); // Gọi copy constructor
LTVPython ltvpy3 = ltvpy1;                // Gán tham chiếu
LTVPython ltvpy4;                         // Chỉ khai báo biến`,
    a: "• Thuộc tính `static` (biến lớp / class variable) đại diện cho lớp và được dùng chung cho mọi đối tượng của lớp đó (chỉ có 1 bản sao duy nhất trong bộ nhớ, mặc định `int` là `0`).\n• Truy vết `soLuong`: ban đầu `0` → `ltvpy1` gọi `new` (`soLuong = 1`) → `ltvpy2` gọi `new` (`soLuong = 2`) → `ltvpy3 = ltvpy1` chỉ gán tham chiếu (vẫn `2`) → `ltvpy4;` không gọi `new` (vẫn `2`).\n• Kết quả: `LTVPython.soLuong == 2`.",
    note: "Trích trực tiếp từ PDF 2 · Câu 19, Câu 41 và Câu 42."
  },
  {
    id: 29,
    chapter: 3,
    type: "blank",
    q: "Điền khuyết: Phương thức tĩnh (`static`) của một lớp có thể được gọi từ [ ... ], và bên trong thân hàm chỉ có thể truy cập trực tiếp các [ ... ] (không dùng được `this` hay `super`).",
    a: "tên lớp hoặc đối tượng; thuộc tính tĩnh và phương thức tĩnh",
    full: "Phương thức tĩnh (`static`) của một lớp có thể được gọi từ tên lớp hoặc đối tượng, và bên trong thân hàm chỉ có thể truy cập trực tiếp các thuộc tính tĩnh và phương thức tĩnh (không dùng được `this` hay `super`).",
    note: "Lưu ý bổ sung (PDF 2 · Câu 20): Hàm `static` vẫn truy cập được thành phần non-static *gián tiếp* thông qua một đối tượng cụ thể (như `nchuy.in();` trong `main`). Ngược lại, gọi `CBCC.in()` / `CBGD.nhap()` cho phương thức non-static là lỗi biên dịch (PDF 1 · Câu 4a, 18d)."
  },
  {
    id: 30,
    chapter: 3,
    type: "qa",
    q: "Từ khóa `final` có ý nghĩa gì khi gắn cho biến, phương thức và lớp? Giải thích 2 lỗi biên dịch của lệnh `ltvpy4.chuyenNganh = \"Front-end\";`.",
    code: `public class LTVPython extends LapTrinhVien {
    public final static String chuyenNganh = "Back-end";
}
// Trong main():
LTVPython ltvpy4;
ltvpy4.chuyenNganh = "Front-end"; // 2 lỗi biên dịch!`,
    a: "• `final` trên biến/thuộc tính: hằng số, chỉ gán giá trị 1 lần duy nhất, không được thay đổi.\n• `final` trên phương thức: cấm lớp con ghi đè (override).\n• `final` trên lớp: cấm lớp khác kế thừa (ví dụ `final class String`).\n• 2 lỗi ở lệnh trên (PDF 2 · Câu 43B): (1) `chuyenNganh` là `final` nên không được phép gán lại; (2) biến cục bộ `ltvpy4` chưa được khởi tạo trước khi sử dụng.",
    note: "Phân biệt: `LTVPython.soLuong = 7;` lại HỢP LỆ vì `soLuong` chỉ là `public static int`, không có từ khóa `final`."
  },

  // =========================================================================
  // CHƯƠNG 4: KẾ THỪA & KẾT TẬP (31..40)
  // =========================================================================
  {
    id: 31,
    chapter: 4,
    type: "blank",
    q: "Điền khuyết: Đối với lớp (`class`), Java chỉ hỗ trợ [ ... ] thông qua từ khóa [ ... ] — mỗi lớp con chỉ được kế thừa trực tiếp từ tối đa một lớp cha.",
    a: "đơn thừa kế (single inheritance); `extends`",
    full: "Đối với lớp (`class`), Java chỉ hỗ trợ đơn thừa kế (single inheritance) thông qua từ khóa `extends` — mỗi lớp con chỉ được kế thừa trực tiếp từ tối đa một lớp cha.",
    note: "Khớp PDF 2 · Câu 12C và Câu 25C (chú ý dạng số nhiều có `s`: `extends` và `implements`). Để giả lập đa thừa kế, Java dùng `interface`."
  },
  {
    id: 32,
    chapter: 4,
    type: "qa",
    q: "Theo giáo trình CT176, có mấy hình thức tạo một lớp con kế thừa từ lớp cha? Vì sao 'Đặc trưng hóa' KHÔNG phải là thêm thuộc tính hay phương thức?",
    a: "Theo slide CT176, có 3 hình thức xây dựng lớp con:\n(1) Mở rộng (Extension): thêm thuộc tính mới, thêm phương thức mới / chức năng mới.\n(2) Đặc trưng hóa (Specialization): định nghĩa lại / nạp đè (override) các phương thức đã có của lớp cha cho phù hợp đặc thù lớp con.\n(3) Kết hợp (Combination): vừa mở rộng vừa đặc trưng hóa.",
    note: "Cặp câu hỏi ăn điểm ở PDF 2 · Câu 5 (chọn D: Tất cả đều sai vì A, B, C là Mở rộng) và Câu 6 (chọn B: 3 cách). Lưu ý về *cú pháp* Java thì chỉ có 1 từ khóa `extends`."
  },
  {
    id: 33,
    chapter: 4,
    type: "qa",
    q: "Nêu 3 công dụng của từ khóa `super` trong lớp con, kèm ví dụ chuẩn từ `CBGD` và `LTVJava`.",
    code: `public class CBGD extends CBCC {
    public CBGD(CBGD cb) { super(cb); }           // (1) Constructor cha
    @Override public void in() {
        super.in();                               // (2) Phương thức cha
        System.out.println(super.hesoluong);      // (3) Thuộc tính cha
    }
}`,
    a: "Từ khóa `super` dùng bên trong lớp con để tham chiếu tới lớp cha trực tiếp ở 3 trường hợp:\n(1) `super(...)`: gọi constructor của lớp cha (bắt buộc ở dòng đầu constructor lớp con).\n(2) `super.tenPhuongThuc(...)`: gọi lại phiên bản phương thức bị ghi đè của lớp cha (như `super.nhap(); super.in();`).\n(3) `super.tenThuocTinh`: truy cập thuộc tính hợp lệ của lớp cha (khi bị thuộc tính cùng tên ở lớp con che khuất).",
    note: "Kiểm tra ở PDF 1 · Câu 12b, 13b và PDF 2 · Câu 24B, 36B, 39A. Sai cú pháp nếu viết `super.nhap;`, `super::nhap();` hay `super()` trong hàm `in()`."
  },
  {
    id: 34,
    chapter: 4,
    type: "qa",
    q: "Với `CBGD extends CBCC` (cùng package), lớp `CBGD` có tổng cộng bao nhiêu thuộc tính và có thể truy xuất trực tiếp đến bao nhiêu thuộc tính?",
    code: `// CBCC: private masocb, private hoten, protected hesoluong, int namsinh (4)
// CBGD extends CBCC: private nambdgd, private hocvi (2)`,
    a: "• Tổng số thuộc tính của đối tượng `CBGD`: **6 thuộc tính** (4 từ `CBCC` + 2 khai báo riêng trong `CBGD`).\n• Số thuộc tính truy xuất TRỰC TIẾP được bên trong lớp `CBGD`: **4 thuộc tính**, gồm `hesoluong` (`protected`), `namsinh` (default, cùng package), `nambdgd` và `hocvi` (`private` của chính `CBGD`).\n• 2 thuộc tính KHÔNG truy xuất trực tiếp được: `masocb` và `hoten` (`private` của `CBCC`).",
    note: "Cảnh báo bẫy scan (PDF 1 · Câu 24): Bản scan PDF 1 có nét khoanh tay NHẦM là A (2 - 2); đáp án đúng đã kiểm chứng là **C (6 - 4)**!"
  },
  {
    id: 35,
    chapter: 4,
    type: "qa",
    q: "Cho chuỗi kế thừa nhiều cấp `GiangVienHD extends CBGD extends CBCC` (cùng package). Lớp `GiangVienHD` truy xuất trực tiếp được những thuộc tính nào?",
    code: `public class GiangVienHD extends CBGD {
    private String detai;
}`,
    a: "`GiangVienHD` truy xuất trực tiếp được đúng **3 thuộc tính**: `hesoluong`, `namsinh`, `detai`.\n• Từ `CBCC`: truy xuất được `hesoluong` (`protected`) và `namsinh` (default, cùng package); bị chặn `masocb`, `hoten` (`private`).\n• Từ `CBGD`: bị chặn CẢ `nambdgd` và `hocvi` vì cả hai đều là `private` trong `CBGD`!\n• Từ chính `GiangVienHD`: truy xuất được `detai`.",
    note: "PDF 1 · Câu 28 (đáp án C). Rất hay nhầm là truy xuất được `nambdgd`, `hocvi` vì nghĩ là con trực tiếp của `CBGD` — nhớ rằng `private` KHÔNG bao giờ mở cho lớp con!"
  },
  {
    id: 36,
    chapter: 4,
    type: "qa",
    q: "Ở **khác package**, một lớp con thừa hưởng và truy xuất/ghi đè được những thành phần nào của lớp cha? (Đối chiếu JLS §8.2 và slide CT176)",
    a: "• Theo chuẩn đặc tả Java (**JLS §8.2**): ở khác package, lớp con **CHỈ thừa hưởng** và truy xuất/ghi đè được các thành phần `public` và `protected` (không thừa hưởng `private`, default/package-private và constructor) → PDF 2 · Câu 23 chuẩn JLS chọn **B**.\n• Lưu ý diễn đạt trong slide CT176: về mặt bộ nhớ Heap, mỗi đối tượng con vẫn chứa vùng lưu trữ cho mọi thuộc tính `private`/default của lớp cha (truy cập gián tiếp qua hàm cha), nên PDF 1 · Câu 23 chọn C ('mọi thuộc tính và phương thức trừ constructors') và một số slide có thể chấm Câu 23 PDF 2 là C.",
    note: "Nắm chắc cả 2 góc nhìn: cấp phát bộ nhớ (đối tượng con chứa đủ dữ liệu cha, không kế thừa constructor) vs quyền thừa hưởng tên theo JLS §8.2 (chỉ `public` & `protected` khi khác gói)."
  },
  {
    id: 37,
    chapter: 4,
    type: "qa",
    q: "Phân biệt quan hệ `is-a` (Kế thừa / Inheritance) và `has-a` (Kết tập / Composition) kèm ví dụ trực tiếp từ các đề thi CT176.",
    a: "• Quan hệ `is-a` ('là một') — Kế thừa (`extends`): lớp con là dạng chuyên biệt của lớp cha và có thể dùng đa hình. Ví dụ CT176: `CBGD extends CBCC`, `BNCovid extends BNhan` (Đề 01), `QuocGiaPT extends QuocGia` (Đề 02), `TPham extends HHoa` (Đề 4).\n• Quan hệ `has-a` ('có một') — Kết tập / Composition: lớp này chứa đối tượng của lớp kia làm thuộc tính thành phần. Ví dụ CT176: `GiangDay` có `private CBGD giaovien;` (PDF 1 · Câu 21B), `TheMuon` có `private BDoc bdoc;` (Đề 03), `CongTyWeb` có `private LapTrinhVien[] ltv;` (PDF 2).",
    note: "Bẫy phòng thi thực hành (PDF 3 · Đề 03): `TheMuon` KHÔNG kế thừa `BDoc`, tuyệt đối không viết `TheMuon extends BDoc`!"
  },
  {
    id: 38,
    chapter: 4,
    type: "blank",
    q: "Điền khuyết: Khi kế thừa một lớp cha trong Java, lớp con KHÔNG thừa hưởng [ ... ] của lớp cha, mà phải dùng lệnh [ ... ] ở dòng đầu để gọi nó khởi tạo phần dữ liệu kế thừa.",
    a: "hàm xây dựng (constructor); `super(...)`",
    full: "Khi kế thừa một lớp cha trong Java, lớp con KHÔNG thừa hưởng hàm xây dựng (constructor) của lớp cha, mà phải dùng lệnh `super(...)` ở dòng đầu để gọi nó khởi tạo phần dữ liệu kế thừa.",
    note: "Khớp trực tiếp PDF 1 · Câu 23C ('trừ constructors') và PDF 2 · Câu 36B (`public LTVJava() { super(); ... }`)."
  },
  {
    id: 39,
    chapter: 4,
    type: "qa",
    q: "Trong quan hệ kết tập (`GiangDay` chứa `CBGD giaovien` hoặc `TheMuon` chứa `BDoc bdoc`), vì sao gọi `bdoc.nhap();` dễ ném `NullPointerException` và cách phòng tránh?",
    code: `public class TheMuon {
    private BDoc bdoc;
    public TheMuon() { this.bdoc = new BDoc(); } // BẮT BUỘC cấp phát trước!
    public void nhap() { this.bdoc.nhap(); }     // Quên new -> NullPointerException!
}`,
    a: "• Trong Java, thuộc tính kiểu đối tượng (`private BDoc bdoc;`, `private CBGD giaovien;`) có giá trị mặc định là `null` nếu không được khởi tạo.\n• Khi gọi `bdoc.nhap();` hoặc `giaovien.nhap();` trên tham chiếu `null`, JVM sẽ lập tức ném lỗi runtime `NullPointerException`.\n• Cách phòng tránh: luôn khởi tạo `this.bdoc = new BDoc();` trong constructor không đối số (hoặc kiểm tra `if (this.bdoc == null) this.bdoc = new BDoc();` trước khi gọi `nhap()`).",
    note: "Áp dụng ngay cho PDF 1 · Câu 18b (`giaovien.nhap();`) và PDF 3 · Đề 03 (`TheMuon`)."
  },
  {
    id: 40,
    chapter: 4,
    type: "qa",
    q: "Tại sao `CBGD nchuy = new CBGD(); nchuy.tienLuong();` hợp lệ, còn `CBCC nchuy = new CBCC(); nchuy.ganThongTin();` lại báo lỗi biên dịch?",
    code: `CBGD gv = new CBGD();
gv.tienLuong();      // ĐÚNG: CBGD kế thừa public float tienLuong() từ CBCC

CBCC cb = new CBCC();
cb.ganThongTin();    // LỖI: CBCC không có phương thức ganThongTin()!`,
    a: "Kế thừa là quan hệ MỘT CHIỀU từ lớp cha xuống lớp con:\n• Lớp con (`CBGD`) thừa hưởng các phương thức `public` của lớp cha (`CBCC`) như `tienLuong()`, `nhap()`, `in()`.\n• Lớp cha (`CBCC`) KHÔNG biết và KHÔNG sở hữu các phương thức được định nghĩa thêm ở lớp con (`ganThongTin()`), nên đối tượng `CBCC` không thể gọi `ganThongTin()`.",
    note: "Trích trực tiếp từ PDF 1 · Câu 14c và Câu 15c."
  },

  // =========================================================================
  // CHƯƠNG 5: ĐA HÌNH, NẠP CHỒNG, GHI ĐÈ & ÉP KIỂU (41..50)
  // =========================================================================
  {
    id: 41,
    chapter: 5,
    type: "qa",
    q: "Nạp chồng phương thức (Method Overloading) trong Java có mấy cách hợp lệ? Tại sao thêm `void tienLuong()` vào lớp `CBCC` đã có `public float tienLuong()` lại bị lỗi?",
    a: "Có đúng **3 cách** nạp chồng hợp lệ (cùng tên phương thức, khác danh sách tham số):\n(1) Thay đổi **số lượng** tham số — ví dụ `in()` và `in(String thongtin)`.\n(2) Thay đổi **kiểu dữ liệu** của tham số — ví dụ `tangLuong(float h)` và `tangLuong(int n)`.\n(3) Thay đổi **thứ tự kiểu dữ liệu** của tham số — ví dụ `f(int, String)` và `f(String, int)`.\n• KHÔNG thể nạp chồng chỉ bằng cách thay đổi **kiểu trả về** (hoặc phạm vi truy xuất / tên biến tham số), vì trình biên dịch không biết chọn hàm nào khi gọi `tienLuong();` → `void tienLuong()` trùng chữ ký với `public float tienLuong()` gây lỗi biên dịch.",
    note: "Khớp PDF 1 · Câu 5c và PDF 2 · Câu 7D, Câu 9A, Câu 33D. (Lưu ý Câu 9 PDF 2 dùng nhầm chữ 'tái định nghĩa' thay cho 'nạp chồng')."
  },
  {
    id: 42,
    chapter: 5,
    type: "qa",
    q: "Nêu điều kiện Ghi đè phương thức (Method Overriding) trong Java và giải thích lỗi kỹ thuật thiếu `public` ở Câu 12 PDF 1.",
    code: `// Lớp cha CBCC:
public void in() { ... }
// Lớp con CBGD — ĐÚNG:
@Override
public void in() { super.in(); /* ... */ }
// Nếu viết 'void in()' thiếu public -> LỖI: attempting to assign weaker access privileges!`,
    a: "Điều kiện ghi đè hợp lệ (JLS §8.4.8.3):\n(1) Xảy ra giữa lớp cha và lớp con (quan hệ kế thừa), phương thức cha không phải `private`/`static`/`final`.\n(2) Giống hệt tên phương thức và danh sách kiểu tham số (chữ ký hàm).\n(3) Kiểu trả về giống hệt hoặc là lớp con của kiểu trả về ở lớp cha (*covariant return type*, từ Java 5+).\n(4) Phạm vi truy xuất **không được thu hẹp hơn** lớp cha (chỉ giữ nguyên hoặc mở rộng hơn).\n• Ở Câu 12 PDF 1, `CBCC.in()` là `public` nhưng đề in thiếu `public` (thành `default`), nếu biên dịch thật sẽ lỗi `weaker access privileges`.",
    note: "Mẹo thực hành: luôn gắn annotation `@Override` trước `public void nhap()` và `public void in()` ở lớp con để trình biên dịch bắt ngay lỗi gõ sai tên hoặc sai tham số!"
  },
  {
    id: 43,
    chapter: 5,
    type: "qa",
    q: "Tóm tắt 4 điểm khác biệt cốt lõi giữa Nạp chồng (Overloading) và Ghi đè (Overriding) trong Java.",
    a: "1. Vị trí xảy ra: Overloading xảy ra trong **cùng 1 lớp** (hoặc lớp con cháu); Overriding **chỉ xảy ra ở lớp con cháu** (có kế thừa).\n2. Danh sách tham số: Overloading **bắt buộc khác nhau**; Overriding **bắt buộc giống hệt nhau**.\n3. Kiểu trả về & phạm vi truy xuất: Overloading tùy ý (nhưng không được chỉ đổi mỗi kiểu trả về); Overriding phải cùng kiểu trả về (hoặc covariant) và **không được thu hẹp** phạm vi truy xuất.\n4. Thời điểm liên kết: Overloading liên kết lúc **biên dịch** (static binding); Overriding liên kết lúc **chạy** (dynamic dispatch).",
    note: "Tổng hợp từ PDF 1 · Câu 5, 25 và PDF 2 · Câu 8, 40."
  },
  {
    id: 44,
    chapter: 5,
    type: "blank",
    q: "Điền khuyết: Việc gán một đối tượng lớp con cho biến tham chiếu kiểu lớp cha (như `CBCC cb = new CBGD();`) được gọi là [ ... ], được Java thực hiện tự động (ngầm định) và [ ... ] gây lỗi `ClassCastException` lúc chạy.",
    a: "Upcasting (ép kiểu lên); không bao giờ",
    full: "Việc gán một đối tượng lớp con cho biến tham chiếu kiểu lớp cha (như `CBCC cb = new CBGD();`) được gọi là Upcasting (ép kiểu lên), được Java thực hiện tự động (ngầm định) và không bao giờ gây lỗi `ClassCastException` lúc chạy.",
    note: "Ngược lại, `CBGD ttngoan = new CBCC();` (gán thẳng đối tượng cha cho biến con) bị LỖI BIÊN DỊCH ngay (PDF 1 · Câu 16d)."
  },
  {
    id: 45,
    chapter: 5,
    type: "qa",
    q: "Với `LapTrinhVien ltv = new LTVJava();`, vì sao `ltv.nhap();` biên dịch hợp lệ và chạy bản của `LTVJava`, còn `ltv.laySoNamKinhNghiem();` lại lỗi biên dịch?",
    code: `LapTrinhVien ltv = new LTVJava();
ltv.nhap();                  // ĐÚNG -> chạy LTVJava.nhap()
ltv.laySoNamKinhNghiem();    // LỖI BIÊN DỊCH!`,
    a: "• Trình biên dịch kiểm tra xem phương thức có tồn tại hay không dựa trên **kiểu khai báo (static type)** của biến tham chiếu (`LapTrinhVien`).\n• `nhap()` có khai báo `public` ở `LapTrinhVien` nên biên dịch hợp lệ, và khi chạy JVM liên kết động gọi `LTVJava.nhap()`.\n• `laySoNamKinhNghiem()` chỉ được định nghĩa riêng ở `LTVJava`, không có ở `LapTrinhVien` → lỗi biên dịch! Muốn gọi phải downcast an toàn: `if (ltv instanceof LTVJava) ((LTVJava) ltv).laySoNamKinhNghiem();`.",
    note: "Trích từ PDF 2 · Câu 22 & Câu 38. Nhớ phân biệt: kiểu khai báo quyết định *gọi được hàm nào*, kiểu thực tế (`new`) quyết định *chạy thân hàm nào*."
  },
  {
    id: 46,
    chapter: 5,
    type: "qa",
    q: "Đoạn code `CBCC cb = new CBCC(); CBGD gv = (CBGD) cb;` biên dịch được hay lỗi? Khi chạy sẽ ra kết quả gì và khi nào Downcasting thành công?",
    code: `CBCC cb = new CBCC();
CBGD gv = (CBGD) cb; // Biên dịch OK, nhưng chạy -> ClassCastException!`,
    a: "• **Biên dịch KHÔNG lỗi**: cú pháp ép kiểu tường minh (Downcasting) `(CBGD) cb` hợp lệ với trình biên dịch vì `CBGD` là lớp con của `CBCC`.\n• **Khi chạy (Runtime)**: ném ngoại lệ `java.lang.ClassCastException` vì đối tượng thực sự trên Heap là `CBCC` chứ không phải `CBGD`.\n• Downcasting CHỈ thành công khi biến cha thực tế đang trỏ tới một đối tượng thuộc lớp con đó (ví dụ trước đó đã gán `CBCC cb = new CBGD();`).",
    note: "Trích trực tiếp PDF 1 · Câu 29 (đáp án B: Lỗi runtime `ClassCastException`)."
  },
  {
    id: 47,
    chapter: 5,
    type: "qa",
    q: "Cách dùng toán tử `instanceof` để lọc và truy xuất thuộc tính riêng của lớp con từ mảng đa hình trong bài thi thực hành CT176?",
    code: `for (BNhan bn : ds) {
    if (bn instanceof BNCovid) {
        BNCovid cv = (BNCovid) bn; // Downcast an toàn tuyệt đối
        if (cv.getLoai() == '1' && cv.getOdich().equals("Công ty Hosiden"))
            System.out.println(cv.getHten());
    }
}`,
    a: "• `bn instanceof BNCovid` trả về `true` nếu đối tượng thực tế trên Heap mà `bn` đang trỏ tới là `BNCovid` (hoặc lớp con của nó), và trả về `false` nếu `bn` chỉ là `BNhan` thường hoặc `null`.\n• Kiểm tra `instanceof` trước khi ép kiểu `(BNCovid) bn` đảm bảo **không bao giờ** xảy ra `ClassCastException` hay `NullPointerException`.",
    note: "Kỹ thuật bắt buộc ăn trọn 2.0 điểm truy vấn Phần B trong Đề 01 (`BNCovid`), Đề 02 (`QuocGiaPT`) và Đề 4 (`TPham`) của PDF 3."
  },
  {
    id: 48,
    chapter: 5,
    type: "blank",
    q: "Điền khuyết: Cơ chế Đa hình động (Dynamic Dispatch / Late Binding) trong Java có nghĩa là khi gọi một phương thức bị ghi đè thông qua biến tham chiếu lớp cha (như `CBCC cb = gv; cb.nhap();`), JVM quyết định gọi phiên bản phương thức nào tại thời điểm [ ... ] dựa trên [ ... ].",
    a: "chạy chương trình (runtime); kiểu đối tượng thực tế được cấp phát bằng `new` trên Heap",
    full: "Cơ chế Đa hình động (Dynamic Dispatch / Late Binding) trong Java có nghĩa là khi gọi một phương thức bị ghi đè thông qua biến tham chiếu lớp cha (như `CBCC cb = gv; cb.nhap();`), JVM quyết định gọi phiên bản phương thức nào tại thời điểm chạy chương trình (runtime) dựa trên kiểu đối tượng thực tế được cấp phát bằng `new` trên Heap.",
    note: "Khớp trực tiếp PDF 1 · Câu 26C và Câu 27C (gọi `nhap()` của lớp `CBGD`, không phải của `CBCC`)."
  },
  {
    id: 49,
    chapter: 5,
    type: "qa",
    q: "Bẫy mất tính đa hình (*Object Slicing*) khi viết Copy Constructor cho mảng đa hình `LapTrinhVien[] ltv` (Câu 48 PDF 2) là gì và sửa thế nào?",
    code: `// Mất đa hình: this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);
// Sửa chuẩn bằng instanceof:
if (ctw.ltv[i] instanceof LTVJava)
    this.ltv[i] = new LTVJava((LTVJava) ctw.ltv[i]);
else if (ctw.ltv[i] instanceof LTVPython)
    this.ltv[i] = new LTVPython((LTVPython) ctw.ltv[i]);`,
    a: "• Nếu dùng `new LapTrinhVien(ctw.ltv[i])` cho mọi phần tử, các đối tượng `LTVJava` và `LTVPython` đều bị 'cắt' thành đối tượng lớp cha `LapTrinhVien`, làm mất sạch thuộc tính riêng (`chuyenNganh`, `soNamKN`) và hành vi ghi đè của lớp con.\n• Để bảo toàn đa hình khi deep copy mảng đa hình, phải kiểm tra kiểu thực tế bằng `instanceof` rồi gọi đúng copy constructor của từng lớp con (hoặc cài phương thức ảo `clone()`/`copy()`).",
    note: "Ngoài lỗi Object Slicing, cả 4 đáp án Câu 48 PDF 2 đều còn lỗi biên dịch (xem Errata #14 trong Sổ tay)."
  },
  {
    id: 50,
    chapter: 5,
    type: "qa",
    q: "Vì sao lớp `LTVJava extends LapTrinhVien` (có thêm PTXD sao chép và định nghĩa lại `nhap()`, `in()`) thể hiện cùng lúc cả 3 tính chất: Bao gói, Kế thừa và Đa hình?",
    a: "• Tính bao gói (Encapsulation): gom thuộc tính (`chuyenNganh`, `soNamKN`) và phương thức vào lớp kèm kiểm soát phạm vi `private`, `protected`, `public`.\n• Tính kế thừa (Inheritance): `LTVJava extends LapTrinhVien` thừa hưởng thành phần từ lớp cha.\n• Tính đa hình (Polymorphism): thể hiện ở cả **đa hình biên dịch (Overloading)** qua 2 hàm xây dựng `LTVJava()` và `LTVJava(LTVJava)` lẫn **đa hình thực thi (Overriding)** qua việc ghi đè `nhap()` và `in()` từ `LapTrinhVien`.",
    note: "Trích trực tiếp PDF 2 · Câu 40 (đáp án D: A và B đúng)."
  },

  // =========================================================================
  // CHƯƠNG 6: TRỪU TƯỢNG, GIAO DIỆN & MẢNG ĐA HÌNH (51..60)
  // =========================================================================
  {
    id: 51,
    chapter: 6,
    type: "qa",
    q: "Lớp trừu tượng (`abstract class`) khai báo cú pháp thế nào cho đúng, có những đặc điểm gì và có BẮT BUỘC chứa phương thức trừu tượng không?",
    code: `public abstract class HinhHoc {     // ĐÚNG (abstract đứng trước class)
    protected String mau;
    public HinhHoc(String m) { this.mau = m; } // Có thể có constructor!
    public abstract double dienTich();         // Không có thân hàm {}
    public void inMau() { System.out.println(mau); } // Có thể có hàm thường
}`,
    a: "• Cú pháp đúng: `public abstract class A {}` (hoặc `abstract public class A {}`). Sai nếu viết `public class abstract A{}`, `protected abstract class A(){}` hay dùng từ khóa `int` làm tên lớp.\n• Đặc điểm: biểu diễn khái niệm tổng quát hóa; KHÔNG thể tạo đối tượng trực tiếp bằng `new A()`; dùng để khai báo biến tham chiếu (đa hình) và làm lớp cha cho lớp con `extends`; có thể có constructor, thuộc tính và phương thức thường.\n• KHÔNG bắt buộc phải có phương thức trừu tượng (có thể có 0 phương thức `abstract`).",
    note: "Trích từ PDF 2 · Câu 13D, Câu 14A và Câu 17 (ý A luôn sai)."
  },
  {
    id: 52,
    chapter: 6,
    type: "blank",
    q: "Điền khuyết: Phương thức trừu tượng chỉ có [ ... ] kết thúc bằng dấu `;`, không có [ ... ]; và bất kỳ lớp nào chứa ít nhất một phương thức trừu tượng thì lớp đó bắt buộc phải khai báo là [ ... ].",
    a: "phần khai báo (chữ ký hàm); phần thân định nghĩa `{ ... }`; lớp trừu tượng (`abstract class`)",
    full: "Phương thức trừu tượng chỉ có phần khai báo (chữ ký hàm) kết thúc bằng dấu `;`, không có phần thân định nghĩa `{ ... }`; và bất kỳ lớp nào chứa ít nhất một phương thức trừu tượng thì lớp đó bắt buộc phải khai báo là lớp trừu tượng (`abstract class`).",
    note: "Khớp PDF 2 · Câu 17 (vế 1 của B luôn đúng) và Câu 18D. Lưu ý: trong `abstract class` bắt buộc ghi từ khóa `abstract` trước kiểu trả về; trong `interface` từ khóa `abstract` là ngầm định."
  },
  {
    id: 53,
    chapter: 6,
    type: "qa",
    q: "Giao diện (`interface`) trong Java là gì, khai báo cú pháp ra sao và được dùng để giải quyết hạn chế nào của đơn kế thừa?",
    code: `interface Moveable {               // ĐÚNG (không có chữ class, số ít)
    void move();                   // Ngầm định public abstract
}
public class Robot implements Moveable, Serializable { ... }`,
    a: "• Khái niệm: là bản cam kết/hợp đồng các chức năng mà lớp thực thi phải cài đặt; không dùng để tạo đối tượng trực tiếp (`new I()` lỗi), chỉ dùng tạo tham chiếu và khuôn mẫu cho lớp; thường đặt tên bằng tính từ (`Serializable`, `Comparable`, `Moveable`, `Runnable`).\n• Cú pháp: dùng từ khóa `interface` (số ít, không kèm `class`). Lớp cài đặt dùng `implements`, giao diện kế thừa giao diện dùng `extends`.\n• Giả lập đa thừa kế: một `class` chỉ `extends` tối đa 1 lớp, nhưng có thể `implements` nhiều `interface` cùng lúc.",
    note: "Tổng hợp trực tiếp PDF 2 · Câu 15D, Câu 16C, Câu 21A và Câu 25C."
  },
  {
    id: 54,
    chapter: 6,
    type: "qa",
    q: "Giải thích xung đột phiên bản Java ≤ 7 và Java 8+ ở Câu 17 PDF 2 về phát biểu 'trong giao diện ta có thể định nghĩa các phương thức'.",
    a: "• Theo **Java ≤ 7** (giáo trình OOP CT176 cũ): `interface` chỉ được *khai báo* phương thức trừu tượng (`public abstract`), tuyệt đối không được *định nghĩa* phần thân `{ ... }` → phát biểu B SAI → đáp án đề cũ là **D (Tất cả đều sai)**.\n• Theo **Java 8+** (2014 trở về sau): `interface` CÓ THỂ định nghĩa phần thân phương thức thông qua phương thức `default` và `static` (và từ **Java 9+** thêm cả phương thức `private` nội bộ) → cả 2 vế của **B đều ĐÚNG**!\n• Ở mọi phiên bản Java: A sai (`abstract class` không bắt buộc có hàm trừu tượng) và C sai (hàm trong interface không có phạm vi tùy ý — không bao giờ có `protected`).",
    note: "Cảnh báo quan trọng khi thi (Errata #9): Xác định bối cảnh ngân hàng đề cũ CT176 (Java ≤ 7 → D) vs phỏng vấn/Java hiện đại (Java 8+ → B)."
  },
  {
    id: 55,
    chapter: 6,
    type: "qa",
    q: "So sánh 5 điểm khác biệt chính giữa Lớp trừu tượng (`abstract class`) và Giao diện (`interface`).",
    a: "1. Từ khóa: `abstract class` + `extends` vs `interface` + `implements`.\n2. Kế thừa: lớp chỉ `extends` tối đa **1** `abstract class`, nhưng có thể `implements` **nhiều** `interface`.\n3. Constructor: `abstract class` **có** constructor (để lớp con gọi `super(...)`); `interface` **không có** constructor.\n4. Thuộc tính: `abstract class` khai báo tùy ý (`private`, `protected`, thay đổi được); thuộc tính trong `interface` luôn ngầm định là hằng `public static final`.\n5. Phương thức có thân: `abstract class` chứa phương thức thường tùy ý; `interface` ở Java ≤ 7 không có, từ Java 8+ chỉ có `default`, `static` (và `private` từ Java 9+).",
    note: "Nguyên tắc thiết kế: dùng `abstract class` cho quan hệ `is-a` có chung trạng thái/code nền; dùng `interface` để định nghĩa khả năng (`can-do` / hợp đồng chức năng) xuyên suốt nhiều họ lớp khác nhau."
  },
  {
    id: 56,
    chapter: 6,
    type: "qa",
    q: "Tại sao `CBCC[] m = new CBCC[10];` KHÔNG tạo ra 10 đối tượng `CBCC`? Nêu quy trình 2 bước nhập mảng đối tượng đa hình trong `main()`.",
    code: `BNhan[] ds = new BNhan[n];      // Bước 1: mảng n tham chiếu đều bằng null!
for (int i = 0; i < n; i++) {
    int loai = Integer.parseInt(sc.nextLine());
    ds[i] = (loai == 1) ? new BNhan() : new BNCovid(); // Bước 2: cấp phát từng phần tử
    ds[i].nhap();               // Đa hình động gọi đúng nhap()!
}`,
    a: "• `new CBCC[10]` chỉ cấp phát mảng chứa 10 ô tham chiếu kiểu `CBCC` mang giá trị `null` — chưa gọi constructor `CBCC()` lần nào.\n• Quy trình 2 bước chuẩn trong bài thi CT176:\n  - Bước 1: Cấp phát mảng kiểu lớp cha (`BNhan[] ds = new BNhan[n];`).\n  - Bước 2: Trong vòng `for`, hỏi loại đối tượng (cha hay con) rồi cấp phát `ds[i] = new LopCha()` hoặc `new LopCon()`, sau đó mới gọi `ds[i].nhap()`.",
    note: "Nếu bỏ qua Bước 2 mà gọi ngay `ds[i].nhap()`, chương trình lập tức ném `NullPointerException`!"
  },
  {
    id: 57,
    chapter: 6,
    type: "blank",
    q: "Điền khuyết: Để mở rộng kích thước mảng `this.ltv` thêm 1 phần tử khi vượt sức chứa 20, ta dùng phương thức [ ... ] của lớp `java.util.Arrays` với câu lệnh `this.ltv = Arrays.copyOf([ ... ]);`.",
    a: "`Arrays.copyOf`; `this.ltv, this.ltv.length + 1`",
    full: "Để mở rộng kích thước mảng `this.ltv` thêm 1 phần tử khi vượt sức chứa 20, ta dùng phương thức `Arrays.copyOf` của lớp `java.util.Arrays` với câu lệnh `this.ltv = Arrays.copyOf(this.ltv, this.ltv.length + 1);`.",
    note: "Trích trực tiếp PDF 2 · Câu 50A. Chú ý đúng thứ tự tham số: `(mảng_gốc, độ_dài_mới)` và nhớ `import java.util.Arrays;`."
  },
  {
    id: 58,
    chapter: 6,
    type: "qa",
    q: "Chỉ ra 2 lỗi kinh điển khi thao tác mảng đối tượng trong lớp `CongTyWeb` (PDF 2 · Câu 45 & Câu 49): `NullPointerException` và `ArrayIndexOutOfBoundsException`.",
    code: `// Lỗi 1 (CongTyWeb.nhap() PDF 2): nhập 0 để thoát -> ltv[soLuong] == null!
if (luaChon == 1) this.ltv[this.soLuong] = new LTVJava();
if (luaChon == 2) this.ltv[this.soLuong] = new LTVPython();
this.ltv[this.soLuong++].nhap(); // Crash NullPointerException khi luaChon == 0!
// Lỗi 2 (Câu 49A): if (this.soLuong <= 20) -> mảng 20 phần tử chỉ có index 0..19!`,
    a: "• Lỗi 1 (`NullPointerException`): đặt `this.ltv[this.soLuong++].nhap();` ngoài khối `if` khiến khi nhập `0` (thoát) hoặc chuỗi ngôn ngữ khác `\"Java\"`/`\"Python\"`, phần tử vẫn là `null` → crash ngay và tăng sai `soLuong`. Phải đặt gọi `.nhap()` và `soLuong++` BÊN TRONG nhánh tạo đối tượng thành công.\n• Lỗi 2 (`ArrayIndexOutOfBoundsException` / off-by-one): mảng dài `20` có chỉ số `0..19`, nên điều kiện thêm phải là `this.soLuong < 20` (tốt nhất là `< this.ltv.length`), KHÔNG dùng `<= 20`.\n• Ngoài ra khi duyệt mảng chưa đầy, chỉ duyệt `i < this.soLuong` (không duyệt `i < this.ltv.length` nếu chưa kiểm tra `!= null`).",
    note: "Ghi nhớ để tránh crash cả khi thi thực hành lẫn làm trắc nghiệm Câu 45, 49 PDF 2!"
  },
  {
    id: 59,
    chapter: 6,
    type: "qa",
    q: "Làm sao tính GDP trung bình của các `QuocGiaPT` theo từng châu lục `'A', 'W', 'M', 'U', 'P'` (Đề 02) an toàn mà không bị chia cho 0 (`NaN`)?",
    code: `for (char c : new char[]{'A', 'W', 'M', 'U', 'P'}) {
    double tong = 0; int dem = 0;
    for (QuocGia q : ds)
        if (q instanceof QuocGiaPT && ((QuocGiaPT) q).getChluc() == c) { tong += q.getGDP(); dem++; }
    if (dem > 0) System.out.printf("Chau %c: %.2f%n", c, tong / dem);
}`,
    a: "• Duyệt qua mảng 5 mã châu lục `{'A', 'W', 'M', 'U', 'P'}`.\n• Với mỗi châu lục, đếm riêng `dem` và cộng dồn `tong` chỉ cho các phần tử thỏa `q instanceof QuocGiaPT` và khớp ký tự `chluc`.\n• BẮT BUỘC kiểm tra `if (dem > 0)` trước khi chia `tong / dem` (tránh `0.0 / 0 = NaN` với số thực hoặc `ArithmeticException` với số nguyên).",
    note: "Câu phân loại 1.0đ cuối Đề 02 (PDF 3). Nhớ đề gốc ghi lỗi đánh máy `GDB` thực chất là `GDP`, và chỉ tính trung bình cho các **nước phát triển** (`QuocGiaPT`), không tính `QuocGia` thường!"
  },
  {
    id: 60,
    chapter: 6,
    type: "qa",
    q: "Vì sao xóa phần tử trong vòng lặp xuôi (`i++`) dễ bị **bỏ sót** phần tử liền kề, và 2 cách xóa an toàn `TPham` hết hạn (Đề 4) là gì?",
    code: `// Cách 1 (ArrayList — gọn & an toàn nhất):
ds.removeIf(hh -> hh instanceof TPham && ((TPham) hh).daHetHan("21-11-2021"));
// Cách 2 (Mảng tĩnh — duyệt ngược):
for (int i = n - 1; i >= 0; i--)
    if (ds[i] instanceof TPham && ((TPham) ds[i]).daHetHan("21-11-2021")) {
        for (int j = i; j < n - 1; j++) ds[j] = ds[j + 1]; ds[--n] = null;
    }`,
    a: "• Bẫy duyệt xuôi: khi xóa phần tử ở chỉ số `i`, các phần tử phía sau bị dồn lên `1` vị trí (phần tử vốn ở `i + 1` nay chuyển thành `i`), rồi vòng lặp tăng `i++` sẽ nhảy cóc bỏ qua nó! Còn dùng `for-each` rồi gọi `ds.remove(...)` sẽ ném `ConcurrentModificationException`.\n• 2 cách xóa an toàn:\n  (1) Dùng `ArrayList<HHoa>` với `ds.removeIf(...)` (Java 8+) hoặc duyệt ngược từ `ds.size() - 1` về `0`.\n  (2) Dùng mảng tĩnh `HHoa[] ds` kết hợp biến kích thước thực `n`: duyệt ngược từ `n - 1` về `0`, dồn mảng sang trái và giảm `n--`.",
    note: "Câu phân loại 1.0đ cuối Đề 4 (PDF 3): Xóa tất cả thực phẩm `TPham` hết hạn tính đến `\"21-11-2021\"` mà vẫn giữ nguyên các `HHoa` không phải thực phẩm và `TPham` còn hạn."
  }
];

window.OOP_HANDBOOK = {
  // =========================================================================
  // 1. 5 BẢNG SO SÁNH CỐT LÕI CT176
  // =========================================================================
  tables: [
    {
      id: "access-modifiers",
      title: "1. Bảng 4 mức phạm vi truy xuất (Access Modifiers) trong Java",
      caption: "Đối chiếu quyền truy xuất theo vị trí lớp & package — trọng tâm PDF 1 (Câu 3, 11, 14, 19, 20, 24, 28) và PDF 2 (Câu 23, 31, 37, 44, 47).",
      headers: [
        "Phạm vi (Modifier)",
        "Cùng lớp",
        "Cùng package (lớp khác)",
        "Khác package (lớp con)",
        "Khác package (không kế thừa)",
        "Ví dụ tiêu biểu CT176"
      ],
      rows: [
        [
          "private",
          "✅ Có",
          "❌ Không",
          "❌ Không",
          "❌ Không",
          "CBCC.masocb, CBCC.hoten, GiangDay.giaovien, LTVJava.chuyenNganh, CongTyWeb.ltv"
        ],
        [
          "default (không ghi từ khóa)",
          "✅ Có",
          "✅ Có",
          "❌ Không",
          "❌ Không",
          "CBCC.namsinh, LapTrinhVien.hoTen (truy cập được trong cùng package goi1)"
        ],
        [
          "protected",
          "✅ Có",
          "✅ Có",
          "✅ Có (qua kế thừa)",
          "❌ Không",
          "CBCC.hesoluong, LapTrinhVien.heSoLuong, LTVJava.soNamKN"
        ],
        [
          "public",
          "✅ Có",
          "✅ Có",
          "✅ Có",
          "✅ Có",
          "LapTrinhVien.ngonNgu, nhap(), in(), tienLuong(), layGiaoVien()"
        ]
      ],
      note: "Mẹo nhớ nhanh: Trong CÙNG package, cả `default` và `protected` đều truy xuất được từ mọi lớp (kể cả `main()` ở lớp khác). `private` đóng kín hoàn toàn — ngay cả lớp con cùng package cũng không truy xuất trực tiếp được!"
    },
    {
      id: "overload-vs-override",
      title: "2. So sánh Nạp chồng (Overloading) và Ghi đè (Overriding)",
      caption: "Phân biệt rõ 2 cơ chế đa hình của Java — trọng tâm PDF 1 (Câu 5, 12, 25) và PDF 2 (Câu 7, 8, 9, 33, 39, 40).",
      headers: [
        "Tiêu chí",
        "Nạp chồng (Overloading)",
        "Ghi đè / Nạp đè (Overriding)"
      ],
      rows: [
        [
          "Vị trí xảy ra",
          "Trong cùng 1 lớp hoặc ở lớp con cháu",
          "Chỉ xảy ra ở lớp con cháu (bắt buộc có quan hệ kế thừa `extends`/`implements`)"
        ],
        [
          "Tên phương thức",
          "Giống hệt nhau",
          "Giống hệt nhau"
        ],
        [
          "Danh sách tham số",
          "BẮT BUỘC khác nhau (số lượng, kiểu dữ liệu, hoặc thứ tự kiểu)",
          "BẮT BUỘC giống hệt nhau về số lượng và kiểu tham số"
        ],
        [
          "Kiểu trả về",
          "Tùy ý (nhưng CHỈ đổi kiểu trả về thì lỗi biên dịch!)",
          "Giống hệt hoặc là lớp con của kiểu trả về lớp cha (covariant return type, Java 5+)"
        ],
        [
          "Phạm vi truy xuất",
          "Tùy ý",
          "KHÔNG được thu hẹp hơn lớp cha (chỉ giữ nguyên hoặc mở rộng hơn)"
        ],
        [
          "Áp dụng với private / static / final",
          "Có thể nạp chồng bình thường",
          "KHÔNG thể ghi đè (`static` ở lớp con là method hiding, không phải overriding)"
        ],
        [
          "Thời điểm liên kết",
          "Lúc biên dịch (Compile-time / Static binding)",
          "Lúc thực thi (Runtime / Dynamic dispatch)"
        ],
        [
          "Ví dụ CT176",
          "`in()` vs `in(String thongtin)`; `LTVJava()` vs `LTVJava(LTVJava)`",
          "`CBGD.in()` ghi đè `CBCC.in()`; `BNCovid.nhap()` ghi đè `BNhan.nhap()`"
        ]
      ],
      note: "Cẩn thận bẫy Câu 5c PDF 1 (`void tienLuong()` trùng với `public float tienLuong()` → lỗi) và Câu 12 PDF 1 (ghi đè `public void in()` mà quên `public` → lỗi `weaker access privileges`)."
    },
    {
      id: "abstract-vs-interface",
      title: "3. So sánh Lớp trừu tượng (abstract class) và Giao diện (interface — Java ≤ 7 vs Java 8+)",
      caption: "Đối chiếu chính xác theo JLS và chỉ rõ điểm khác biệt phiên bản Java ở Câu 17 PDF 2.",
      headers: [
        "Tiêu chí",
        "Lớp trừu tượng (abstract class)",
        "Giao diện (interface)"
      ],
      rows: [
        [
          "Từ khóa khai báo & kế thừa",
          "`abstract class A {}` → lớp con dùng `extends A`",
          "`interface I {}` → lớp dùng `implements I` (interface `extends` interface)"
        ],
        [
          "Đa thừa kế",
          "Đơn thừa kế (một lớp chỉ `extends` tối đa 1 lớp)",
          "Giả lập đa thừa kế (một lớp có thể `implements` nhiều interface)"
        ],
        [
          "Khởi tạo đối tượng trực tiếp",
          "Không (`new A()` lỗi; chỉ làm kiểu tham chiếu / lớp cha)",
          "Không (`new I()` lỗi; chỉ làm kiểu tham chiếu / bản cam kết chức năng)"
        ],
        [
          "Hàm xây dựng (Constructor)",
          "Có (được gọi qua `super(...)` khi tạo đối tượng lớp con)",
          "Không có constructor"
        ],
        [
          "Thuộc tính (Fields)",
          "Phạm vi truy xuất (`private`/`protected`...) và tính thay đổi tùy ý",
          "Mọi thuộc tính ngầm định là hằng số `public static final`"
        ],
        [
          "Phương thức trừu tượng",
          "Không bắt buộc phải có (0 hoặc nhiều); bắt buộc ghi từ khóa `abstract`",
          "Mọi phương thức không thân ngầm định `public abstract` (không bắt buộc ghi `abstract`)"
        ],
        [
          "Phương thức có thân hàm `{}`",
          "Có đầy đủ phương thức thường, `static`, `final`, `private`...",
          "Java ≤ 7 (slide cũ CT176): KHÔNG có. Java 8+: CÓ `default`, `static`. Java 9+: thêm `private`."
        ],
        [
          "Quy ước đặt tên & mục đích",
          "Danh từ (VD: `HinhHoc`, `DongVat`) — chia sẻ trạng thái & hành vi nền (`is-a`)",
          "Thường là tính từ `-able` (VD: `Serializable`, `Moveable`) — cam kết hành vi (`can-do`)"
        ]
      ],
      note: "Câu 17 PDF 2 là câu hỏi lệch phiên bản Java điển hình: giáo trình cũ Java ≤ 7 chấm D, nhưng chuẩn Java 8+ chấm B!"
    },
    {
      id: "copy-semantics",
      title: "4. So sánh Gán tham chiếu (=), Sao chép nông (Shallow Copy) và Sao chép sâu (Deep Copy)",
      caption: "Trọng tâm PDF 1 (Câu 9, 13, 17) và PDF 2 (Câu 26–30, 34, 42, 48).",
      headers: [
        "Loại phép toán",
        "Cơ chế trên bộ nhớ Heap",
        "Sửa thuộc tính nguyên thủy",
        "Sửa thuộc tính đối tượng / mảng bên trong",
        "Ví dụ / Cách cài đặt trong CT176"
      ],
      rows: [
        [
          "Gán tham chiếu (Reference Assignment)",
          "KHÔNG cấp phát đối tượng mới; chỉ chép địa chỉ nên 2 biến trỏ cùng 1 vùng nhớ",
          "Ảnh hưởng cả hai biến (vì cùng 1 đối tượng)",
          "Ảnh hưởng cả hai biến (`ltv1.ngonNgu == ltv.ngonNgu` là `true`)",
          "`g1 = g2;`, `ltv1 = ltv;`, `ltvpy3 = ltvpy1;` (không tăng biến đếm constructor)"
        ],
        [
          "Sao chép nông / cạn (Shallow Copy)",
          "Tạo đối tượng vỏ mới, rồi gán `=` từng thuộc tính sang đối tượng mới",
          "Độc lập (không ảnh hưởng bản gốc)",
          "DÙNG CHUNG vùng nhớ con → sửa đối tượng/mảng bên trong sẽ ảnh hưởng bản gốc!",
          "`(SinhVien) s1.clone()` (mặc định của `Object.clone()`, cần `implements Cloneable`)"
        ],
        [
          "Sao chép sâu / đầy đủ (Deep Copy)",
          "Tạo đối tượng mới VÀ cấp phát vùng nhớ mới độc lập cho mọi thuộc tính đối tượng/mảng bên trong",
          "Hoàn toàn độc lập",
          "Hoàn toàn độc lập — thay đổi bản sao không bao giờ làm biến đổi bản gốc",
          "Copy constructor chuẩn: `new GiangDay(g2)`, `this.bdoc = new BDoc(tm.bdoc);`, `super(cb);`"
        ]
      ],
      note: "Khi viết Copy Constructor cho mảng đa hình (`LapTrinhVien[]`), nhớ kiểm tra `instanceof` cho từng phần tử để không làm mất tính đa hình (tránh Object Slicing như Câu 48 PDF 2)."
    },
    {
      id: "primitive-types",
      title: "5. Tóm tắt 8 kiểu dữ liệu nguyên thủy (Primitive Types) trong Java",
      caption: "Đầy đủ kích thước, giá trị mặc định thuộc tính, quy tắc literal & hàm nhập `Scanner` — phục vụ PDF 1 (Câu 1–2), PDF 2 (Câu 1–3, 32) và 4 Đề thực hành.",
      headers: [
        "Nhóm",
        "Kiểu",
        "Kích thước",
        "Mặc định (field)",
        "Miền giá trị / Lưu ý Literal & Ép kiểu",
        "Wrapper & Scanner"
      ],
      rows: [
        [
          "Số nguyên",
          "byte",
          "1 byte (8-bit)",
          "0",
          "-128 đến 127 (VD: `protected byte soNamKN = 3;` hợp lệ)",
          "`Byte` · `nextByte()`"
        ],
        [
          "Số nguyên",
          "short",
          "2 byte (16-bit)",
          "0",
          "-32,768 đến 32,767",
          "`Short` · `nextShort()`"
        ],
        [
          "Số nguyên",
          "int",
          "4 byte (32-bit)",
          "0",
          "≈ -2.14 tỷ đến 2.14 tỷ (kiểu mặc định của hằng nguyên)",
          "`Integer` · `nextInt()`"
        ],
        [
          "Số nguyên",
          "long",
          "8 byte (64-bit)",
          "0L",
          "≈ ±9.22 × 10^18 (thêm hậu tố `L` cho hằng lớn; ép về `int` phải dùng `(int)`)",
          "`Long` · `nextLong()`"
        ],
        [
          "Số thực",
          "float",
          "4 byte (32-bit)",
          "0.0f",
          "Độ chính xác đơn; literal số thực BẮT BUỘC thêm `f` (VD: `2.15f`, `0.33f`)",
          "`Float` · `nextFloat()`"
        ],
        [
          "Số thực",
          "double",
          "8 byte (64-bit)",
          "0.0d",
          "Độ chính xác kép (kiểu mặc định của literal số thực `3.14`; `float` mở rộng tự động lên `double`)",
          "`Double` · `nextDouble()`"
        ],
        [
          "Ký tự",
          "char",
          "2 byte (16-bit)",
          "'\\u0000'",
          "UTF-16 không dấu `0..65535` (VD: `'0'`, `'A'`; `char c = 1;` hợp lệ theo JLS §5.2)",
          "`Character` · `nextLine().trim().charAt(0)`"
        ],
        [
          "Luận lý",
          "boolean",
          "JVM định nghĩa",
          "false",
          "Chỉ nhận `true` hoặc `false` (KHÔNG thể ép kiểu với `int` `0`/`1` như C/C++)",
          "`Boolean` · `nextBoolean()`"
        ]
      ],
      note: "Chú ý: Biến cục bộ (trong phương thức) KHÔNG có giá trị mặc định — phải khởi tạo trước khi đọc nếu không sẽ lỗi biên dịch (như `ltvpy4` ở Câu 43B PDF 2). `String` là kiểu tham chiếu (mặc định `null`), KHÔNG nằm trong 8 kiểu nguyên thủy."
    }
  ],

  // =========================================================================
  // 2. 4 KHUNG CODE JAVA THỰC HÀNH CHUẨN PHÒNG THI CT176
  // =========================================================================
  templates: [
    {
      id: "base-class-template",
      title: "1. Khung Lớp cơ sở chuẩn CT176 (Phần A — 5.0 điểm)",
      tag: "Phần A · Áp dụng mọi Đề 01–04",
      summary: "Đầy đủ khai báo thuộc tính `private`, 3 hàm xây dựng (không đối số, có đối số, sao chép), getter/setter, `nhap()` chống trôi lệnh `Scanner`, `in()` và `main()` kiểm thử sao chép `obj1 -> obj2`.",
      code: `import java.util.Scanner;

public class BNhan {
    // 1. Thuộc tính private theo sơ đồ UML (0.5đ)
    private String hten;
    private boolean gtinh;   // true: Nam, false: Nu
    private int nsinh;
    private float cnang;

    // 2. Hàm xây dựng không đối số (1.0đ)
    public BNhan() {
        this.hten = "";
        this.gtinh = true;
        this.nsinh = 2000;
        this.cnang = 0.0f;
    }

    // Hàm xây dựng có đối số (bắt buộc ở Đề 4 — HHoa)
    public BNhan(String hten, boolean gtinh, int nsinh, float cnang) {
        this.hten = hten;
        this.gtinh = gtinh;
        this.nsinh = nsinh;
        this.cnang = cnang;
    }

    // 3. Hàm xây dựng sao chép (1.0đ — Đề 01, 02, 03)
    public BNhan(BNhan bn) {
        this.hten = new String(bn.hten);
        this.gtinh = bn.gtinh;
        this.nsinh = bn.nsinh;
        this.cnang = bn.cnang;
    }

    // Getter cần thiết cho truy vấn ở Phần B
    public String getHten() { return hten; }
    public boolean isGtinh() { return gtinh; }
    public int getNsinh() { return nsinh; }
    public float getCnang() { return cnang; }

    // 4. Hàm nhập thông tin — chống trôi lệnh Scanner tuyệt đối (1.0đ)
    public void nhap() {
        Scanner sc = new Scanner(System.in);
        System.out.print("Nhap ho ten: ");
        this.hten = sc.nextLine();
        System.out.print("Nhap gioi tinh (true: Nam, false: Nu): ");
        this.gtinh = Boolean.parseBoolean(sc.nextLine().trim());
        System.out.print("Nhap nam sinh: ");
        this.nsinh = Integer.parseInt(sc.nextLine().trim());
        System.out.print("Nhap can nang (kg): ");
        this.cnang = Float.parseFloat(sc.nextLine().trim());
    }

    // 5. Hàm in thông tin (0.5đ)
    public void in() {
        System.out.println("Ho ten: " + hten
            + " | Gioi tinh: " + (gtinh ? "Nam" : "Nu")
            + " | Nam sinh: " + nsinh
            + " | Can nang: " + cnang + " kg");
    }

    // 6. Hàm main() kiểm thử Phần A (1.0đ)
    public static void main(String[] args) {
        BNhan bn1 = new BNhan();
        System.out.println("=== Nhap thong tin benh nhan bn1 ===");
        bn1.nhap();
        System.out.println("=== Thong tin bn1 ===");
        bn1.in();

        // Đề 01/02/03 dùng copy constructor; Đề 4 dùng constructor có đối số!
        BNhan bn2 = new BNhan(bn1);
        System.out.println("=== Thong tin bn2 (sao chep tu bn1) ===");
        bn2.in();
    }
}`,
      tips: [
        "Đọc mọi dữ liệu qua `sc.nextLine().trim()` rồi parse (`Integer.parseInt`, `Float.parseFloat`, `Double.parseDouble`, `Boolean.parseBoolean`) sẽ loại bỏ 100% lỗi trôi lệnh `Scanner`.",
        "Chú ý tên phương thức theo từng đề: Đề 01, 02, 04 yêu cầu `in()`, riêng Đề 03 (`BDoc`, `TheMuon`) yêu cầu `xuat()`!",
        "Đề 4 (`HHoa`) yêu cầu hàm xây dựng **có đối số** thay vì sao chép, và tạo `hh2 = new HHoa(hh1.getMhh(), hh1.getTen(), hh1.getDgia(), hh1.getSlg());`."
      ]
    },
    {
      id: "inheritance-and-composition-template",
      title: "2. Khung Lớp con kế thừa (`extends` + `super`) & Lớp kết tập (`has-a`)",
      tag: "Phần B · Kế thừa (Đề 1, 2, 4) & Kết tập (Đề 3)",
      summary: "So sánh trực tiếp 2 mẫu cấu trúc lớp Phần B: Kế thừa (`BNCovid extends BNhan`) với `super()`/`super.nhap()`/`super.in()` và Kết tập (`TheMuon` chứa `BDoc`) với khởi tạo chống `NullPointerException` & Deep Copy.",
      code: `import java.util.Scanner;

// ========== MẪU 2A: KẾ THỪA (is-a — Đề 01, 02, 04) ==========
public class BNCovid extends BNhan {
    private String ngay;   // dd-MM-yyyy
    private char loai;     // '0': F0, '1': F1, '2': F2
    private String odich;
    private String noi;

    public BNCovid() {
        super();
        this.ngay = "";
        this.loai = '0';
        this.odich = "";
        this.noi = "";
    }

    public BNCovid(BNCovid cv) {
        super(cv); // Gọi copy constructor lớp cha (Upcasting)
        this.ngay = new String(cv.ngay);
        this.loai = cv.loai;
        this.odich = new String(cv.odich);
        this.noi = new String(cv.noi);
    }

    public String getNgay() { return ngay; }
    public char getLoai() { return loai; }
    public String getOdich() { return odich; }

    @Override
    public void nhap() {
        super.nhap(); // Nhập phần thuộc tính lớp cha trước
        Scanner sc = new Scanner(System.in);
        System.out.print("Nhap ngay cach ly (dd-MM-yyyy): ");
        this.ngay = sc.nextLine().trim();
        System.out.print("Nhap loai nhiem (0/1/2): ");
        this.loai = sc.nextLine().trim().charAt(0);
        System.out.print("Nhap o dich: ");
        this.odich = sc.nextLine();
        System.out.print("Nhap noi cach ly: ");
        this.noi = sc.nextLine();
    }

    @Override
    public void in() {
        super.in(); // In phần thuộc tính lớp cha trước
        System.out.println("  -> Ngay CL: " + ngay + " | F" + loai
            + " | O dich: " + odich + " | Noi CL: " + noi);
    }
}

// ========== MẪU 2B: KẾT TẬP (has-a — Đề 03: TheMuon chứa BDoc) ==========
class TheMuon {
    private BDoc bdoc;     // Thuộc tính đối tượng (KHÔNG extends BDoc!)
    private int mst;
    private String nmuon;  // dd-MM-yyyy
    private String ntra;   // dd-MM-yyyy

    public TheMuon() {
        this.bdoc = new BDoc(); // BẮT BUỘC new để tránh NullPointerException!
        this.mst = 0;
        this.nmuon = "";
        this.ntra = "";
    }

    public TheMuon(TheMuon tm) {
        this.bdoc = new BDoc(tm.bdoc); // Deep copy đối tượng thành phần
        this.mst = tm.mst;
        this.nmuon = new String(tm.nmuon);
        this.ntra = new String(tm.ntra);
    }

    public BDoc getBdoc() { return bdoc; }
    public String getNmuon() { return nmuon; }
    public String getNtra() { return ntra; }

    public void nhap() {
        this.bdoc.nhap(); // Ủy quyền nhập thông tin bạn đọc
        Scanner sc = new Scanner(System.in);
        System.out.print("Nhap ma so the: ");
        this.mst = Integer.parseInt(sc.nextLine().trim());
        System.out.print("Nhap ngay muon (dd-MM-yyyy): ");
        this.nmuon = sc.nextLine().trim();
        System.out.print("Nhap ngay tra (dd-MM-yyyy): ");
        this.ntra = sc.nextLine().trim();
    }

    public void xuat() {
        this.bdoc.xuat();
        System.out.println("  -> MST: " + mst + " | Muon: " + nmuon + " | Tra: " + ntra);
    }
}`,
      tips: [
        "Luôn giữ nguyên phạm vi `public` khi `@Override` các hàm `nhap()` / `in()` / `xuat()` của lớp cha (tránh lỗi `weaker access privileges`).",
        "Đừng quên gọi `super.nhap();` và `super.in();` trong lớp con, nếu không dữ liệu lớp cha sẽ không được nhập/in ra!",
        "Trong lớp kết tập (`TheMuon`, `GiangDay`), phải cấp phát `new BDoc()` / `new CBGD()` trong constructor và truy cập sâu qua getter như `tm.getBdoc().getTenbd()`."
      ]
    },
    {
      id: "polymorphic-array-template",
      title: "3. Khung Mảng đa hình trong `main()` (Nhập, Lọc, Thống kê & Xóa an toàn)",
      tag: "Phần B · Truy vấn 3.0 điểm",
      summary: "Tổng hợp trọn bộ 4 thao tác ăn điểm trong `main()` Phần B: nhập chọn loại cha/con, lọc kết hợp `instanceof`, tính trung bình theo nhóm ký tự tránh chia cho 0, tìm đồng hạng max và xóa phần tử an toàn.",
      code: `import java.util.ArrayList;
import java.util.Scanner;

public class MainDaHinhMau {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Nhap so luong n: ");
        int n = Integer.parseInt(sc.nextLine().trim());

        // 1. Nhập & hiển thị danh sách đa hình (1.0đ)
        ArrayList<QuocGia> ds = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            System.out.print("Phan tu " + (i + 1) + " (1: QuocGia, 2: QuocGiaPT): ");
            int chon = Integer.parseInt(sc.nextLine().trim());
            QuocGia qg = (chon == 2) ? new QuocGiaPT() : new QuocGia();
            qg.nhap(); // Đa hình động: tự gọi đúng nhap() của lớp thực tế
            ds.add(qg);
        }
        System.out.println("=== Danh sach vua nhap ===");
        for (QuocGia qg : ds) {
            qg.in();   // Đa hình động: tự gọi đúng in()
        }

        // 2. Lọc bằng instanceof + downcast an toàn (1.0đ — Đề 02)
        System.out.println("=== Quoc gia Chau Phi co GDP > 500 ===");
        for (QuocGia qg : ds) {
            if (qg instanceof QuocGiaPT) {
                QuocGiaPT pt = (QuocGiaPT) qg;
                if (pt.getChluc() == 'P' && pt.getGDP() > 500) {
                    System.out.println("- " + pt.getTenqg());
                }
            }
        }

        // 3. Tính trung bình theo từng nhóm ký tự — tránh chia cho 0 (1.0đ — Đề 02)
        char[] chauLuc = {'A', 'W', 'M', 'U', 'P'};
        String[] tenChau = {"Chau A", "Chau Au", "Chau My", "Chau Uc", "Chau Phi"};
        System.out.println("=== GDP trung binh cac nuoc phat trien theo chau luc ===");
        for (int k = 0; k < chauLuc.length; k++) {
            double tongGDP = 0;
            int dem = 0;
            for (QuocGia qg : ds) {
                if (qg instanceof QuocGiaPT) {
                    QuocGiaPT pt = (QuocGiaPT) qg;
                    if (pt.getChluc() == chauLuc[k]) {
                        tongGDP += pt.getGDP();
                        dem++;
                    }
                }
            }
            if (dem > 0) {
                System.out.printf("%s (%c): %.2f%n", tenChau[k], chauLuc[k], tongGDP / dem);
            } else {
                System.out.println(tenChau[k] + " (" + chauLuc[k] + "): Khong co du lieu");
            }
        }

        // 4. Xóa an toàn theo điều kiện (Mẫu Đề 4 — duyệt ngược hoặc removeIf)
        // dsHHoa.removeIf(hh -> hh instanceof TPham && ((TPham) hh).daHetHan("21-11-2021"));
        // Hoặc với mảng tĩnh HHoa[] arr có số phần tử thực m:
        // for (int i = m - 1; i >= 0; i--) {
        //     if (arr[i] instanceof TPham && ((TPham) arr[i]).daHetHan("21-11-2021")) {
        //         for (int j = i; j < m - 1; j++) arr[j] = arr[j + 1];
        //         arr[--m] = null;
        //     }
        // }
    }
}`,
      tips: [
        "Đề thi không cấm dùng `ArrayList<Base>` — dùng `ArrayList` giúp câu xóa phần tử (Đề 4) cực kỳ gọn và không lo lỗi lệch chỉ số mảng.",
        "Nếu dùng mảng tĩnh `Base[] ds = new Base[n]`, phải luôn khởi tạo từng `ds[i] = new ...()` trước khi gọi `ds[i].nhap()`, và duyệt ngược khi xóa.",
        "Với bài tìm giá trị lớn nhất (Đề 03: bạn đọc mượn lâu nhất), nhớ tìm `maxDays` ở vòng lặp 1 rồi duyệt vòng lặp 2 để in TẤT CẢ bạn đọc đồng hạng `days == maxDays`."
      ]
    },
    {
      id: "date-ddmmyyyy-template",
      title: "4. Khung Xử lý ngày `dd-MM-yyyy` chuẩn Java (`LocalDate` & `ChronoUnit.DAYS`)",
      tag: "Câu phân loại 1.0đ · Đề 01, 03, 04",
      summary: "3 hàm tiện ích copy-dùng-ngay cho toàn bộ bài toán ngày tháng trong đề thi thực hành CT176: tính hiệu số ngày, cộng 14 ngày cách ly, và kiểm tra hết hạn sử dụng.",
      code: `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

public class DateHelperCT176 {
    // Lưu ý: MM viết HOA là tháng (01..12), mm viết thường là phút!
    private static final DateTimeFormatter FMT =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

    public static LocalDate parseDate(String s) {
        return LocalDate.parse(s.trim(), FMT);
    }

    // 1. Đề 03 (TheMuon): Tính số ngày mượn giữa nmuon và ntra (> 36 ngày & max)
    public static long soNgayMuon(String nmuon, String ntra) {
        LocalDate dMuon = parseDate(nmuon);
        LocalDate dTra  = parseDate(ntra);
        return ChronoUnit.DAYS.between(dMuon, dTra);
    }

    // 2. Đề 01 (BNCovid): Kiểm tra đã hết 14 ngày cách ly tính đến "18-05-2021"
    public static boolean daHetCachLy14Ngay(String ngayCachLy, String ngayMoc) {
        LocalDate dBatDau = parseDate(ngayCachLy);
        LocalDate dMoc    = parseDate(ngayMoc);
        // Cách 1: ngày hết cách ly (dBatDau + 14) <= dMoc
        return !dBatDau.plusDays(14).isAfter(dMoc);
        // Cách 2 tương đương: ChronoUnit.DAYS.between(dBatDau, dMoc) >= 14
    }

    // 3. Đề 04 (TPham): Kiểm tra thực phẩm đã hết hạn sử dụng tính đến "21-11-2021"
    public static boolean daHetHanSuDung(String hanSD, String ngayMoc) {
        LocalDate dHan = parseDate(hanSD);
        LocalDate dMoc = parseDate(ngayMoc);
        return !dHan.isAfter(dMoc); // dHan <= dMoc (hoặc dHan.isBefore(dMoc) tùy quy ước nghiêm ngặt)
    }
}`,
      tips: [
        "Cẩn thận định dạng `\"dd-MM-yyyy\"`: viết nhầm thành `\"dd-mm-yyyy\"` sẽ ném ngoại lệ `DateTimeParseException` ngay khi chạy!",
        "Nếu input có thể nhập ngày không có số 0 ở đầu (như `8-5-2021` thay vì `08-05-2021`), đổi pattern thành `\"d-M-yyyy\"` sẽ đọc được CẢ hai dạng `8-5-2021` lẫn `08-05-2021`.",
        "Thứ tự tham số của `ChronoUnit.DAYS.between(ngayTruoc, ngaySau)`: nếu đảo ngược thứ tự kết quả sẽ bị âm!"
      ]
    }
  ],

  // =========================================================================
  // 3. 14 CẢNH BÁO ERRATA & JLS ĐÃ KIỂM CHỨNG TỪ PDF 1 & PDF 2
  // =========================================================================
  errata: [
    {
      id: 1,
      source: "PDF 1 · Câu 2 (ý d)",
      severity: "error",
      title: "Lỗi in dấu chấm phẩy `;` ở `int x=100; y = 100;`",
      issue: "Câu 2 hỏi 'hàm nào là SAI?'. Ý b (`static Ham6(String str)`) thiếu kiểu trả về nên chắc chắn sai vô điều kiện; nhưng ý d trong bản in gốc viết `void Ham8() { int x=100; y = 100; }` dùng dấu `;` thay vì dấu `,`. Nếu `y` không phải thuộc tính lớp đã khai báo sẵn thì ý d cũng gây lỗi biên dịch (`cannot find symbol: y`).",
      fix: "Chọn đáp án **b** khi làm trắc nghiệm (sai cú pháp không phụ thuộc ngữ cảnh). Ý tác giả ở d là `int x=100, y=100;`. Lưu ý thêm ý c (`char Ham7() { return 1; }`) hoàn toàn ĐÚNG theo JLS §5.2."
    },
    {
      id: 2,
      source: "PDF 1 · Câu 5 (ý d)",
      severity: "trap",
      title: "Bẫy `void CBCC()` biên dịch hợp lệ — không phải lỗi cú pháp",
      issue: "Nhiều sinh viên loại nhầm ý d (`void CBCC() { ... }`) vì thấy trùng tên lớp `CBCC` mà lại gắn kiểu trả về `void`. Trong Java, `void CBCC()` hoàn toàn hợp lệ về cú pháp — trình biên dịch coi đó là một **phương thức thường** trùng tên lớp, không phải constructor.",
      fix: "Phương án SAI duy nhất ở Câu 5 là **c** (`void tienLuong()` trùng tên và trùng danh sách tham số `()` với `public float tienLuong()`, chỉ khác kiểu trả về → lỗi biên dịch)."
    },
    {
      id: 3,
      source: "PDF 1 · Câu 10 & PDF 2 · Câu 4",
      severity: "trap",
      title: "Java luôn truyền tham trị (Pass-by-value) & lỗi đề `void saoChep(String s1, String s2)`",
      issue: "Java luôn truyền tham trị cho mọi kiểu (với đối tượng là truyền bản sao giá trị tham chiếu), nhưng Câu 10 PDF 1 theo quy ước CT176 gọi `void gan(CBCC c)` là 'truyền tham chiếu'. Ở Câu 4 PDF 2, hàm trả về `void` nhưng đề lại hỏi 'trả về kết quả gì?'; do pass-by-value và tham số che khuất biến ngoài, 2 biến ngoài vẫn giữ nguyên `s1 = \"\"`, `s2 = \"xyz\"` — kết quả này không có trong A–D!",
      fix: "Câu 10 PDF 1 chọn **d** (`CBCC c`; loại `int &n` là cú pháp C++). Câu 4 PDF 2 tác giả dự kiến **C** (`s1 = \"xyz\", s2 = \"abc\"`, là giá trị 2 tham số cục bộ ở cuối hàm), nhưng khi code thực tế luôn nhớ `String` bất biến và gán lại tham số không đổi biến ngoài."
    },
    {
      id: 4,
      source: "PDF 1 · Câu 12 & Câu 18",
      severity: "error",
      title: "Ghi đè thiếu từ khóa `public` gây lỗi `weaker access privileges`",
      issue: "Phần ĐẶT VẤN ĐỀ khai báo `public void in()` trong `CBCC` và `public void nhap()` trong `GiangDay`, nhưng cả 4 phương án Câu 12 đều chỉ viết `void in()` (mức package-private). Trong trình biên dịch Java thật, cả 4 phương án đều báo lỗi `attempting to assign weaker access privileges; was public`! Câu 18 cũng lược bỏ `public` và giả định `giaovien` đã được khởi tạo trước.",
      fix: "Thi trắc nghiệm Câu 12 chọn **b** (`super.in();` + in thuộc tính con), Câu 18 chọn **b** (`giaovien.nhap();`). Khi viết code thi thực hành BẮT BUỘC ghi đủ `public void` khi override và khởi tạo `giaovien = new CBGD();` trong constructor."
    },
    {
      id: 5,
      source: "PDF 1 · Câu 24 (Bản scan viết tay)",
      severity: "trap",
      title: "Nét khoanh bút bi trên bản scan PDF 1 chọn nhầm `A (2 - 2)` thay vì `C (6 - 4)`",
      issue: "Trên bản PDF scan lưu hành trên Studocu, sinh viên trước đã khoanh nhầm phương án `A (2 - 2)` cho câu hỏi 'Lớp `CBGD` có bao nhiêu thuộc tính và có thể truy xuất đến bao nhiêu thuộc tính?' vì chỉ đếm 2 thuộc tính khai báo riêng trong `CBGD`.",
      fix: "Đáp án đúng đã kiểm chứng là **C (6 - 4)**: `CBGD` có tổng cộng **6** thuộc tính (4 của `CBCC` + 2 của `CBGD`) và truy xuất trực tiếp được **4** (`hesoluong`, `namsinh`, `nambdgd`, `hocvi`); bị chặn 2 thuộc tính `private` của cha (`masocb`, `hoten`)."
    },
    {
      id: 6,
      source: "PDF 2 · Toàn tài liệu (Trang 1–19)",
      severity: "error",
      title: "Tiêu đề PDF 2 ghi 'Đáp án' nhưng 48/50 câu KHÔNG hề có đáp án",
      issue: "Dù trang bìa đề *'ĐỀ CƯƠNG ÔN OOP VỚI JAVA - Đáp án'*, thực tế toàn bộ 19 trang PDF không có bảng đáp án cuối tài liệu và chỉ in đậm duy nhất 2 câu (Câu 6: B, Câu 7: D). Ngoài ra code trong PDF thiếu `import` và lẫn dấu nháy cong `“` `”` của Word.",
      fix: "Luôn đối chiếu toàn bộ 50 câu với đáp án đã kiểm chứng theo JLS trên UniTu; khi gõ code chạy thử trên Eclipse/IntelliJ nhớ thay bằng dấu nháy thẳng `\"` và thêm `import java.util.Scanner;`, `import java.util.Arrays;`."
    },
    {
      id: 7,
      source: "PDF 2 · Câu 2",
      severity: "error",
      title: "Đề có 2 phương án đều biên dịch hợp lệ: `Integer X;` (B) và `String s = null;` (C)",
      issue: "Câu 2 hỏi 'khai báo nào dưới đây là đúng?'. Bên cạnh **C** (`String s = null;`) hoàn toàn chuẩn, phương án **B** (`Integer X;`) cũng biên dịch KHÔNG LỖI vì `java.lang.Integer` là lớp wrapper có sẵn tự động import và `X` là định danh hợp lệ.",
      fix: "Ưu tiên chọn **C** (`String s = null;`) theo đúng ý đồ ra đề (tác giả dùng `Integer X;` làm phương án nhiễu nhầm với kiểu nguyên thủy `int`). Ghi nhớ `int a[5];` và `new int(3)` chắc chắn sai."
    },
    {
      id: 8,
      source: "PDF 2 · Câu 8 & Câu 9",
      severity: "version",
      title: "Lệch thuật ngữ 'tái định nghĩa' ở Câu 9 & quy tắc Overriding Java 5+ ở Câu 8",
      issue: "Câu 9 dùng cụm 'Các kiểu của tái định nghĩa' (thường dịch cho Overriding), nhưng cả 4 phương án đều nói về 3 kiểu Nạp chồng (Overloading). Ở Câu 8A, phát biểu nạp đè 'giữ nguyên toàn bộ phần khai báo hàm' không còn chặt chẽ từ Java 5+ (JLS §8.4.8.3 cho phép *covariant return type*, mở rộng phạm vi truy xuất và thu hẹp `throws`).",
      fix: "Câu 9 chọn **A** (đổi kiểu, thứ tự kiểu, số lượng tham số). Câu 8 chọn **C** theo giáo trình CT176, đồng thời ghi nhớ bản chất JLS chỉ bắt buộc giữ nguyên **chữ ký hàm** (tên + danh sách kiểu tham số)."
    },
    {
      id: 9,
      source: "PDF 2 · Câu 17",
      severity: "version",
      title: "Xung đột Java ≤ 7 vs Java 8+ về định nghĩa thân phương thức trong `interface`",
      issue: "Câu 17B phát biểu 'trong giao diện ta có thể định nghĩa các phương thức'. Theo **Java ≤ 7** (giáo trình CT176 cũ), interface chỉ được khai báo phương thức trừu tượng không có thân `{}` → B SAI → đáp án **D (Tất cả đều sai)**. Nhưng từ **Java 8+** (2014), interface ĐƯỢC định nghĩa thân phương thức (`default`, `static`, và `private` từ Java 9) → **B ĐÚNG**!",
      fix: "Gặp câu này trong ngân hàng đề cũ CT176 (Java ≤ 7): chọn **D**. Trong bối cảnh Java 8/11/17/21 hiện đại: **B** đúng. Lưu ý A luôn sai vì `abstract class` không bắt buộc có phương thức trừu tượng."
    },
    {
      id: 10,
      source: "PDF 2 · Câu 22 & Câu 23",
      severity: "version",
      title: "Mâu thuẫn JLS §8.2 về kế thừa khác gói (Câu 23) & diễn đạt lỏng về Upcasting (Câu 22)",
      issue: "Ở Câu 23, theo **JLS §8.2**, lớp con ở khác gói KHÔNG thừa hưởng thành phần `private`, default và constructor → chỉ **B** đúng; nhưng một số slide giảng theo hướng 'vùng nhớ đối tượng con chứa tất cả' nên có thể chấm **C**. Ở Câu 22, đề gọi nhầm 'đối tượng của lớp cha' (đúng là *biến tham chiếu kiểu lớp cha*) và nói 'chỉ truy cập thành phần bị nạp đè' (thực tế truy cập được mọi thành phần hợp lệ khai báo ở lớp cha, kể cả hàm không bị ghi đè).",
      fix: "Câu 23 nắm chuẩn **JLS §8.2 là B** (lưu ý nếu giảng viên trên lớp giải thích theo bộ nhớ chọn C). Câu 22 chọn **D** theo ý đề, nhưng hiểu đúng cơ chế: biến tham chiếu cha gọi được mọi hàm của lớp cha (hàm bị ghi đè sẽ liên kết động tới lớp con)."
    },
    {
      id: 11,
      source: "PDF 2 · Câu 32 & Code `LTVPython` (Trang 13)",
      severity: "trap",
      title: "`sc.nextFloat()` gán vào `double` vẫn compile & lỗi logic copy constructor `LTVPython`",
      issue: "Câu 32: thuộc tính `heSoLuong` kiểu `double`. Ý **A** (`sc.nextDouble()`) là đúng chuẩn, nhưng ý **B** (`sc.nextFloat()`) thực chất vẫn biên dịch không lỗi nhờ ép kiểu mở rộng ngầm `float -> double` (chỉ giảm độ chính xác). Đồng thời, trong code mẫu `LTVPython` (tr.13), copy constructor viết `this.soNamKN = 0;` thay vì `this.soNamKN = ltvpy.soNamKN;` nên không hề sao chép số năm kinh nghiệm.",
      fix: "Câu 32 chọn **A** (`sc.nextDouble()`). Khi tự cài copy constructor trong đề thi thực hành, luôn kiểm tra từng dòng xem đã sao chép đủ thuộc tính từ tham số truyền vào hay chưa."
    },
    {
      id: 12,
      source: "PDF 2 · Code `CongTyWeb.nhap()` (Trang 15) & Câu 45, 49",
      severity: "error",
      title: "Bug `NullPointerException` chắc chắn crash khi nhập `0` để thoát trong `CongTyWeb.nhap()`",
      issue: "Trong vòng `do-while` của `CongTyWeb.nhap()`, dòng `this.ltv[this.soLuong++].nhap();` bị đặt **ngoài** 2 lệnh `if (luaChon == 1)` và `if (luaChon == 2)`. Khi người dùng nhập `0` để thoát sau 10 lập trình viên, `this.ltv[10]` bằng `null` → `soLuong` bị tăng nhầm thành `11` ngay trước khi chương trình crash với `NullPointerException`! Lỗ hổng tương tự xuất hiện ở Câu 49D nếu truyền `ngonNgu` khác `\"Java\"`/`\"Python\"`.",
      fix: "Trắc nghiệm Câu 45 chọn **B (10)** theo giả thiết đề bài, Câu 49 chọn **D** (`this.soLuong < 20`). Khi viết code thật luôn đặt `.nhap()` và `soLuong++` bên trong nhánh `if`/`else if` và kiểm tra `this.soLuong < this.ltv.length`."
    },
    {
      id: 13,
      source: "PDF 2 · Câu 47 & Câu 34",
      severity: "error",
      title: "Lỗi ngữ cảnh `ctw.ltv[2].hoTen;` (`private` + thiếu `return`) & biểu thức đứng trơ",
      issue: "Câu 47 hỏi lệnh dùng *trong lớp `CongTyWeb`* nhưng cả 4 lựa chọn đều viết `ctw.ltv[...]` (tên biến của hàm `main`); nếu đặt ở `main` thì `ctw.ltv` là `private` nên lỗi biên dịch, còn nếu đặt trong `CongTyWeb` thì không có biến `ctw` và thiếu `return`. Tương tự Câu 34C (`ltv1.ngonNgu == ltv.ngonNgu;`) là biểu thức boolean, không phải câu lệnh độc lập hợp lệ trong Java.",
      fix: "Câu 47 chọn **A** (phần tử thứ 3 có chỉ số `2`, `LapTrinhVien` không có `layHoTen()`, `hoTen` phạm vi default cùng `goi1`); viết chuẩn trong `CongTyWeb` phải là `return this.ltv[2].hoTen;`. Câu 34 chọn **C**."
    },
    {
      id: 14,
      source: "PDF 2 · Câu 48",
      severity: "error",
      title: "Cả 4 phương án Copy Constructor `CongTyWeb` đều lỗi biên dịch + Object Slicing",
      issue: "Không có đáp án nào ở Câu 48 biên dịch được: **A** gọi đệ quy vô hạn `this(ctw);` và gán cứng `soLuong = 20`; **B** dư ngoặc `ctw.soLuong()` (gọi biến như hàm!); **C** sai cú pháp `this.CongTyWeb();`; **D** sai hoa/thường `soluong` và ném `NullPointerException` do quên cấp phát mảng `this.ltv`. Ngoài ra cả 4 phương án đều dùng `new LapTrinhVien(ctw.ltv[i])` làm mất tính đa hình (*object slicing*) của `LTVJava` và `LTVPython`.",
      fix: "Đáp án dự kiến của tác giả là **B** (sửa typo `ctw.soLuong()` thành `ctw.soLuong`). Bản cài đặt chuẩn Java phải dùng `instanceof` để gọi đúng `new LTVJava(...)` hoặc `new LTVPython(...)`."
    }
  ],

  // =========================================================================
  // 4. 3 NGUỒN TÀI LIỆU GỐC CT176
  // =========================================================================
  sources: [
    {
      id: "pdf1",
      title: "Bài Tập Lý Thuyết Lập Trình Hướng Đối Tượng (CT176 — ĐH Cần Thơ)",
      badge: "PDF 1 · 5 trang · 29 câu MCQ",
      detail: "Bộ 29 câu hỏi trắc nghiệm lý thuyết xoay quanh 3 lớp cùng package (`CBCC`, `CBGD extends CBCC`, `GiangDay` chứa `CBGD`) và lớp mở rộng nhiều cấp `GiangVienHD`. Trọng tâm vào cú pháp phương thức, 4 mức phạm vi truy xuất, constructor/copy constructor, kế thừa `super`, ghi đè, upcasting/downcasting và `ClassCastException`. Đã kiểm chứng toàn bộ 29/29 câu và đính chính các lỗi kỹ thuật (Câu 2d, Câu 12 thiếu `public`, Câu 24 khoanh tay nhầm)."
    },
    {
      id: "pdf2",
      title: "Đề Cương Ôn Tập OOP Với Java (CT176 — ĐH Cần Thơ)",
      badge: "PDF 2 · 19 trang · 50 câu MCQ",
      detail: "Gồm Phần 1 (Câu 1–30: lý thuyết Java cơ bản, tính bao gói, kế thừa, nạp chồng/nạp đè, lớp trừu tượng, giao diện, `static`, sao chép cạn/sâu) và Phần 2 (Câu 31–50: đọc hiểu mã nguồn theo chuỗi 4 lớp `LapTrinhVien`, `LTVJava`, `LTVPython`, `CongTyWeb` trong `package goi1`). Đã giải và thẩm định toàn bộ 48 câu thiếu đáp án theo đặc tả JLS, đồng thời gắn cờ toàn bộ lỗi nghiêm trọng (Câu 2, 4, 17, 23, 45, 47, 48)."
    },
    {
      id: "pdf3",
      title: "Tuyển Tập 4 Đề Thi Thực Hành OOP — CT176 (HK1 & HK2 2021–2022)",
      badge: "PDF 3 · 5 trang · 4 đề thi phòng máy",
      detail: "4 đề thi thực hành chính thức Khoa CNTT&TT — ĐH Cần Thơ (TS. Phan Thượng Cang ra đề, 40–50 phút, cấu trúc 5.0đ Phần A + 5.0đ Phần B): Đề 01 (`BNhan`/`BNCovid` — kế thừa, lọc F1 & hết 14 ngày cách ly), Đề 02 (`QuocGia`/`QuocGiaPT` — kế thừa, GDP trung bình theo châu lục), Đề 03 (`BDoc`/`TheMuon` — kết tập `has-a`, số ngày mượn > 36 & max) và Đề 4 (`HHoa`/`TPham` — kế thừa, constructor có đối số, xóa thực phẩm hết hạn)."
    }
  ]
};
