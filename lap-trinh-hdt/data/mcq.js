// Ngân hàng 79 câu trắc nghiệm + Siêu dữ liệu CT176 (Lập trình hướng đối tượng — Java, ĐH Cần Thơ)
// Bộ 1 (id 1–29): Bài tập Lý thuyết CT176 (29 câu: CBCC · CBGD · GiangDay · GiangVienHD)
// Bộ 2 (id 30–79): Đề cương Ôn tập OOP với Java (50 câu: 30 câu lý thuyết + 20 câu đọc code goi1)

window.OOP_META = {
  courseTitle: "Lập trình hướng đối tượng",
  courseCode: "CT176",
  storageKey: "ct176_oop_study_v1",
  chapters: [
    { id: 1, short: "Chương 1", title: "Cơ bản Java, Phương thức & Kiểu dữ liệu" },
    { id: 2, short: "Chương 2", title: "Lớp, Đối tượng, Đóng gói & Phạm vi truy xuất" },
    { id: 3, short: "Chương 3", title: "Hàm xây dựng, Sao chép (Shallow/Deep) & static/final" },
    { id: 4, short: "Chương 4", title: "Kế thừa (extends/super) & Quan hệ Kết tập (has-a)" },
    { id: 5, short: "Chương 5", title: "Nạp chồng, Ghi đè & Đa hình (Upcasting/Downcasting)" },
    { id: 6, short: "Chương 6", title: "Lớp trừu tượng, Giao diện & Mảng đối tượng" }
  ],
  sets: [
    {
      id: 1,
      label: "Bài tập Lý thuyết CT176 (CBCC · CBGD · GiangDay)",
      desc: "29 câu trắc nghiệm đọc hiểu mã nguồn 3 lớp cùng package",
      from: 1,
      to: 29
    },
    {
      id: 2,
      label: "Đề cương Ôn tập OOP với Java",
      desc: "50 câu (30 câu lý thuyết OOP + 20 câu đọc code LapTrinhVien / CongTyWeb)",
      from: 30,
      to: 79
    }
  ],
  contexts: {
    "ctx-cbcc": {
      title: "Bối cảnh mã nguồn — CBCC, CBGD & GiangDay (cùng package)",
      diagram: "uml-cbcc",
      note: "Tất cả các lớp CBCC, CBGD, GiangDay và hàm main() (ở lớp khác) đều nằm TRONG CÙNG PACKAGE.",
      files: [
        {
          name: "CBCC.java",
          code: [
            "public class CBCC {                     // Cán bộ công chức",
            "    private String masocb;              // Mã số cán bộ",
            "    private String hoten;               // Họ tên",
            "    protected float hesoluong;          // Hệ số lương",
            "    int namsinh;                        // Năm sinh (default/package-private)",
            "",
            "    CBCC() { ... }",
            "",
            "    // Các phương thức",
            "    public void nhap() { ... }",
            "    public void in() { ... }",
            "    public float tienLuong() { ... }",
            "    // các phương thức khác",
            "}"
          ].join("\n")
        },
        {
          name: "CBGD.java",
          code: [
            "public class CBGD extends CBCC {        // Cán bộ giảng dạy",
            "    private int nambdgd;                // Năm bắt đầu giảng dạy",
            "    private String hocvi;               // Học vị",
            "",
            "    CBGD() { ... }",
            "",
            "    // Các phương thức",
            "    public void nhap() { ... }",
            "    public void in() { ... }",
            "    public void ganThongTin() { ... }",
            "    // các phương thức khác",
            "}"
          ].join("\n")
        },
        {
          name: "GiangDay.java",
          code: [
            "public class GiangDay {                 // Giảng dạy",
            "    // các thuộc tính",
            "    private String mon;                 // Môn học",
            "    private String lop;                 // Lớp",
            "    private int hocky;                  // Học kỳ",
            "    private CBGD giaovien;              // Giáo viên giảng dạy",
            "",
            "    // các phương thức",
            "    GiangDay() { ... }",
            "    GiangDay(GiangDay gd) { ... }",
            "    public void nhap() { ... }",
            "    public void in() { ... }",
            "    public void in(String thongtin) { ... }",
            "    public CBGD layGiaoVien() { return giaovien; }",
            "}"
          ].join("\n")
        }
      ]
    },
    "ctx-ltv": {
      title: "Bối cảnh mã nguồn — package goi1 (LapTrinhVien, LTVJava, LTVPython, CongTyWeb)",
      diagram: "uml-ltv",
      note: "Tất cả 4 lớp thuộc package goi1. Chú ý: main của LTVPython nằm TRONG CÙNG LỚP; main của 3 lớp còn lại nằm ở lớp khác cùng package goi1.",
      files: [
        {
          name: "LapTrinhVien.java",
          code: [
            "package goi1;",
            "",
            "public class LapTrinhVien {",
            "    private String cccd;",
            "    String hoTen;",
            "    protected double heSoLuong;",
            "    public String ngonNgu;",
            "",
            "    public LapTrinhVien() {",
            "        this.cccd = new String();",
            "        this.hoTen = new String();",
            "        this.heSoLuong = 0;",
            "        this.ngonNgu = new String();",
            "    }",
            "",
            "    public double layHeSoLuong() {",
            "        return this.heSoLuong;",
            "    }",
            "",
            "    public String layCCCD() {",
            "        return this.cccd;",
            "    }",
            "",
            "    public void nhap() {",
            "    }",
            "",
            "    public void in() {",
            "        System.out.println(\"[\" + this.cccd + \" - \" + this.hoTen + \" - \" + this.heSoLuong + \" - \" + this.ngonNgu + \"]\");",
            "    }",
            "}"
          ].join("\n")
        },
        {
          name: "LTVJava.java",
          code: [
            "package goi1;",
            "",
            "public class LTVJava extends LapTrinhVien {",
            "    private String chuyenNganh;",
            "    protected byte soNamKN;",
            "",
            "    public LTVJava() {}",
            "",
            "    public byte laySoNamKinhNghiem() {",
            "        return this.soNamKN;",
            "    }",
            "",
            "    public void nhap() {}",
            "    public void in() {}",
            "}"
          ].join("\n")
        },
        {
          name: "LTVPython.java",
          code: [
            "package goi1;",
            "",
            "// Lưu ý đề gốc: hàm main() đặt TRONG CÙNG LỚP LTVPython;",
            "// giả sử LapTrinhVien đã có PTXD sao chép.",
            "public class LTVPython extends LapTrinhVien {",
            "    public final static String chuyenNganh = \"Back-end\";",
            "    protected byte soNamKN;",
            "    public static int soLuong;",
            "",
            "    public LTVPython() {",
            "        super();",
            "        this.soNamKN = 0;",
            "        soLuong++;",
            "    }",
            "",
            "    public LTVPython(LTVPython ltvpy) {",
            "        super(ltvpy);",
            "        this.soNamKN = 0; // (Ghi chú: code mẫu PDF không sao chép ltvpy.soNamKN)",
            "        soLuong++;",
            "    }",
            "",
            "    public byte laySoNamKinhNghiem() {",
            "        return this.soNamKN;",
            "    }",
            "",
            "    public void nhap() {}",
            "    public void in() {}",
            "}"
          ].join("\n")
        },
        {
          name: "CongTyWeb.java",
          code: [
            "package goi1;",
            "",
            "// Giả sử LapTrinhVien đã có PTXD sao chép;",
            "// hàm main() đặt ở lớp khác cùng package goi1.",
            "public class CongTyWeb {",
            "    private LapTrinhVien[] ltv;",
            "    private int soLuong;",
            "",
            "    public CongTyWeb() {",
            "        this.ltv = new LapTrinhVien[20];",
            "        this.soLuong = 0;",
            "    }",
            "",
            "    public void nhap() {",
            "        Scanner sc = new Scanner(System.in);",
            "        int luaChon;",
            "        do {",
            "            System.out.print(\"Nhap vao lua chon (0: thoat; 1: LTVJava; 2: LTVPython): \");",
            "            luaChon = sc.nextInt();",
            "            if (luaChon == 1)",
            "                this.ltv[this.soLuong] = new LTVJava();",
            "            if (luaChon == 2)",
            "                this.ltv[this.soLuong] = new LTVPython();",
            "            this.ltv[this.soLuong++].nhap(); // Bug PDF: nhập 0 -> NullPointerException",
            "        } while (luaChon != 0);",
            "    }",
            "",
            "    public void in() {",
            "        for (int i = 0; i < this.soLuong; i++) {",
            "            this.ltv[i].in();",
            "        }",
            "    }",
            "}"
          ].join("\n")
        }
      ]
    }
  }
};

