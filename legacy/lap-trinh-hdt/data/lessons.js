// Trọn bộ 12 Bài học Giáo trình Tự học CT176 — Lập trình Hướng Đối tượng (Java, ĐH Cần Thơ)
// Biên soạn bám sát 100% chương trình CT176: 29 câu BT Lý thuyết (CBCC/CBGD/GiangDay),
// 50 câu Đề cương ôn tập (package goi1: LapTrinhVien/CongTyWeb) & 4 Đề thi thực hành (TS. Phan Thượng Cang).

window.OOP_LESSONS = [
  // =========================================================================
  // CHƯƠNG 1 — CƠ BẢN JAVA, PHƯƠNG THỨC & KIỂU DỮ LIỆU
  // =========================================================================
  {
    id: "l-01",
    chapter: 1,
    code: "1.1",
    title: "Kiểu dữ liệu nguyên thủy, Khai báo biến & Ép kiểu trong Java",
    readMin: 7,
    summary: "Nắm chắc 8 kiểu primitive, phân biệt biến nguyên thủy với wrapper/tham chiếu, quy tắc khai báo mảng và toàn bộ luật ép kiểu ngầm định – tường minh theo JLS.",
    diagram: null,
    sections: [
      {
        heading: "1. 8 kiểu dữ liệu nguyên thủy (Primitive Types)",
        blocks: [
          {
            type: "p",
            text: "Trong Java, mọi kiểu dữ liệu được chia làm hai nhóm rạch ròi: **kiểu nguyên thủy (primitive)** lưu trực tiếp giá trị trong ô nhớ biến (trên vùng nhớ Stack), và **kiểu tham chiếu (reference)** lưu địa chỉ trỏ tới đối tượng nằm trên vùng nhớ Heap. Java có đúng **8 kiểu nguyên thủy** cố định kích thước trên mọi hệ điều hành."
          },
          {
            type: "table",
            caption: "Bảng 8 kiểu dữ liệu nguyên thủy trong Java (JLS §4.2)",
            headers: ["Nhóm", "Kiểu dữ liệu", "Kích thước", "Giá trị mặc định (thuộc tính)", "Ví dụ & Ghi chú đi thi CT176"],
            rows: [
              ["Số nguyên", "`byte`", "1 byte (8-bit)", "`0`", "Miền `-128 .. 127`. Dùng cho `soNamKN` trong `LTVJava`, `LTVPython`."],
              ["Số nguyên", "`short`", "2 byte (16-bit)", "`0`", "Miền `-32,768 .. 32,767`."],
              ["Số nguyên", "`int`", "4 byte (32-bit)", "`0`", "Kiểu nguyên mặc định. Dùng cho `namsinh`, `hocky`, `msbd`, `slg`."],
              ["Số nguyên", "`long`", "8 byte (64-bit)", "`0L`", "Hằng số lớn cần hậu tố `L` (ví dụ `10000000000L`)."],
              ["Số thực", "`float`", "4 byte (32-bit)", "`0.0f`", "Hằng số thực **phải có hậu tố `f`** (`1.92f`, `2.15f`). Dùng cho `hesoluong`, `cnang`, `GDP`, `dgia`."],
              ["Số thực", "`double`", "8 byte (64-bit)", "`0.0d`", "Kiểu số thực mặc định (`3.14` là `double`). Dùng cho `heSoLuong` trong `LapTrinhVien`."],
              ["Ký tự", "`char`", "2 byte (UTF-16)", "`'\\u0000'`", "Không dấu (`0 .. 65535`), đặt trong nháy đơn `'A'`, `'0'`, `'P'`. Dùng cho `loai`, `chluc`, `dd`."],
              ["Luận lý", "`boolean`", "1 bit (JVM quản lý)", "`false`", "Chỉ nhận đúng 2 giá trị `true` hoặc `false` (KHÔNG dùng `0`/`1` như C/C++). Dùng cho `gtinh`, `VIP`."]
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "Bẫy thi CT176 — `String` KHÔNG phải kiểu nguyên thủy!",
            text: "Câu 1 Đề cương hỏi trực tiếp: *\"Trong Java có mấy kiểu nguyên thủy?\"* — đáp án là **8**, tuyệt đối không đếm `String` vào! `String` là một **lớp tham chiếu** (`java.lang.String`), có tên viết hoa chữ `S`, có thể gán `null` và sở hữu các phương thức như `.equals()`, `.length()`, `.trim()`. Ngoài ra, khi gán hằng số thực cho biến `float` như `hesoluong = 2.15f;`, nếu thiếu chữ `f` trình biên dịch sẽ báo lỗi vì `2.15` mặc định là `double`."
          }
        ]
      },
      {
        heading: "2. Khai báo biến, Mảng, Lớp Wrapper & Quy tắc đặt tên",
        blocks: [
          {
            type: "p",
            text: "Mỗi biến trong Java phải được khai báo tường minh kiểu dữ liệu trước khi sử dụng. Nếu là **thuộc tính của lớp**, Java tự gán giá trị mặc định (`0`, `false`, `null`); nhưng nếu là **biến cục bộ trong hàm**, bạn **bắt buộc phải khởi tạo** trước khi đọc giá trị nếu không sẽ lỗi biên dịch (`variable might not have been initialized` — gặp ở Câu 43B Đề cương)."
          },
          {
            type: "ul",
            items: [
              "**Quy tắc định danh (Identifier):** Bắt đầu bằng chữ cái, `_` hoặc `$`; phân biệt chữ HOA và chữ thường (`soLuong` khác hoàn toàn `soluong`, `CBCC` khác `cbcc`); **không được trùng từ khóa Java** (`int`, `class`, `abstract`, `static`, `void`... — bẫy Câu 14B `abstract class int{}`).",
              "**Hằng số `final`:** Khai báo `final int MAX = 20;` hoặc `public final static String chuyenNganh = \"Back-end\";` chỉ cho phép gán giá trị **đúng một lần**; mọi lệnh gán lại sau đó đều báo lỗi biên dịch.",
              "**Khai báo mảng trong Java:** Mảng là đối tượng tham chiếu nên kích thước **không đặt trong `[]` ở vế trái** (khác C/C++), và phải cấp phát bằng ngoặc vuông `new int[5]` chứ không phải ngoặc tròn `new int(5)`.",
              "**Kiểu nguyên thủy vs Lớp Wrapper:** Mỗi kiểu nguyên thủy đều có lớp bao đóng (wrapper) tương ứng nằm sẵn trong gói `java.lang` (tự động import): `int ↔ Integer`, `double ↔ Double`, `char ↔ Character`, `boolean ↔ Boolean`. Kiểu wrapper là kiểu tham chiếu nên nhận được `null` và dùng được trong `ArrayList<Integer>`."
            ]
          },
          {
            type: "code",
            filename: "DemoKhaiBao.java",
            code: [
              "public class DemoKhaiBao {",
              "    public static void main(String[] args) {",
              "        // 1. Khai báo nguyên thủy hợp lệ",
              "        float heSoLuong = 2.15f;      // Có hậu tố f",
              "        char loaiNhiem = '1';         // Nháy đơn cho char",
              "        final int NGAY_CACH_LY = 14;  // Hằng số không đổi",
              "",
              "        // 2. Kiểu tham chiếu & Wrapper (đều hợp lệ trong Java)",
              "        String s = null;              // Đúng: String là kiểu tham chiếu",
              "        Integer x = null;             // Đúng: java.lang.Integer là lớp wrapper",
              "        int[] a = new int[5];         // Đúng: cấp phát mảng 5 phần tử int",
              "",
              "        // 3. Các lỗi cú pháp C/C++ thường bị gài trong đề thi:",
              "        // int b[5];                  // SAI: không ghi kích thước ở vế trái",
              "        // int[] c = new int(3);      // SAI: phải dùng ngoặc vuông new int[3]",
              "        // float f = 2.15;            // SAI: 2.15 là double, thiếu hậu tố f",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "errata",
            title: "Errata Đề cương Câu 2 — `Integer X;` và `String s = null;` đều hợp lệ!",
            text: "Trong Đề cương CT176 Câu 2 (*\"Khai báo nào dưới đây là đúng?\"*), bốn phương án là `A. int a[5];`, `B. Integer X;`, `C. String s = null;`, `D. int[] a = new int(3);`. Theo trình biên dịch `javac` chuẩn, **cả B và C đều biên dịch hoàn toàn không lỗi** vì `java.lang.Integer` là lớp wrapper có sẵn và `X` là tên biến hợp lệ (chỉ lệch quy ước chữ thường). Nhiều khả năng tác giả nhầm `Integer` không phải kiểu chuẩn nên chọn **C** làm đáp án; nắm rõ điều này giúp bạn xử lý đúng cả lúc làm đề trắc nghiệm lẫn khi viết code thực tế."
          }
        ]
      },
      {
        heading: "3. Ép kiểu ngầm định (Widening) vs Ép kiểu tường minh (Narrowing)",
        blocks: [
          {
            type: "p",
            text: "Khi chuyển đổi giữa các kiểu số, Java tuân theo quy tắc an toàn dữ liệu rất chặt chẽ: chuyển từ **kiểu nhỏ sang kiểu lớn hơn** (không mất độ lớn phạm vi) diễn ra tự động (**Widening / ép kiểu ngầm định**); ngược lại, chuyển từ **kiểu lớn về kiểu nhỏ hơn** có nguy cơ cắt bớt bit nên bắt buộc phải viết dấu ngoặc tròn `(kieuDich)` (**Narrowing / ép kiểu tường minh**)."
          },
          {
            type: "p",
            text: "**Chuỗi mở rộng tự động (Widening):** `byte → short → int → long → float → double` (và riêng ký tự: `char → int → long → float → double`). Lưu ý `byte`/`short` KHÔNG tự chuyển sang `char` và ngược lại vì `char` không dấu còn `byte`/`short` có dấu."
          },
          {
            type: "code",
            filename: "DemoEpKieu.java",
            code: [
              "public class DemoEpKieu {",
              "    // Câu 1d BT Lý thuyết — ĐÚNG: ép tường minh long -> int rồi cộng int",
              "    int ham4(long z) {",
              "        return ((int) z + 1000);",
              "    }",
              "",
              "    // Câu 3D Đề cương — ĐÚNG: ép tường minh char -> byte, rồi widening byte -> int",
              "    int giaTriSo(char c) {",
              "        return (byte) c;",
              "    }",
              "",
              "    // Câu 2c BT Lý thuyết — ĐÚNG (JLS §5.2): hằng số int 1 nằm trong [0..65535]",
              "    // nên được thu hẹp ngầm định sang char (tương tự: byte b = 3; ở Câu 37)",
              "    char ham7() {",
              "        return 1;",
              "    }",
              "",
              "    // CÁC LỖI ÉP KIỂU KINH ĐIỂN TRONG ĐỀ CT176:",
              "    // int sai1(char c) { return (long) c; }  // SAI (Câu 3B): long -> int mất dữ liệu",
              "    // int sai2(int x)  { return double(x); } // SAI (Câu 3C): cú pháp C++, phải là (double) x",
              "    // int sai3(double d) { return d + 1; }   // SAI (Câu 35C): double + 1 là double",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "note",
            title: "Lưu ý Câu 32 Đề cương — `sc.nextFloat()` gán cho `double` vẫn biên dịch!",
            text: "Trong lớp `LapTrinhVien`, thuộc tính `heSoLuong` có kiểu `double`. Dùng `this.heSoLuong = sc.nextDouble();` (phương án A) là **chuẩn nhất** vì giữ đủ độ chính xác 64-bit. Tuy nhiên, viết `this.heSoLuong = sc.nextFloat();` (phương án B) **vẫn biên dịch không lỗi** nhờ quy tắc widening `float → double` — chỉ bị mất độ chính xác xuống 32-bit. Đi thi luôn chọn kiểu đọc khớp chính xác với kiểu thuộc tính!"
          }
        ]
      },
      {
        heading: "4. Một vài quy tắc toán tử dễ nhầm khi đọc code Java",
        blocks: [
          {
            type: "ul",
            items: [
              "**Toán tử `++` / `--` dùng được cho cả số thực `float`, `double`:** Lệnh `this.heSoLuong++;` trong `LapTrinhVien` (Câu 35B Đề cương) hoàn toàn hợp lệ và tăng giá trị `double` lên thêm `1.0`.",
              "**Biểu thức không phải câu lệnh (Statement):** Trong Java, viết rời rạc `hesoluong + n;` (Câu 6d BT Lý thuyết) hay `ltv1.ngonNgu == ltv.ngonNgu;` (Câu 34C Đề cương) đứng một mình không phải câu lệnh hợp lệ — phải gán (`hesoluong += h;`) hoặc đặt trong `if (...)` / `System.out.println(...)`.",
              "**So sánh nội dung chuỗi dùng `.equals()`, KHÔNG dùng `==`:** Toán tử `==` trên `String` chỉ so sánh **địa chỉ ô nhớ**, còn `ngonNgu.equals(\"Java\")` mới so sánh nội dung ký tự. Để tránh `NullPointerException` khi `ngonNgu` có thể `null`, mẹo hay là đảo hằng số lên trước: `\"Java\".equals(ngonNgu)`."
            ]
          }
        ]
      }
    ],
    keyTakeaways: [
      "Java có đúng **8 kiểu nguyên thủy** (`byte, short, int, long, float, double, char, boolean`); `String` và `Integer` là **kiểu tham chiếu**.",
      "Hằng số thực mặc định là `double` (cần hậu tố `f` cho `float`); hằng số `int` trong miền hợp lệ (`char c = 1;`, `byte b = 3;`) được thu hẹp ngầm định theo JLS §5.2.",
      "Ép kiểu mở rộng (`byte → ... → double`) tự động; ép kiểu thu hẹp (`long → int`, `double → int`, `char → byte`) bắt buộc viết `(kieuDich)` — không dùng cú pháp C++ `double(x)`.",
      "Khai báo mảng chuẩn Java là `int[] a = new int[5];` (không đặt kích thước ở vế trái, không dùng ngoặc tròn `new int(5)`)."
    ],
    practiceChapter: 1
  },

  {
    id: "l-02",
    chapter: 1,
    code: "1.2",
    title: "Định nghĩa phương thức, Truyền tham số & Xử lý nhập xuất Scanner",
    readMin: 8,
    summary: "Nắm vững cú pháp phương thức Java, giải mã bản chất pass-by-value & String bất biến, cùng kỹ thuật vàng chống trôi lệnh Scanner.nextLine() cho bài thi thực hành.",
    diagram: null,
    sections: [
      {
        heading: "1. Cú pháp phương thức & 4 lỗi biên dịch kinh điển trong đề CT176",
        blocks: [
          {
            type: "p",
            text: "Một phương thức (hàm thành viên) trong Java có cấu trúc: `[phạm_vi] [static/final] <kiểu_trả_về> <tên_hàm>(<danh_sách_tham_số>) { ... }`. Khác với hàm xây dựng (constructor), **mọi phương thức bình thường đều BẮT BUỘC phải có kiểu trả về** — nếu không trả về giá trị thì ghi từ khóa `void`."
          },
          {
            type: "table",
            caption: "4 bẫy cú pháp phương thức xuất hiện dày đặc trong đề trắc nghiệm CT176",
            headers: ["Loại lỗi", "Ví dụ sai trong đề thi", "Vì sao trình biên dịch báo lỗi?", "Cách sửa đúng"],
            rows: [
              ["`void` lại `return` giá trị", "`void Ham1(int x) { ... return x; }` (Câu 1a–c, 19c BT Lý thuyết)", "Kiểu `void` cấm trả về bất kỳ biểu thức nào (chỉ được viết `return;` trơ để thoát sớm).", "Đổi `void` thành `int` hoặc bỏ giá trị sau `return`."],
              ["Thiếu kiểu trả về", "`static Ham6(String str) { return \"CNTT\"; }` (Câu 2b BT Lý thuyết, 33C Đề cương)", "Chỉ constructor mới không có kiểu trả về; hàm thường thiếu kiểu trả về bị lỗi cú pháp.", "Thêm kiểu trả về trước tên hàm: `static String Ham6(...)`."],
              ["Nối chuỗi / in hàm `void`", "`System.out.print(\"TT: \" + nchuy.in());` (Câu 4b BT, 31D, 33B, 38C Đề cương)", "Hàm `in()` trả về `void` nên không có giá trị nào để cộng `+` hay truyền cho `print()`.", "Tách thành 2 câu lệnh: `System.out.print(\"TT: \"); nchuy.in();`."],
              ["Gọi sai ngữ cảnh / thiếu `()`", "`CBCC.in();`, `layHoTen { ... }`, `nchuy.namsinh()` (Câu 4a, 15a BT; 34B, 35D Đề cương)", "Hàm non-static phải gọi qua đối tượng; định nghĩa/gọi hàm bắt buộc có `()`; thuộc tính không có `()`.", "Gọi `nchuy.in();`, khai báo `String layHoTen()`, truy cập thuộc tính `nchuy.namsinh`."]
            ]
          },
          {
            type: "callout",
            kind: "errata",
            title: "Errata BT Lý thuyết Câu 2d — Cẩn thận dấu chấm phẩy `;` trong đề gốc!",
            text: "Ở Câu 2 BT Lý thuyết (*\"Hàm nào SAI?\"*), đáp án sai chắc chắn là **2b** (`static Ham6(String str)` thiếu kiểu trả về). Tuy nhiên ở bản in gốc, phương án **2d** bị gõ thành `void Ham8() { int x=100; y = 100; }` (dùng `;` thay vì dấu phẩy `,`). Nếu lớp chứa `Ham8()` không khai báo trước thuộc tính `y`, thì 2d cũng báo lỗi `cannot find symbol: variable y`! Đây là lỗi đánh máy điển hình trong bản in đề cũ."
          }
        ]
      },
      {
        heading: "2. Truyền tham số (Pass-by-Value) & Tính bất biến của `String`",
        blocks: [
          {
            type: "p",
            text: "Một trong những khái niệm dễ gây tranh cãi nhất trong Java là cơ chế truyền tham số. Theo đặc tả ngôn ngữ Java (JLS), **Java LUÔN truyền tham trị (pass-by-value)** cho mọi kiểu dữ liệu:"
          },
          {
            type: "ul",
            items: [
              "**Với kiểu nguyên thủy (`int`, `float`, `boolean`...):** Java sao chép trực tiếp **giá trị số** vào tham số hình thức. Mọi thay đổi trên tham số bên trong hàm hoàn toàn không ảnh hưởng đến biến ở phía gọi.",
              "**Với kiểu tham chiếu đối tượng (`CBCC`, `BNhan`, mảng...):** Java sao chép **giá trị của địa chỉ tham chiếu** vào tham số hình thức. Lúc này cả biến ngoài lẫn tham số trong hàm cùng trỏ vào **một đối tượng chung trên Heap**: nếu bên trong hàm bạn **sửa thuộc tính** của đối tượng (`c.hesoluong = 3.0f;`), bên ngoài sẽ thấy thay đổi; nhưng nếu bạn **gán lại tham chiếu** sang đối tượng mới (`c = new CBCC();`), biến bên ngoài vẫn trỏ chỗ cũ!",
              "**Đặc biệt với `String`:** Lớp `String` là **bất biến (immutable)** — không thể thay đổi nội dung bên trong một chuỗi đã tạo. Lệnh `s2 = \"abc\";` chỉ làm biến tham số cục bộ `s2` trỏ sang vùng nhớ chuỗi mới, không hề đụng vào chuỗi `\"xyz\"` ban đầu."
            ]
          },
          {
            type: "code",
            filename: "DemoPassByValue.java",
            code: [
              "public class DemoPassByValue {",
              "    // 1. Câu 10 BT Lý thuyết: Java KHÔNG có toán tử & như C++",
              "    // void ganNamSinh(int &n) {}   // LỖI BIÊN DỊCH trong Java!",
              "    // void gan(CBCC c) { ... }     // Giáo trình CT176 quy ước gọi là \"truyền tham chiếu\"",
              "",
              "    // 2. Câu 4 Đề cương ôn tập:",
              "    static String s2 = \"xyz\", s1 = \"\";",
              "",
              "    static void saoChep(String s1, String s2) {",
              "        // Tham số s1, s2 che khuất (shadow) biến ngoài!",
              "        s1 = s2;        // Tham số cục bộ s1 -> \"xyz\"",
              "        s2 = \"abc\";     // Tham số cục bộ s2 -> \"abc\" (String bất biến, s1 vẫn \"xyz\")",
              "        // Cuối hàm: tham số cục bộ có s1 = \"xyz\", s2 = \"abc\"",
              "    }",
              "",
              "    public static void main(String[] args) {",
              "        saoChep(s1, s2);",
              "        // Biến ngoài KHÔNG HỀ THAY ĐỔI: s1 vẫn là \"\", s2 vẫn là \"xyz\"!",
              "        System.out.println(\"Ngoai ham: s1=\" + s1 + \", s2=\" + s2);",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "errata",
            title: "Phân tích thẳng 2 câu dễ mất điểm: Câu 4 Đề cương & Câu 10 BT Lý thuyết",
            text: "**(1) Câu 4 Đề cương:** Hàm khai báo `void saoChep(String s1, String s2)` không trả về giá trị nào, và sau khi gọi hàm hai biến ngoài vẫn giữ nguyên `s1 = \"\", s2 = \"xyz\"` (không nằm trong A–D!). Đáp án dự kiến **C (`s1 = \"xyz\", s2 = \"abc\"`)** chỉ đúng nếu hiểu là giá trị của **hai tham số cục bộ ở cuối thân hàm**. **(2) Câu 10 BT Lý thuyết:** Dù theo JLS Java luôn pass-by-value, giáo trình CT176 gọi tham số kiểu đối tượng (`void gan(CBCC c)`) là \"truyền tham chiếu\" để phân biệt với tham số nguyên thủy (`float f`, `int n`), còn `int &n` là cú pháp C++ sai hoàn toàn trong Java."
          }
        ]
      },
      {
        heading: "3. Nhập xuất với `Scanner` & Kỹ thuật vàng chống trôi lệnh `nextLine()`",
        blocks: [
          {
            type: "p",
            text: "Trong cả 4 đề thi thực hành CT176 (TS. Phan Thượng Cang), bạn đều phải viết phương thức `nhap()` đọc từ bàn phím bằng `java.util.Scanner`. Khởi tạo chuẩn là `Scanner sc = new Scanner(System.in);` — nhớ kỹ là **`System.in`** (luồng nhập chuẩn), tránh bẫy `System.int` (Câu 3A) và `System.out` (Câu 32D Đề cương)!"
          },
          {
            type: "p",
            text: "**Tại sao hay bị \"trôi lệnh\" (nhảy cóc không cho nhập chuỗi)?** Khi người dùng gõ `2003` rồi bấm `Enter`, bộ đệm bàn phím nhận `2003\\n`. Các hàm `sc.nextInt()`, `sc.nextFloat()`, `sc.nextDouble()`, `sc.nextBoolean()` chỉ lấy phần số/logic và **bỏ sót ký tự xuống dòng `\\n`** trong bộ đệm. Lệnh `sc.nextLine()` gọi ngay sau đó lập tức gặp `\\n` và trả về chuỗi rỗng `\"\"` mà không dừng chờ bạn gõ!"
          },
          {
            type: "code",
            filename: "DemoScannerChuan.java",
            code: [
              "import java.util.Scanner;",
              "",
              "public class DemoScannerChuan {",
              "    public static void main(String[] args) {",
              "        Scanner sc = new Scanner(System.in);",
              "",
              "        // CÁCH 1: Xả bộ đệm bằng sc.nextLine() ngay sau khi đọc số / boolean",
              "        System.out.print(\"Nhap nam sinh: \");",
              "        int nsinh = sc.nextInt();",
              "        sc.nextLine(); // <-- BẮT BUỘC: nuốt ký tự '\\n' còn sót!",
              "",
              "        System.out.print(\"Nhap ho ten: \");",
              "        String hten = sc.nextLine();",
              "",
              "        // CÁCH 2 (KHUYÊN DÙNG KHI THI THỰC HÀNH): Đọc cả dòng rồi parse",
              "        // Hoàn toàn miễn nhiễm trôi lệnh, kể cả khi lớp con gọi super.nhap()!",
              "        System.out.print(\"Nhap can nang (kg): \");",
              "        float cnang = Float.parseFloat(sc.nextLine().trim());",
              "",
              "        System.out.print(\"Gioi tinh (true/false): \");",
              "        boolean gtinh = Boolean.parseBoolean(sc.nextLine().trim());",
              "",
              "        // Đọc đúng 1 ký tự char (dùng cho loai F0/F1, chluc A/W/M/U/P, dd A..E)",
              "        System.out.print(\"Nhap phan loai (0/1/2): \");",
              "        char loai = sc.nextLine().trim().charAt(0);",
              "",
              "        System.out.printf(\"%s | %d | %.1fkg | %b | F%c%n\", hten, nsinh, cnang, gtinh, loai);",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "tip",
            title: "Mẹo phòng thi CT176 — TUYỆT ĐỐI KHÔNG gọi `sc.close()` trong hàm `nhap()`!",
            text: "Nếu bạn tạo `Scanner sc = new Scanner(System.in);` bên trong `nhap()` rồi gọi `sc.close();` ở cuối hàm, Java sẽ **đóng luôn luồng `System.in` của toàn bộ chương trình**. Khi vòng lặp `for` nhập đối tượng thứ 2 gọi lại `nhap()`, chương trình lập tức văng lỗi `NoSuchElementException`! Chỉ tạo `Scanner` để đọc, không gọi `sc.close()` trên `System.in` bên trong các hàm nhập thành phần."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Phương thức `void` cấm `return <giá_trị>`, không thể nối chuỗi `+` hay truyền vào `System.out.print(...)`; mọi phương thức thường đều phải có kiểu trả về.",
      "Java **luôn truyền tham trị (pass-by-value)** (sao chép giá trị đối với primitive, sao chép địa chỉ tham chiếu đối với đối tượng) và `String` là **bất biến (immutable)**.",
      "Luôn khởi tạo `new Scanner(System.in)` (nhớ `import java.util.Scanner;`), tuyệt đối tránh lỗi `System.int` hay `System.out`.",
      "Chống trôi lệnh tuyệt đối khi thi thực hành bằng `Integer.parseInt(sc.nextLine().trim())` / `Float.parseFloat(...)` hoặc thêm `sc.nextLine()` sau `nextInt()`/`nextFloat()`, và **không đóng `sc.close()`** trong `nhap()`."
    ],
    practiceChapter: 1
  },

  // =========================================================================
  // CHƯƠNG 2 — LỚP, ĐỐI TƯỢNG, ĐÓNG GÓI & PHẠM VI TRUY XUẤT
  // =========================================================================
  {
    id: "l-03",
    chapter: 2,
    code: "2.1",
    title: "Tư duy Hướng đối tượng, Lớp, Đối tượng & Tính Đóng gói (Encapsulation)",
    readMin: 7,
    summary: "Hiểu rõ 4 trụ cột OOP, 2 khía cạnh của tính đóng gói (gom nhóm & che giấu thông tin), cách khai báo lớp, cấp phát đối tượng bằng new và vai trò từ khóa this.",
    diagram: null,
    sections: [
      {
        heading: "1. Lớp (Class), Đối tượng (Object) & 4 trụ cột của OOP",
        blocks: [
          {
            type: "p",
            text: "Trong lập trình thủ tục (như ngôn ngữ C), dữ liệu (biến/struct) và hàm xử lý tồn tại tách rời nhau. Lập trình hướng đối tượng (OOP) đưa chương trình về gần thế giới thực hơn bằng cách mô hình hóa mọi thực thể thành **đối tượng** mang cả **trạng thái (thuộc tính)** lẫn **hành vi (phương thức)**."
          },
          {
            type: "ul",
            items: [
              "**Lớp (Class):** Là bản thiết kế (khuôn mẫu) mô tả cấu trúc chung — chưa chiếm bộ nhớ cho dữ liệu đối tượng. Ví dụ: lớp `BNhan`, lớp `CBCC`, lớp `QuocGia`.",
              "**Đối tượng (Object / Instance):** Là một thực thể cụ thể được tạo ra từ lớp bằng từ khóa `new`, có vùng nhớ riêng trên Heap. Ví dụ: `bn1` (Nguyễn Văn A) và `bn2` (Trần Thị B) đều thuộc lớp `BNhan` nhưng mang dữ liệu độc lập."
            ]
          },
          {
            type: "table",
            caption: "4 tính chất nền tảng của Lập trình hướng đối tượng (OOP) trong CT176",
            headers: ["Tính chất", "Tên tiếng Anh", "Bản chất cốt lõi", "Ví dụ chuẩn trong CT176"],
            rows: [
              ["**Đóng gói**", "Encapsulation", "Gom thuộc tính + phương thức vào lớp và che giấu dữ liệu qua phạm vi truy xuất.", "Thuộc tính `private` trong `BNhan`, truy cập qua `nhap()`, `in()`, getter."],
              ["**Kế thừa**", "Inheritance", "Lớp con thừa hưởng và mở rộng/đặc trưng hóa từ lớp cha bằng `extends`.", "`CBGD extends CBCC`, `BNCovid extends BNhan`, `LTVJava extends LapTrinhVien`."],
              ["**Đa hình**", "Polymorphism", "Cùng một lời gọi nhưng hành vi khác nhau tùy tham số (nạp chồng) hoặc kiểu thực tế lúc chạy (ghi đè).", "`CBCC cb = new CBGD(); cb.in();` gọi `CBGD.in()` (Câu 26, 27 BT)."],
              ["**Trừu tượng**", "Abstraction", "Ẩn chi tiết cài đặt, chỉ lộ bản hợp đồng chức năng chung qua `abstract class` và `interface`.", "`public abstract class A`, `interface Serializable` (Câu 13–18 Đề cương)."]
            ]
          }
        ]
      },
      {
        heading: "2. Hai khía cạnh của Tính Đóng gói (Encapsulation)",
        blocks: [
          {
            type: "p",
            text: "Trong đề cương ôn tập CT176 (Câu 10 & Câu 11), sinh viên thường hay chỉ nhớ một nửa khái niệm đóng gói. Hãy nhớ chắc: **Tính bao gói (đóng gói) trong Java thể hiện ở đúng 2 mặt**:"
          },
          {
            type: "ul",
            items: [
              "**Mặt 1 — Gom nhóm (Bundling):** Các thuộc tính (dữ liệu) và phương thức (hành vi thao tác lên dữ liệu đó) được gom chung vào trong một lớp hoặc đối tượng, thay vì nằm rời rạc khắp chương trình.",
              "**Mặt 2 — Che giấu thông tin / Phạm vi truy cập (Information Hiding):** Kiểm soát quyền nhìn thấy và chỉnh sửa dữ liệu bằng các từ khóa phạm vi truy xuất (`private`, default, `protected`, `public`). Trong thực hành chuẩn, mọi thuộc tính nên để `private` và chỉ cung cấp các phương thức `public` (getter/setter, `nhap()`, `in()`) để bảo vệ tính hợp lệ dữ liệu."
            ]
          },
          {
            type: "code",
            filename: "BNhanDemo.java",
            code: [
              "public class BNhanDemo {",
              "    // 1. Che giấu thuộc tính bằng private",
              "    private String hten;",
              "    private int nsinh;",
              "    private float cnang;",
              "",
              "    // 2. Cung cấp giao tiếp public an toàn (Getter / Setter có kiểm tra)",
              "    public String getHten() {",
              "        return this.hten;",
              "    }",
              "",
              "    public void setCnang(float cnang) {",
              "        if (cnang > 0) {           // Bảo vệ dữ liệu không bị âm vô lý",
              "            this.cnang = cnang;    // this.cnang là thuộc tính; cnang là tham số",
              "        }",
              "    }",
              "}"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Khai báo tham chiếu, Cấp phát `new`, Toán tử `.` & Từ khóa `this`",
        blocks: [
          {
            type: "p",
            text: "Để không rơi vào bẫy `NullPointerException` hay chọn nhầm câu khai báo sai (Câu 8 BT Lý thuyết), bạn cần phân biệt rạch ròi 3 dòng lệnh tưởng giống nhau nhưng khác hẳn nhau về bộ nhớ:"
          },
          {
            type: "ul",
            items: [
              "`CBCC x;` — **Chỉ khai báo biến tham chiếu `x`**, hoàn toàn chưa tạo đối tượng nào trên Heap. Nếu gọi `x.in()` ngay sẽ lỗi biên dịch (chưa khởi tạo) hoặc `NullPointerException` (nếu `x = null`).",
              "`CBCC y = new CBCC();` — **Cấp phát đối tượng mới** trên Heap, chạy hàm xây dựng `CBCC()` tương ứng rồi trả địa chỉ về cho `y`. Nếu gọi `new CBCC(10)` khi lớp không có constructor 1 tham số `int` → lỗi biên dịch (Câu 8b BT Lý thuyết).",
              "`CBCC[] m = new CBCC[10];` — **Cấp phát một mảng gồm 10 ô tham chiếu**, mỗi phần tử `m[0]..m[9]` lúc đầu đều bằng `null`! Muốn dùng từng phần tử phải tiếp tục `m[i] = new CBCC();` trong vòng lặp."
            ]
          },
          {
            type: "p",
            text: "**Từ khóa `this`** là tham chiếu ẩn bên trong mỗi phương thức non-static (và constructor), luôn trỏ tới **chính đối tượng hiện đang gọi phương thức đó**. Ta dùng `this.tenThuocTinh` để phân biệt rõ thuộc tính của lớp với tham số trùng tên, và dùng toán tử chấm `.` (`doiTuong.phuongThuc()`) để truy xuất thành phần đối tượng."
          },
          {
            type: "callout",
            kind: "warn",
            title: "Cảnh giác bẫy thị giác toán tử `.` trong CT176!",
            text: "Khi đọc code trắc nghiệm, luôn soi thật kỹ cặp dấu ngoặc `()`: **phương thức bắt buộc có `()`**, còn **thuộc tính tuyệt đối KHÔNG có `()`**. Ví dụ: `nchuy.namsinh()` (Câu 15a BT Lý thuyết) và `ctw.soLuong()` (Câu 48B Đề cương) đều lỗi biên dịch vì `namsinh` và `soLuong` là thuộc tính; ngược lại `(gd.layGiaoVien()).in;` (Câu 20a) và `ltv1.layHeSoLuong` (Câu 34B) lại lỗi vì thiếu `()` sau tên phương thức!"
          }
        ]
      }
    ],
    keyTakeaways: [
      "Tính đóng gói (Encapsulation) thể hiện ở **2 mặt**: gom thuộc tính + phương thức vào lớp/đối tượng VÀ kiểm soát quyền truy xuất qua access modifiers.",
      "`CBCC x;` chỉ tạo biến tham chiếu; `new CBCC()` mới tạo đối tượng trên Heap; `new CBCC[10]` chỉ tạo mảng 10 tham chiếu `null`.",
      "Từ khóa `this` trỏ tới đối tượng hiện hành, dùng để phân biệt thuộc tính với tham số trùng tên (không dùng được trong hàm `static`).",
      "Luôn phân biệt rõ truy cập thuộc tính (`obj.field`) với lời gọi phương thức (`obj.method()`) để tránh các bẫy thị giác kinh điển."
    ],
    practiceChapter: 2
  },

  {
    id: "l-04",
    chapter: 2,
    code: "2.2",
    title: "4 mức Phạm vi truy xuất (Access Modifiers) & Quy tắc Cùng/Khác Package",
    readMin: 8,
    summary: "Thuộc nằm lòng bảng ma trận 4×4 phạm vi truy xuất Java và áp dụng trực tiếp vào hai hệ thống lớn của CT176: CBCC/CBGD/GiangDay và package goi1 (LapTrinhVien).",
    diagram: "uml-cbcc",
    sections: [
      {
        heading: "1. Bảng ma trận 4×4 Phạm vi truy xuất trong Java",
        blocks: [
          {
            type: "p",
            text: "Gần một phần tư số câu hỏi trắc nghiệm CT176 kiểm tra trực tiếp xem một dòng lệnh có truy cập hợp lệ đến thuộc tính/phương thức hay không. Toàn bộ quy tắc của Java gói gọn hoàn hảo trong **bảng ma trận 4×4** dưới đây — kèm ký hiệu UML xuất hiện trong sơ đồ lớp `CBCC / CBGD / GiangDay` ngay đầu bài:"
          },
          {
            type: "table",
            caption: "Ma trận 4 mức phạm vi truy xuất (Access Modifiers) trong Java",
            headers: ["Từ khóa (UML)", "Cùng lớp", "Cùng package (lớp khác)", "Khác package (lớp con)", "Khác package (không kế thừa)"],
            rows: [
              ["`private` (`-`)", "Có", "Không", "Không", "Không"],
              ["*default / không ghi* (`~`)", "Có", "Có", "Không", "Không"],
              ["`protected` (`#`)", "Có", "Có", "Có *(qua kế thừa)*", "Không"],
              ["`public` (`+`)", "Có", "Có", "Có", "Có"]
            ]
          },
          {
            type: "callout",
            kind: "tip",
            title: "Mẹo nhớ 3 giây cho phòng thi CT176",
            text: "Xếp theo độ rộng tăng dần: `private` (chỉ trong nhà mình) → `default` (cả xóm = cùng package) → `protected` (cả xóm + con cháu ở xa) → `public` (mọi nơi). Quy tắc vàng giải nhanh mọi câu hỏi **CÙNG PACKAGE**: nếu hai lớp ở **cùng package**, thì `default`, `protected` và `public` **đều truy xuất được tự do** — chỉ duy nhất **`private`** bị chặn!"
          }
        ]
      },
      {
        heading: "2. Phân tích thực chiến trên Hệ thống `CBCC / CBGD / GiangDay` (Cùng Package)",
        blocks: [
          {
            type: "p",
            text: "Quan sát sơ đồ UML ở đầu bài (bối cảnh cho Câu 3–29 Bài tập Lý thuyết). Đề bài cho biết: **tất cả các lớp `CBCC`, `CBGD`, `GiangDay`, `GiangVienHD` và lớp chứa hàm `main()` đều nằm trong CÙNG PACKAGE**. Hãy kiểm tra từng thuộc tính của `CBCC`:"
          },
          {
            type: "ul",
            items: [
              "`- masocb: String` và `- hoten: String` có mức **`private`** → chỉ truy xuất trực tiếp được **bên trong lớp `CBCC`**. Cả lớp con `CBGD`, lớp cháu `GiangVienHD`, lớp `GiangDay` lẫn hàm `main()` đều **bị chặn**!",
              "`# hesoluong: float` có mức **`protected`** → vì tất cả cùng package, nên **cả `CBGD`, `GiangVienHD`, `GiangDay` lẫn `main()` đều truy xuất được**!",
              "`~ namsinh: int` không ghi modifier (**default / package-private**) → vì cùng package, nên **cả `CBGD`, `GiangVienHD`, `GiangDay` lẫn `main()` đều truy xuất được**!"
            ]
          },
          {
            type: "code",
            filename: "KiemTraTruyXuatCBCC.java",
            code: [
              "// Ngữ cảnh: cùng package với CBCC, CBGD, GiangDay",
              "public class KiemTraTruyXuatCBCC {",
              "    public static void main(String[] args) {",
              "        CBCC nchuy = new CBCC();",
              "        // Câu 3: main() cùng package với CBCC",
              "        // System.out.print(nchuy.masocb);    // SAI (3a): private trong CBCC",
              "        // System.out.print(nchuy.hoten);     // SAI (3c): private trong CBCC",
              "        System.out.print(nchuy.hesoluong);    // ĐÚNG (3b): protected cùng package!",
              "        System.out.print(nchuy.namsinh);      // ĐÚNG (14a): default cùng package!",
              "",
              "        // Câu 20: main() với đối tượng GiangDay",
              "        GiangDay gd = new GiangDay();",
              "        // System.out.print(gd.giaovien.namsinh);         // SAI (20d): giaovien là PRIVATE trong GiangDay!",
              "        System.out.print(gd.layGiaoVien().tienLuong());   // ĐÚNG (20b): đi qua getter public!",
              "    }",
              "}",
              "",
              "// Bên trong lớp GiangDay (cùng package):",
              "// float layHeSoLuongGV() { return giaovien.hesoluong; }  // ĐÚNG (Câu 19b): hesoluong là protected cùng package!"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Phân tích thực chiến trên `package goi1` (`LapTrinhVien`, `LTVJava`, `CongTyWeb`)",
        blocks: [
          {
            type: "p",
            text: "Trong Đề cương ôn tập CT176 (Câu 31–50), bốn lớp `LapTrinhVien`, `LTVJava`, `LTVPython`, `CongTyWeb` cùng lớp chứa `main()` đều nằm trong **`package goi1`**. Áp dụng đúng quy tắc ma trận 4×4, mọi câu hỏi hóc búa đều trở nên hiển nhiên:"
          },
          {
            type: "ul",
            items: [
              "**Câu 31 (`LapTrinhVien`):** `ltv.cccd` bị chặn vì `private`, còn **`ltv.hoTen` hợp lệ** vì `hoTen` có mức `default` và `main()` ở cùng `package goi1`.",
              "**Câu 37 (`LTVJava`):** Trong `main()`, `ltvjava.chuyenNganh = \"Web\";` **SAI** vì `chuyenNganh` là `private` trong `LTVJava`. Ngược lại, `ltvjava.soNamKN = 3;` (`protected`), `ltvjava.ngonNgu = \"Java\";` (`public`) và `ltvjava.hoTen = \"...\";` (`default` kế thừa từ `LapTrinhVien`) **đều ĐÚNG** do cùng `package goi1`!",
              "**Câu 44 (`CongTyWeb`):** Trong `main()` ở lớp khác, mọi lệnh đụng trực tiếp vào `ctw.ltv` (`ctw.ltv[0] = ...`, `ctw.ltv[1].nhap()`, `ctw.ltv[0].ngonNgu...`) đều **SAI** vì thuộc tính `ltv` được khai báo **`private`** trong `CongTyWeb` — chỉ được gọi `ctw.in();` (`public`).",
              "**Câu 47 (`CongTyWeb`):** Bên trong thân lớp `CongTyWeb`, `this.ltv[2].hoTen` hợp lệ vì `ltv` là thuộc tính của chính `CongTyWeb`, còn `hoTen` là `default` cùng `goi1` (lưu ý `LapTrinhVien` không có hàm `layHoTen()`)."
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "Đọc kỹ dòng \"cùng package\" hay \"khác package\" trước khi chọn đáp án!",
            text: "Nhiều sinh viên lầm tưởng `protected` chỉ dùng được cho lớp con mà quên rằng trong Java **`protected` luôn bao hàm cả quyền truy cập trong cùng package**! Ngược lại, ngay khi đề đổi ngữ cảnh sang **khác package** (như Câu 23 Đề cương), `default` bị khóa hoàn toàn và `protected` chỉ mở cho lớp con thông qua kế thừa."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Thuộc lòng 4 mức từ hẹp đến rộng: `private` (`-`) → `default` (`~`) → `protected` (`#`) → `public` (`+`).",
      "Trong **cùng package**, cả `default`, `protected` và `public` đều truy xuất được từ lớp khác (kể cả từ `main()`); chỉ **`private`** bị chặn.",
      "Khi truy xuất chuỗi nhiều tầng như `gd.giaovien.namsinh`, chỉ cần **một mắt xích** là `private` (`giaovien`) thì cả biểu thức bị lỗi biên dịch.",
      "Đừng bao giờ bỏ qua dòng ghi chú package ở đầu bối cảnh đề thi CT176."
    ],
    practiceChapter: 2
  },

  // =========================================================================
  // CHƯƠNG 3 — HÀM XÂY DỰNG, SAO CHÉP (SHALLOW/DEEP) & STATIC/FINAL
  // =========================================================================
  {
    id: "l-05",
    chapter: 3,
    code: "3.1",
    title: "Hàm xây dựng (Constructor), Nạp chồng Constructor & Phân biệt bẫy void TenLop()",
    readMin: 8,
    summary: "Thành thạo 3 loại hàm xây dựng chuẩn CT176 (không đối số, có đối số, sao chép), quy tắc this()/super() ở dòng đầu và nhận diện trọn bộ 5 bẫy constructor kinh điển.",
    diagram: "uml-de4",
    sections: [
      {
        heading: "1. Khái niệm Hàm xây dựng & Quy tắc tự sinh Constructor mặc định",
        blocks: [
          {
            type: "p",
            text: "**Hàm xây dựng (Phương thức xây dựng — PTXD / Constructor)** là hàm đặc biệt được JVM tự động triệu gọi đúng một lần khi tạo đối tượng mới bằng toán tử `new`, nhằm cấp phát và khởi tạo trạng thái ban đầu hợp lệ cho các thuộc tính."
          },
          {
            type: "ul",
            items: [
              "**Tên trùng khớp 100% tên lớp** (phân biệt hoa/thường: `cbcc(...)` hay `PhuongThucXayDung()` đều không phải constructor của `CBCC` — Câu 7a, 7d BT Lý thuyết).",
              "**KHÔNG có kiểu trả về**, tuyệt đối không viết `void` trước tên hàm xây dựng.",
              "**Không được kế thừa** sang lớp con, nhưng lớp con bắt buộc gọi hàm xây dựng của lớp cha thông qua `super(...)`.",
              "**Quy tắc tự sinh:** Nếu lớp không định nghĩa bất kỳ constructor nào, Java tự động sinh một constructor rỗng không tham số `TenLop() {}`. Nhưng **hễ bạn tự viết dù chỉ 1 constructor có tham số** (ví dụ `HHoa(int, String, float, int)` ở Đề 04), Java sẽ **KHÔNG tự sinh** constructor rỗng nữa → bạn phải tự viết `public HHoa()` nếu muốn gọi `new HHoa()`!"
            ]
          }
        ]
      },
      {
        heading: "2. Ba loại Hàm xây dựng chuẩn trong Đề thi Thực hành CT176",
        blocks: [
          {
            type: "p",
            text: "Trong tất cả các đề thi thực hành CT176 của TS. Phan Thượng Cang, riêng Phần A đã dành trọn **2.0 điểm** cho 2 hàm xây dựng (1.0đ không đối số + 1.0đ sao chép hoặc có đối số). Bạn chỉ cần nắm vững đúng 3 mẫu chuẩn sau:"
          },
          {
            type: "table",
            caption: "3 loại hàm xây dựng được chấm điểm trong các đề thi CT176",
            headers: ["Loại Constructor", "Chữ ký mẫu", "Mục đích & Đề thi áp dụng"],
            rows: [
              ["**Không đối số** (Default / No-arg)", "`public HHoa()`", "Khởi tạo thuộc tính về giá trị mặc định sạch (`\"\"`, `0`, `0.0f`, `false`). **Bắt buộc ở cả 4 đề thi thực hành (1.0đ).**"],
              ["**Có đối số** (Parameterized)", "`public HHoa(int mhh, String ten, float dgia, int slg)`", "Nhận trực tiếp từng giá trị từ bên ngoài gán qua `this`. **Trọng tâm Đề 04 (`HHoa`, xem UML phía trên) — 1.0đ.**"],
              ["**Sao chép** (Copy Constructor)", "`public BNhan(BNhan b)`", "Nhân bản toàn bộ dữ liệu từ một đối tượng cùng lớp đã có sang đối tượng mới độc lập. **Trọng tâm Đề 01, 02, 03 — 1.0đ.**"]
            ]
          },
          {
            type: "code",
            filename: "HHoaConstructors.java",
            code: [
              "public class HHoa {",
              "    private int mhh;",
              "    private String ten;",
              "    private float dgia;",
              "    private int slg;",
              "",
              "    // 1. Hàm xây dựng không đối số (1.0đ Phần A)",
              "    public HHoa() {",
              "        this.mhh = 0;",
              "        this.ten = \"\";",
              "        this.dgia = 0.0f;",
              "        this.slg = 0;",
              "    }",
              "",
              "    // 2. Hàm xây dựng có đối số — Nạp chồng Constructor (Đề 04 - 1.0đ)",
              "    public HHoa(int mhh, String ten, float dgia, int slg) {",
              "        this.mhh = mhh;",
              "        this.ten = ten;",
              "        this.dgia = dgia;",
              "        this.slg = slg;",
              "    }",
              "",
              "    // 3. Hàm xây dựng sao chép — Chuẩn Đề 01, 02, 03 & Câu 9c BT Lý thuyết",
              "    public HHoa(HHoa h) {",
              "        this.mhh = h.mhh;",
              "        this.ten = new String(h.ten); // Hoặc h.ten vì String bất biến",
              "        this.dgia = h.dgia;",
              "        this.slg = h.slg;",
              "    }",
              "}"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Quy tắc gọi `this(...)` / `super(...)` & 5 bẫy biên dịch kinh điển",
        blocks: [
          {
            type: "p",
            text: "Để tái sử dụng mã khởi tạo giữa các hàm xây dựng, Java cho phép gọi constructor khác cùng lớp bằng **`this(...)`** hoặc gọi constructor lớp cha bằng **`super(...)`**. Quy tắc thép: lệnh `this(...)` hoặc `super(...)` **phải là câu lệnh ĐẦU TIÊN** trong thân constructor, và một constructor chỉ được chứa tối đa một trong hai lệnh đó."
          },
          {
            type: "code",
            filename: "BayConstructorCT176.java",
            code: [
              "public class CBCC {",
              "    private String masocb, hoten;",
              "    protected float hesoluong;",
              "    int namsinh;",
              "",
              "    CBCC() { masocb = \"\"; hoten = \"\"; hesoluong = 0; namsinh = 0; }",
              "",
              "    // BẪY 1 (Câu 5d BT Lý thuyết): HỢP LỆ về cú pháp Java!",
              "    // Có từ khóa void => đây là PHƯƠNG THỨC THƯỜNG trùng tên lớp, KHÔNG phải constructor!",
              "    void CBCC() {",
              "        hoten = \"\"; masocb = \"\"; namsinh = 1980; hesoluong = 1.92f;",
              "    }",
              "",
              "    // BẪY 2 (Câu 9a): SAI — Không thể gán lại cho từ khóa this!",
              "    // CBCC(CBCC a) { this = a; }",
              "",
              "    // BẪY 3 (Câu 9d & Câu 48A): SAI — Lỗi đệ quy constructor vô hạn!",
              "    // CBCC(CBCC a) { this(a); }",
              "",
              "    // BẪY 4 (Câu 7b, 13c, 36A/C, 48C): SAI — Không gọi constructor bằng tên lớp!",
              "    // CBCC() { this.CBCC(); }",
              "    // LTVJava() { LapTrinhVien(); }       // Phải viết super();",
              "    // LTVJava() { super.LapTrinhVien(); } // Phải viết super();",
              "",
              "    // BẪY 5 (Câu 9b): SAI logic — Tự gán thuộc tính của chính mình, quên chép từ c!",
              "    // CBCC(CBCC c) { masocb = this.masocb; hoten = this.hoten; }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "warn",
            title: "Bẫy kinh điển Câu 5d BT Lý thuyết — Tại sao `void CBCC()` lại KHÔNG sai?",
            text: "Rất nhiều sinh viên thấy `void CBCC() { ... }` liền khoanh sai vì nghĩ constructor không được có `void`. Sự thật theo đặc tả Java (JLS): **Java hoàn toàn cho phép định nghĩa một phương thức thường mang tên trùng với tên lớp** miễn là có ghi kiểu trả về (như `void`). Nó không còn là constructor nên không hề xung đột với `CBCC()`! Trong Câu 5 BT Lý thuyết, hàm sai thật sự là **5c** (`void tienLuong()` trùng chữ ký với `public float tienLuong()` đã có)."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Constructor phải trùng tên lớp 100%, **không có kiểu trả về**, và bị mất constructor rỗng tự sinh nếu bạn tự định nghĩa constructor có đối số.",
      "Nắm chắc 3 mẫu constructor CT176: không đối số (cả 4 đề), có đối số (Đề 04 `HHoa`), sao chép (Đề 01–03 `BNhan`, `QuocGia`, `BDoc`).",
      "`this(...)` và `super(...)` phải đứng ở **dòng đầu tiên**; cấm `this = a`, cấm đệ quy `this(a)`, cấm gọi `this.TenLop()` hay `super.TenLop()`.",
      "Nhớ bẫy Câu 5d: `void CBCC()` **hợp lệ về cú pháp Java** vì nó là một phương thức thường, không phải constructor."
    ],
    practiceChapter: 3
  },

  {
    id: "l-06",
    chapter: 3,
    code: "3.2",
    title: "Gán tham chiếu, Shallow Copy vs Deep Copy & Thành phần static / final",
    readMin: 9,
    summary: "Phân biệt rạch ròi 3 cấp độ sao chép đối tượng trên Heap, xử lý triệt để bẫy object slicing ở Câu 48 CongTyWeb và làm chủ biến đếm static cùng hằng final.",
    diagram: null,
    sections: [
      {
        heading: "1. Ba mức độ sao chép đối tượng: Gán tham chiếu vs Sao chép cạn vs Sao chép sâu",
        blocks: [
          {
            type: "p",
            text: "Trong Đề cương CT176, cụm 5 câu liên tiếp (Câu 26–30) cùng Câu 17 BT Lý thuyết xoáy sâu vào cách sao chép hai đối tượng trong bộ nhớ. Đừng học vẹt câu chữ — hãy hình dung thẳng **biến trên Stack** và **đối tượng trên Heap**:"
          },
          {
            type: "table",
            caption: "So sánh 3 cơ chế sao chép đối tượng trong Java (Câu 17 BT; Câu 26–30, 34 Đề cương)",
            headers: ["Loại phép toán", "Tên tiếng Anh", "Cơ chế bộ nhớ Stack / Heap", "Cú pháp mẫu & Hệ quả"],
            rows: [
              ["**Phép gán tham chiếu**", "Reference Assignment", "Sao chép địa chỉ trên Stack → hai biến trỏ vào **cùng 1 đối tượng** duy nhất trên Heap.", "`g1 = g2;`, `ltv1 = ltv;`, `String s1 = s2;`. Không gọi `new`/constructor! Sửa qua `g1` làm `g2` đổi theo; `ltv1.ngonNgu == ltv.ngonNgu` là `true`."],
              ["**Sao chép cạn**", "Shallow Copy", "Tạo đối tượng mới trên Heap, rồi gán trực tiếp từng thuộc tính. Kiểu primitive độc lập, nhưng **thuộc tính đối tượng/mảng vẫn trỏ chung vùng nhớ cũ**.", "`SinhVien s = (SinhVien) s1.clone();` (mặc định `Object.clone()`, yêu cầu `implements Cloneable` và ép kiểu từ `Object`)."],
              ["**Sao chép sâu / đầy đủ**", "Deep Copy", "Tạo đối tượng mới **VÀ cấp phát vùng nhớ mới độc lập** cho mọi thuộc tính kiểu đối tượng/mảng bên trong rồi mới sao chép dữ liệu.", "`g1 = new GiangDay(g2);` với copy constructor tạo `new CBGD(gd.giaovien)` hoặc `new BDoc(tm.bdoc)`. Hai đối tượng tách rời 100%!"]
            ]
          },
          {
            type: "callout",
            kind: "note",
            title: "Khớp từ khóa chính xác với 5 câu Đề cương (Câu 26–30)",
            text: "Câu 26: `(SinhVien) S1.clone()` là **sao chép cạn** (nhớ phải có ép kiểu `(SinhVien)` vì `Object.clone()` mặc định trả về `Object`). Câu 27: **Sao chép đầy đủ = Sao chép sâu**. Câu 28: Gán bằng hai đối tượng (`a = b`) là **phép gán tham chiếu**. Câu 29: Gán bằng từng thuộc tính là **sao chép cạn**. Câu 30: Cấp phát vùng nhớ mới cho thuộc tính đối tượng rồi mới gán là **sao chép sâu / sao chép đầy đủ**."
          }
        ]
      },
      {
        heading: "2. Viết Copy Constructor Sao chép sâu chuẩn & Bẫy `Object Slicing` (Câu 48)",
        blocks: [
          {
            type: "p",
            text: "Với lớp chỉ chứa kiểu nguyên thủy và `String` (vì `String` bất biến), sao chép từng trường đã đảm bảo an toàn (`new String(c.hoten)` là thói quen hay dùng trong giáo trình CT176). Nhưng ngay khi lớp chứa **thuộc tính đối tượng thay đổi được** (như `TheMuon` chứa `BDoc`, `GiangDay` chứa `CBGD`) hoặc **mảng đối tượng đa hình** (như `CongTyWeb` chứa `LapTrinhVien[]`), bạn **bắt buộc cấp phát đối tượng mới** bằng copy constructor tương ứng."
          },
          {
            type: "code",
            filename: "DeepCopyPolymorphic.java",
            code: [
              "// 1. Sao chép sâu với quan hệ Kết tập (Đề 03 - TheMuon chứa BDoc)",
              "public TheMuon(TheMuon tm) {",
              "    this.bdoc = new BDoc(tm.bdoc);  // Cấp phát BDoc MỚI độc lập!",
              "    this.mst = tm.mst;",
              "    this.nmuon = tm.nmuon;",
              "    this.ntra = tm.ntra;",
              "}",
              "",
              "// 2. Bản sửa chuẩn Đề cương Câu 48 — Sao chép sâu GIỮ NGUYÊN ĐA HÌNH",
              "public CongTyWeb(CongTyWeb ctw) {",
              "    this.ltv = new LapTrinhVien[ctw.ltv.length]; // Cấp phát mảng mới",
              "    this.soLuong = ctw.soLuong;                  // Thuộc tính soLuong (KHÔNG có dấu ngoặc ())",
              "    for (int i = 0; i < ctw.soLuong; i++) {",
              "        if (ctw.ltv[i] instanceof LTVJava) {",
              "            this.ltv[i] = new LTVJava((LTVJava) ctw.ltv[i]);",
              "        } else if (ctw.ltv[i] instanceof LTVPython) {",
              "            this.ltv[i] = new LTVPython((LTVPython) ctw.ltv[i]);",
              "        } else if (ctw.ltv[i] != null) {",
              "            this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);",
              "        }",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "errata",
            title: "Errata nghiêm trọng Đề cương Câu 48 & Lỗi logic trong `LTVPython`",
            text: "Ở **Câu 48**, cả 4 phương án A–D trong PDF gốc **đều lỗi biên dịch**: A gọi đệ quy `this(ctw);` và gán cứng `soLuong = 20`; B (đáp án tác giả định chọn) bị gõ nhầm `ctw.soLuong()` dư dấu `()`; C sai cú pháp `this.CongTyWeb();`; D gõ sai hoa thường `soluong` và quên cấp phát mảng `this.ltv` gây `NullPointerException`. Chưa hết, cả 4 phương án đều mắc bẫy thiết kế **Object Slicing**: viết `new LapTrinhVien(ctw.ltv[i])` sẽ biến toàn bộ `LTVJava` và `LTVPython` thành đối tượng lớp cha `LapTrinhVien`, mất sạch thuộc tính lớp con! Ngoài ra trong code mẫu `LTVPython` trang 13, copy constructor viết nhầm `this.soNamKN = 0;` thay vì `this.soNamKN = ltvpy.soNamKN;`."
          }
        ]
      },
      {
        heading: "3. Thành phần tĩnh (`static`) & Từ khóa hằng (`final`)",
        blocks: [
          {
            type: "p",
            text: "Khác với thuộc tính thông thường (mỗi đối tượng có một bản sao riêng), **thành phần `static` thuộc về bản thân LỚP** — chỉ tồn tại **duy nhất một bản** trong bộ nhớ và được **dùng chung** cho mọi đối tượng (Câu 19 Đề cương)."
          },
          {
            type: "ul",
            items: [
              "**Thuộc tính `static`:** Đại diện cho lớp và dùng chung cho tất cả đối tượng. Có thể truy xuất qua tên lớp `LTVPython.soLuong` (khuyến nghị) hoặc qua biến đối tượng `ltvpy.soLuong` (vẫn hợp lệ — Câu 41A/B/C Đề cương).",
              "**Phương thức `static`:** Gọi được từ tên lớp lẫn đối tượng, **chỉ truy cập trực tiếp được các thuộc tính tĩnh và hàm tĩnh** (không có `this`/`super` vì không gắn với đối tượng cụ thể — Câu 20B Đề cương). Muốn đụng tới thành phần non-static, hàm `static` phải thông qua một đối tượng cụ thể (như cách hàm `main()` tạo `new CBCC()` rồi gọi `nchuy.in()`).",
              "**3 ý nghĩa của từ khóa `final`:** (1) Trên **biến/thuộc tính** → hằng số, cấm gán lại sau khi khởi tạo; (2) Trên **phương thức** → cấm lớp con ghi đè (override); (3) Trên **lớp** → cấm kế thừa (ví dụ `public final class String`)."
            ]
          },
          {
            type: "code",
            filename: "DemoStaticFinal.java",
            code: [
              "// Phân tích thẳng Câu 41, 42, 43 Đề cương trên lớp LTVPython:",
              "public class LTVPython extends LapTrinhVien {",
              "    public final static String chuyenNganh = \"Back-end\"; // Hằng số của lớp",
              "    public static int soLuong; // Mặc định = 0, dùng chung mọi đối tượng",
              "",
              "    public LTVPython()              { super(); soLuong++; }",
              "    public LTVPython(LTVPython src) { super(src); soLuong++; }",
              "",
              "    public static void main(String[] args) {",
              "        LTVPython p1 = new LTVPython();     // Gọi constructor 1 -> soLuong = 1",
              "        LTVPython p2 = new LTVPython(p1);   // Gọi constructor 2 -> soLuong = 2",
              "        LTVPython p3 = p1;                  // Chỉ gán tham chiếu -> soLuong vẫn = 2!",
              "        LTVPython p4;                       // Chỉ khai báo biến -> soLuong vẫn = 2!",
              "",
              "        System.out.println(LTVPython.soLuong); // Câu 42: In ra 2 (Đáp án C)",
              "        LTVPython.soLuong = 7;                 // Câu 43A: ĐÚNG (không phải final)",
              "        // p4.chuyenNganh = \"Front-end\";       // Câu 43B: SAI 2 lỗi! (final + p4 chưa khởi tạo)",
              "    }",
              "}"
            ].join("\n")
          }
        ]
      }
    ],
    keyTakeaways: [
      "`a = b` là **gán tham chiếu** (không gọi `new`, không tăng biến đếm `static`); `(T) a.clone()` là **sao chép cạn**; cấp phát vùng nhớ mới cho cả thuộc tính đối tượng là **sao chép sâu**.",
      "Sao chép mảng đa hình (`CongTyWeb`) phải kiểm tra `instanceof` để gọi đúng copy constructor lớp con, tránh lỗi **object slicing**.",
      "Thuộc tính `static` đại diện cho lớp và dùng chung cho mọi đối tượng; hàm `static` chỉ truy cập trực tiếp thành phần tĩnh và không có `this`.",
      "Biến `final` không thể gán lại giá trị; biến cục bộ chưa khởi tạo (`LTVPython ltvpy4;`) không thể đem ra sử dụng."
    ],
    practiceChapter: 3
  },

  // =========================================================================
  // CHƯƠNG 4 — KẾ THỪA (EXTENDS, SUPER) & QUAN HỆ KẾT TẬP (HAS-A)
  // =========================================================================
  {
    id: "l-07",
    chapter: 4,
    code: "4.1",
    title: "Tính Kế thừa (extends), Từ khóa super & 3 hình thức tạo lớp con",
    readMin: 8,
    summary: "Nắm chắc cơ chế đơn kế thừa lớp trong Java, 3 hình thức xây dựng lớp con theo CT176, chuỗi gọi super(...) và phương pháp đếm chính xác thuộc tính kế thừa.",
    diagram: "uml-de1",
    sections: [
      {
        heading: "1. Đơn kế thừa trong Java & 3 hình thức tạo lớp con (Giáo trình CT176)",
        blocks: [
          {
            type: "p",
            text: "Kế thừa (**Inheritance**) cho phép xây dựng lớp mới (lớp con / lớp dẫn xuất) dựa trên một lớp đã có (lớp cha / lớp cơ sở) nhằm tái sử dụng mã nguồn và mô hình hóa quan hệ **\"là một\" (`is-a`)** — ví dụ `BNCovid` **là một** `BNhan` (sơ đồ UML Đề 01 ở trên), `CBGD` **là một** `CBCC`."
          },
          {
            type: "p",
            text: "Đối với lớp (`class`), Java **chỉ hỗ trợ đơn kế thừa** (Câu 12C Đề cương): mỗi lớp chỉ được `extends` tối đa **1 lớp cha trực tiếp** (cú pháp: `public class BNCovid extends BNhan`). Nếu không ghi `extends`, lớp mặc định kế thừa từ `java.lang.Object`. Theo giáo trình CT176, có **3 hình thức khái niệm** để xây dựng lớp con từ lớp cha (Câu 5 & Câu 6 Đề cương):"
          },
          {
            type: "table",
            caption: "3 hình thức xây dựng lớp con theo giáo trình CT176 (Câu 5 & Câu 6 Đề cương)",
            headers: ["Hình thức", "Tên tiếng Anh", "Cách thực hiện ở lớp con", "Ví dụ trong CT176"],
            rows: [
              ["**1. Mở rộng**", "Extension", "Giữ nguyên hành vi cha, **thêm thuộc tính mới** hoặc **thêm phương thức mới**.", "`GiangVienHD` thêm `-detai`; `CBGD` thêm `ganThongTin()`."],
              ["**2. Đặc trưng hóa**", "Specialization", "**Định nghĩa lại (ghi đè / override)** các phương thức đã có của lớp cha cho phù hợp lớp con.", "`CBGD` ghi đè `in()`, `nhap()`; `LTVJava` ghi đè `nhap()`, `in()`."],
              ["**3. Kết hợp**", "Combination", "Vừa **mở rộng** (thêm thuộc tính/hàm mới) vừa **đặc trưng hóa** (ghi đè hàm cha).", "`BNCovid extends BNhan`, `QuocGiaPT extends QuocGia`, `TPham extends HHoa`."]
            ]
          },
          {
            type: "callout",
            kind: "note",
            title: "Giải mã dứt điểm Câu 5 & Câu 6 Đề cương",
            text: "**Câu 5:** Hỏi *\"Đặc trưng hóa trong thừa kế của Java còn được gọi là?\"* với 3 lựa chọn A (Thêm thuộc tính), B (Thêm phương thức), C (Thêm chức năng) → cả 3 đều là **Mở rộng**, KHÔNG phải Đặc trưng hóa → chọn **D (Tất cả đều sai)**! **Câu 6:** Hỏi *\"Có mấy cách tạo lớp con thừa kế lớp cha?\"* → đáp án theo 3 hình thức khái niệm trên slide CT176 là **B (3)** (dù về mặt cú pháp Java chỉ có 1 từ khóa `extends`)."
          }
        ]
      },
      {
        heading: "2. Từ khóa `super` — Gọi hàm xây dựng & tái sử dụng mã nguồn lớp cha",
        blocks: [
          {
            type: "p",
            text: "Bên trong lớp con, từ khóa **`super`** dùng để tham chiếu trực tiếp tới lớp cha gần nhất (Câu 24B Đề cương) trong 3 tình huống thiết yếu:"
          },
          {
            type: "ul",
            items: [
              "**`super(...)` — Gọi hàm xây dựng lớp cha:** Bắt buộc đặt ở **dòng đầu tiên** trong constructor của lớp con. Nếu bạn không viết, Java tự chèn ngầm `super();` (gọi constructor không đối số của cha). Trong copy constructor của lớp con, ta truyền thẳng tham số lớp con cho `super(cb);` nhờ cơ chế tự động upcasting (Câu 13b BT Lý thuyết!).",
              "**`super.tenPhuongThuc()` — Gọi lại phương thức bị ghi đè:** Dùng cực nhiều trong `nhap()` và `in()` của cả 3 đề thực hành kế thừa (`super.nhap();`, `super.in();` — Câu 39A Đề cương) để nhập/in phần dữ liệu của lớp cha trước, rồi mới xử lý phần thuộc tính riêng của lớp con.",
              "**`super.tenThuocTinh`:** Truy cập thuộc tính (không `private`) của lớp cha khi lớp con có thuộc tính trùng tên che khuất."
            ]
          },
          {
            type: "code",
            filename: "BNCovid.java",
            code: [
              "import java.util.Scanner;",
              "",
              "// Khớp 100% sơ đồ UML Đề 01 (uml-de1): BNCovid extends BNhan",
              "public class BNCovid extends BNhan {",
              "    private String ngay;   // dd-MM-yyyy",
              "    private char loai;     // '0': F0, '1': F1, '2': F2...",
              "    private String odich;",
              "    private String noi;",
              "",
              "    public BNCovid() {",
              "        super();           // Gọi BNhan() — dòng đầu tiên, đúng & đầy đủ nhất (Câu 36B)",
              "        this.ngay = \"\";",
              "        this.loai = '0';",
              "        this.odich = \"\";",
              "        this.noi = \"\";",
              "    }",
              "",
              "    public BNCovid(BNCovid b) {",
              "        super(b);          // Upcasting BNCovid -> BNhan gọi copy constructor lớp cha (Câu 13b)!",
              "        this.ngay = b.ngay;",
              "        this.loai = b.loai;",
              "        this.odich = b.odich;",
              "        this.noi = b.noi;",
              "    }",
              "",
              "    @Override",
              "    public void nhap() {",
              "        super.nhap();      // Nhập hten, gtinh, nsinh, cnang từ lớp cha",
              "        Scanner sc = new Scanner(System.in);",
              "        System.out.print(\"Ngay cach ly (dd-MM-yyyy): \"); this.ngay = sc.nextLine().trim();",
              "        System.out.print(\"Phan loai (0/1/2): \");         this.loai = sc.nextLine().trim().charAt(0);",
              "        System.out.print(\"O dich: \");                    this.odich = sc.nextLine().trim();",
              "        System.out.print(\"Noi cach ly: \");               this.noi = sc.nextLine().trim();",
              "    }",
              "",
              "    @Override",
              "    public void in() {",
              "        super.in();        // In thông tin lớp cha trước",
              "        System.out.println(\" | Ngay: \" + ngay + \" | F\" + loai + \" | O dich: \" + odich + \" | Noi: \" + noi);",
              "    }",
              "}"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Đếm chính xác số thuộc tính kế thừa & Quy tắc Khác gói (JLS §8.2)",
        blocks: [
          {
            type: "p",
            text: "Câu 24 và Câu 28 trong Bài tập Lý thuyết CT176 là hai câu cực hay làm sinh viên mất điểm vì nhầm giữa **tổng số thuộc tính đối tượng sở hữu** với **số thuộc tính lớp con truy xuất trực tiếp được bằng tên**. Hãy phân tích từng tầng kế thừa (cùng package):"
          },
          {
            type: "table",
            caption: "Đếm thuộc tính sở hữu vs truy xuất trực tiếp trong chuỗi CBCC → CBGD → GiangVienHD (cùng package)",
            headers: ["Lớp", "Tổng số thuộc tính sở hữu", "Thuộc tính truy xuất trực tiếp được bên trong lớp", "Thuộc tính bị chặn (`private` ở lớp trên)"],
            rows: [
              ["`CBCC`", "**4** (`masocb, hoten, hesoluong, namsinh`)", "**4**: tất cả 4 thuộc tính của chính nó", "Không có"],
              ["`CBGD` *(Câu 24)*", "**6** (4 từ `CBCC` + 2 riêng `nambdgd, hocvi`)", "**4**: `hesoluong` (`#`), `namsinh` (`~`), `nambdgd` (`-`), `hocvi` (`-`)", "`masocb`, `hoten` (`private` của `CBCC`)"],
              ["`GiangVienHD` *(Câu 28)*", "**7** (4 từ `CBCC` + 2 từ `CBGD` + 1 riêng `detai`)", "**3**: `hesoluong` (`#`), `namsinh` (`~`), `detai` (`-`)", "`masocb`, `hoten` (`CBCC`) **VÀ** `nambdgd`, `hocvi` (`CBGD`)!"]
            ]
          },
          {
            type: "callout",
            kind: "errata",
            title: "Phân biệt chuẩn JLS §8.2 vs cách diễn đạt trên slide (Câu 23 Đề cương & Câu 23 BT)",
            text: "Theo đặc tả Java chính thức (**JLS §8.2**), lớp con ở **khác gói** **KHÔNG kế thừa (does not inherit)** các thành viên `private`, `default` và constructor — nó chỉ thừa hưởng và truy xuất/ghi đè được các thành viên `public` và `protected` (Câu 23 Đề cương chuẩn JLS là **B**). Tuy nhiên về mặt **bộ nhớ đối tượng**, mỗi thực thể lớp con vẫn chứa vùng nhớ lưu trạng thái các thuộc tính `private` của lớp cha (và thao tác gián tiếp qua `super(...)` hoặc getter/setter), nên trong BT Lý thuyết Câu 23–24 cùng gói ta trả lời lớp con có mọi thuộc tính & phương thức trừ constructor (**6 thuộc tính, truy xuất trực tiếp được 4**)."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Java chỉ cho **đơn kế thừa lớp** (`extends`); 3 hình thức tạo lớp con trong CT176 là **Mở rộng**, **Đặc trưng hóa** (ghi đè), và **Kết hợp**.",
      "`super(...)` gọi constructor cha (luôn ở dòng đầu constructor con; cấm gọi trong hàm thường); `super.nhap()`/`super.in()` tái sử dụng hành vi lớp cha.",
      "Thuộc tính `private` của lớp cha vẫn tồn tại trong vùng nhớ đối tượng lớp con nhưng **không truy xuất trực tiếp được** → `CBGD` có **6** thuộc tính, truy xuất được **4**; `GiangVienHD` chỉ truy xuất trực tiếp được `hesoluong, namsinh, detai`.",
      "Ở **khác gói**, theo JLS §8.2 lớp con chỉ kế thừa và truy xuất/ghi đè được thành phần `public` và `protected`."
    ],
    practiceChapter: 4
  },

  {
    id: "l-08",
    chapter: 4,
    code: "4.2",
    title: "Quan hệ Kết tập (has-a / Composition) vs Kế thừa (is-a)",
    readMin: 7,
    summary: "Phân biệt chuẩn xác khi nào dùng extends (is-a) và khi nào dùng thuộc tính đối tượng (has-a), cách khởi tạo tránh NullPointerException và cài đặt trọn vẹn mô hình TheMuon/BDoc (Đề 03).",
    diagram: "uml-de3",
    sections: [
      {
        heading: "1. Phép thử 1 câu tiếng Việt: `is-a` (Kế thừa) vs `has-a` (Kết tập)",
        blocks: [
          {
            type: "p",
            text: "Sai lầm chí mạng nhất trong thiết kế OOP — và cũng là nguyên nhân mất trắng 5.0 điểm Phần B Đề 03 CT176 — là dùng `extends` bừa bãi cho mọi cặp lớp có liên quan. Trước khi gõ code, hãy luôn thử lắp tên hai lớp vào hai mẫu câu:"
          },
          {
            type: "ul",
            items: [
              "**Quan hệ `is-a` (\"LÀ MỘT\") → Dùng Kế thừa (`extends`):** *\"Bệnh nhân Covid LÀ MỘT Bệnh nhân\"* (`BNCovid extends BNhan`), *\"Quốc gia phát triển LÀ MỘT Quốc gia\"* (`QuocGiaPT extends QuocGia`), *\"Thực phẩm LÀ MỘT Hàng hóa\"* (`TPham extends HHoa`), *\"Cán bộ giảng dạy LÀ MỘT Cán bộ công chức\"* (`CBGD extends CBCC`).",
              "**Quan hệ `has-a` (\"CÓ MỘT\") → Dùng Kết tập / Composition (khai báo làm thuộc tính):** *\"Thẻ mượn sách CÓ MỘT Bạn đọc\"* (`TheMuon` chứa `private BDoc bdoc;` — xem sơ đồ `uml-de3` ở đầu bài), *\"Lớp Giảng dạy CÓ MỘT Giáo viên\"* (`GiangDay` chứa `private CBGD giaovien;` — Câu 21B BT Lý thuyết), *\"Công ty Web CÓ NHIỀU Lập trình viên\"* (`CongTyWeb` chứa `private LapTrinhVien[] ltv;`)."
            ]
          },
          {
            type: "table",
            caption: "Đối chiếu trực tiếp Kế thừa (is-a) và Kết tập (has-a) trong CT176",
            headers: ["Tiêu chí", "Kế thừa (`is-a` — Inheritance)", "Kết tập (`has-a` — Composition / Aggregation)"],
            rows: [
              ["Ký hiệu UML", "Mũi tên nét liền, đầu tam giác rỗng `◁──`", "Đường nối đầu hình thoi đặc `◆──` (Composition) hoặc rỗng `◇──` (Aggregation)"],
              ["Khai báo lớp", "`public class BNCovid extends BNhan`", "`public class TheMuon { private BDoc bdoc; ... }` *(KHÔNG extends!)*"],
              ["Trong Constructor mặc định", "`super();`", "`this.bdoc = new BDoc();` *(bắt buộc cấp phát đối tượng con!)*"],
              ["Trong Copy Constructor", "`super(b);`", "`this.bdoc = new BDoc(tm.bdoc);` *(sao chép sâu đối tượng con!)*"],
              ["Trong `nhap()` / `in()`", "`super.nhap();` / `super.in();`", "`this.bdoc.nhap();` / `this.bdoc.xuat();`"],
              ["Truy cập từ `main()`", "Gọi trực tiếp phương thức `public` kế thừa: `bn.getHten()`", "Đi qua getter của lớp chủ: `tm.getBdoc().getTenbd()`"],
              ["Xuất hiện ở đề CT176", "Đề 01 (`BNCovid`), Đề 02 (`QuocGiaPT`), Đề 04 (`TPham`), `CBGD`, `LTVJava`", "**Đề 03 (`TheMuon ◆── BDoc`)**, `GiangDay ◆── CBGD`, `CongTyWeb ◇── LapTrinhVien[]`"]
            ]
          }
        ]
      },
      {
        heading: "2. Quy tắc cấp phát bắt buộc trong Constructor để tránh `NullPointerException`",
        blocks: [
          {
            type: "p",
            text: "Khi khai báo thuộc tính `private BDoc bdoc;` bên trong `TheMuon` (hoặc `private CBGD giaovien;` trong `GiangDay`), giá trị mặc định của `bdoc` chỉ là **`null`**. Nếu constructor không cấp phát `this.bdoc = new BDoc();`, thì ngay khoảnh khắc hàm `nhap()` chạy tới `this.bdoc.nhap();`, chương trình sẽ sập ngay với **`java.lang.NullPointerException`**!"
          },
          {
            type: "code",
            filename: "TheMuon.java",
            code: [
              "import java.util.Scanner;",
              "",
              "// Khớp 100% Đề 03 (uml-de3): TheMuon kết tập BDoc — KHÔNG extends BDoc!",
              "public class TheMuon {",
              "    private BDoc bdoc;     // Quan hệ has-a (Composition)",
              "    private int mst;",
              "    private String nmuon;  // dd-MM-yyyy",
              "    private String ntra;   // dd-MM-yyyy",
              "",
              "    public TheMuon() {",
              "        this.bdoc = new BDoc();   // BẮT BUỘC cấp phát để tránh NullPointerException!",
              "        this.mst = 0;",
              "        this.nmuon = \"\";",
              "        this.ntra = \"\";",
              "    }",
              "",
              "    public TheMuon(TheMuon tm) {",
              "        this.bdoc = new BDoc(tm.bdoc); // Sao chép sâu (Deep Copy)!",
              "        this.mst = tm.mst;",
              "        this.nmuon = tm.nmuon;",
              "        this.ntra = tm.ntra;",
              "    }",
              "",
              "    public void nhap() {",
              "        Scanner sc = new Scanner(System.in);",
              "        System.out.println(\"--- Nhap thong tin ban doc ---\");",
              "        this.bdoc.nhap();         // Ủy quyền nhập cho đối tượng thành phần",
              "        System.out.print(\"Ma so the: \");",
              "        this.mst = Integer.parseInt(sc.nextLine().trim());",
              "        System.out.print(\"Ngay muon (dd-MM-yyyy): \");",
              "        this.nmuon = sc.nextLine().trim();",
              "        System.out.print(\"Ngay tra (dd-MM-yyyy): \");",
              "        this.ntra = sc.nextLine().trim();",
              "    }",
              "",
              "    public void xuat() {",
              "        this.bdoc.xuat();",
              "        System.out.println(\" | The #\" + mst + \" | Muon: \" + nmuon + \" -> Tra: \" + ntra);",
              "    }",
              "",
              "    public BDoc getBdoc() { return this.bdoc; }",
              "}"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Truy xuất chuỗi nhiều tầng (Chaining) & 3 lỗi thường gặp ở `GiangDay`",
        blocks: [
          {
            type: "p",
            text: "Trong Bài tập Lý thuyết CT176 (Câu 18, 19, 20), lớp `GiangDay` có thuộc tính `private CBGD giaovien;` và phương thức `public CBGD layGiaoVien() { return giaovien; }`. Hãy để ý 3 bẫy kinh điển:"
          },
          {
            type: "ul",
            items: [
              "**Bẫy nhập đối tượng thành phần (Câu 18):** Không thể gán chuỗi `giaovien = sc.nextLine();` (sai kiểu `String` ≠ `CBGD`) và không thể gọi tĩnh `CBGD.nhap();` — phải gọi **`giaovien.nhap();`** (với điều kiện `giaovien` đã được `new CBGD()` trước đó).",
              "**Bẫy đóng gói từ `main()` (Câu 20d):** Vì `giaovien` là `private` trong `GiangDay`, lệnh `gd.giaovien.namsinh` trong `main()` bị lỗi biên dịch dù `namsinh` là package-private! Phải đi qua cổng `public`: **`gd.layGiaoVien().tienLuong()`** (Câu 20b).",
              "**Bẫy tên hàm không tồn tại (Câu 19a):** Luôn kiểm tra lại mã bối cảnh xem lớp `CBCC`/`CBGD` có thực sự khai báo `layHoTen()` hay không — ở đề gốc chỉ có `hesoluong` (`protected`, truy cập trực tiếp `giaovien.hesoluong` hợp lệ do cùng package — Câu 19b) chứ không có `layHoTen()`."
            ]
          },
          {
            type: "callout",
            kind: "tip",
            title: "Cảnh báo phòng thi Đề 03 (`BDoc` / `TheMuon`)!",
            text: "Trong 4 đề thi thực hành CT176, Đề 01, 02, 04 đều là Kế thừa, **chỉ riêng Đề 03 là Kết tập (Composition)** và đổi tên phương thức `in()` thành **`xuat()`**! Đọc kỹ 2 dấu hiệu nhận biết: đề ghi *\"bao gồm các thuộc tính như `bdoc` (kiểu `BDoc`)\"* (không hề có chữ \"thừa kế\") và yêu cầu danh sách `k` đối tượng `TheMuon` thuần nhất (không chọn loại lớp cha/lớp con)."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Luôn thử câu tiếng Việt trước khi thiết kế: **\"LÀ MỘT\" (`is-a`)** dùng `extends`, **\"CÓ MỘT\" (`has-a`)** dùng thuộc tính đối tượng.",
      "Trong lớp kết tập (`TheMuon`, `GiangDay`), constructor mặc định **bắt buộc `new` đối tượng thành phần** (`this.bdoc = new BDoc();`) để tránh `NullPointerException` khi gọi `.nhap()`.",
      "Copy constructor của lớp kết tập phải gọi copy constructor của đối tượng thành phần (`new BDoc(tm.bdoc)`) để đảm bảo **sao chép sâu**.",
      "Bên ngoài lớp chủ, muốn truy cập thông tin đối tượng thành phần `private` phải nối chuỗi qua getter `public` (ví dụ `gd.layGiaoVien().tienLuong()`, `tm.getBdoc().getMsbd()`)."
    ],
    practiceChapter: 4
  },

  // =========================================================================
  // CHƯƠNG 5 — NẠP CHỒNG, GHI ĐÈ & ĐA HÌNH (POLYMORPHISM)
  // =========================================================================
  {
    id: "l-09",
    chapter: 5,
    code: "5.1",
    title: "Nạp chồng (Overloading) vs Ghi đè (Overriding) — Toàn bộ quy tắc & Bẫy biên dịch",
    readMin: 8,
    summary: "Nắm chắc 3 cách nạp chồng hợp lệ, 5 điều kiện ghi đè bắt buộc theo JLS, phân tích lỗi thiếu public ở Câu 12 BT Lý thuyết và đối chiếu toàn diện Overloading vs Overriding.",
    diagram: null,
    sections: [
      {
        heading: "1. Nạp chồng phương thức (Overloading) — 3 cách hợp lệ & 1 điều cấm kỵ",
        blocks: [
          {
            type: "p",
            text: "**Nạp chồng (Method Overloading)** là việc định nghĩa nhiều phương thức **cùng tên** trong cùng một lớp (hoặc lớp con nạp chồng thêm phương thức của lớp cha) nhưng **khác nhau về danh sách tham số**. Trình biên dịch xác định chính xác phiên bản nào được gọi dựa trên đối số truyền vào ngay lúc biên dịch (**Compile-time Polymorphism / Static Binding**)."
          },
          {
            type: "ul",
            items: [
              "**Cách 1 — Thay đổi số lượng tham số:** Ví dụ trong `GiangDay` có `public void in()` và `public void in(String thongtin)` (Câu 5a, 33D).",
              "**Cách 2 — Thay đổi kiểu dữ liệu tham số:** Ví dụ `void tinh(int a)` và `void tinh(double a)`.",
              "**Cách 3 — Thay đổi thứ tự kiểu dữ liệu các tham số:** Ví dụ `void gan(int a, String b)` và `void gan(String a, int b)`.",
              "**ĐIỀU CẤM KỴ:** Chỉ đổi **kiểu trả về** (hoặc đổi phạm vi truy xuất, hay chỉ đổi tên biến tham số `int a` thành `int b`) mà giữ nguyên danh sách kiểu tham số thì **KHÔNG phải nạp chồng** và sẽ gây **lỗi biên dịch** (duplicate method)! Ví dụ kinh điển ở **Câu 5c BT Lý thuyết**: `CBCC` đã có `public float tienLuong()`, viết thêm `void tienLuong()` bị lỗi biên dịch ngay lập tức!"
            ]
          },
          {
            type: "callout",
            kind: "errata",
            title: "Cảnh báo lệch thuật ngữ ở Câu 9 Đề cương CT176",
            text: "Câu 9 Đề cương hỏi *\"Các kiểu của **tái định nghĩa** là?\"*. Trong sách OOP chuẩn, \"tái định nghĩa\" thường ứng với Overriding, nhưng nhìn vào 4 phương án A–D thì đề rõ ràng đang hỏi về **3 cách nạp chồng (Overloading)** (khớp với Câu 7: đáp án `3`). Chọn **A (Đổi kiểu tham số, đổi thứ tự kiểu tham số, đổi số lượng tham số)** — loại sạch các phương án có \"đổi kiểu trả về\" và \"đổi tên hàm\"."
          }
        ]
      },
      {
        heading: "2. Ghi đè phương thức (Overriding) — 5 điều kiện bắt buộc theo JLS",
        blocks: [
          {
            type: "p",
            text: "**Ghi đè / Nạp đè (Method Overriding)** chỉ xảy ra trong quan hệ **kế thừa**, khi lớp con định nghĩa lại phương thức đã có ở lớp cha để thay đổi hoặc mở rộng hành vi (ví dụ `CBGD` ghi đè `in()` và `nhap()` của `CBCC` — Câu 25C BT Lý thuyết). JVM quyết định gọi hàm của cha hay con lúc chương trình chạy (**Runtime Polymorphism**)."
          },
          {
            type: "ul",
            items: [
              "**Điều kiện 1 (Chữ ký giống hệt):** Phải trùng tên phương thức và trùng danh sách kiểu tham số với lớp cha. Nên luôn gắn chú thích **`@Override`** để trình biên dịch tự kiểm tra hộ xem bạn có gõ sai tên hay sai tham số không.",
              "**Điều kiện 2 (KHÔNG thu hẹp phạm vi truy xuất):** Phạm vi của hàm ghi đè ở lớp con phải **bằng hoặc rộng hơn** lớp cha (`default → protected → public` được phép; ngược lại `public → default/protected/private` bị lỗi biên dịch!).",
              "**Điều kiện 3 (Kiểu trả về tương thích):** Giữ nguyên kiểu trả về (với primitive bắt buộc giống hệt), hoặc trả về một **lớp con** của kiểu trả về lớp cha (*covariant return type*, từ Java 5+).",
              "**Điều kiện 4 (Ngoại lệ `throws`):** Không được ném thêm ngoại lệ checked mới rộng hơn danh sách `throws` ở lớp cha.",
              "**Điều kiện 5 (Thành phần không thể ghi đè):** Phương thức `private` (không thấy ở lớp con), `final` (bị khóa ghi đè), và `static` (gọi là *method hiding*, không phải overriding đa hình)."
            ]
          },
          {
            type: "code",
            filename: "DemoOverloadOverride.java",
            code: [
              "class CBCCBase {",
              "    public void in() { System.out.println(\"CBCC\"); }",
              "    public float tienLuong() { return 1000f; }",
              "    // void tienLuong() {}  // LỖI BIÊN DỊCH (Câu 5c): chỉ khác kiểu trả về!",
              "}",
              "",
              "class CBGDSub extends CBCCBase {",
              "    // 1. GHI ĐÈ HỢP LỆ (Overriding): giữ nguyên public void in()",
              "    @Override",
              "    public void in() {",
              "        super.in();",
              "        System.out.println(\"CBGD\");",
              "    }",
              "",
              "    // 2. NẠP CHỒNG HỢP LỆ (Overloading ở lớp con): khác tham số (String)",
              "    public void in(String tieuDe) {",
              "        System.out.print(tieuDe);",
              "        this.in();",
              "    }",
              "",
              "    // 3. LỖI THU HẸP PHẠM VI (Bẫy Câu 12 BT Lý thuyết):",
              "    // void in() { super.in(); } // LỖI: attempting to assign weaker access privileges; was public!",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "errata",
            title: "Errata kỹ thuật Câu 12 BT Lý thuyết — Cả 4 phương án đều thiếu từ khóa `public`!",
            text: "Trong phần Đặt vấn đề, `CBCC.in()` là `public void in()`. Nhưng cả 4 phương án Câu 12 đều viết gọn thành `void in()` (mức `default`, hẹp hơn `public`) — đem biên dịch trên `javac` thật sẽ báo lỗi `attempting to assign weaker access privileges; was public`. Theo ý tác giả xét phần thân hàm, **12b** (`super.in();` rồi in thêm `nambdgd`, `hocvi`) là đáp án đúng và đầy đủ nhất. Nhưng khi code bài thi thực hành, **luôn nhớ viết đầy đủ `public void nhap()` và `public void in()`**!"
          }
        ]
      },
      {
        heading: "3. Bảng đối chiếu nhanh Overloading vs Overriding (Câu 8 & Câu 40 Đề cương)",
        blocks: [
          {
            type: "table",
            caption: "So sánh toàn diện Nạp chồng (Overloading) và Ghi đè (Overriding)",
            headers: ["Tiêu chí", "Nạp chồng (Overloading)", "Ghi đè / Nạp đè (Overriding)"],
            rows: [
              ["Vị trí xảy ra", "Trong **cùng một lớp** hoặc ở **lớp con cháu**", "**Chỉ xảy ra ở lớp con cháu** (có quan hệ kế thừa)"],
              ["Tên phương thức", "Giống nhau", "Giống nhau"],
              ["Danh sách tham số", "**Bắt buộc khác nhau** (số lượng / kiểu / thứ tự kiểu)", "**Bắt buộc giống hệt nhau**"],
              ["Kiểu trả về", "Tùy ý (nhưng chỉ đổi kiểu trả về thì bị lỗi)", "Giống nhau hoặc là lớp con (*covariant return type*, Java 5+)"],
              ["Phạm vi truy xuất", "Tùy ý", "**Không được thu hẹp** hơn lớp cha (chỉ bằng hoặc rộng hơn)"],
              ["Thời điểm liên kết", "Lúc biên dịch (*Compile-time / Static binding*)", "Lúc thực thi (*Runtime / Dynamic dispatch*)"]
            ]
          },
          {
            type: "callout",
            kind: "note",
            title: "Lưu ý Câu 8A & Câu 40 Đề cương",
            text: "Ở **Câu 8A**, phát biểu *\"nạp đè giữ nguyên toàn bộ phần khai báo hàm\"* hơi lỏng theo Java 5+ (vì được phép mở rộng access modifier và dùng covariant return type), nhưng trong phạm vi nhập môn CT176 cả 8A và 8B đều được tính đúng → chọn **C**. Ở **Câu 40**, một lớp `LTVJava` kế thừa `LapTrinhVien` có thêm copy constructor và ghi đè `nhap()`/`in()` thể hiện đồng thời **cả 3 tính chất**: Bao gói, Thừa kế và Đa hình (cả overloading lẫn overriding) → chọn **D**."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Có đúng **3 cách nạp chồng** hợp lệ: đổi số lượng, đổi kiểu, hoặc đổi thứ tự kiểu tham số — **chỉ đổi kiểu trả về sẽ gây lỗi biên dịch**.",
      "Ghi đè chỉ xảy ra ở lớp con cháu, giữ nguyên chữ ký hàm và **không được thu hẹp phạm vi truy xuất** (`public` ở cha phải giữ `public` ở con).",
      "Luôn gắn `@Override` và ghi đủ `public` khi ghi đè `nhap()`, `in()` trong bài thi thực hành để tránh lỗi biên dịch.",
      "Nạp chồng quyết định lúc **biên dịch (static binding)**, còn ghi đè quyết định lúc **chạy (dynamic dispatch)**."
    ],
    practiceChapter: 5
  },

  {
    id: "l-10",
    chapter: 5,
    code: "5.2",
    title: "Đa hình động (Dynamic Dispatch), Upcasting, Downcasting & instanceof",
    readMin: 8,
    summary: "Làm chủ quy tắc 2 thì Biên dịch vs Thực thi trong đa hình động, tránh ngoại lệ ClassCastException khi ép kiểu xuống và áp dụng mẫu kiểm tra instanceof vào bài thi thực hành.",
    diagram: "uml-de2",
    sections: [
      {
        heading: "1. Upcasting & Đa hình động — Quy tắc 2 thì Biên dịch vs Thực thi",
        blocks: [
          {
            type: "p",
            text: "**Upcasting** là việc dùng một **biến tham chiếu kiểu lớp cha** để trỏ tới một **đối tượng thực tế kiểu lớp con** (ví dụ `CBCC cb = new CBGD();` hoặc `LapTrinhVien ltv = new LTVJava();`). Vì mỗi `CBGD` luôn là một `CBCC`, upcasting luôn hợp lệ và diễn ra tự động. Ngược lại, `CBGD gv = new CBCC();` là **lỗi biên dịch** (Câu 16d BT Lý thuyết) vì không phải `CBCC` nào cũng là `CBGD`."
          },
          {
            type: "p",
            text: "Để giải chính xác 100% các câu hỏi đa hình (Câu 16, 26, 27 BT Lý thuyết & Câu 22, 38 Đề cương), chỉ cần thuộc duy nhất **Quy tắc 2 thì** sau:"
          },
          {
            type: "ul",
            items: [
              "**Thì 1 — Lúc Biên dịch (Compile-time): Nhìn vào KIỂU KHAI BÁO BÊN TRÁI.** Trình biên dịch chỉ cho phép gọi những phương thức/thuộc tính có khai báo trong kiểu lớp cha (`CBCC` / `LapTrinhVien`). Nếu gọi phương thức chỉ tồn tại ở lớp con như `ltv.laySoNamKinhNghiem()` (Câu 38A Đề cương) hay `nchuy.ganThongTin()` (Câu 15c), trình biên dịch báo lỗi ngay!",
              "**Thì 2 — Lúc Thực thi (Runtime — Dynamic Dispatch): Nhìn vào ĐỐI TƯỢNG THỰC TẾ BÊN PHẢI (`new ...`).** Với các phương thức đã bị lớp con ghi đè (như `nhap()`, `in()`), JVM tự động gọi phiên bản của **lớp con thực tế** đang nằm trên Heap! Do đó `CBCC cb = new CBGD(); cb.in();` gọi **`CBGD.in()`** (Câu 26C), `CBGD gv = new CBGD(); CBCC cb = gv; cb.nhap();` gọi **`CBGD.nhap()`** (Câu 27C), và `ltv = new LTVJava(); ltv.nhap();` gọi **`LTVJava.nhap()`** (Câu 38D)."
            ]
          },
          {
            type: "callout",
            kind: "errata",
            title: "Chỉnh xác thuật ngữ Câu 22 Đề cương",
            text: "Câu 22 Đề cương diễn đạt hơi thiếu chuẩn: *\"Một đối tượng của lớp cha có thể tham chiếu đến lớp con và chỉ có thể truy cập thành phần bị nạp đè\"* (đáp án dự kiến **D**). Nói chính xác theo chuẩn Java: phải là **biến tham chiếu kiểu lớp cha**, và nó gọi được **mọi thành phần hợp lệ khai báo ở lớp cha** (kể cả phương thức không bị nạp đè như `tienLuong()`); ý đề muốn nhấn mạnh là đối với phía lớp con, tham chiếu cha không truy cập trực tiếp được các thành phần thêm mới riêng của lớp con mà chỉ chạy được phần đã ghi đè qua liên kết động."
          }
        ]
      },
      {
        heading: "2. Downcasting tường minh & Bẫy Runtime `ClassCastException`",
        blocks: [
          {
            type: "p",
            text: "Khi đang nắm một tham chiếu kiểu lớp cha (ví dụ phần tử `ds[i]` trong mảng `QuocGia[]` hoặc `BNhan[]`) nhưng cần gọi phương thức riêng của lớp con (như `getChluc()`, `getOdich()`, `getDd()`), ta phải thực hiện **Downcasting** — ép kiểu tường minh về lớp con: `CBGD gv = (CBGD) cb;`."
          },
          {
            type: "code",
            filename: "DemoCasting.java",
            code: [
              "public class DemoCasting {",
              "    public static void main(String[] args) {",
              "        // Trường hợp 1: ĐỐI TƯỢNG THỰC LÀ CBGD -> Downcasting HỢP LỆ",
              "        CBCC cb1 = new CBGD();      // Upcasting (tự động)",
              "        cb1.in();                   // Đa hình động: chạy CBGD.in()",
              "        CBGD gv1 = (CBGD) cb1;      // Downcasting thành công!",
              "        gv1.ganThongTin();          // Gọi được phương thức riêng của CBGD",
              "",
              "        // Trường hợp 2 (Câu 29 BT Lý thuyết): ĐỐI TƯỢNG THỰC LÀ CBCC -> CRASH!",
              "        CBCC cb2 = new CBCC();",
              "        // Vượt qua biên dịch (compile OK), NHƯNG lúc chạy ném java.lang.ClassCastException!",
              "        CBGD gv2 = (CBGD) cb2;",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "warn",
            title: "Câu 29 BT Lý thuyết — Phân biệt lỗi Biên dịch vs lỗi Runtime!",
            text: "`CBGD gv = new CBCC();` (không có ép kiểu) là **lỗi biên dịch** ngay lập tức. Còn `CBCC cb = new CBCC(); CBGD gv = (CBGD) cb;` thì trình biên dịch tạm tin bạn vì `CBGD` là lớp con của `CBCC`, nhưng khi chạy JVM kiểm tra đối tượng thực trên Heap là `CBCC` không thể biến thành `CBGD` → ném ngoại lệ runtime **`ClassCastException`** (Đáp án B)!"
          }
        ]
      },
      {
        heading: "3. Mẫu kiểm tra an toàn `instanceof` cho mảng đa hình trong bài thi thực hành",
        blocks: [
          {
            type: "p",
            text: "Trong 3 đề thi thực hành đa hình (Đề 01 `BNhan`/`BNCovid`, Đề 02 `QuocGia`/`QuocGiaPT` ở sơ đồ UML phía trên, và Đề 04 `HHoa`/`TPham`), mảng `ds` chứa lẫn lộn cả đối tượng lớp cha lẫn lớp con. **Luôn luôn bọc bước Downcasting trong `if (ds[i] instanceof LopCon)`** để không bao giờ bị `ClassCastException` khi gặp phần tử lớp cha!"
          },
          {
            type: "code",
            filename: "ThongKeQuocGiaPT.java",
            code: [
              "// Ứng dụng trực tiếp trên Đề 02 (uml-de2): QuocGia & QuocGiaPT",
              "// 1. Hiển thị tên quốc gia phát triển có GDP > 500 ở Châu Phi ('P')",
              "for (int i = 0; i < n; i++) {",
              "    if (ds[i] instanceof QuocGiaPT) {",
              "        QuocGiaPT pt = (QuocGiaPT) ds[i]; // An toàn 100%, không bao giờ ClassCastException",
              "        if (pt.getChluc() == 'P' && pt.getGDP() > 500) {",
              "            System.out.println(pt.getTenqg());",
              "        }",
              "    }",
              "}",
              "",
              "// 2. Tính GDP trung bình các nước phát triển theo 5 châu lục (A, W, M, U, P)",
              "char[] maChauLuc = { 'A', 'W', 'M', 'U', 'P' };",
              "String[] tenChauLuc = { \"Chau A\", \"Chau Au\", \"Chau My\", \"Chau Uc\", \"Chau Phi\" };",
              "for (int c = 0; c < maChauLuc.length; c++) {",
              "    float tongGDP = 0;",
              "    int dem = 0;",
              "    for (int i = 0; i < n; i++) {",
              "        if (ds[i] instanceof QuocGiaPT) {",
              "            QuocGiaPT pt = (QuocGiaPT) ds[i];",
              "            if (Character.toUpperCase(pt.getChluc()) == maChauLuc[c]) {",
              "                tongGDP += pt.getGDP();",
              "                dem++;",
              "            }",
              "        }",
              "    }",
              "    if (dem > 0) {",
              "        System.out.printf(\"%s: GDP TB = %.2f%n\", tenChauLuc[c], tongGDP / dem);",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "tip",
            title: "Mẹo phòng máy Eclipse/JDK cũ & Tránh chia cho 0",
            text: "Từ Java 16 có cú pháp gọn `if (ds[i] instanceof QuocGiaPT pt)`, nhưng máy phòng thi CTU thường cài JDK 8 hoặc JDK 11 nên hãy viết dạng 2 dòng kinh điển `if (ds[i] instanceof QuocGiaPT) { QuocGiaPT pt = (QuocGiaPT) ds[i]; }` để chắc chắn biên dịch 100%! Đồng thời khi tính trung bình theo nhóm (Đề 02), luôn kiểm tra `if (dem > 0)` trước khi chia để không in `NaN`."
          }
        ]
      }
    ],
    keyTakeaways: [
      "Upcasting (`Cha x = new Con();`) luôn hợp lệ; ngược lại `Con y = new Cha();` bị lỗi biên dịch.",
      "Quy tắc 2 thì: **biên dịch** kiểm tra trên kiểu khai báo bên trái; **thực thi** gọi phiên bản phương thức ghi đè của đối tượng thực tế bên phải (`new`).",
      "Downcasting sai bản chất đối tượng (`CBCC cb = new CBCC(); CBGD gv = (CBGD) cb;`) vượt qua biên dịch nhưng ném **`ClassCastException`** lúc chạy.",
      "Luôn kiểm tra **`if (ds[i] instanceof LopCon)`** trước khi ép kiểu xuống khi duyệt mảng đa hình trong bài thi thực hành."
    ],
    practiceChapter: 5
  },

  // =========================================================================
  // CHƯƠNG 6 — LỚP TRỪU TƯỢNG, GIAO DIỆN, MẢNG ĐỐI TƯỢNG & CHIẾN THUẬT THI
  // =========================================================================
  {
    id: "l-11",
    chapter: 6,
    code: "6.1",
    title: "Lớp trừu tượng (abstract class) & Giao diện (interface — Java 7 vs Java 8+)",
    readMin: 8,
    summary: "Phân biệt chuẩn xác abstract class và interface, cách giả lập đa kế thừa bằng implements, và giải mã triệt để xung đột Java ≤ 7 vs Java 8+ ở Câu 17 Đề cương.",
    diagram: null,
    sections: [
      {
        heading: "1. Lớp trừu tượng (`abstract class`) & Phương thức trừu tượng",
        blocks: [
          {
            type: "p",
            text: "Khi thiết kế một lớp cha mang tính **tổng quát hóa** (như `HinhHoc`, `DongVat`, `NhanVien`) mà chưa đủ chi tiết để tạo ra một đối tượng cụ thể, ta đánh dấu nó bằng từ khóa **`abstract`** (Câu 13D Đề cương):"
          },
          {
            type: "ul",
            items: [
              "**Cú pháp khai báo hợp lệ:** `public abstract class A { ... }` (hoặc `abstract public class A { ... }`). Từ khóa `abstract` bắt buộc đứng **trước** `class`; lớp mức đỉnh không được dùng `protected`, không có cặp ngoặc `()`, và không được đặt tên trùng từ khóa `int` (Câu 14 Đề cương).",
              "**Không thể tạo đối tượng trực tiếp:** Lệnh `new A()` báo lỗi biên dịch. Lớp trừu tượng chỉ dùng để khai báo **biến tham chiếu** (phục vụ đa hình) và làm lớp cha để các lớp con `extends`.",
              "**Phương thức trừu tượng (Câu 18D):** Chỉ có phần khai báo kết thúc bằng `;`, không có phần thân `{ ... }`, và đặt từ khóa `abstract` đứng trước kiểu trả về (ví dụ `public abstract double tinhLuong();`). Lớp con cụ thể (không `abstract`) bắt buộc phải ghi đè cài đặt mọi phương thức trừu tượng kế thừa được.",
              "**Quan hệ hai chiều cực dễ bẫy (Câu 17):** Một lớp có chứa phương thức trừu tượng thì **CHẮC CHẮN phải khai báo là `abstract class`**. Nhưng chiều ngược lại thì **KHÔNG bắt buộc**: một `abstract class` có thể có **0 phương thức trừu tượng** (chỉ chứa các phương thức thường bình thường)!"
            ]
          }
        ]
      },
      {
        heading: "2. Giao diện (`interface`) & Cơ chế giả lập đa kế thừa",
        blocks: [
          {
            type: "p",
            text: "**Giao diện (`interface`)** là một **bản cam kết (hợp đồng)** liệt kê các chức năng mà bất kỳ lớp nào ký kết (`implements`) đều phải thực thi (Câu 15D Đề cương). Giao diện thường được đặt tên bằng **tính từ** (kết thúc bằng `-able`/`-ible` như `Serializable`, `Comparable`, `Cloneable`, `Moveable`, `Runnable`), cũng không dùng để `new` đối tượng trực tiếp mà dùng tạo kiểu tham chiếu và chuẩn hóa hành vi."
          },
          {
            type: "ul",
            items: [
              "**Cú pháp khai báo (Câu 16C):** Dùng duy nhất từ khóa số ít `interface` (không kèm `class`), ví dụ `interface Serializable { ... }` hoặc `public interface Moveable { ... }`.",
              "**Giả lập đa kế thừa (Câu 21A & 25C):** Vì Java chỉ cho đơn kế thừa lớp (`extends`), một lớp có thể thực thi cùng lúc **nhiều giao diện** bằng từ khóa `implements` (nhớ có chữ `s` ở cả `extends` và `implements`!). Ngoài ra, một `interface` có thể `extends` nhiều `interface` khác.",
              "**Thuộc tính & Phương thức trong `interface`:** Mọi thuộc tính khai báo trong `interface` đều ngầm định là **`public static final`** (hằng số bắt buộc gán giá trị). Mọi phương thức không có thân hàm đều ngầm định là **`public abstract`** (nên không bắt buộc ghi từ khóa `abstract`)."
            ]
          },
          {
            type: "code",
            filename: "DemoAbstractInterface.java",
            code: [
              "// 1. Giao diện — đặt tên tính từ, cam kết hành vi",
              "public interface Moveable {",
              "    int MAX_SPEED = 120;         // Ngầm định: public static final",
              "    void move();                 // Ngầm định: public abstract",
              "",
              "    // Java 8+ cho phép định nghĩa thân hàm bằng default hoặc static:",
              "    default void stop() {",
              "        System.out.println(\"Dung lai.\");",
              "    }",
              "}",
              "",
              "// 2. Lớp trừu tượng — tổng quát hóa, có thể chứa cả thuộc tính & hàm thường",
              "public abstract class PhuongTien {",
              "    protected String bienSo;",
              "    public PhuongTien(String bienSo) { this.bienSo = bienSo; }",
              "    public abstract double tinhPhi(); // Phương thức trừu tượng: không có thân {}",
              "}",
              "",
              "// 3. Lớp cụ thể: đơn kế thừa 1 lớp cha + thực thi nhiều giao diện",
              "public class XeTai extends PhuongTien implements Moveable, java.io.Serializable {",
              "    public XeTai(String bienSo) { super(bienSo); }",
              "    @Override public double tinhPhi() { return 50000; }",
              "    @Override public void move()      { System.out.println(\"Xe tai \" + bienSo + \" dang chay\"); }",
              "}"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Bảng so sánh `abstract class` vs `interface` & Xung đột Java ≤ 7 vs Java 8+",
        blocks: [
          {
            type: "table",
            caption: "Đối chiếu chi tiết Lớp trừu tượng vs Giao diện (Câu 12–18, 21, 25 Đề cương)",
            headers: ["Tiêu chí", "Lớp trừu tượng (`abstract class`)", "Giao diện (`interface`)"],
            rows: [
              ["Từ khóa sử dụng", "Lớp con dùng **`extends`**", "Lớp dùng **`implements`** (interface kế thừa interface dùng `extends`)"],
              ["Đa thừa kế", "Chỉ **đơn thừa kế** (tối đa 1 lớp cha)", "**Giả lập đa thừa kế** (1 lớp `implements` nhiều interface)"],
              ["Khởi tạo `new` trực tiếp", "Không (chỉ làm kiểu tham chiếu / lớp cha)", "Không (chỉ làm kiểu tham chiếu / bản cam kết)"],
              ["Hàm xây dựng (Constructor)", "**Có** (lớp con gọi qua `super(...)`)", "**Không có** constructor"],
              ["Thuộc tính", "Phạm vi và tính thay đổi tùy ý (`private`, non-final...)", "Ngầm định **`public static final`** (hằng số)"],
              ["Phương thức có thân hàm `{}`", "Có (tự do định nghĩa phương thức thường, `static`, `final`)", "**Java ≤ 7:** KHÔNG · **Java 8+:** Có (`default`, `static`) · **Java 9+:** thêm `private`"],
              ["Phạm vi phương thức", "Tùy ý (`private`, default, `protected`, `public`)", "Không tùy ý! Ngầm định `public` (Java 9+ thêm `private`; cấm `protected`)"]
            ]
          },
          {
            type: "callout",
            kind: "errata",
            title: "Xung đột phiên bản Java kinh điển ở Câu 17 Đề cương CT176!",
            text: "Câu 17 hỏi phát biểu đúng nhất, trong đó: **17A** (*\"Lớp trừu tượng chắc chắn phải chứa phương thức trừu tượng\"*) luôn **SAI**; **17C** (*\"Phương thức giao diện có phạm vi truy cập tùy ý\"*) luôn **SAI**. Riêng **17B** viết: *\"Một lớp có phương thức trừu tượng chắc chắn là lớp trừu tượng [LUÔN ĐÚNG], và trong giao diện ta có thể định nghĩa các phương thức\"*. Nếu chấm theo **giáo trình CT176 cũ (Java ≤ 7)** thì interface không được định nghĩa thân hàm → vế sau sai → đáp án là **D (Tất cả đều sai)**. Nhưng theo **chuẩn Java 8+ hiện đại** (từ 2014), interface ĐỊNH NGHĨA được phương thức `default`/`static` → cả hai vế của **B đều ĐÚNG**! Biết rõ cả hai mốc phiên bản giúp bạn không bao giờ hoang mang khi đối chiếu đáp án."
          }
        ]
      }
    ],
    keyTakeaways: [
      "`abstract class` không thể `new` trực tiếp, có thể chứa **0 hoặc nhiều** phương thức `abstract`; nhưng lớp có chứa phương thức `abstract` thì **bắt buộc** phải là `abstract class`.",
      "`interface` là bản cam kết hành vi, thường đặt tên tính từ (`Serializable`, `Moveable`), dùng với **`implements`** để **giả lập đa thừa kế** trong Java.",
      "Thuộc tính trong `interface` mặc định là `public static final`; phương thức không thân mặc định là `public abstract` (không tùy ý chọn `protected`).",
      "Nhớ mốc **Câu 17 Đề cương**: Java ≤ 7 cấm định nghĩa thân hàm trong `interface` (chọn D), còn Java 8+ cho phép qua `default`/`static` (chọn B)."
    ],
    practiceChapter: 6
  },

  {
    id: "l-12",
    chapter: 6,
    code: "6.2",
    title: "Mảng đối tượng đa hình, Arrays.copyOf, Xử lý ngày dd-MM-yyyy & Chiến thuật đạt 10/10 Đề thực hành",
    readMin: 10,
    summary: "Tổng hợp kỹ năng chốt điểm tuyệt đối CT176: quản lý mảng đa hình CongTyWeb, mở rộng bằng Arrays.copyOf, xử lý ngày dd-MM-yyyy cho 3/4 đề thực hành và kế hoạch 40–50 phút phòng máy.",
    diagram: "uml-ltv",
    sections: [
      {
        heading: "1. Quản lý mảng đối tượng đa hình & Mở rộng động với `Arrays.copyOf`",
        blocks: [
          {
            type: "p",
            text: "Quan sát sơ đồ UML `package goi1` phía trên (`CongTyWeb ◇── 0..20 LapTrinhVien`). Để lưu trữ chung nhiều loại đối tượng thuộc cùng hệ phân cấp kế thừa (như `LTVJava` và `LTVPython`, hay `BNhan` và `BNCovid`), ta khai báo mảng mang **kiểu lớp cha**: `LapTrinhVien[] ltv = new LapTrinhVien[20];` và lưu số lượng phần tử thực tế trong biến `soLuong`."
          },
          {
            type: "ul",
            items: [
              "**Kiểm tra giới hạn chỉ số (Câu 49 Đề cương):** Mảng kích thước `20` chỉ có chỉ số từ `0` đến `19`. Điều kiện thêm phần tử bắt buộc là **`this.soLuong < 20`** (tốt hơn là `this.soLuong < this.ltv.length`) — viết `<= 20` như Câu 49A sẽ nổ `ArrayIndexOutOfBoundsException` khi `soLuong == 20`!",
              "**Tăng kích thước mảng khi đầy (Câu 50 Đề cương):** Mảng Java có độ dài cố định sau khi `new`. Muốn nới rộng thêm 1 ô (hoặc gấp đôi), dùng tiện ích chuẩn trong `java.util.Arrays`: **`this.ltv = Arrays.copyOf(this.ltv, this.ltv.length + 1);`** (tham số 1 là mảng gốc, tham số 2 là độ dài mới — chú ý không đảo ngược thứ tự như Câu 50C!)."
            ]
          },
          {
            type: "code",
            filename: "CongTyWebChuan.java",
            code: [
              "import java.util.Arrays;",
              "import java.util.Scanner;",
              "",
              "public class CongTyWeb {",
              "    private LapTrinhVien[] ltv;",
              "    private int soLuong;",
              "",
              "    public CongTyWeb() {",
              "        this.ltv = new LapTrinhVien[20];",
              "        this.soLuong = 0;",
              "    }",
              "",
              "    // Bản sửa sạch lỗi NPE của CongTyWeb.nhap() (Câu 45 Đề cương)",
              "    public void nhap() {",
              "        Scanner sc = new Scanner(System.in);",
              "        int luaChon;",
              "        do {",
              "            System.out.print(\"Chon (0: thoat; 1: LTVJava; 2: LTVPython): \");",
              "            luaChon = Integer.parseInt(sc.nextLine().trim());",
              "            if (luaChon == 1 || luaChon == 2) {",
              "                if (this.soLuong >= this.ltv.length) {",
              "                    // Câu 50A: Tự động mở rộng mảng khi vượt 20 phần tử",
              "                    this.ltv = Arrays.copyOf(this.ltv, this.ltv.length + 1);",
              "                }",
              "                this.ltv[this.soLuong] = (luaChon == 1) ? new LTVJava() : new LTVPython();",
              "                this.ltv[this.soLuong++].nhap(); // Chỉ gọi nhap() & tăng soLuong khi hợp lệ!",
              "            }",
              "        } while (luaChon != 0);",
              "    }",
              "",
              "    // Câu 49D viết an toàn (không NPE khi ngonNgu lạ hoặc null)",
              "    public void themLTV(String ngonNgu) {",
              "        if (this.soLuong >= this.ltv.length) {",
              "            this.ltv = Arrays.copyOf(this.ltv, this.ltv.length + 1);",
              "        }",
              "        if (\"Java\".equals(ngonNgu)) {",
              "            this.ltv[this.soLuong] = new LTVJava();",
              "            this.ltv[this.soLuong++].nhap();",
              "        } else if (\"Python\".equals(ngonNgu)) {",
              "            this.ltv[this.soLuong] = new LTVPython();",
              "            this.ltv[this.soLuong++].nhap();",
              "        }",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "errata",
            title: "Bug Runtime nghiêm trọng trong `CongTyWeb.nhap()` gốc (Câu 45 Đề cương)",
            text: "Trong mã nguồn PDF gốc trang 15, dòng `this.ltv[this.soLuong++].nhap();` bị đặt **bên ngoài** cả hai khối `if (luaChon == 1)` và `if (luaChon == 2)`. Hậu quả: sau khi nhập xong 10 lập trình viên, lúc người dùng gõ `0` để thoát vòng lặp `do-while`, `this.ltv[10]` vẫn là `null` nhưng lệnh đó vẫn chạy → tăng `soLuong` lên `11` rồi crash ngay với **`NullPointerException`**! Dù đáp án đề cương dự kiến cho Câu 45 là **B (10)**, khi tự code bạn nhất thiết phải đưa `.nhap()` và `soLuong++` vào trong nhánh `if` như đoạn code chuẩn ở trên."
          }
        ]
      },
      {
        heading: "2. Vũ khí xử lý ngày tháng `dd-MM-yyyy` & Xóa phần tử trong 3/4 đề thực hành",
        blocks: [
          {
            type: "p",
            text: "Câu phân loại 1.0 điểm cuối cùng trong **3 trên 4 đề thi thực hành CT176** (Đề 01, Đề 03, Đề 04) đều xoay quanh chuỗi ngày dạng `dd-MM-yyyy`. Thay vì tự cộng trừ ngày tháng năm nhuận bằng tay rất dễ sai, hãy thuộc đúng **3 dòng `java.time`** có sẵn từ Java 8:"
          },
          {
            type: "code",
            filename: "XuLyNgayVaXoaDanhSach.java",
            code: [
              "import java.time.LocalDate;",
              "import java.time.format.DateTimeFormatter;",
              "import java.time.temporal.ChronoUnit;",
              "import java.util.ArrayList;",
              "",
              "public class XuLyNgayVaXoaDanhSach {",
              "    // CHÚ Ý: MM viết HOA là tháng (Month); mm viết thường là phút (minute)!",
              "    static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern(\"dd-MM-yyyy\");",
              "",
              "    // 1. ĐỀ 01 (BNCovid): Hết 14 ngày cách ly tính đến ngày \"18-05-2021\"",
              "    static boolean hetCachLy(String ngayCachLy) {",
              "        LocalDate dStart = LocalDate.parse(ngayCachLy, FMT);",
              "        LocalDate dMoc   = LocalDate.parse(\"18-05-2021\", FMT);",
              "        return ChronoUnit.DAYS.between(dStart, dMoc) >= 14;",
              "    }",
              "",
              "    // 2. ĐỀ 03 (TheMuon): Tính số ngày mượn sách (lọc > 36 và tìm nhiều người max)",
              "    static long soNgayMuon(String nmuon, String ntra) {",
              "        LocalDate dMuon = LocalDate.parse(nmuon, FMT);",
              "        LocalDate dTra  = LocalDate.parse(ntra, FMT);",
              "        return ChronoUnit.DAYS.between(dMuon, dTra);",
              "    }",
              "",
              "    // 3. ĐỀ 04 (TPham): Xóa thực phẩm hết hạn sử dụng tính đến \"21-11-2021\"",
              "    // Dùng ArrayList<HHoa> + removeIf (hoặc duyệt NGƯỢC từ cuối về đầu) để không sót phần tử!",
              "    static void xoaThucPhamHetHan(ArrayList<HHoa> ds) {",
              "        LocalDate moc = LocalDate.parse(\"21-11-2021\", FMT);",
              "        ds.removeIf(item -> {",
              "            if (item instanceof TPham) {",
              "                LocalDate hanSD = LocalDate.parse(((TPham) item).getHansd(), FMT);",
              "                return !hanSD.isAfter(moc); // Hết hạn trước hoặc đúng ngày 21-11-2021",
              "            }",
              "            return false;",
              "        });",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "warn",
            title: "2 bẫy chết người khi xử lý ngày & tìm max trong đề thực hành!",
            text: "**(1) `dd-MM-yyyy` vs `dd-mm-yyyy`:** Đề thi ghi `dd-mm-yyyy` theo thói quen tiếng Việt, nhưng trong `DateTimeFormatter.ofPattern(...)` bắt buộc phải viết **`\"dd-MM-yyyy\"`** (chữ `MM` hoa), viết thường `mm` sẽ văng `DateTimeParseException` ngay! **(2) Tìm max có thể nhiều người đồng hạng (Đề 03):** Để liệt kê tên bạn đọc mượn lâu nhất, phải chạy **2 vòng lặp**: vòng 1 tìm giá trị `maxDays`, vòng 2 duyệt lại in tất cả thẻ có `soNgay == maxDays` (không chỉ in 1 người đầu tiên)."
          }
        ]
      },
      {
        heading: "3. Chiến thuật phân bổ 40–50 phút đạt 10/10 Đề thi Thực hành CT176",
        blocks: [
          {
            type: "p",
            text: "Cả 4 đề thi thực hành của TS. Phan Thượng Cang đều tuân theo **cấu trúc biểu điểm vàng 5.0 + 5.0 = 10.0 điểm**. Quản trị thời gian tốt giúp bạn chắc chắn đạt 8.0+ chỉ sau 30 phút và đủ bình tĩnh ăn trọn 2.0 điểm câu phân loại:"
          },
          {
            type: "table",
            caption: "Kế hoạch phân bổ thời gian tối ưu cho bài thi thực hành 40–50 phút",
            headers: ["Khung giờ", "Mục tiêu hoàn thành", "Điểm tích lũy", "Việc cần ưu tiên"],
            rows: [
              ["**Phút 0 – 3**", "Đọc đề & xác định quan hệ lớp", "0.0đ", "Chốt ngay **Kế thừa (`extends`)** hay **Kết tập (`has-a`, Đề 03)**, **Copy Constructor** hay **Có đối số (Đề 04)**, tên hàm `in()` hay `xuat()`."],
              ["**Phút 3 – 18**", "Hoàn thiện 100% **Phần A** (lớp cơ sở)", "**5.0đ**", "Khai báo lớp + 2 constructor + `nhap()` (chống trôi lệnh) + `in()`/`xuat()` + getter cần thiết + `main()` test `obj1`, `obj2`. **Chạy thử ngay!**"],
              ["**Phút 18 – 30**", "Khung **Phần B** + Danh sách `ds`", "**8.0đ**", "Khai báo lớp con/kết tập (0.5đ) + `nhap()`, `in()` (1.5đ) + `main()` nhập & xuất danh sách `n` phần tử (1.0đ)."],
              ["**Phút 30 – 42**", "2 câu truy vấn / thống kê / xóa", "**10.0đ**", "Ý lọc đơn giản làm trước (1.0đ, `instanceof` + `&&`), ý tính ngày / nhóm châu lục / xóa làm sau (1.0đ)."],
              ["**Phút 42 – 50**", "Kiểm thử biên & Nộp bài đúng quy định", "Bảo toàn 10đ", "Test nhập cả lớp cha + lớp con, kiểm tra ghi comment Họ tên/MSSV/Số đề, lưu đúng `D:\\ThiLTHDT\\src` hoặc nén `MSSV.rar` lên elcit."]
            ]
          },
          {
            type: "ul",
            items: [
              "**Checklist 6 điểm trước khi nhấn Nộp bài:** (1) Đã ghi comment `// Ho ten - MSSV - So de - So may` ở đầu cả 2 file `.java` chưa?",
              "(2) Chương trình có biên dịch sạch không lỗi đỏ trên Eclipse/javac không?",
              "(3) Nhập liên tiếp nhiều đối tượng có bị trôi lệnh `nextLine()` hoặc văng `NoSuchElementException` do lỡ đóng `sc.close()` không?",
              "(4) Mọi phương thức ghi đè (`nhap()`, `in()`) ở lớp con đã giữ đủ từ khóa `public` chưa?",
              "(5) Đã kiểm tra `instanceof` trước khi downcast (với đề Kế thừa) hoặc cấp phát `new BDoc()` trong constructor (với đề Kết tập) chưa?",
              "(6) Đã kiểm tra lại đúng tên thư mục / tên tệp `MSSV.rar` theo yêu cầu giám thị chưa (nộp sai quy định hoặc sao chép nhận 0.0đ)?"
            ]
          }
        ]
      }
    ],
    keyTakeaways: [
      "Mảng đa hình kiểm tra giới hạn `soLuong < ltv.length` (tránh off-by-one `<= 20`), chỉ gọi `.nhap()` và tăng `soLuong++` bên trong nhánh lựa chọn hợp lệ, và mở rộng bằng `Arrays.copyOf(ltv, ltv.length + 1)`.",
      "Xử lý ngày `dd-MM-yyyy` gọn sạch bằng `LocalDate.parse(str, DateTimeFormatter.ofPattern(\"dd-MM-yyyy\"))` (nhớ **`MM` viết hoa**!) và `ChronoUnit.DAYS.between(d1, d2)`.",
      "Khi xóa phần tử khỏi danh sách (Đề 04), dùng `ArrayList` + `removeIf(...)` hoặc duyệt ngược từ cuối về đầu để không bỏ sót phần tử.",
      "Ăn chắc **5.0đ Phần A** trong 15 phút đầu và chạy thử ngay trước khi chuyển sang Phần B; luôn dành 5 phút cuối kiểm tra quy cách nộp bài."
    ],
    practiceChapter: 6
  }
];