window.OOP_MCQ = [
  // ==================== BỘ 1: BÀI TẬP LÝ THUYẾT CT176 (id 1..29) ====================
  {
    id: 1,
    origLabel: "BT Lý thuyết · Câu 1",
    chapter: 1,
    set: 1,
    q: "Trong các hàm dưới đây, hàm nào là ĐÚNG?",
    options: [
      "void Ham1(int x) {\n    Scanner sc = new Scanner(System.in);\n    x = sc.nextInt();\n    System.out.print(\"x =\" + x);\n    return x;\n}",
      "void Ham2(float y) {\n    y = 10;\n    return y;\n}",
      "void Ham3() {\n    final int c = 10;\n    return c;\n}",
      "int Ham4(long z) {\n    return ((int) z + 1000);\n}"
    ],
    answer: 3,
    errata: false,
    note: "Các phương thức Ham1, Ham2, Ham3 đều khai báo kiểu trả về void nhưng lại dùng lệnh return kèm giá trị -> lỗi biên dịch (incompatible types: unexpected return value). Riêng Ham4 ép kiểu tường minh long z sang int rồi cộng 1000 được int, khớp hoàn toàn với kiểu trả về int."
  },
  {
    id: 2,
    origLabel: "BT Lý thuyết · Câu 2",
    chapter: 1,
    set: 1,
    q: "Trong các hàm dưới đây, hàm nào là SAI?",
    options: [
      "void Ham5(int a, int b) {\n    System.out.print(a + b);\n}",
      "static Ham6(String str) {\n    return \"Khoa CNTT&TT\";\n}",
      "char Ham7() {\n    return 1;\n}",
      "void Ham8() {\n    int x = 100; y = 100;\n}"
    ],
    answer: 1,
    errata: true,
    note: "Phương thức Ham6 chắc chắn SAI cú pháp vô điều kiện vì thiếu kiểu trả về (String) sau từ khóa static. Ham7 là ĐÚNG theo JLS §5.2 vì hằng nguyên 1 nằm trong miền 0..65535 được thu hẹp ngầm định sang char. LƯU Ý LỖI ĐỀ (Errata): bản in gốc ở Ham8 gõ dấu chấm phẩy ';' (int x = 100; y = 100;) thay vì dấu phẩy ','; nếu y chưa được khai báo là thuộc tính của lớp chứa Ham8 thì Ham8 cũng lỗi biên dịch (cannot find symbol: variable y)."
  },
  {
    id: 3,
    origLabel: "BT Lý thuyết · Câu 3",
    chapter: 2,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String[] args) {\n    CBCC nchuy = new CBCC();\n    ...\n}",
    q: "Cho hàm main() đặt ở lớp khác cùng package với CBCC. Câu lệnh nào tiếp theo trong hàm main() là ĐÚNG?",
    options: [
      "System.out.print(\"Ma so cua can bo Huy la : \" + nchuy.masocb);",
      "System.out.print(\"He so luong cua can bo Huy la :\" + nchuy.hesoluong);",
      "System.out.print(\"Ho ten cua can bo Huy :\" + nchuy.hoten);",
      "Cả 3 câu A, B, C phía trên đều sai."
    ],
    keepOrder: true,
    answer: 1,
    errata: false,
    note: "Trong lớp CBCC, masocb (A) và hoten (C) đều có phạm vi private nên không thể truy xuất từ lớp khác. Riêng hesoluong (B) là protected; trong Java, thành viên protected truy xuất được từ MỌI lớp nằm cùng package (kể cả không kế thừa), nên B đúng."
  },
  {
    id: 4,
    origLabel: "BT Lý thuyết · Câu 4",
    chapter: 2,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String[] args) {\n    CBCC nchuy = new CBCC();\n    ...\n}",
    q: "Cho hàm main() đặt ở lớp khác cùng package với CBCC. Câu lệnh nào tiếp theo trong hàm main() là ĐÚNG?",
    options: [
      "System.out.print(\"Thong tin cua can bo cong chuc \"); CBCC.in();",
      "System.out.print(\"In thong tin cua can bo Huy :\" + nchuy.in());",
      "System.out.print(\"In thong tin cua can bo Huy :\"); in();",
      "System.out.print(\"Thong tin cua can bo Huy la :\"); nchuy.in();"
    ],
    answer: 3,
    errata: false,
    note: "in() là phương thức đối tượng (public void, non-static): gọi qua tên lớp CBCC.in() bị lỗi; nối chuỗi '+' với phương thức void nchuy.in() bị lỗi; gọi trực tiếp in() trong hàm static main() ở lớp khác bị lỗi. Cách đúng là gọi nchuy.in(); như một câu lệnh độc lập."
  },
  {
    id: 5,
    origLabel: "BT Lý thuyết · Câu 5",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    q: "Trong lớp CBCC, nếu ta định nghĩa thêm hàm thì hàm nào dưới đây là SAI?",
    options: [
      "void in(String thongtin) { System.out.print(thongtin); in(); }",
      "void nhap(String thongtin) { Scanner sc = new Scanner(System.in); System.out.print(thongtin); nhap(); }",
      "void tienLuong() { System.out.print(hesoluong * 210000 * 1.5); }",
      "void CBCC() { hoten = \"\"; masocb = \"\"; namsinh = 1980; hesoluong = 1.92f; }"
    ],
    answer: 2,
    errata: false,
    note: "in(String) và nhap(String) nạp chồng (overloading) hợp lệ vì khác tham số so với in() và nhap(). Riêng void tienLuong() gây lỗi biên dịch vì CBCC đã có public float tienLuong() — Java KHÔNG cho nạp chồng chỉ bằng cách đổi kiểu trả về. Bẫy kinh điển: void CBCC() hoàn toàn hợp lệ về cú pháp Java vì có kiểu trả về void nên là phương thức thường trùng tên lớp, không phải hàm xây dựng."
  },
  {
    id: 6,
    origLabel: "BT Lý thuyết · Câu 6",
    chapter: 2,
    set: 1,
    context: "ctx-cbcc",
    q: "Trong lớp CBCC, ta định nghĩa thêm hàm tăng lương thì hàm nào dưới đây là ĐÚNG ý nghĩa?",
    options: [
      "float tangLuong() { return hesoluong; }",
      "float tangLuong() { return (hesoluong + 0.33f); }",
      "void tangLuong(float h) { hesoluong += h; }",
      "void tangLuong(int n) { hesoluong + n; }"
    ],
    answer: 2,
    errata: false,
    note: "Phương án trả về hesoluong không làm thay đổi gì; trả về (hesoluong + 0.33f) cũng không cập nhật trạng thái thuộc tính hesoluong; hesoluong + n; là lỗi cú pháp (biểu thức không phải câu lệnh). Chỉ void tangLuong(float h) { hesoluong += h; } cập nhật đúng hệ số lương của đối tượng."
  },
  {
    id: 7,
    origLabel: "BT Lý thuyết · Câu 7",
    chapter: 3,
    set: 1,
    context: "ctx-cbcc",
    q: "Với lớp CBCC, ta định nghĩa thêm phương thức xây dựng nào dưới đây là ĐÚNG?",
    options: [
      "cbcc(String masocb, String hoten, float hesoluong, int namsinh) { ... }",
      "CBCC() { this.CBCC(); System.out.print(\"Goi phuong thuc xay dung\"); }",
      "CBCC(CBCC cb) { ... }",
      "PhuongThucXayDung() { System.out.print(\"Day la phuong thuc xay dung\"); }"
    ],
    answer: 2,
    errata: false,
    note: "Tên phương thức xây dựng (constructor) bắt buộc trùng khớp chính xác tên lớp (Java phân biệt hoa/thường nên cbcc và PhuongThucXayDung đều sai vì thiếu kiểu trả về). CBCC() đã tồn tại sẵn trong lớp và cú pháp this.CBCC() vừa sai vừa đệ quy. Chỉ CBCC(CBCC cb) là hàm xây dựng sao chép nạp chồng hợp lệ."
  },
  {
    id: 8,
    origLabel: "BT Lý thuyết · Câu 8",
    chapter: 3,
    set: 1,
    context: "ctx-cbcc",
    q: "Với lớp CBCC, cách khai báo nào sau đây là SAI?",
    options: [
      "CBCC y = new CBCC();",
      "CBCC z = new CBCC(10);",
      "CBCC x;",
      "CBCC[] m = new CBCC[10];"
    ],
    answer: 1,
    errata: false,
    note: "Lớp CBCC chỉ định nghĩa constructor mặc định không tham số CBCC(), không có constructor 1 tham số int nên new CBCC(10) gây lỗi biên dịch. Khai báo tham chiếu CBCC x; và cấp phát mảng 10 tham chiếu CBCC[] m = new CBCC[10]; đều hoàn toàn hợp lệ."
  },
  {
    id: 9,
    origLabel: "BT Lý thuyết · Câu 9",
    chapter: 3,
    set: 1,
    context: "ctx-cbcc",
    q: "Đối với lớp CBCC thì phương thức xây dựng sao chép nào là THÍCH HỢP?",
    options: [
      "CBCC(CBCC a) { this = a; }",
      "CBCC(CBCC c) {\n    masocb = this.masocb; hoten = this.hoten;\n    namsinh = this.namsinh; hesoluong = this.hesoluong;\n}",
      "CBCC(CBCC c) {\n    masocb = new String(c.masocb); hoten = new String(c.hoten);\n    namsinh = c.namsinh; hesoluong = c.hesoluong;\n}",
      "CBCC(CBCC a) { this(a); }"
    ],
    answer: 2,
    errata: false,
    note: "this = a; lỗi biên dịch vì this là hằng tham chiếu không thể gán lại; gán masocb = this.masocb chỉ tự gán giá trị mặc định của chính this (không chép từ c); this(a); lỗi biên dịch đệ quy constructor (recursive constructor invocation). Chỉ phương án sao chép cả 4 thuộc tính từ đối tượng c sang this là thích hợp."
  },
  {
    id: 10,
    origLabel: "BT Lý thuyết · Câu 10",
    chapter: 1,
    set: 1,
    context: "ctx-cbcc",
    q: "Phương thức nào của lớp CBCC dưới đây có tham số là truyền tham chiếu?",
    options: [
      "void ganHeSoLuong(float f) { ... }",
      "void ganNamSinh(int n) { ... }",
      "void ganNamSinh(int &n) { ... }",
      "void gan(CBCC c) { ... }"
    ],
    answer: 3,
    errata: true,
    note: "float và int là kiểu nguyên thủy (truyền tham trị); int &n là cú pháp C++ gây lỗi biên dịch trong Java; CBCC c là tham số kiểu đối tượng. LƯU Ý CHUẨN JLS (Errata học thuật): Về bản chất nghiêm ngặt của ngôn ngữ Java, Java LUÔN truyền tham trị (pass-by-value) — với tham số đối tượng CBCC c, Java sao chép giá trị của địa chỉ tham chiếu. Tuy nhiên trong giáo trình CT176, tham số kiểu đối tượng được quy ước gọi là \"truyền tham chiếu\"."
  },
  {
    id: 11,
    origLabel: "BT Lý thuyết · Câu 11",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Trong lớp CBGD (kế thừa CBCC), câu lệnh nào trong hàm void ganThongTin() là SAI?",
    options: [
      "nambdgd = 1998;",
      "hesoluong = 2.15f;",
      "hoten = new String(\"Nguyen Cong Huy\");",
      "namsinh = 1973;"
    ],
    answer: 2,
    errata: false,
    note: "Bên trong lớp con CBGD (cùng package với CBCC): nambdgd là private của chính CBGD, hesoluong là protected của CBCC, namsinh là default (package-private) của CBCC nên đều truy xuất trực tiếp được. Riêng hoten là private của lớp cha CBCC nên lớp con CBGD KHÔNG thể truy xuất trực tiếp."
  },
  {
    id: 12,
    origLabel: "BT Lý thuyết · Câu 12",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    q: "Trong lớp CBGD, cách định nghĩa hàm in() nào là ĐÚNG và ĐẦY ĐỦ nhất?",
    options: [
      "void in() {\n    super();\n    System.out.print(\"nam day\" + nambdgd + \" hoc vi\" + hocvi);\n}",
      "void in() {\n    super.in();\n    System.out.print(\"nam day\" + nambdgd + \" hoc vi\" + hocvi);\n}",
      "void in() {\n    System.out.print(\"nam day\" + nambdgd + \" hoc vi\" + hocvi);\n}",
      "void in() {\n    super.in();\n}"
    ],
    answer: 1,
    errata: true,
    note: "Xét thân hàm: gọi super() ngoài constructor bị lỗi; chỉ in nambdgd và hocvi thì thiếu thông tin CBCC; chỉ gọi super.in() thì thiếu thông tin CBGD -> gọi super.in() rồi in thêm nambdgd, hocvi là đầy đủ nhất. CẢNH BÁO LỖI ĐỀ GỐC (Errata): CBCC.in() được khai báo là public void in(), nhưng cả 4 phương án trong đề đều lược bỏ từ khóa public (thành default). Khi biên dịch Java thật, cả 4 đều báo lỗi 'attempting to assign weaker access privileges; was public' — chuẩn phải viết public void in()."
  },
  {
    id: 13,
    origLabel: "BT Lý thuyết · Câu 13",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Giả sử trong lớp CBCC đã có định nghĩa phương thức xây dựng sao chép, cách định nghĩa phương thức xây dựng sao chép nào trong lớp CBGD là ĐÚNG?",
    options: [
      "CBGD(CBGD cb) {\n    masocb = cb.masocb; hoten = cb.hoten; hesoluong = cb.hesoluong;\n    namsinh = cb.namsinh; hocvi = cb.hocvi; nambdgd = cb.nambdgd;\n}",
      "CBGD(CBGD cb) {\n    super(cb);\n    hocvi = new String(cb.hocvi);\n    nambdgd = cb.nambdgd;\n}",
      "CBGD(CBGD cb) {\n    CBCC(cb);\n    hocvi = this.hocvi;\n    nambdgd = this.nambdgd;\n}",
      "CBGD(String mascb, String ht, float hso, int nsinh, String hvi, int nambd) {\n    super(mascb, ht, hso, nsinh);\n    hocvi = new String(hvi);\n    nambdgd = nambd;\n}"
    ],
    answer: 1,
    errata: false,
    note: "Gán trực tiếp masocb, hoten bị lỗi vì là private của CBCC; gọi CBCC(cb) sai cú pháp (phải dùng super(cb)) và tự gán this.hocvi; phương án 6 tham số không phải hàm xây dựng sao chép (và CBCC không có constructor 4 tham số). Chỉ CBGD(CBGD cb) gọi super(cb); (upcasting CBGD sang CBCC) rồi sao chép hocvi và nambdgd là đúng."
  },
  {
    id: 14,
    origLabel: "BT Lý thuyết · Câu 14",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String args[]) {\n    CBGD nchuy = new CBGD();\n    ...\n}",
    q: "Cho hàm main() ở lớp khác cùng package như trên. Câu lệnh nào tiếp theo trong hàm main() là ĐÚNG?",
    options: [
      "System.out.print(\"Nam sinh cua can bo Huy: \" + nchuy.namsinh);",
      "nchuy.nhap();",
      "System.out.print(\"Tien luong cua giao vien Huy la: \" + nchuy.tienLuong());",
      "Cả 3 câu A, B, C phía trên đều đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "A đúng vì namsinh là thuộc tính default của CBCC cùng package nên CBGD kế thừa và main() cùng package truy cập được; B đúng vì nhap() là public void của CBGD; C đúng vì tienLuong() là public float kế thừa từ CBCC và nối chuỗi hợp lệ với '+' -> Cả 3 đều đúng."
  },
  {
    id: 15,
    origLabel: "BT Lý thuyết · Câu 15",
    chapter: 2,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String[] args) {\n    CBCC nchuy = new CBCC();\n    ...\n}",
    q: "Cho hàm main() ở lớp khác cùng package như trên. Câu lệnh nào tiếp theo trong hàm main() là ĐÚNG?",
    options: [
      "System.out.print(nchuy.namsinh());",
      "System.out.print(nchuy.hoten);",
      "nchuy.ganThongTin();",
      "Cả 3 câu A, B, C phía trên đều sai."
    ],
    keepOrder: true,
    answer: 3,
    errata: true,
    note: "CẢNH BÁO BẪY THỊ GIÁC (Errata/OCR): Ở A, nchuy.namsinh() có cặp dấu ngoặc '()' như lời gọi phương thức, trong khi namsinh là THUỘC TÍNH int -> lỗi biên dịch (nhiều bản OCR nhận nhầm ngoặc thành chữ). B sai vì hoten là private trong CBCC. C sai vì nchuy thuộc lớp cha CBCC không có phương thức ganThongTin() (chỉ có ở lớp con CBGD). Do đó cả 3 câu A, B, C đều sai."
  },
  {
    id: 16,
    origLabel: "BT Lý thuyết · Câu 16",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    q: "Trong việc sử dụng lớp CBCC và CBGD, khai báo nào sau đây là SAI?",
    options: [
      "CBCC ttngoan = new CBCC();",
      "CBGD ttngoan = new CBGD();",
      "CBCC ttngoan = new CBGD();",
      "CBGD ttngoan = new CBCC();"
    ],
    answer: 3,
    errata: false,
    note: "CBCC ttngoan = new CBGD(); hợp lệ nhờ upcasting (biến tham chiếu lớp cha trỏ tới đối tượng lớp con). Ngược lại, CBGD ttngoan = new CBCC(); gây lỗi biên dịch vì đối tượng lớp cha không tự động là một lớp con (incompatible types)."
  },
  {
    id: 17,
    origLabel: "BT Lý thuyết · Câu 17",
    chapter: 3,
    set: 1,
    context: "ctx-cbcc",
    q: "Bên ngoài lớp GiangDay (trong cùng package), cách sao chép giá trị cho đối tượng g1 từ g2 của lớp GiangDay nào là ĐÚNG?",
    options: [
      "g1 = g2;",
      "g1 = g2.clone();",
      "g1 = new GiangDay(g2);",
      "g1.GiangDay(g2);"
    ],
    answer: 2,
    errata: false,
    note: "g1 = g2; chỉ là gán tham chiếu (cùng trỏ một đối tượng); g2.clone() lỗi biên dịch vì Object.clone() là protected, trả về Object, ném CloneNotSupportedException và GiangDay không cài Cloneable; g1.GiangDay(g2) sai cú pháp gọi constructor. Chỉ g1 = new GiangDay(g2); gọi đúng hàm xây dựng sao chép (phạm vi default, cùng package)."
  },
  {
    id: 18,
    origLabel: "BT Lý thuyết · Câu 18",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    code: "// Trong lớp GiangDay:\nvoid nhap() {\n    Scanner sc = new Scanner(System.in);\n    // ...\n}",
    q: "Phần thân định nghĩa nào cho hàm nhap() trong lớp GiangDay là ĐÚNG?",
    options: [
      "mon = sc.nextLine(); lop = sc.nextLine(); hocky = sc.nextInt(); giaovien = sc.nextLine();",
      "mon = sc.nextLine(); lop = sc.nextLine(); hocky = sc.nextInt(); giaovien.nhap();",
      "new GiangDay(); giaovien = sc.nextLine();",
      "mon = sc.nextLine(); lop = sc.nextLine(); hocky = sc.nextInt(); CBGD.nhap();"
    ],
    answer: 1,
    errata: false,
    note: "giaovien có kiểu CBGD nên không thể gán trực tiếp String từ sc.nextLine(); CBGD.nhap() sai vì nhap() không phải phương thức static. Phải gọi giaovien.nhap(); (Lưu ý thực tế: đề lược bỏ từ khóa public trước void nhap() cho gọn, và giaovien phải được khởi tạo new CBGD() trước để tránh NullPointerException)."
  },
  {
    id: 19,
    origLabel: "BT Lý thuyết · Câu 19",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Trong lớp GiangDay, ta định nghĩa thêm hàm nào dưới đây là ĐÚNG?",
    options: [
      "String layHoTenGV() { return giaovien.layHoTen(); }",
      "float layHeSoLuongGV() { return (giaovien.hesoluong); }",
      "void layThongTinGV() { return giaovien; }",
      "void nhapThongTinCC() { giaovien.CBCC.nhap(); }"
    ],
    answer: 1,
    errata: false,
    note: "CBCC và CBGD trong đề không có phương thức layHoTen(); void layThongTinGV() lỗi vì void không được return giá trị; giaovien.CBCC.nhap() sai cú pháp Java. Chỉ float layHeSoLuongGV() { return (giaovien.hesoluong); } đúng vì hesoluong là protected trong CBCC và GiangDay nằm cùng package."
  },
  {
    id: 20,
    origLabel: "BT Lý thuyết · Câu 20",
    chapter: 2,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String[] args) {\n    GiangDay gd = new GiangDay();\n    gd.nhap();\n    ...\n}",
    q: "Cho hàm main() ở lớp khác cùng package như trên. Dòng lệnh nào tiếp theo trong hàm main() là ĐÚNG?",
    options: [
      "System.out.print(\"Thong tin ve giao vien :\"); (gd.layGiaoVien()).in;",
      "System.out.print(\"Tien luong cua giao vien :\" + gd.layGiaoVien().tienLuong());",
      "System.out.print(\"Thong tin can bo cong chuc cua giao vien :\"); gd.giaovien.CBCC.in();",
      "System.out.print(\"Nam sinh cua giao vien :\" + gd.giaovien.namsinh);"
    ],
    answer: 1,
    errata: false,
    note: "(gd.layGiaoVien()).in thiếu cặp ngoặc '()' của phương thức in(); gd.giaovien.CBCC.in() và gd.giaovien.namsinh đều bị lỗi vì giaovien được khai báo private trong GiangDay (main ở lớp khác không truy cập được dù cùng package). Chỉ gd.layGiaoVien().tienLuong() truy xuất qua getter public hợp lệ."
  },
  {
    id: 21,
    origLabel: "BT Lý thuyết · Câu 21",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Lớp nào thể hiện quan hệ \"has-a\" (có một)?",
    options: [
      "CBGD có CBCC",
      "GiangDay có CBGD",
      "CBGD có GiangDay",
      "CBCC có GiangDay"
    ],
    answer: 1,
    errata: false,
    note: "Lớp GiangDay chứa thuộc tính private CBGD giaovien; — đây là quan hệ kết tập / thành phần (composition/aggregation, \"has-a\": GiangDay có một CBGD). Trong khi đó CBGD extends CBCC là quan hệ kế thừa \"is-a\"."
  },
  {
    id: 22,
    origLabel: "BT Lý thuyết · Câu 22",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Quan hệ giữa lớp CBGD và CBCC thể hiện tính chất nào của lập trình hướng đối tượng?",
    options: [
      "Tính đóng gói",
      "Tính trừu tượng",
      "Tính kế thừa",
      "Tính đa hình"
    ],
    answer: 2,
    errata: false,
    note: "Khai báo public class CBGD extends CBCC thể hiện trực tiếp tính kế thừa (Inheritance) trong OOP."
  },
  {
    id: 23,
    origLabel: "BT Lý thuyết · Câu 23",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Lớp CBGD kế thừa những thành phần nào từ CBCC?",
    options: [
      "Chỉ thuộc tính protected và public",
      "Chỉ thuộc tính private",
      "Mọi thuộc tính và phương thức trừ constructors",
      "Tất cả phương thức nhưng không có thuộc tính"
    ],
    answer: 2,
    errata: true,
    note: "Theo chương trình CT176, mỗi đối tượng CBGD sở hữu mọi thuộc tính và phương thức của lớp cha CBCC ngoại trừ constructor (nhất quán với Câu 24: tổng 6 thuộc tính). LƯU Ý CHUẨN JLS §8.2 (Errata học thuật): Theo đặc tả ngôn ngữ Java chính thức, các thành viên private của lớp cha KHÔNG được gọi là \"kế thừa\" theo nghĩa truy cập trực tiếp bằng tên ở lớp con, dù vùng nhớ trạng thái của chúng vẫn tồn tại trong mỗi thực thể lớp con và được truy cập gián tiếp qua phương thức lớp cha."
  },
  {
    id: 24,
    origLabel: "BT Lý thuyết · Câu 24",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    q: "Lớp CBGD có bao nhiêu thuộc tính và có thể truy xuất trực tiếp đến bao nhiêu thuộc tính?",
    options: [
      "2 - 2",
      "4 - 2",
      "6 - 4",
      "6 - 6"
    ],
    answer: 2,
    errata: true,
    note: "Tổng số thuộc tính của một đối tượng CBGD = 6: gồm 4 thuộc tính từ CBCC (masocb, hoten, hesoluong, namsinh) + 2 thuộc tính riêng của CBGD (nambdgd, hocvi). Số thuộc tính truy xuất trực tiếp được bên trong lớp CBGD = 4: hesoluong (protected), namsinh (default cùng package), nambdgd và hocvi (private của CBGD); không truy xuất trực tiếp được masocb, hoten (private của CBCC). LƯU Ý BẢN SCAN PDF (Errata): sinh viên trên bản scan Studocu khoanh nhầm sang A (2 - 2); đáp án đúng chắc chắn là 6 - 4."
  },
  {
    id: 25,
    origLabel: "BT Lý thuyết · Câu 25",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    q: "Phương thức in() trong cả CBCC và CBGD thể hiện khái niệm nào?",
    options: [
      "Nạp chồng phương thức (overloading)",
      "Tính bao gói",
      "Ghi đè phương thức (overriding)",
      "Tính trừu tượng"
    ],
    answer: 2,
    errata: false,
    note: "public void in() trong lớp con CBGD có cùng tên và cùng danh sách tham số rỗng () với public void in() của lớp cha CBCC -> đây là ghi đè phương thức (Method Overriding)."
  },
  {
    id: 26,
    origLabel: "BT Lý thuyết · Câu 26",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String args[]) {\n    CBCC cb = new CBGD();\n    cb.in();\n    // ...\n}",
    q: "Đoạn code trên sử dụng đặc điểm gì của lập trình hướng đối tượng?",
    options: [
      "Đóng gói",
      "Trừu tượng",
      "Đa hình",
      "Kế thừa"
    ],
    answer: 2,
    errata: false,
    note: "Biến tham chiếu kiểu lớp cha (CBCC cb) trỏ tới đối tượng thực kiểu lớp con (new CBGD()), khi gọi cb.in() Java thực hiện liên kết động (dynamic binding) gọi CBGD.in() -> thể hiện tính đa hình (Polymorphism)."
  },
  {
    id: 27,
    origLabel: "BT Lý thuyết · Câu 27",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String args[]) {\n    CBGD gv = new CBGD();\n    CBCC cb = gv;\n    cb.nhap();\n}",
    q: "Đoạn code trên sẽ cho kết quả gì?",
    options: [
      "Lỗi NullPointerException",
      "Gọi hàm nhap() của lớp CBCC",
      "Gọi hàm nhap() của lớp CBGD",
      "Không tương thích tham chiếu và đối tượng"
    ],
    answer: 2,
    errata: false,
    note: "cb có kiểu khai báo là CBCC nhưng tham chiếu tới đối tượng thực sự trên Heap là CBGD (upcasting hợp lệ). Vì nhap() được ghi đè trong CBGD, cơ chế đa hình động tại thời điểm chạy sẽ gọi nhap() của lớp CBGD."
  },
  {
    id: 28,
    origLabel: "BT Lý thuyết · Câu 28",
    chapter: 4,
    set: 1,
    context: "ctx-cbcc",
    code: "public class GiangVienHD extends CBGD {\n    private String detai;\n}",
    q: "Ta định nghĩa thêm lớp GiangVienHD (trong cùng package) như trên. Lớp GiangVienHD truy xuất trực tiếp được đến những thuộc tính nào?",
    options: [
      "masocb, hoten, hesoluong, namsinh, nambdgd, hocvi, detai",
      "masocb, hoten, hesoluong, namsinh, detai",
      "hesoluong, namsinh, detai",
      "namsinh, detai"
    ],
    answer: 2,
    errata: false,
    note: "Từ CBCC: hesoluong (protected) và namsinh (default cùng package) truy xuất được; masocb, hoten (private) bị ẩn. Từ CBGD: nambdgd và hocvi đều là private nên lớp con GiangVienHD KHÔNG truy xuất trực tiếp được. Cộng thêm detai (private của chính GiangVienHD) -> kết quả là: hesoluong, namsinh, detai."
  },
  {
    id: 29,
    origLabel: "BT Lý thuyết · Câu 29",
    chapter: 5,
    set: 1,
    context: "ctx-cbcc",
    code: "public static void main(String args[]) {\n    CBCC cb = new CBCC();\n    CBGD gv = (CBGD) cb;\n    // ...\n}",
    q: "Khi thực thi hàm main trên, chúng ta sẽ có kết quả gì?",
    options: [
      "Không có lỗi xảy ra, ép kiểu upcasting",
      "Lỗi runtime ClassCastException",
      "Không có lỗi xảy ra, ép kiểu downcasting",
      "Lỗi NullPointerException"
    ],
    answer: 1,
    errata: false,
    note: "Đối tượng thực tế cấp phát trên Heap là new CBCC() (không phải CBGD). Lệnh ép kiểu xuống (downcasting) tường minh (CBGD) cb vượt qua trình biên dịch nhưng khi chạy sẽ ném ngoại lệ java.lang.ClassCastException."
  },

  // ==================== BỘ 2: ĐỀ CƯƠNG ÔN TẬP OOP VỚI JAVA (id 30..79) ====================
  {
    id: 30,
    origLabel: "Đề cương · Câu 1",
    chapter: 1,
    set: 2,
    q: "Trong Java có mấy kiểu dữ liệu nguyên thủy?",
    options: [
      "4",
      "5",
      "8",
      "7"
    ],
    answer: 2,
    errata: false,
    note: "Java có đúng 8 kiểu nguyên thủy (primitive types): 4 kiểu số nguyên (byte, short, int, long), 2 kiểu số thực (float, double), 1 kiểu ký tự (char), và 1 kiểu logic (boolean). Lưu ý: String là kiểu tham chiếu (class java.lang.String), không phải kiểu nguyên thủy."
  },
  {
    id: 31,
    origLabel: "Đề cương · Câu 2",
    chapter: 1,
    set: 2,
    q: "Trong Java, khai báo nào dưới đây là đúng?",
    options: [
      "int a[5];",
      "Integer X;",
      "String s = null;",
      "int[] a = new int(3);"
    ],
    answer: 2,
    errata: true,
    note: "int a[5]; sai cú pháp (C/C++); int[] a = new int(3); sai ngoặc (phải dùng new int[3]). String s = null; hoàn toàn đúng. CẢNH BÁO LỖI ĐỀ (Errata — 2 đáp án hợp lệ): Integer X; CŨNG biên dịch hoàn toàn hợp lệ trong Java vì java.lang.Integer là lớp wrapper có sẵn (tự động import) và X là định danh hợp lệ (nếu là biến cục bộ chỉ cần khởi tạo trước khi đọc). Nhiều khả năng tác giả đặt Integer X; làm nhiễu (nhầm với int) và dự định chọn String s = null;."
  },
  {
    id: 32,
    origLabel: "Đề cương · Câu 3",
    chapter: 1,
    set: 2,
    q: "Trong Java, hàm nào sau đây là đúng?",
    options: [
      "void nhapGiaTri(int x) { Scanner sc = new Scanner(System.int); x = sc.nextInt(); }",
      "int giaTriNguyen(char c) { return (long)c; }",
      "int giaTriThuc(int x) { return double(x); }",
      "int giaTriSo(char c) { return (byte)c; }"
    ],
    answer: 3,
    errata: false,
    note: "System.int sai (phải là System.in); return (long)c; lỗi thu hẹp ngầm long -> int; double(x) sai cú pháp ép kiểu kiểu C++ và không ngầm đổi double -> int. Riêng int giaTriSo(char c) { return (byte)c; } hợp lệ: (byte)c ép tường minh char -> byte, sau đó return tự động mở rộng (widening) byte -> int."
  },
  {
    id: 33,
    origLabel: "Đề cương · Câu 4",
    chapter: 1,
    set: 2,
    code: "String s2 = \"xyz\", s1 = \"\";\nvoid saoChep(String s1, String s2) {\n    s1 = s2;\n    s2 = \"abc\";\n}",
    q: "Hàm dưới đây sẽ trả về kết quả gì?",
    options: [
      "s1 = null, s2 = \"xyz\"",
      "s1 = \"\", s2 = \"abc\"",
      "s1 = \"xyz\", s2 = \"abc\"",
      "s1 = \"abc\", s2 = \"abc\""
    ],
    answer: 2,
    errata: true,
    note: "CẢNH BÁO LỖI NGHIÊM TRỌNG TRONG ĐỀ (Errata): (1) Hàm trả về void nên không có giá trị trả về. (2) Java truyền tham trị (pass-by-value) và tham số s1, s2 che khuất biến ngoài nên sau khi gọi saoChep(s1, s2), hai biến ngoài GIỮ NGUYÊN s1 = \"\", s2 = \"xyz\" — không có trong A–D! (3) Đáp án dự kiến C (s1 = \"xyz\", s2 = \"abc\") chỉ đúng với giá trị của 2 tham số cục bộ bên trong thân hàm lúc kết thúc (String bất biến nên s2 = \"abc\" không làm đổi \"xyz\" mà s1 đang trỏ)."
  },
  {
    id: 34,
    origLabel: "Đề cương · Câu 5",
    chapter: 4,
    set: 2,
    q: "Đặc trưng hóa trong thừa kế của Java còn được gọi là:",
    options: [
      "Thêm thuộc tính",
      "Thêm phương thức",
      "Thêm chức năng",
      "Tất cả đều sai"
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Theo bài giảng Kế thừa CT176: Mở rộng (Extension) là thêm thuộc tính / thêm phương thức / thêm chức năng mới (= A, B, C); còn Đặc trưng hóa (Specialization) là định nghĩa lại / nạp đè (overriding) các phương thức đã có của lớp cha -> chọn Tất cả đều sai."
  },
  {
    id: 35,
    origLabel: "Đề cương · Câu 6",
    chapter: 4,
    set: 2,
    q: "Có mấy cách để tạo một lớp con thừa kế một lớp cha trong Java?",
    options: [
      "1",
      "3",
      "2",
      "4"
    ],
    answer: 1,
    errata: true,
    note: "Đáp án in đậm trong PDF gốc là 3 (theo khái niệm giáo trình CT176): (1) Mở rộng (thêm thuộc tính/phương thức), (2) Đặc trưng hóa (nạp đè phương thức lớp cha), (3) Kết hợp cả hai. LƯU Ý KỸ THUẬT (Errata diễn đạt): Về mặt cú pháp ngôn ngữ Java, chỉ có duy nhất 1 từ khóa (extends) để khai báo lớp con kế thừa lớp cha."
  },
  {
    id: 36,
    origLabel: "Đề cương · Câu 7",
    chapter: 5,
    set: 2,
    q: "Có mấy cách để nạp chồng phương thức trong Java?",
    options: [
      "1",
      "2",
      "4",
      "3"
    ],
    answer: 3,
    errata: false,
    note: "Đáp án in đậm trong PDF gốc là 3 cách nạp chồng phương thức (Method Overloading): (1) đổi số lượng tham số, (2) đổi kiểu dữ liệu tham số, (3) đổi thứ tự kiểu dữ liệu các tham số. Chỉ đổi kiểu trả về hoặc đổi tên biến tham số KHÔNG phải nạp chồng."
  },
  {
    id: 37,
    origLabel: "Đề cương · Câu 8",
    chapter: 5,
    set: 2,
    q: "Nạp chồng và nạp đè khác nhau ở chỗ:",
    options: [
      "Nạp chồng có thay đổi tham số, nạp đè giữ nguyên toàn bộ phần khai báo hàm.",
      "Có thể nạp chồng ở lớp hiện tại hoặc lớp con cháu, nạp đè chỉ xảy ra ở lớp con cháu.",
      "A và B đúng.",
      "A và B sai."
    ],
    keepOrder: true,
    answer: 2,
    errata: true,
    note: "Ý B hoàn toàn đúng. Đáp án CT176 dự kiến là C (A và B đúng). LƯU Ý CHUẨN JLS §8.4.8.3 (Errata): Ý A nói nạp đè \"giữ nguyên toàn bộ phần khai báo hàm\" là chưa thật chặt từ Java 5+: nạp đè bắt buộc giữ nguyên chữ ký (tên + danh sách kiểu tham số), nhưng ĐƯỢC PHÉP trả về lớp con (covariant return type), mở rộng phạm vi truy cập (ví dụ protected -> public), thu hẹp/bỏ ngoại lệ checked trong throws, hoặc bỏ abstract / thêm final."
  },
  {
    id: 38,
    origLabel: "Đề cương · Câu 9",
    chapter: 5,
    set: 2,
    q: "Các kiểu của tái định nghĩa là:",
    options: [
      "Đổi kiểu tham số, đổi thứ tự kiểu tham số, đổi số lượng tham số.",
      "Đổi tham số, đổi kiểu trả về, đổi số lượng tham số.",
      "Đổi tham số, đổi kiểu trả về, đổi số lượng tham số, đổi thứ tự kiểu tham số.",
      "Đổi tham số, đổi tên hàm, đổi kiểu trả về."
    ],
    answer: 0,
    errata: true,
    note: "CẢNH BÁO LỆCH THUẬT NGỮ (Errata): Trong tiếng Việt OOP chuẩn, \"tái định nghĩa\" thường chỉ nạp đè (overriding), nhưng nội dung 4 lựa chọn rõ ràng đang hỏi về 3 kiểu nạp chồng phương thức (overloading, khớp Câu 7): đổi kiểu tham số, đổi thứ tự kiểu tham số, đổi số lượng tham số. Các phương án khác sai vì gộp \"đổi kiểu trả về\" hoặc \"đổi tên hàm\"."
  },
  {
    id: 39,
    origLabel: "Đề cương · Câu 10",
    chapter: 2,
    set: 2,
    q: "Tính bao gói trong Java thể hiện ở mấy mặt?",
    options: [
      "1",
      "2",
      "3",
      "4"
    ],
    answer: 1,
    errata: false,
    note: "Tính bao gói (Encapsulation) thể hiện ở 2 mặt (khớp trực tiếp Câu 11): (1) Gom nhóm thuộc tính và phương thức vào chung một lớp/đối tượng, và (2) Kiểm soát truy cập / che giấu thông tin qua phạm vi truy cập (private, default, protected, public)."
  },
  {
    id: 40,
    origLabel: "Đề cương · Câu 11",
    chapter: 2,
    set: 2,
    q: "Tính bao gói trong Java thể hiện ở các đặc điểm:",
    options: [
      "Các thuộc tính, phương thức được gom vào chung một lớp hoặc đối tượng.",
      "Các thuộc tính, phương thức tồn tại riêng rẽ.",
      "Phạm vi truy cập.",
      "A và C đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Khớp trực tiếp với 2 mặt của tính bao gói ở Câu 10: gom nhóm thuộc tính + phương thức vào một lớp/đối tượng (A) và áp dụng phạm vi truy cập để che giấu thông tin (C)."
  },
  {
    id: 41,
    origLabel: "Đề cương · Câu 12",
    chapter: 4,
    set: 2,
    q: "Thừa kế trong Java chỉ cho phép:",
    options: [
      "Đơn và đa thừa kế",
      "Thừa kế tối đa 2 lớp cha",
      "Đơn thừa kế",
      "Thừa kế các lớp trừu tượng"
    ],
    answer: 2,
    errata: false,
    note: "Đối với lớp (class), Java chỉ cho phép đơn thừa kế (mỗi lớp chỉ extends tối đa 1 lớp cha trực tiếp). Để giả lập đa thừa kế, Java dùng giao diện (một class có thể implements nhiều interface, và một interface có thể extends nhiều interface khác)."
  },
  {
    id: 42,
    origLabel: "Đề cương · Câu 13",
    chapter: 6,
    set: 2,
    q: "Trong Java, lớp trừu tượng là lớp:",
    options: [
      "Tổng quát hóa.",
      "Không thể tạo đối tượng.",
      "Dùng để tạo tham chiếu và các lớp con.",
      "Tất cả đều đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Lớp trừu tượng (abstract class) biểu diễn khái niệm tổng quát hóa, không thể khởi tạo đối tượng trực tiếp bằng new AbstractClass(), và được dùng để khai báo biến tham chiếu đa hình cũng như làm lớp cha cho các lớp con kế thừa."
  },
  {
    id: 43,
    origLabel: "Đề cương · Câu 14",
    chapter: 6,
    set: 2,
    q: "Cách khai báo lớp trừu tượng trong Java nào dưới đây là đúng?",
    options: [
      "public abstract class A{}",
      "abstract class int{}",
      "protected abstract class A(){}",
      "public class abstract A{}"
    ],
    answer: 0,
    errata: false,
    note: "int là từ khóa không thể đặt làm tên lớp; lớp top-level không được dùng protected và không có dấu '()'; từ khóa abstract phải đứng trước class (viết public abstract class A{} hoặc abstract public class A{} đều hợp lệ)."
  },
  {
    id: 44,
    origLabel: "Đề cương · Câu 15",
    chapter: 6,
    set: 2,
    q: "Trong Java, giao diện là:",
    options: [
      "Một bản cam kết các chức năng sẽ thực thi.",
      "Không dùng để tạo đối tượng, chỉ dùng để tạo tham chiếu và tạo lớp.",
      "Thường được đặt tên bằng tính từ.",
      "Tất cả đều đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Giao diện (interface) đóng vai trò bản hợp đồng cam kết các chức năng mà lớp cài đặt (implements) phải cung cấp, không tạo đối tượng trực tiếp (chỉ làm kiểu tham chiếu / khuôn mẫu cho lớp thực thi), và theo quy ước Java thường đặt tên bằng tính từ (-able/-ible như Serializable, Comparable, Runnable)."
  },
  {
    id: 45,
    origLabel: "Đề cương · Câu 16",
    chapter: 6,
    set: 2,
    q: "Cách khai báo giao diện trong Java nào dưới đây là đúng?",
    options: [
      "interface class A{}",
      "interfaces Moveable{}",
      "interface Serializable{}",
      "class interface B{}"
    ],
    answer: 2,
    errata: false,
    note: "Từ khóa khai báo giao diện trong Java là interface (số ít, không đi kèm từ khóa class). Khai báo interface Serializable{} hợp lệ với phạm vi mặc định (package-private)."
  },
  {
    id: 46,
    origLabel: "Đề cương · Câu 17",
    chapter: 6,
    set: 2,
    q: "Phát biểu nào dưới đây là đúng nhất?",
    options: [
      "Lớp trừu tượng chắc chắn phải chứa phương thức trừu tượng.",
      "Một lớp có phương thức trừu tượng chắc chắn là lớp trừu tượng, và trong giao diện ta có thể định nghĩa các phương thức.",
      "Các phương thức của giao diện có phạm vi truy cập tùy ý.",
      "Tất cả đều sai."
    ],
    keepOrder: true,
    answer: 3,
    errata: true,
    note: "A chắc chắn SAI (abstract class có thể không có phương thức trừu tượng nào). C chắc chắn SAI (phương thức trong interface mặc định public; Java 9+ thêm private, không được tùy ý dùng protected/default). CẢNH BÁO PHIÊN BẢN JAVA 7 vs JAVA 8+ (Errata): Ở B, vế 1 luôn đúng; vế 2 (\"định nghĩa các phương thức\" = viết thân hàm trong giao diện) là SAI theo giáo trình cũ CT176 / Java <= 7 -> đáp án thi cũ là D (Tất cả đều sai). Nhưng từ Java 8+ (2014), interface CÓ THỂ định nghĩa thân phương thức default, static (và private từ Java 9+) -> theo chuẩn Java hiện đại thì B ĐÚNG!"
  },
  {
    id: 47,
    origLabel: "Đề cương · Câu 18",
    chapter: 6,
    set: 2,
    q: "Phương thức trừu tượng là phương thức:",
    options: [
      "Chỉ có phần khai báo, không có phần định nghĩa.",
      "Có từ khóa abstract đứng trước kiểu trả về.",
      "A đúng, B sai.",
      "A, B đều đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Phương thức trừu tượng chỉ có phần khai báo kết thúc bằng ';' (không có thân '{ ... }') và trong lớp trừu tượng phải ghi từ khóa abstract trước kiểu trả về (ví dụ public abstract void ve();). Lưu ý nhỏ: bên trong interface, mọi phương thức trừu tượng ngầm định là public abstract nên từ khóa abstract có thể lược bỏ."
  },
  {
    id: 48,
    origLabel: "Đề cương · Câu 19",
    chapter: 3,
    set: 2,
    q: "Thuộc tính tĩnh là thuộc tính:",
    options: [
      "Dùng chung cho tất cả các đối tượng.",
      "Đại diện cho đối tượng cụ thể.",
      "Đại diện cho lớp.",
      "A và C đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Thuộc tính tĩnh (static / class variable) đại diện cho cả lớp (chỉ có 1 vùng nhớ duy nhất gắn với lớp) và được dùng chung cho mọi đối tượng thuộc lớp đó -> A và C đúng."
  },
  {
    id: 49,
    origLabel: "Đề cương · Câu 20",
    chapter: 3,
    set: 2,
    q: "Hàm tĩnh là hàm:",
    options: [
      "Chỉ có thể được gọi từ tên lớp.",
      "Có thể được gọi từ tên lớp và đối tượng, chỉ có thể truy cập các thuộc tính tĩnh và hàm tĩnh.",
      "Có thể được gọi từ tên lớp và đối tượng, có thể truy cập các thuộc tính và hàm bất kì.",
      "Chỉ có thể được gọi từ đối tượng, có thể truy cập các thuộc tính và hàm bất kì."
    ],
    answer: 1,
    errata: false,
    note: "Hàm static của lớp có thể gọi qua TenLop.tenHam() (khuyến nghị) hoặc doiTuong.tenHam() (hợp lệ cú pháp), và bên trong không có con trỏ this nên chỉ truy cập trực tiếp được các thành phần static. Lưu ý bổ sung: hàm static vẫn có thể truy cập thành phần non-static gián tiếp thông qua một tham chiếu đối tượng cụ thể; riêng hàm static trong interface (Java 8+) chỉ gọi được qua tên interface."
  },
  {
    id: 50,
    origLabel: "Đề cương · Câu 21",
    chapter: 6,
    set: 2,
    q: "Trong Java để giả lập đa thừa kế người ta sử dụng:",
    options: [
      "Giao diện",
      "Lớp trừu tượng",
      "Lớp bình thường",
      "Cấu trúc"
    ],
    answer: 0,
    errata: false,
    note: "Java chỉ cho lớp đơn thừa kế qua extends, nhưng cho phép một lớp thực thi nhiều giao diện cùng lúc (implements I1, I2, ...) để giả lập đa thừa kế. Java cũng không có kiểu cấu trúc (struct)."
  },
  {
    id: 51,
    origLabel: "Đề cương · Câu 22",
    chapter: 5,
    set: 2,
    q: "Một đối tượng của lớp cha có thể:",
    options: [
      "Truy cập bất kì thành phần nào của lớp con.",
      "Chỉ có thể truy cập thành phần public.",
      "Chỉ có thể truy cập thành phần bị nạp đè.",
      "Tham chiếu đến lớp con và chỉ có thể truy cập thành phần bị nạp đè."
    ],
    answer: 3,
    errata: true,
    note: "Đáp án dự kiến của đề là D. CẢNH BÁO DIỄN ĐẠT CHƯA CHUẨN OOP (Errata): (1) Phải gọi chính xác là \"biến tham chiếu kiểu lớp cha\" (ví dụ LapTrinhVien ltv = new LTVJava();), không phải \"đối tượng của lớp cha\". (2) Qua biến tham chiếu lớp cha (upcasting), chương trình truy cập được MỌI thành phần hợp lệ khai báo ở lớp cha (kể cả phương thức/thuộc tính không bị nạp đè), chứ không phải chỉ thành phần bị nạp đè; ý đề muốn nói đối với các thành phần ở lớp con thì không gọi được thành phần riêng mới thêm của lớp con mà chỉ chạy phiên bản lớp con của các phương thức bị nạp đè qua liên kết động."
  },
  {
    id: 52,
    origLabel: "Đề cương · Câu 23",
    chapter: 4,
    set: 2,
    q: "Ở khác gói, một lớp con được định nghĩa là:",
    options: [
      "Thừa hưởng tất cả thành phần của lớp cha.",
      "Chỉ có thể truy xuất/nạp đè các thành phần public và protected.",
      "A, B đều đúng.",
      "A đúng, B sai."
    ],
    keepOrder: true,
    answer: 1,
    errata: true,
    note: "Theo đặc tả Java chính thức (JLS §8.2 — Class Members), một lớp con ở KHÁC GÓI với lớp cha KHÔNG thừa hưởng (does not inherit) thành phần private, thành phần default (package-private) và constructor; nó chỉ thừa hưởng và truy xuất/nạp đè được các thành phần public và protected (trừ final/static không nạp đè được) -> B đúng, A sai. CẢNH BÁO MÂU THUẪN SLIDE (Errata): một số bài giảng tiếng Việt diễn đạt lỏng lẻo rằng \"về bộ nhớ đối tượng lớp con chứa tất cả thành phần của lớp cha, còn ở khác gói chỉ truy xuất được public và protected\" nên có thể chấm C."
  },
  {
    id: 53,
    origLabel: "Đề cương · Câu 24",
    chapter: 4,
    set: 2,
    q: "Từ khóa sử dụng ở các lớp con cho việc kế thừa các hàm ở lớp cha là:",
    options: [
      "inheritance",
      "super",
      "general",
      "this"
    ],
    answer: 1,
    errata: true,
    note: "inheritance và general không phải từ khóa Java; this trỏ tới đối tượng hiện tại -> super là đáp án duy nhất đúng. LƯU Ý DIỄN ĐẠT (Errata): từ khóa khai báo kế thừa lớp là extends; còn super dùng bên trong lớp con để gọi lại / tham chiếu hàm xây dựng (super(...)), phương thức (super.tenHam()) hoặc thuộc tính của lớp cha trực tiếp."
  },
  {
    id: 54,
    origLabel: "Đề cương · Câu 25",
    chapter: 6,
    set: 2,
    q: "Các từ khóa để sử dụng cho một lớp thừa kế lớp cha, một lớp thực thi một giao diện là:",
    options: [
      "super, this",
      "extend, implement",
      "extends, implements",
      "implements, extends"
    ],
    answer: 2,
    errata: false,
    note: "Đúng thứ tự và đúng dạng có hậu tố 's': một lớp kế thừa lớp cha dùng extends, một lớp thực thi giao diện dùng implements."
  },
  {
    id: 55,
    origLabel: "Đề cương · Câu 26",
    chapter: 3,
    set: 2,
    q: "Đâu là phép sao chép cạn trong các lệnh dưới đây?",
    options: [
      "String s1 = s2;",
      "SinhVien S = S1::copy();",
      "SinhVien S1 = S2.clone();",
      "SinhVien S = (SinhVien)S1.clone();"
    ],
    answer: 3,
    errata: false,
    note: "String s1 = s2; là phép gán tham chiếu; S1::copy() sai cú pháp gọi hàm (:: là method reference); S2.clone() thiếu ép kiểu từ Object về SinhVien (mặc định Object.clone() trả về Object và thực hiện sao chép cạn từng trường; chỉ bỏ ép kiểu được nếu lớp tự override covariant public SinhVien clone()). Do đó SinhVien S = (SinhVien)S1.clone(); là mẫu chuẩn sao chép cạn."
  },
  {
    id: 56,
    origLabel: "Đề cương · Câu 27",
    chapter: 3,
    set: 2,
    q: "Phép sao chép đầy đủ còn được gọi là:",
    options: [
      "Sao chép sâu",
      "Sao chép cạn",
      "Sao chép tham chiếu",
      "Tất cả đều đúng"
    ],
    keepOrder: true,
    answer: 0,
    errata: false,
    note: "Sao chép đầy đủ (Deep Copy) còn gọi là Sao chép sâu (khớp trực tiếp Câu 30)."
  },
  {
    id: 57,
    origLabel: "Đề cương · Câu 28",
    chapter: 3,
    set: 2,
    q: "Phép gán bằng hai đối tượng được gọi là?",
    options: [
      "Phép gán sâu.",
      "Phép gán tham chiếu.",
      "Sao chép cạn.",
      "Sao chép sâu."
    ],
    answer: 1,
    errata: false,
    note: "Phép gán obj2 = obj1; chỉ sao chép địa chỉ tham chiếu, khiến cả hai biến cùng trỏ tới một vùng nhớ đối tượng duy nhất trên Heap -> gọi là phép gán tham chiếu."
  },
  {
    id: 58,
    origLabel: "Đề cương · Câu 29",
    chapter: 3,
    set: 2,
    q: "Phép gán bằng cho từng thuộc tính của hai đối tượng được gọi là?",
    options: [
      "Phép gán tham chiếu.",
      "Sao chép sâu.",
      "Sao chép cạn.",
      "Tất cả đều sai."
    ],
    keepOrder: true,
    answer: 2,
    errata: false,
    note: "Sao chép cạn (Shallow Copy) tạo đối tượng mới rồi gán trực tiếp từng thuộc tính: thuộc tính kiểu nguyên thủy được chép giá trị, còn thuộc tính kiểu đối tượng/mảng chỉ chép tham chiếu (dùng chung vùng nhớ con)."
  },
  {
    id: 59,
    origLabel: "Đề cương · Câu 30",
    chapter: 3,
    set: 2,
    q: "Cấp phát vùng nhớ mới cho các thuộc tính đối tượng, sau đó mới thực hiện phép gán được gọi là:",
    options: [
      "Sao chép sâu.",
      "Sao chép cạn.",
      "Sao chép đầy đủ.",
      "A và C đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "Sao chép sâu (Deep Copy) hay sao chép đầy đủ đều chỉ cơ chế cấp phát vùng nhớ mới độc lập cho tất cả các thuộc tính kiểu đối tượng/mảng bên trong rồi sao chép dữ liệu sang, đảm bảo hai đối tượng hoàn toàn tách biệt nhau trên bộ nhớ."
  },
  {
    id: 60,
    origLabel: "Đề cương · Câu 31",
    chapter: 2,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() (ở lớp khác cùng package goi1):\nLapTrinhVien ltv = new LapTrinhVien();",
    q: "Giả sử khai báo LapTrinhVien ltv = new LapTrinhVien(); trong hàm main() (khác lớp, cùng package goi1), câu lệnh nào dưới đây là đúng?",
    options: [
      "System.out.print(ltv.cccd);",
      "System.out.print(ltv.luongPhuCap);",
      "System.out.print(ltv.hoTen);",
      "System.out.print(ltv.in());"
    ],
    answer: 2,
    errata: false,
    note: "cccd là private nên không truy cập được từ lớp khác; LapTrinhVien không có thuộc tính luongPhuCap; in() trả về void nên không truyền vào print(...) được. Chỉ ltv.hoTen đúng vì hoTen có phạm vi mặc định (default/package-private) và hàm main() nằm cùng package goi1."
  },
  {
    id: 61,
    origLabel: "Đề cương · Câu 32",
    chapter: 1,
    set: 2,
    context: "ctx-ltv",
    q: "Trong lớp LapTrinhVien, hàm nhập nào dưới đây là đúng?",
    options: [
      "public void nhap() {\n    Scanner sc = new Scanner(System.in);\n    this.cccd = sc.nextLine(); this.hoTen = sc.nextLine(); this.ngonNgu = sc.nextLine();\n    this.heSoLuong = sc.nextDouble();\n}",
      "public void nhap() {\n    Scanner sc = new Scanner(System.in);\n    this.cccd = sc.nextLine(); this.hoTen = sc.nextLine(); this.ngonNgu = sc.nextLine();\n    this.heSoLuong = sc.nextFloat();\n}",
      "public void nhap() {\n    Scanner sc = new Scanner(System.in);\n    this.cccd, this.hoTen, this.ngonNgu = sc.nextLine();\n    this.heSoLuong = sc.nextDouble();\n}",
      "public void nhap() {\n    Scanner sc = new Scanner(System.out);\n    this.cccd = sc.nextLine(); this.hoTen = sc.nextLine(); this.ngonNgu = sc.nextLine();\n    this.heSoLuong = sc.nextDouble();\n}"
    ],
    answer: 0,
    errata: true,
    note: "Phương án dùng Scanner(System.in) và sc.nextDouble() khớp hoàn toàn với kiểu double của heSoLuong (C sai cú pháp gán nhiều biến bằng dấu phẩy; D sai vì truyền System.out thay vì System.in). LƯU Ý KỸ THUẬT (Errata): Phương án dùng sc.nextFloat() thực tế CŨNG biên dịch không lỗi trong Java nhờ ép kiểu mở rộng ngầm định float -> double, nhưng làm giảm độ chính xác (32-bit thay vì 64-bit) nên nextDouble() là đáp án chính xác nhất."
  },
  {
    id: 62,
    origLabel: "Đề cương · Câu 33",
    chapter: 5,
    set: 2,
    context: "ctx-ltv",
    q: "Trong lớp LapTrinhVien, ta viết một hàm nạp chồng hàm in(), hàm nào sau đây là đúng?",
    options: [
      "void in() { in(); }",
      "void in(String str) { System.out.println(str + in()); }",
      "static in() { in(); }",
      "void in(String str) { System.out.print(str); in(); }"
    ],
    answer: 3,
    errata: false,
    note: "void in() trùng hoàn toàn chữ ký với public void in() đã có; str + in() lỗi biên dịch vì in() trả về void; static in() thiếu kiểu trả về, trùng tham số và gọi hàm non-static trong ngữ cảnh static. Chỉ void in(String str) { System.out.print(str); in(); } nạp chồng đúng vì khác danh sách tham số."
  },
  {
    id: 63,
    origLabel: "Đề cương · Câu 34",
    chapter: 3,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() (ở lớp khác cùng package goi1):\nLapTrinhVien ltv = new LapTrinhVien();\nLapTrinhVien ltv1 = ltv;",
    q: "Giả sử khai báo trong hàm main() như trên, câu nào dưới đây là đúng?",
    options: [
      "ltv1.hoTen != ltv2.hoTen;",
      "ltv1.layHeSoLuong == ltv.layHeSoLuong;",
      "ltv1.ngonNgu == ltv.ngonNgu;",
      "lvt1.cccd == ltv.cccd;"
    ],
    answer: 2,
    errata: true,
    note: "Vì ltv1 = ltv (gán tham chiếu), ltv1 và ltv cùng trỏ một đối tượng và ngonNgu là public nên biểu thức ltv1.ngonNgu == ltv.ngonNgu cho giá trị true. Các câu khác sai: ltv2 chưa khai báo; layHeSoLuong là phương thức nhưng thiếu '()'; lvt1 vừa sai chính tả tên biến vừa truy cập private cccd. LƯU Ý CÚ PHÁP (Errata): đứng độc lập một mình, biểu thức so sánh 'ltv1.ngonNgu == ltv.ngonNgu;' không phải câu lệnh Java hoàn chỉnh nếu không đặt trong if/println hoặc gán cho biến boolean."
  },
  {
    id: 64,
    origLabel: "Đề cương · Câu 35",
    chapter: 2,
    set: 2,
    context: "ctx-ltv",
    q: "Khi viết thêm một hàm cho lớp LapTrinhVien, hàm nào dưới đây là đúng nhất?",
    options: [
      "public String layCCCD() { return this.cccd; }",
      "protected void tangLuong() { this.heSoLuong++; }",
      "protected int tangLuong() { return this.heSoLuong + 1; }",
      "String layHoTen { return this.hoTen; }"
    ],
    answer: 1,
    errata: false,
    note: "layCCCD() đã tồn tại sẵn trong LapTrinhVien nên viết thêm sẽ lỗi trùng hàm; this.heSoLuong + 1 có kiểu double không thể trả về cho kiểu int mà không ép kiểu; layHoTen thiếu dấu '()'. Chỉ protected void tangLuong() { this.heSoLuong++; } đúng (trong Java toán tử ++ hoàn toàn hợp lệ với kiểu double)."
  },
  {
    id: 65,
    origLabel: "Đề cương · Câu 36",
    chapter: 4,
    set: 2,
    context: "ctx-ltv",
    q: "Phương thức xây dựng mặc nhiên nào dưới đây là đúng và đầy đủ nhất cho lớp LTVJava?",
    options: [
      "public LTVJava() { LapTrinhVien(); this.chuyenNganh = new String(); this.soNamKN = 0; }",
      "public LTVJava() { super(); this.chuyenNganh = new String(); this.soNamKN = 0; }",
      "public LTVJava() { super.LapTrinhVien(); this.chuyenNganh = new String(); this.soNamKN = 0; }",
      "public LTVJava() { this.chuyenNganh = new String(); this.soNamKN = 0; }"
    ],
    answer: 1,
    errata: false,
    note: "Gọi LapTrinhVien() hay super.LapTrinhVien() đều sai cú pháp Java. Không ghi super() vẫn biên dịch được (trình biên dịch tự chèn ngầm super(); ở dòng đầu), nhưng đề yêu cầu \"đúng và đầy đủ nhất\" nên phương án gọi tường minh super(); kèm khởi tạo đầy đủ chuyenNganh và soNamKN là chính xác nhất."
  },
  {
    id: 66,
    origLabel: "Đề cương · Câu 37",
    chapter: 2,
    set: 2,
    context: "ctx-ltv",
    code: "1  LTVJava ltvjava = new LTVJava();\n2  ltvjava.chuyenNganh = \"Web\";\n3  ltvjava.soNamKN = 3;\n4  ltvjava.ngonNgu = \"Java\";\n5  ltvjava.hoTen = \"Nguyen Van Tri\";",
    q: "Giả sử khai báo trong hàm main() (ở lớp khác cùng package goi1) như trên. Câu nào dưới đây là đúng?",
    options: [
      "1, 2, 3, 4, 5 đều đúng",
      "2, 5 sai; 1, 3, 4 đúng",
      "2 sai; 1, 3, 4, 5 đúng",
      "2, 4, 5 sai; 1, 3 đúng"
    ],
    answer: 2,
    errata: false,
    note: "Dòng 1 đúng (constructor public). Dòng 2 SAI vì chuyenNganh là private trong LTVJava nên lớp khác không truy cập được. Dòng 3 đúng (soNamKN là protected, cùng package goi1, hằng 3 thuộc miền byte). Dòng 4 đúng (ngonNgu là public từ LapTrinhVien). Dòng 5 đúng (hoTen là default trong LapTrinhVien, cùng package goi1 nên kế thừa và truy cập hợp lệ)."
  },
  {
    id: 67,
    origLabel: "Đề cương · Câu 38",
    chapter: 5,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() (ở lớp khác cùng package goi1):\nLapTrinhVien ltv = new LapTrinhVien();\nltv = new LTVJava();",
    q: "Giả sử trong hàm main() ta khai báo như trên, câu lệnh nào dưới đây là đúng?",
    options: [
      "System.out.println(ltv.laySoNamKinhNghiem());",
      "System.out.println(ltv.cccd);",
      "System.out.println(ltv.in());",
      "ltv.nhap();"
    ],
    answer: 3,
    errata: false,
    note: "Kiểu khai báo của ltv là LapTrinhVien nên không thể gọi trực tiếp phương thức riêng của lớp con laySoNamKinhNghiem() (lỗi biên dịch nếu không downcast); cccd là private; in() trả về void không truyền vào println được. Chỉ ltv.nhap(); hợp lệ (khi chạy sẽ gọi LTVJava.nhap() nhờ đa hình động)."
  },
  {
    id: 68,
    origLabel: "Đề cương · Câu 39",
    chapter: 4,
    set: 2,
    context: "ctx-ltv",
    q: "Trong lớp LTVJava, hai hàm public void nhap() và public void in() nạp đè từ hai hàm đã có trong lớp LapTrinhVien. Để gọi lại hai hàm nhap() và in() ở lớp LapTrinhVien ta sử dụng:",
    options: [
      "super.nhap(); super.in();",
      "super.nhap.in();",
      "super.nhap; super.in;",
      "super::nhap(); in();"
    ],
    answer: 0,
    errata: false,
    note: "Bên trong lớp con, cú pháp gọi lại phương thức cùng tên của lớp cha trực tiếp là super.tenPhuongThuc(); -> super.nhap(); super.in();."
  },
  {
    id: 69,
    origLabel: "Đề cương · Câu 40",
    chapter: 5,
    set: 2,
    context: "ctx-ltv",
    q: "Giả sử lớp LTVJava có phương thức xây dựng sao chép thì lớp này thể hiện các tính chất nào trong các tính chất của OOP?",
    options: [
      "Thừa kế, bao gói.",
      "Đa hình.",
      "Bao gói.",
      "A và B đúng."
    ],
    keepOrder: true,
    answer: 3,
    errata: false,
    note: "LTVJava thể hiện cả 3 tính chất: Bao gói (đóng gói thuộc tính private/protected và phương thức), Thừa kế (extends LapTrinhVien), và Đa hình (nạp chồng hàm xây dựng LTVJava() & LTVJava(LTVJava), cùng với nạp đè nhap() & in()) -> A và B đúng."
  },
  {
    id: 70,
    origLabel: "Đề cương · Câu 41",
    chapter: 3,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() đặt TRONG CÙNG LỚP LTVPython:\nLTVPython ltvpy = new LTVPython();",
    q: "Giả sử trong hàm main() (cùng lớp LTVPython) khai báo như trên, câu lệnh nào dưới đây là sai?",
    options: [
      "System.out.print(ltvpy.chuyenNganh);",
      "System.out.print(LTVPython.chuyenNganh);",
      "System.out.print(LTVPython.soLuong);",
      "System.out.printf(ltvpy.namKN);"
    ],
    answer: 3,
    errata: false,
    note: "Truy cập thuộc tính static qua đối tượng (ltvpy.chuyenNganh) hay qua tên lớp (LTVPython.chuyenNganh, LTVPython.soLuong) đều hợp lệ. Câu System.out.printf(ltvpy.namKN); SAI vì 2 lỗi biên dịch: (1) thuộc tính tên là soNamKN chứ không phải namKN; (2) printf(...) yêu cầu tham số đầu tiên là chuỗi định dạng String, không nhận kiểu byte."
  },
  {
    id: 71,
    origLabel: "Đề cương · Câu 42",
    chapter: 3,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() đặt TRONG CÙNG LỚP LTVPython:\nLTVPython ltvpy1 = new LTVPython();\nLTVPython ltvpy2 = new LTVPython(ltvpy1);\nLTVPython ltvpy3 = ltvpy1;\nLTVPython ltvpy4;",
    q: "Giả sử khai báo trong hàm main() như trên. Thuộc tính static soLuong lúc này có giá trị:",
    options: [
      "3",
      "1",
      "2",
      "4"
    ],
    answer: 2,
    errata: false,
    note: "soLuong mặc định khởi tạo bằng 0. Dòng 1 gọi new LTVPython() -> soLuong = 1. Dòng 2 gọi new LTVPython(ltvpy1) -> soLuong = 2. Dòng 3 (ltvpy3 = ltvpy1) chỉ gán tham chiếu và dòng 4 (LTVPython ltvpy4;) chỉ khai báo biến tham chiếu, cả hai KHÔNG gọi constructor -> soLuong vẫn bằng 2."
  },
  {
    id: 72,
    origLabel: "Đề cương · Câu 43",
    chapter: 3,
    set: 2,
    context: "ctx-ltv",
    code: "// Khai báo như Câu 42 (trong hàm main() cùng lớp LTVPython):\nLTVPython ltvpy1 = new LTVPython();\nLTVPython ltvpy2 = new LTVPython(ltvpy1);\nLTVPython ltvpy3 = ltvpy1;\nLTVPython ltvpy4;",
    q: "Với khai báo như Câu 42 ở trên, câu lệnh nào dưới đây là sai?",
    options: [
      "LTVPython.soLuong = 7;",
      "ltvpy4.chuyenNganh = \"Front-end\";",
      "ltvpy3.soNamKN = 2;",
      "ltvpy1.ngonNgu = \"Python\";"
    ],
    answer: 1,
    errata: false,
    note: "LTVPython.soLuong là public static int (không final) nên gán 7 hợp lệ; ltvpy3 trỏ cùng đối tượng ltvpy1 và main nằm cùng lớp nên gán soNamKN = 2 hợp lệ; ngonNgu là public. Câu ltvpy4.chuyenNganh = \"Front-end\"; SAI bởi 2 lỗi biên dịch: (1) chuyenNganh có từ khóa final nên không thể gán lại; (2) biến cục bộ ltvpy4 chưa được khởi tạo."
  },
  {
    id: 73,
    origLabel: "Đề cương · Câu 44",
    chapter: 6,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() (ở lớp khác cùng package goi1):\nCongTyWeb ctw = new CongTyWeb();\n// Giả sử đã nhập 10 LapTrinhVien: 4 LTVJava (0..3) và 6 LTVPython (4..9)",
    q: "Trong hàm main() ở lớp khác cùng package goi1, câu lệnh nào sau đây là đúng?",
    options: [
      "ctw.ltv[0] = new LapTrinhVien();",
      "ctw.in();",
      "ctw.ltv[1].nhap();",
      "ctw.ltv[0].ngonNgu.equals(\"Java\");"
    ],
    answer: 1,
    errata: false,
    note: "Thuộc tính mảng ltv được khai báo private trong lớp CongTyWeb, mà hàm main() nằm ở lớp khác nên mọi truy cập ctw.ltv[...] đều gây lỗi biên dịch. Chỉ ctw.in(); (phương thức public) là đúng."
  },
  {
    id: 74,
    origLabel: "Đề cương · Câu 45",
    chapter: 6,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong main(): CongTyWeb ctw = new CongTyWeb();\n// Đã nhập 10 LapTrinhVien: 4 LTVJava (chỉ số 0..3) và 6 LTVPython (4..9)\n// Vòng lặp trong CongTyWeb.nhap():\ndo {\n    luaChon = sc.nextInt();\n    if (luaChon == 1) this.ltv[this.soLuong] = new LTVJava();\n    if (luaChon == 2) this.ltv[this.soLuong] = new LTVPython();\n    this.ltv[this.soLuong++].nhap();\n} while (luaChon != 0);",
    q: "Sau khi nhập 10 LapTrinhVien (4 LTVJava chỉ số 0..3 và 6 LTVPython chỉ số 4..9), biến soLuong lúc này có giá trị là:",
    options: [
      "8",
      "10",
      "9",
      "11"
    ],
    answer: 1,
    errata: true,
    note: "Theo giả thiết đề bài (nhập 10 phần tử ở chỉ số 0..9), sau 10 lần tăng từ 0 thì soLuong = 10 -> đáp án đề dự kiến là 10. CẢNH BÁO BUG NGHIÊM TRỌNG TRONG CODE PDF (Errata): dòng this.ltv[this.soLuong++].nhap(); bị đặt NGOÀI hai lệnh if(luaChon == 1/2). Khi chạy thật và người dùng nhập 0 để thoát, this.ltv[10] đang là null -> Java tăng soLuong thành 11 rồi lập tức crash với NullPointerException! Cách sửa chuẩn là đưa lệnh gọi .nhap() và soLuong++ vào bên trong mỗi nhánh if/else if."
  },
  {
    id: 75,
    origLabel: "Đề cương · Câu 46",
    chapter: 2,
    set: 2,
    context: "ctx-ltv",
    code: "// Trong hàm main() (ở lớp khác cùng package goi1):\nCongTyWeb ctw = new CongTyWeb();",
    q: "Trong hàm main(), muốn truy cập hàm in của đối tượng CongTyWeb, ta sử dụng lệnh:",
    options: [
      "ctw.read();",
      "ctw.print();",
      "ctw.in();",
      "ctw.nhap();"
    ],
    answer: 2,
    errata: false,
    note: "Phương thức hiển thị danh sách lập trình viên trong lớp CongTyWeb được định nghĩa với tên public void in(), do đó gọi ctw.in();."
  },
  {
    id: 76,
    origLabel: "Đề cương · Câu 47",
    chapter: 6,
    set: 2,
    context: "ctx-ltv",
    q: "Muốn định nghĩa một hàm lấy họ tên của LapTrinhVien thứ 3 trong lớp CongTyWeb, ta sử dụng lệnh:",
    options: [
      "ctw.ltv[2].hoTen;",
      "ctw.ltv[3].hoTen;",
      "ctw.ltv[2].layHoTen();",
      "ctw.ltv[3].layHoTen();"
    ],
    answer: 0,
    errata: true,
    note: "Đáp án dự kiến của đề là ctw.ltv[2].hoTen; vì phần tử thứ 3 trong mảng đánh chỉ số từ 0 có chỉ số 2, đồng thời lớp LapTrinhVien không có hàm layHoTen() còn hoTen là default cùng package goi1. CẢNH BÁO 3 LỖI NGỮ CẢNH/CÚ PHÁP (Errata): (1) Viết bên trong lớp CongTyWeb phải dùng this.ltv[2].hoTen (không phải biến ctw), còn nếu viết ở main lớp khác thì ctw.ltv là private sẽ lỗi biên dịch; (2) ctw.ltv[2].hoTen; đứng trơ không phải câu lệnh hợp lệ — trong hàm phải viết return this.ltv[2].hoTen;; (3) nên kiểm tra this.soLuong >= 3."
  },
  {
    id: 77,
    origLabel: "Đề cương · Câu 48",
    chapter: 6,
    set: 2,
    context: "ctx-ltv",
    q: "Trong lớp CongTyWeb, ta thêm vào phương thức xây dựng sao chép, phương thức nào dưới đây là đúng?",
    options: [
      "public CongTyWeb(CongTyWeb ctw) {\n    this(ctw);\n    for (int i = 0; i < ctw.soLuong; i++) {\n        this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);\n    }\n    this.soLuong = 20;\n}",
      "public CongTyWeb(CongTyWeb ctw) {\n    this();\n    for (int i = 0; i < ctw.soLuong; i++) {\n        this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);\n    }\n    this.soLuong = ctw.soLuong();\n}",
      "public CongTyWeb(CongTyWeb ctw) {\n    this.CongTyWeb();\n    for (int i = 0; i < ctw.soLuong; i++) {\n        this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);\n    }\n    this.soLuong = ctw.soLuong;\n}",
      "public CongTyWeb(CongTyWeb ctw) {\n    for (int i = 0; i < ctw.soLuong; i++) {\n        this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);\n    }\n    this.soluong = ctw.soluong;\n}"
    ],
    answer: 1,
    errata: true,
    note: "ERRATA NGHIÊM TRỌNG — CẢ 4 PHƯƠNG ÁN TRONG PDF ĐỀU LỖI BIÊN DỊCH! (A) this(ctw); gọi đệ quy chính hàm tạo và gán cứng soLuong = 20. (B — phương án tác giả định chọn) gọi đúng this(); để cấp phát mảng, nhưng gõ nhầm dư cặp ngoặc '()' ở ctw.soLuong() (soLuong là thuộc tính, không phải hàm!). (C) this.CongTyWeb(); sai cú pháp gọi constructor. (D) gõ sai hoa/thường 'soluong' VÀ chưa cấp phát mảng this.ltv -> NullPointerException. Ngoài ra, cả 4 đều bị lỗi cắt đối tượng (object slicing) khi ép mọi LTVJava/LTVPython thành new LapTrinhVien(...). Bản sao chép sâu chuẩn Java giữ nguyên đa hình:\npublic CongTyWeb(CongTyWeb ctw) {\n    this.ltv = new LapTrinhVien[ctw.ltv.length];\n    this.soLuong = ctw.soLuong;\n    for (int i = 0; i < ctw.soLuong; i++) {\n        if (ctw.ltv[i] instanceof LTVJava) this.ltv[i] = new LTVJava((LTVJava) ctw.ltv[i]);\n        else if (ctw.ltv[i] instanceof LTVPython) this.ltv[i] = new LTVPython((LTVPython) ctw.ltv[i]);\n        else if (ctw.ltv[i] != null) this.ltv[i] = new LapTrinhVien(ctw.ltv[i]);\n    }\n}"
  },
  {
    id: 78,
    origLabel: "Đề cương · Câu 49",
    chapter: 6,
    set: 2,
    context: "ctx-ltv",
    q: "Trong lớp CongTyWeb, giả sử ta muốn tạo thêm một hàm thêm một LapTrinhVien bất kì vào mảng (không vượt quá 20), hàm nào dưới đây là đúng?",
    options: [
      "public void themLTV(String ngonNgu) {\n    if (this.soLuong <= 20) {\n        if (ngonNgu.equals(\"Java\"))\n            this.ltv[this.soLuong] = new LTVJava();\n        if (ngonNgu.equals(\"Python\"))\n            this.ltv[this.soLuong] = new LTVPython();\n        this.ltv[this.soLuong++].nhap();\n    }\n}",
      "public void themLTV(String ngonNgu) {\n    if (ngonNgu.equals(\"Java\"))\n        this.ltv[this.soLuong] = new LTVJava();\n    if (ngonNgu.equals(\"Python\"))\n        this.ltv[this.soLuong] = new LTVPython();\n    this.ltv[this.soLuong++].nhap();\n}",
      "public void themLTV(String ngonNgu) {\n    if (this.soLuong < 20) {\n        if (ngonNgu.equals(\"Python\"))\n            this.ltv[this.soLuong] = new LTVJava();\n        if (ngonNgu.equals(\"Java\"))\n            this.ltv[this.soLuong] = new LTVPython();\n        this.ltv[this.soLuong++].nhap();\n    }\n}",
      "public void themLTV(String ngonNgu) {\n    if (this.soLuong < 20) {\n        if (ngonNgu.equals(\"Java\"))\n            this.ltv[this.soLuong] = new LTVJava();\n        if (ngonNgu.equals(\"Python\"))\n            this.ltv[this.soLuong] = new LTVPython();\n        this.ltv[this.soLuong++].nhap();\n    }\n}"
    ],
    answer: 3,
    errata: true,
    note: "Phương án D đúng nhất trong 4 lựa chọn: kiểm tra đúng điều kiện this.soLuong < 20 (A sai off-by-one với <= 20 gây ArrayIndexOutOfBoundsException tại chỉ số 20; B không kiểm tra giới hạn; C tráo ngược \"Python\" và \"Java\"). LƯU Ý LỖ HỔNG BIÊN (Errata): nếu truyền ngonNgu khác \"Java\"/\"Python\" hoặc null, this.ltv[this.soLuong] vẫn là null dẫn tới tăng soLuong sai và ném NullPointerException; code an toàn thực tế nên dùng this.soLuong < this.ltv.length, \"Java\".equals(ngonNgu) / \"Python\".equals(ngonNgu) và chỉ gọi .nhap() + tăng soLuong khi đã tạo đối tượng hợp lệ."
  },
  {
    id: 79,
    origLabel: "Đề cương · Câu 50",
    chapter: 6,
    set: 2,
    context: "ctx-ltv",
    q: "Trong lớp CongTyWeb, giả sử ta thêm phần tử nhưng vượt quá 20, câu lệnh nào sau đây là đúng cho việc tăng kích thước mảng ltv?",
    options: [
      "this.ltv = Arrays.copyOf(this.ltv, this.ltv.length + 1);",
      "this.ltv = Arrays.copyOf(new this.ltv, this.ltv.length + 1);",
      "this.ltv = Arrays.copyOf(this.ltv.length + 1, this.ltv);",
      "this.ltv = Arrays.copyOf(this.ltv.LapTrinhVien(), this.ltv.length + 1);"
    ],
    answer: 0,
    errata: false,
    note: "Phương thức chuẩn java.util.Arrays.copyOf(T[] original, int newLength) nhận tham số thứ nhất là mảng gốc (this.ltv) và tham số thứ hai là độ dài mới (this.ltv.length + 1), yêu cầu import java.util.Arrays;. Các phương án còn lại sai cú pháp (new this.ltv, this.ltv.LapTrinhVien()) hoặc đảo ngược thứ tự tham số."
  }
];
