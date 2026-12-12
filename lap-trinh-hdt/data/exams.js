// CT176 — Lập trình Hướng Đối tượng (Đại học Cần Thơ)
// 4 Đề thi Thực hành Java chính thức (TS. Phan Thượng Cang) + Bài giải tham khảo chuẩn

window.OOP_EXAMS = [
  {
    id: "exam-1",
    code: "Đề 01",
    title: "Quản lý Bệnh nhân & Bệnh nhân Covid-19 (BNhan / BNCovid)",
    semester: "HK2 2021–2022 · 08/05/2022 · TS. Phan Thượng Cang",
    durationMin: 50,
    totalPoints: 10,
    relation: "Kế thừa (BNCovid extends BNhan)",
    diagram: "uml-de1",
    submitNote:
      "Lưu bài tại D:\\ThiLTHDT\\src (Eclipse project: D:\\ThiLTHDT), ghi rõ họ tên, MSSV, số đề, số máy. Không dùng tài liệu/thiết bị lưu trữ ngoài và nộp lại đề thi.",
    partA: {
      title: "Phần A — Thiết kế lớp cơ sở BNhan (5.0 điểm)",
      items: [
        {
          id: "a1",
          points: 0.5,
          text: "Khai báo lớp BNhan với 4 thuộc tính private: hten (chuỗi — họ tên), gtinh (boolean — giới tính), nsinh (số nguyên — năm sinh), cnang (số thực — cân nặng kg)."
        },
        {
          id: "a2",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng không đối số BNhan() khởi tạo giá trị mặc định cho các thuộc tính."
        },
        {
          id: "a3",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng sao chép BNhan(BNhan b) sao chép đầy đủ thông tin từ đối tượng b."
        },
        {
          id: "a4",
          points: 1.0,
          text: "Định nghĩa phương thức nhập thông tin từ bàn phím public void nhap()."
        },
        {
          id: "a5",
          points: 0.5,
          text: "Định nghĩa phương thức in thông tin ra màn hình public void in()."
        },
        {
          id: "a6",
          points: 1.0,
          text: "Viết hàm main() trong BNhan: tạo đối tượng bn1, nhập và in thông tin bn1; tạo đối tượng bn2 sao chép từ bn1 rồi in bn2 để kiểm tra."
        }
      ]
    },
    partB: {
      title: "Phần B — Thiết kế lớp dẫn xuất BNCovid & chương trình chính (5.0 điểm)",
      items: [
        {
          id: "b1",
          points: 0.5,
          text: "Khai báo lớp BNCovid kế thừa từ BNhan (extends BNhan) gồm 4 thuộc tính private: ngay (chuỗi dd-MM-yyyy — ngày cách ly), loai (ký tự — '0': F0, '1': F1, '2': F2...), odich (chuỗi — ổ dịch), noi (chuỗi — nơi cách ly)."
        },
        {
          id: "b2",
          points: 1.5,
          text: "Ghi đè phương thức nhập nhap() (gọi super.nhap()) và phương thức in in() (gọi super.in()) của lớp BNCovid."
        },
        {
          id: "b3",
          points: 1.0,
          text: "Trong BNCovid.main(): nhập và hiển thị danh sách đa hình ds gồm n đối tượng BNhan và BNCovid (n nhập từ bàn phím)."
        },
        {
          id: "b4",
          points: 1.0,
          text: "Liệt kê họ tên bệnh nhân Covid-19 loại F1 (loai == '1') tại ổ dịch \"Công ty Hosiden\"."
        },
        {
          id: "b5",
          points: 1.0,
          text: "Liệt kê tất cả các bệnh nhân Covid-19 đã hết thời gian cách ly (đủ 14 ngày) tính đến ngày \"18-05-2021\"."
        }
      ]
    },
    hints: [
      "Xử lý sạch bộ đệm Scanner: sau nextBoolean(), nextInt(), nextFloat() ở cuối BNhan.nhap(), gọi ngay sc.nextLine() để nuốt ký tự '\\n' còn sót trước khi BNCovid.nhap() gọi sc.nextLine() đọc thuộc tính ngay.",
      "Dùng chung 1 đối tượng protected static final Scanner sc = new Scanner(System.in); ở lớp cha BNhan và không gọi sc.close() trong nhap() để tránh đóng luồng System.in ở các lần nhập sau.",
      "Tính đủ 14 ngày cách ly bằng java.time.LocalDate + DateTimeFormatter.ofPattern(\"dd-MM-yyyy\") và ChronoUnit.DAYS.between(ngayCL, ngayKT) >= 14 — chính xác tuyệt đối qua mọi tháng 28/30/31 ngày.",
      "Với danh sách đa hình BNhan[] ds = new BNhan[n], luôn kiểm tra ds[i] instanceof BNCovid trước khi ép kiểu xuống (BNCovid) ds[i] để truy xuất loai, odich và daHetCachLy()."
    ],
    pitfalls: [
      "Quên gọi sc.nextLine() sau nextFloat() trong BNhan.nhap() làm thuộc tính ngay của BNCovid bị trôi thành chuỗi rỗng \"\", dẫn đến lỗi DateTimeParseException khi phân tích ngày.",
      "So sánh chuỗi ổ dịch bằng toán tử == thay vì .equalsIgnoreCase(\"Công ty Hosiden\"), hoặc viết nhầm loai == 1 (số nguyên) thay vì ký tự loai == '1'.",
      "Ép kiểu thẳng (BNCovid) ds[i] mà không kiểm tra instanceof sẽ ném ClassCastException ngay khi danh sách chứa đối tượng BNhan thường."
    ],
    solutions: [
      {
        filename: "BNhan.java",
        summary:
          "Lớp cơ sở BNhan gồm 4 thuộc tính private, hàm xây dựng không đối số & sao chép, nhap() xử lý sạch bộ đệm Scanner, in(), getter và main() kiểm thử Phần A.",
        code: `import java.util.Scanner;

public class BNhan {
    // Dung chung 1 Scanner cho lop cha/con, tranh loi mat bo dem va khong close System.in
    protected static final Scanner sc = new Scanner(System.in);

    private String hten;
    private boolean gtinh; // true: Nam, false: Nu
    private int nsinh;
    private float cnang;

    // 1. Ham xay dung khong doi so
    public BNhan() {
        this.hten = "";
        this.gtinh = true;
        this.nsinh = 2000;
        this.cnang = 0.0f;
    }

    // 2. Ham xay dung sao chep
    public BNhan(BNhan b) {
        this.hten = b.hten;
        this.gtinh = b.gtinh;
        this.nsinh = b.nsinh;
        this.cnang = b.cnang;
    }

    // 3. Phuong thuc nhap thong tin
    public void nhap() {
        System.out.print("Nhap ho ten benh nhan: ");
        this.hten = sc.nextLine().trim();
        System.out.print("Nhap gioi tinh (true = Nam, false = Nu): ");
        this.gtinh = sc.nextBoolean();
        System.out.print("Nhap nam sinh: ");
        this.nsinh = sc.nextInt();
        System.out.print("Nhap can nang (kg): ");
        this.cnang = sc.nextFloat();
        sc.nextLine(); // Xoa ky tu '\\n' con sot trong bo dem Scanner
    }

    // 4. Phuong thuc in thong tin
    public void in() {
        System.out.printf("Ho ten: %s | Gioi tinh: %s | Nam sinh: %d | Can nang: %.1f kg%n",
                this.hten, (this.gtinh ? "Nam" : "Nu"), this.nsinh, this.cnang);
    }

    // Cac getter can thiet
    public String getHten() {
        return this.hten;
    }

    public boolean isGtinh() {
        return this.gtinh;
    }

    public int getNsinh() {
        return this.nsinh;
    }

    public float getCnang() {
        return this.cnang;
    }

    // 5. Ham main kiem thu Phan A
    public static void main(String[] args) {
        System.out.println("=== NHAP THONG TIN BENH NHAN bn1 ===");
        BNhan bn1 = new BNhan();
        bn1.nhap();

        System.out.println("\\n=== THONG TIN BENH NHAN bn1 ===");
        bn1.in();

        BNhan bn2 = new BNhan(bn1);
        System.out.println("\\n=== THONG TIN BENH NHAN bn2 (SAO CHEP TU bn1) ===");
        bn2.in();
    }
}`
      },
      {
        filename: "BNCovid.java",
        summary:
          "Lớp kế thừa BNhan, ghi đè nhap()/in(), kiểm tra hết 14 ngày cách ly bằng LocalDate/ChronoUnit và main() xử lý danh sách đa hình Phần B.",
        code: `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;

public class BNCovid extends BNhan {
    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

    private String ngay;  // Ngay cach ly dang dd-MM-yyyy
    private char loai;    // '0': F0, '1': F1, '2': F2, ...
    private String odich; // O dich
    private String noi;   // Noi cach ly

    // Ham xay dung khong doi so
    public BNCovid() {
        super();
        this.ngay = "01-01-2021";
        this.loai = '0';
        this.odich = "";
        this.noi = "";
    }

    // Ham xay dung sao chep
    public BNCovid(BNCovid b) {
        super(b);
        this.ngay = b.ngay;
        this.loai = b.loai;
        this.odich = b.odich;
        this.noi = b.noi;
    }

    // Ghi de phuong thuc nhap()
    @Override
    public void nhap() {
        super.nhap();
        System.out.print("Nhap ngay cach ly (dd-MM-yyyy): ");
        this.ngay = sc.nextLine().trim();
        System.out.print("Nhap phan loai nhiem ('0'=F0, '1'=F1, '2'=F2...): ");
        String sLoai = sc.nextLine().trim();
        this.loai = sLoai.isEmpty() ? '0' : sLoai.charAt(0);
        System.out.print("Nhap o dich: ");
        this.odich = sc.nextLine().trim();
        System.out.print("Nhap noi cach ly: ");
        this.noi = sc.nextLine().trim();
    }

    // Ghi de phuong thuc in()
    @Override
    public void in() {
        super.in();
        System.out.printf("  -> Covid-19 | Ngay CL: %s | Loai: F%c | O dich: %s | Noi CL: %s%n",
                this.ngay, this.loai, this.odich, this.noi);
    }

    // Cac getter
    public String getNgay() {
        return this.ngay;
    }

    public char getLoai() {
        return this.loai;
    }

    public String getOdich() {
        return this.odich;
    }

    public String getNoi() {
        return this.noi;
    }

    // Kiem tra da het thoi gian cach ly 14 ngay tinh den ngayKiemTra hay chua
    public boolean daHetCachLy(String ngayKiemTra) {
        try {
            LocalDate ngayCL = LocalDate.parse(this.ngay.trim(), DATE_FMT);
            LocalDate ngayKT = LocalDate.parse(ngayKiemTra.trim(), DATE_FMT);
            long soNgay = ChronoUnit.DAYS.between(ngayCL, ngayKT);
            return soNgay >= 14;
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    // Ham main thuc hien cac yeu cau Phan B
    public static void main(String[] args) {
        System.out.print("Nhap so luong benh nhan n: ");
        int n = sc.nextInt();
        sc.nextLine(); // Xoa '\\n' sau nextInt()

        BNhan[] ds = new BNhan[n];
        for (int i = 0; i < n; i++) {
            System.out.println("\\n--- Nhap benh nhan thu " + (i + 1) + " ---");
            System.out.print("Chon loai (1 = BNhan thuong, 2 = BNCovid): ");
            int chon = sc.nextInt();
            sc.nextLine(); // Xoa '\\n' truoc khi goi nhap()

            if (chon == 1) {
                ds[i] = new BNhan();
            } else {
                ds[i] = new BNCovid();
            }
            ds[i].nhap();
        }

        // 1. Hien thi danh sach da hinh
        System.out.println("\\n=== DANH SACH BENH NHAN ===");
        for (int i = 0; i < n; i++) {
            System.out.println("[" + (i + 1) + "]");
            ds[i].in();
        }

        // 2. Liet ke ho ten benh nhan Covid-19 loai F1 tai o dich "Cong ty Hosiden"
        System.out.println("\\n=== BENH NHAN COVID-19 LOAI F1 TAI O DICH 'Cong ty Hosiden' ===");
        boolean foundF1 = false;
        for (int i = 0; i < n; i++) {
            if (ds[i] instanceof BNCovid) {
                BNCovid bn = (BNCovid) ds[i];
                if (bn.getLoai() == '1'
                        && bn.getOdich().equalsIgnoreCase("Công ty Hosiden")) {
                    System.out.println("  - " + bn.getHten());
                    foundF1 = true;
                }
            }
        }
        if (!foundF1) {
            System.out.println("  (Khong co benh nhan nao thoa dieu kien)");
        }

        // 3. Liet ke tat ca benh nhan Covid-19 da het 14 ngay cach ly tinh den 18-05-2021
        final String NGAY_KIEM_TRA = "18-05-2021";
        System.out.println("\\n=== BENH NHAN COVID-19 DA HET CACH LY DEN NGAY " + NGAY_KIEM_TRA + " ===");
        boolean foundHetCL = false;
        for (int i = 0; i < n; i++) {
            if (ds[i] instanceof BNCovid) {
                BNCovid bn = (BNCovid) ds[i];
                if (bn.daHetCachLy(NGAY_KIEM_TRA)) {
                    bn.in();
                    foundHetCL = true;
                }
            }
        }
        if (!foundHetCL) {
            System.out.println("  (Khong co benh nhan nao da het cach ly)");
        }
    }
}`
      }
    ]
  },

  {
    id: "exam-2",
    code: "Đề 02",
    title: "Quản lý Quốc gia & Quốc gia Phát triển (QuocGia / QuocGiaPT)",
    semester: "HK1 2021–2022 · 21/11/2021 · TS. Phan Thượng Cang",
    durationMin: 40,
    totalPoints: 10,
    relation: "Kế thừa (QuocGiaPT extends QuocGia)",
    diagram: "uml-de2",
    submitNote:
      "Lưu bài vào thư mục đặt tên theo MSSV, nén thành MSSV.rar (hoặc .zip) rồi nộp lên ELCIT mục 'Nộp bài thi thực hành'. Nội dung ghi rõ STT, MSSV, họ tên, nhóm, số đề.",
    partA: {
      title: "Phần A — Thiết kế lớp cơ sở QuocGia (5.0 điểm)",
      items: [
        {
          id: "a1",
          points: 0.5,
          text: "Khai báo lớp QuocGia gồm 4 thuộc tính private: msqg (chuỗi — mã số quốc gia), tenqg (chuỗi — tên quốc gia), tenthudo (chuỗi — tên thủ đô), GDP (số thực — tổng sản phẩm quốc nội)."
        },
        {
          id: "a2",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng không đối số QuocGia()."
        },
        {
          id: "a3",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng sao chép QuocGia(QuocGia q)."
        },
        {
          id: "a4",
          points: 1.0,
          text: "Định nghĩa phương thức nhập thông tin từ bàn phím public void nhap()."
        },
        {
          id: "a5",
          points: 0.5,
          text: "Định nghĩa phương thức in thông tin ra màn hình public void in()."
        },
        {
          id: "a6",
          points: 1.0,
          text: "Viết hàm main() trong QuocGia: tạo đối tượng qg1, nhập và in thông tin qg1; sau đó tạo đối tượng qg2 sao chép từ qg1 và in qg2 để kiểm tra."
        }
      ]
    },
    partB: {
      title: "Phần B — Thiết kế lớp dẫn xuất QuocGiaPT & chương trình chính (5.0 điểm)",
      items: [
        {
          id: "b1",
          points: 0.5,
          text: "Khai báo lớp QuocGiaPT kế thừa từ QuocGia gồm 3 thuộc tính private: ttho (số thực — tuổi thọ), chluc (ký tự — 'A': Á, 'W': Âu, 'M': Mỹ, 'U': Úc, 'P': Phi), dtich (số thực — diện tích)."
        },
        {
          id: "b2",
          points: 1.5,
          text: "Ghi đè phương thức nhập nhap() và in thông tin in() cho lớp QuocGiaPT."
        },
        {
          id: "b3",
          points: 1.0,
          text: "Trong QuocGiaPT.main(): nhập và hiển thị danh sách đa hình ds gồm n đối tượng QuocGia và QuocGiaPT (n nhập từ bàn phím)."
        },
        {
          id: "b4",
          points: 1.0,
          text: "Hiển thị tên quốc gia có GDP trên 500 (GDP > 500) đến từ Châu Phi (chluc == 'P')."
        },
        {
          id: "b5",
          points: 1.0,
          text: "Liệt kê GDP trung bình của các nước phát triển (QuocGiaPT) theo mỗi châu lục ('A', 'W', 'M', 'U', 'P')."
        }
      ]
    },
    hints: [
      "Chuẩn hoá ký tự châu lục khi nhập bằng sc.nextLine().trim().toUpperCase().charAt(0) để chấp nhận cả chữ thường lẫn chữ hoa, đồng thời xả '\\n' ngay sau nextFloat() đọc ttho và dtich.",
      "Để tính GDP trung bình theo 5 châu lục ('A', 'W', 'M', 'U', 'P'), dùng 2 mảng song song tongGDP[5] và dem[5] để gom nhóm gọn trong đúng một vòng duyệt.",
      "Mảng đa hình QuocGia[] ds chứa lẫn QuocGia và QuocGiaPT: vòng lặp hiển thị chỉ cần gọi ds[i].in(), Java sẽ tự động gắn kết động đúng phương thức in().",
      "Lưu ý trong đề gốc in nhầm chữ 'GDB trung bình' — đây là thuộc tính GDP của lớp cha QuocGia, truy xuất thông qua getter getGDP()."
    ],
    pitfalls: [
      "Chia cho 0 (in ra NaN) khi một châu lục không có quốc gia phát triển nào trong danh sách — luôn kiểm tra if (dem[j] > 0) trước khi tính trung bình.",
      "Gộp nhầm các đối tượng QuocGia thường vào thống kê GDP trung bình, trong khi đề yêu cầu rõ chỉ tính riêng các nước phát triển (QuocGiaPT).",
      "Quên gọi super.nhap(), super.in() hoặc super(q) trong lớp QuocGiaPT làm mất toàn bộ 4 thuộc tính kế thừa từ QuocGia."
    ],
    solutions: [
      {
        filename: "QuocGia.java",
        summary:
          "Lớp cơ sở QuocGia gồm 4 thuộc tính private, 2 hàm xây dựng (mặc định & sao chép), nhap(), in(), getter và hàm main() kiểm thử Phần A.",
        code: `import java.util.Scanner;

public class QuocGia {
    protected static final Scanner sc = new Scanner(System.in);

    private String msqg;
    private String tenqg;
    private String tenthudo;
    private float GDP;

    // 1. Ham xay dung khong doi so
    public QuocGia() {
        this.msqg = "";
        this.tenqg = "";
        this.tenthudo = "";
        this.GDP = 0.0f;
    }

    // 2. Ham xay dung sao chep
    public QuocGia(QuocGia q) {
        this.msqg = q.msqg;
        this.tenqg = q.tenqg;
        this.tenthudo = q.tenthudo;
        this.GDP = q.GDP;
    }

    // 3. Phuong thuc nhap thong tin
    public void nhap() {
        System.out.print("Nhap ma so quoc gia: ");
        this.msqg = sc.nextLine().trim();
        System.out.print("Nhap ten quoc gia: ");
        this.tenqg = sc.nextLine().trim();
        System.out.print("Nhap ten thu do: ");
        this.tenthudo = sc.nextLine().trim();
        System.out.print("Nhap GDP: ");
        this.GDP = sc.nextFloat();
        sc.nextLine(); // Xoa ky tu '\\n' sau nextFloat()
    }

    // 4. Phuong thuc in thong tin
    public void in() {
        System.out.printf("Ma QG: %s | Ten QG: %s | Thu do: %s | GDP: %.2f%n",
                this.msqg, this.tenqg, this.tenthudo, this.GDP);
    }

    // Cac getter
    public String getMsqg() {
        return this.msqg;
    }

    public String getTenqg() {
        return this.tenqg;
    }

    public String getTenthudo() {
        return this.tenthudo;
    }

    public float getGDP() {
        return this.GDP;
    }

    // 5. Ham main kiem thu Phan A
    public static void main(String[] args) {
        System.out.println("=== NHAP THONG TIN QUOC GIA qg1 ===");
        QuocGia qg1 = new QuocGia();
        qg1.nhap();

        System.out.println("\\n=== THONG TIN QUOC GIA qg1 ===");
        qg1.in();

        QuocGia qg2 = new QuocGia(qg1);
        System.out.println("\\n=== THONG TIN QUOC GIA qg2 (SAO CHEP TU qg1) ===");
        qg2.in();
    }
}`
      },
      {
        filename: "QuocGiaPT.java",
        summary:
          "Lớp QuocGiaPT kế thừa QuocGia, ghi đè nhap()/in(), lọc quốc gia Châu Phi có GDP > 500 và thống kê GDP trung bình theo 5 châu lục trong main().",
        code: `public class QuocGiaPT extends QuocGia {
    private float ttho;  // Tuoi tho trung binh
    private char chluc;  // Chau luc: 'A' (A), 'W' (Au), 'M' (My), 'U' (Uc), 'P' (Phi)
    private float dtich; // Dien tich

    // Ham xay dung khong doi so
    public QuocGiaPT() {
        super();
        this.ttho = 0.0f;
        this.chluc = 'A';
        this.dtich = 0.0f;
    }

    // Ham xay dung sao chep
    public QuocGiaPT(QuocGiaPT q) {
        super(q);
        this.ttho = q.ttho;
        this.chluc = q.chluc;
        this.dtich = q.dtich;
    }

    // Ghi de phuong thuc nhap()
    @Override
    public void nhap() {
        super.nhap();
        System.out.print("Nhap tuoi tho trung binh: ");
        this.ttho = sc.nextFloat();
        sc.nextLine(); // Xoa '\\n' truoc khi doc ky tu chau luc

        System.out.print("Nhap chau luc (A=A, W=Au, M=My, U=Uc, P=Phi): ");
        String s = sc.nextLine().trim().toUpperCase();
        this.chluc = s.isEmpty() ? 'A' : s.charAt(0);

        System.out.print("Nhap dien tich: ");
        this.dtich = sc.nextFloat();
        sc.nextLine(); // Xoa '\\n' sau nextFloat()
    }

    // Chuyen ma ky tu chau luc sang ten hien thi
    public static String tenChauLuc(char c) {
        switch (Character.toUpperCase(c)) {
            case 'A': return "Chau A";
            case 'W': return "Chau Au";
            case 'M': return "Chau My";
            case 'U': return "Chau Uc";
            case 'P': return "Chau Phi";
            default:  return "Khac";
        }
    }

    // Ghi de phuong thuc in()
    @Override
    public void in() {
        super.in();
        System.out.printf("  -> Quoc gia PT | Tuoi tho: %.1f | Chau luc: %c (%s) | Dien tich: %.2f%n",
                this.ttho, this.chluc, tenChauLuc(this.chluc), this.dtich);
    }

    // Cac getter
    public float getTtho() {
        return this.ttho;
    }

    public char getChluc() {
        return this.chluc;
    }

    public float getDtich() {
        return this.dtich;
    }

    // Ham main thuc hien cac yeu cau Phan B
    public static void main(String[] args) {
        System.out.print("Nhap so luong quoc gia n: ");
        int n = sc.nextInt();
        sc.nextLine(); // Xoa '\\n' sau nextInt()

        QuocGia[] ds = new QuocGia[n];
        for (int i = 0; i < n; i++) {
            System.out.println("\\n--- Nhap quoc gia thu " + (i + 1) + " ---");
            System.out.print("Chon loai (1 = QuocGia, 2 = QuocGiaPT): ");
            int chon = sc.nextInt();
            sc.nextLine(); // Xoa '\\n' truoc khi goi nhap()

            if (chon == 1) {
                ds[i] = new QuocGia();
            } else {
                ds[i] = new QuocGiaPT();
            }
            ds[i].nhap();
        }

        // 1. Hien thi danh sach da hinh
        System.out.println("\\n=== DANH SACH QUOC GIA ===");
        for (int i = 0; i < n; i++) {
            System.out.println("[" + (i + 1) + "]");
            ds[i].in();
        }

        // 2. Hien thi ten quoc gia co GDP > 500 den tu Chau Phi ('P')
        System.out.println("\\n=== QUOC GIA CO GDP > 500 DEN TU CHAU PHI ('P') ===");
        boolean found = false;
        for (int i = 0; i < n; i++) {
            if (ds[i] instanceof QuocGiaPT) {
                QuocGiaPT q = (QuocGiaPT) ds[i];
                if (q.getGDP() > 500 && Character.toUpperCase(q.getChluc()) == 'P') {
                    System.out.println("  - " + q.getTenqg() + " (GDP: " + q.getGDP() + ")");
                    found = true;
                }
            }
        }
        if (!found) {
            System.out.println("  (Khong co quoc gia nao thoa dieu kien)");
        }

        // 3. Tinh GDP trung binh cua cac nuoc phat trien theo tung chau luc
        char[] maChauLuc = {'A', 'W', 'M', 'U', 'P'};
        double[] tongGDP = new double[maChauLuc.length];
        int[] dem = new int[maChauLuc.length];

        for (int i = 0; i < n; i++) {
            if (ds[i] instanceof QuocGiaPT) {
                QuocGiaPT q = (QuocGiaPT) ds[i];
                char c = Character.toUpperCase(q.getChluc());
                for (int j = 0; j < maChauLuc.length; j++) {
                    if (c == maChauLuc[j]) {
                        tongGDP[j] += q.getGDP();
                        dem[j]++;
                        break;
                    }
                }
            }
        }

        System.out.println("\\n=== GDP TRUNG BINH CUA CAC NUOC PHAT TRIEN THEO CHAU LUC ===");
        for (int j = 0; j < maChauLuc.length; j++) {
            if (dem[j] > 0) {
                System.out.printf("  - %s (%c): %.2f (%d quoc gia)%n",
                        tenChauLuc(maChauLuc[j]), maChauLuc[j], tongGDP[j] / dem[j], dem[j]);
            } else {
                System.out.printf("  - %s (%c): Khong co du lieu%n",
                        tenChauLuc(maChauLuc[j]), maChauLuc[j]);
            }
        }
    }
}`
      }
    ]
  },

  {
    id: "exam-3",
    code: "Đề 03",
    title: "Quản lý Bạn đọc & Thẻ mượn sách (BDoc / TheMuon)",
    semester: "HK1 2021–2022 · 21/11/2021 · TS. Phan Thượng Cang",
    durationMin: 40,
    totalPoints: 10,
    relation: "Kết tập / Composition (TheMuon chứa bdoc: BDoc)",
    diagram: "uml-de3",
    submitNote:
      "Lưu bài vào thư mục đặt tên theo MSSV, nén thành MSSV.rar (hoặc .zip) rồi nộp lên ELCIT mục 'Nộp bài thi thực hành'. Nội dung ghi rõ STT, MSSV, họ tên, nhóm, số đề.",
    partA: {
      title: "Phần A — Thiết kế lớp BDoc (5.0 điểm)",
      items: [
        {
          id: "a1",
          points: 0.5,
          text: "Khai báo lớp BDoc với 4 thuộc tính private: msbd (số nguyên — mã số bạn đọc), tenbd (chuỗi — tên bạn đọc), ngsinh (chuỗi dd-mm-yyyy — ngày sinh), VIP (boolean — bạn đọc lâu năm)."
        },
        {
          id: "a2",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng không đối số BDoc()."
        },
        {
          id: "a3",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng sao chép BDoc(BDoc b)."
        },
        {
          id: "a4",
          points: 1.0,
          text: "Định nghĩa phương thức nhập thông tin từ bàn phím public void nhap()."
        },
        {
          id: "a5",
          points: 0.5,
          text: "Định nghĩa phương thức xuất thông tin ra màn hình public void xuat() (chú ý tên hàm là xuat(), không phải in())."
        },
        {
          id: "a6",
          points: 1.0,
          text: "Viết hàm main() trong BDoc: tạo đối tượng bd1, nhập và xuất thông tin bd1; sau đó tạo đối tượng bd2 có giá trị thuộc tính giống bd1 rồi xuất thông tin bd2."
        }
      ]
    },
    partB: {
      title: "Phần B — Thiết kế lớp kết tập TheMuon & chương trình chính (5.0 điểm)",
      items: [
        {
          id: "b1",
          points: 0.5,
          text: "Khai báo lớp TheMuon (quan hệ kết tập — KHÔNG kế thừa BDoc) gồm 4 thuộc tính private: bdoc (kiểu BDoc), mst (số nguyên — mã số thẻ), nmuon (chuỗi dd-mm-yyyy — ngày mượn), ntra (chuỗi dd-mm-yyyy — ngày trả)."
        },
        {
          id: "b2",
          points: 1.5,
          text: "Định nghĩa phương thức nhập nhap() (gọi bdoc.nhap()) và xuất thông tin xuat() (gọi bdoc.xuat()) của lớp TheMuon."
        },
        {
          id: "b3",
          points: 1.0,
          text: "Trong TheMuon.main(): nhập và hiển thị danh sách dsach chứa k đối tượng TheMuon (k nhập từ bàn phím)."
        },
        {
          id: "b4",
          points: 1.0,
          text: "Hiển thị mã số bạn đọc (msbd) có số ngày mượn hơn 36 ngày (soNgayMuon > 36)."
        },
        {
          id: "b5",
          points: 1.0,
          text: "Liệt kê tên bạn đọc (tenbd) có số ngày được mượn lâu nhất (xử lý đủ trường hợp nhiều bạn đọc đồng hạng)."
        }
      ]
    },
    hints: [
      "Nhận diện đúng quan hệ Kết tập (Composition / has-a): TheMuon KHÔNG viết extends BDoc mà khai báo thuộc tính private BDoc bdoc và cấp phát this.bdoc = new BDoc() ngay trong constructor mặc định.",
      "Trong constructor sao chép TheMuon(TheMuon tm), bắt buộc sao chép sâu this.bdoc = new BDoc(tm.bdoc) thay vì gán tham chiếu this.bdoc = tm.bdoc.",
      "Tính số ngày mượn chính xác bằng LocalDate.parse(..., DateTimeFormatter.ofPattern(\"dd-MM-yyyy\")) kết hợp ChronoUnit.DAYS.between(ngayMuon, ngayTra).",
      "Với câu tìm bạn đọc mượn lâu nhất, duyệt 2 lượt: lượt 1 tìm maxNgay, lượt 2 in tất cả các thẻ có tinhSoNgayMuon() == maxNgay để không bỏ sót người đồng hạng."
    ],
    pitfalls: [
      "Viết nhầm TheMuon extends BDoc theo thói quen từ Đề 01/02/04 — sai hoàn toàn quan hệ lớp vì thẻ mượn 'có' một bạn đọc chứ không 'là' bạn đọc.",
      "Quên cấp phát bdoc = new BDoc() trong constructor TheMuon() khiến lời gọi bdoc.nhap() ném ngay NullPointerException khi chạy.",
      "Đặt tên phương thức là in() thay vì xuat() như sơ đồ UML và yêu cầu đề bài quy định cho cả BDoc và TheMuon."
    ],
    solutions: [
      {
        filename: "BDoc.java",
        summary:
          "Lớp BDoc gồm 4 thuộc tính private, 2 hàm xây dựng (không đối số & sao chép), nhap(), xuat() (đúng tên theo đề), getter và main() Phần A.",
        code: `import java.util.Scanner;

public class BDoc {
    // Chia se Scanner de TheMuon dung chung luong System.in, khong bi mat bo dem
    public static final Scanner sc = new Scanner(System.in);

    private int msbd;
    private String tenbd;
    private String ngsinh; // Dang dd-MM-yyyy
    private boolean VIP;   // true: ban doc lau nam (VIP)

    // 1. Ham xay dung khong doi so
    public BDoc() {
        this.msbd = 0;
        this.tenbd = "";
        this.ngsinh = "01-01-2000";
        this.VIP = false;
    }

    // 2. Ham xay dung sao chep
    public BDoc(BDoc b) {
        this.msbd = b.msbd;
        this.tenbd = b.tenbd;
        this.ngsinh = b.ngsinh;
        this.VIP = b.VIP;
    }

    // 3. Phuong thuc nhap thong tin
    public void nhap() {
        System.out.print("Nhap ma so ban doc: ");
        this.msbd = sc.nextInt();
        sc.nextLine(); // Xoa '\\n' sau nextInt()
        System.out.print("Nhap ten ban doc: ");
        this.tenbd = sc.nextLine().trim();
        System.out.print("Nhap ngay sinh (dd-MM-yyyy): ");
        this.ngsinh = sc.nextLine().trim();
        System.out.print("Ban doc VIP? (true/false): ");
        this.VIP = sc.nextBoolean();
        sc.nextLine(); // Xoa '\\n' sau nextBoolean()
    }

    // 4. Phuong thuc xuat thong tin (dung ten xuat() theo de bai)
    public void xuat() {
        System.out.printf("MSBD: %d | Ten: %s | Ngay sinh: %s | VIP: %s%n",
                this.msbd, this.tenbd, this.ngsinh, (this.VIP ? "Co" : "Khong"));
    }

    // Cac getter
    public int getMsbd() {
        return this.msbd;
    }

    public String getTenbd() {
        return this.tenbd;
    }

    public String getNgsinh() {
        return this.ngsinh;
    }

    public boolean isVIP() {
        return this.VIP;
    }

    // 5. Ham main kiem thu Phan A
    public static void main(String[] args) {
        System.out.println("=== NHAP THONG TIN BAN DOC bd1 ===");
        BDoc bd1 = new BDoc();
        bd1.nhap();

        System.out.println("\\n=== THONG TIN BAN DOC bd1 ===");
        bd1.xuat();

        BDoc bd2 = new BDoc(bd1);
        System.out.println("\\n=== THONG TIN BAN DOC bd2 (SAO CHEP TU bd1) ===");
        bd2.xuat();
    }
}`
      },
      {
        filename: "TheMuon.java",
        summary:
          "Lớp TheMuon dùng quan hệ kết tập chứa BDoc (deep copy trong copy ctor), tính số ngày mượn bằng ChronoUnit.DAYS.between và main() Phần B xử lý đồng hạng.",
        code: `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;

public class TheMuon {
    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

    // Quan he ket tap (Composition): TheMuon chua mot doi tuong BDoc
    private BDoc bdoc;
    private int mst;      // Ma so the muon
    private String nmuon; // Ngay muon sach dang dd-MM-yyyy
    private String ntra;  // Ngay tra sach dang dd-MM-yyyy

    // Ham xay dung khong doi so — BAT BUOC cap phat new BDoc()
    public TheMuon() {
        this.bdoc = new BDoc();
        this.mst = 0;
        this.nmuon = "01-01-2021";
        this.ntra = "01-01-2021";
    }

    // Ham xay dung sao chep sau (deep copy)
    public TheMuon(TheMuon tm) {
        this.bdoc = new BDoc(tm.bdoc);
        this.mst = tm.mst;
        this.nmuon = tm.nmuon;
        this.ntra = tm.ntra;
    }

    // Phuong thuc nhap thong tin
    public void nhap() {
        if (this.bdoc == null) {
            this.bdoc = new BDoc();
        }
        System.out.println("--- Thong tin ban doc ---");
        this.bdoc.nhap();
        System.out.print("Nhap ma so the muon: ");
        this.mst = BDoc.sc.nextInt();
        BDoc.sc.nextLine(); // Xoa '\\n' sau nextInt()
        System.out.print("Nhap ngay muon (dd-MM-yyyy): ");
        this.nmuon = BDoc.sc.nextLine().trim();
        System.out.print("Nhap ngay tra (dd-MM-yyyy): ");
        this.ntra = BDoc.sc.nextLine().trim();
    }

    // Phuong thuc xuat thong tin
    public void xuat() {
        this.bdoc.xuat();
        System.out.printf("  -> Ma the: %d | Ngay muon: %s | Ngay tra: %s | So ngay muon: %d%n",
                this.mst, this.nmuon, this.ntra, this.tinhSoNgayMuon());
    }

    // Cac getter
    public BDoc getBdoc() {
        return this.bdoc;
    }

    public int getMst() {
        return this.mst;
    }

    public String getNmuon() {
        return this.nmuon;
    }

    public String getNtra() {
        return this.ntra;
    }

    // Tinh so ngay muon sach giua nmuon va ntra
    public long tinhSoNgayMuon() {
        try {
            LocalDate ngayMuon = LocalDate.parse(this.nmuon.trim(), DATE_FMT);
            LocalDate ngayTra = LocalDate.parse(this.ntra.trim(), DATE_FMT);
            return ChronoUnit.DAYS.between(ngayMuon, ngayTra);
        } catch (DateTimeParseException e) {
            return -1;
        }
    }

    // Ham main thuc hien cac yeu cau Phan B
    public static void main(String[] args) {
        System.out.print("Nhap so luong the muon k: ");
        int k = BDoc.sc.nextInt();
        BDoc.sc.nextLine(); // Xoa '\\n' sau nextInt()

        TheMuon[] dsach = new TheMuon[k];
        for (int i = 0; i < k; i++) {
            System.out.println("\\n=== NHAP THE MUON THU " + (i + 1) + " ===");
            dsach[i] = new TheMuon();
            dsach[i].nhap();
        }

        // 1. Hien thi danh sach the muon
        System.out.println("\\n=== DANH SACH THE MUON ===");
        for (int i = 0; i < k; i++) {
            System.out.println("[" + (i + 1) + "]");
            dsach[i].xuat();
        }

        // 2. Hien thi ma so ban doc co so ngay muon > 36 ngay
        System.out.println("\\n=== MA SO BAN DOC CO SO NGAY MUON HON 36 NGAY ===");
        boolean foundOver36 = false;
        for (int i = 0; i < k; i++) {
            long soNgay = dsach[i].tinhSoNgayMuon();
            if (soNgay > 36) {
                System.out.println("  - MSBD: " + dsach[i].getBdoc().getMsbd()
                        + " (" + soNgay + " ngay)");
                foundOver36 = true;
            }
        }
        if (!foundOver36) {
            System.out.println("  (Khong co ban doc nao muon qua 36 ngay)");
        }

        // 3. Liet ke tat ca ten ban doc co so ngay muon lau nhat (xu ly dong hang)
        System.out.println("\\n=== TEN BAN DOC CO SO NGAY MUON LAU NHAT ===");
        if (k <= 0) {
            System.out.println("  (Danh sach rong)");
            return;
        }

        long maxNgay = Long.MIN_VALUE;
        for (int i = 0; i < k; i++) {
            long soNgay = dsach[i].tinhSoNgayMuon();
            if (soNgay > maxNgay) {
                maxNgay = soNgay;
            }
        }

        if (maxNgay < 0) {
            System.out.println("  (Khong co du lieu ngay hop le)");
        } else {
            for (int i = 0; i < k; i++) {
                if (dsach[i].tinhSoNgayMuon() == maxNgay) {
                    System.out.println("  - " + dsach[i].getBdoc().getTenbd()
                            + " (" + maxNgay + " ngay)");
                }
            }
        }
    }
}`
      }
    ]
  },

  {
    id: "exam-4",
    code: "Đề 04",
    title: "Quản lý Hàng hoá & Thực phẩm (HHoa / TPham)",
    semester: "HK1 2021–2022 · 21/11/2021 · TS. Phan Thượng Cang",
    durationMin: 40,
    totalPoints: 10,
    relation: "Kế thừa (TPham extends HHoa) · Constructor có đối số",
    diagram: "uml-de4",
    submitNote:
      "Lưu bài vào thư mục đặt tên theo MSSV, nén thành MSSV.rar (hoặc .zip) rồi nộp lên ELCIT mục 'Nộp bài thi thực hành'. Nội dung ghi rõ STT, MSSV, họ tên, nhóm, số đề.",
    partA: {
      title: "Phần A — Thiết kế lớp cơ sở HHoa (5.0 điểm)",
      items: [
        {
          id: "a1",
          points: 0.5,
          text: "Khai báo lớp HHoa với 4 thuộc tính private: mhh (số nguyên — mã số hàng hoá), ten (chuỗi — tên hàng hoá), dgia (số thực — đơn giá), slg (số nguyên — số lượng hàng)."
        },
        {
          id: "a2",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng không đối số HHoa()."
        },
        {
          id: "a3",
          points: 1.0,
          text: "Định nghĩa hàm xây dựng CÓ ĐỐI SỐ HHoa(int mhh, String ten, float dgia, int slg) (khác với Đề 01–03 dùng hàm xây dựng sao chép)."
        },
        {
          id: "a4",
          points: 1.0,
          text: "Định nghĩa phương thức nhập thông tin từ bàn phím public void nhap()."
        },
        {
          id: "a5",
          points: 0.5,
          text: "Định nghĩa phương thức in thông tin ra màn hình public void in()."
        },
        {
          id: "a6",
          points: 1.0,
          text: "Viết hàm main() trong HHoa: tạo đối tượng hh1, nhập và in hh1; sau đó sử dụng HÀM XÂY DỰNG CÓ ĐỐI SỐ để tạo hh2 có giá trị giống hh1 rồi in hh2."
        }
      ]
    },
    partB: {
      title: "Phần B — Thiết kế lớp dẫn xuất TPham & chương trình chính (5.0 điểm)",
      items: [
        {
          id: "b1",
          points: 0.5,
          text: "Khai báo lớp TPham kế thừa từ HHoa gồm 3 thuộc tính private: ngaysx (chuỗi dd-mm-yyyy — ngày sản xuất), hansd (chuỗi dd-mm-yyyy — hạn sử dụng), dd (ký tự — hàm lượng dinh dưỡng A, B, C, D, E)."
        },
        {
          id: "b2",
          points: 1.5,
          text: "Ghi đè phương thức nhập nhap() và hiển thị thông tin in() cho lớp TPham."
        },
        {
          id: "b3",
          points: 1.0,
          text: "Trong TPham.main(): nhập và hiển thị danh sách đa hình ds gồm n đối tượng HHoa hoặc TPham (n nhập từ bàn phím)."
        },
        {
          id: "b4",
          points: 1.0,
          text: "Hiển thị tất cả tên thực phẩm (TPham) có đơn giá dưới 1000000 và hàm lượng dinh dưỡng ở mức 'A' hoặc 'B'."
        },
        {
          id: "b5",
          points: 1.0,
          text: "Xoá tất cả các hàng thực phẩm (TPham) đã hết hạn sử dụng tính đến ngày \"21-11-2021\" khỏi danh sách ds, sau đó in danh sách còn lại."
        }
      ]
    },
    hints: [
      "Điểm khác biệt quan trọng của Đề 04: Phần A yêu cầu hàm xây dựng CÓ ĐỐI SỐ HHoa(int mhh, String ten, float dgia, int slg), và trong main() phải tạo hh2 bằng new HHoa(hh1.layMhh(), hh1.layTen(), hh1.layDgia(), hh1.laySlg()).",
      "Kiểm tra hết hạn sử dụng đến \"21-11-2021\" bằng java.time.LocalDate: ngayHSD.isBefore(ngayKT) trả về true khi hạn sử dụng đã trôi qua trước mốc ngày kiểm tra.",
      "Dùng ArrayList<HHoa> kết hợp ds.removeIf(...) để xoá an toàn các TPham hết hạn trong một dòng. Nếu dùng mảng tĩnh HHoa[], cần duyệt ngược từ cuối về đầu hoặc dồn trái, giảm n-- và lùi chỉ số i--.",
      "Chuẩn hoá ký tự dinh dưỡng dd sang chữ hoa (Character.toUpperCase) khi nhập và khi kiểm tra (dd == 'A' || dd == 'B') cùng điều kiện layDgia() < 1000000."
    ],
    pitfalls: [
      "Viết nhầm hàm xây dựng sao chép HHoa(HHoa h) theo quán tính Đề 01–03 rồi gọi new HHoa(hh1) trong main() — mất điểm cả câu constructor có đối số lẫn câu main() Phần A.",
      "Xoá phần tử trong vòng lặp for tăng tiến (i++) mà quên lùi i-- sẽ bỏ sót khi có 2 thực phẩm hết hạn đứng kề nhau; gọi ds.remove() trong for-each sẽ gây ConcurrentModificationException.",
      "Quên kiểm tra item instanceof TPham trước khi xoá hoặc ép kiểu trực tiếp khiến chương trình văng ClassCastException khi gặp hàng hoá HHoa thông thường."
    ],
    solutions: [
      {
        filename: "HHoa.java",
        summary:
          "Lớp cơ sở HHoa gồm constructor mặc định + constructor CÓ ĐỐI SỐ, nhap(), in(), các getter layMhh()/layTen()/layDgia()/laySlg() và main() Phần A.",
        code: `import java.util.Scanner;

public class HHoa {
    protected static final Scanner sc = new Scanner(System.in);

    private int mhh;
    private String ten;
    private float dgia;
    private int slg;

    // 1. Ham xay dung khong doi so
    public HHoa() {
        this.mhh = 0;
        this.ten = "";
        this.dgia = 0.0f;
        this.slg = 0;
    }

    // 2. Ham xay dung CO DOI SO (yeu cau rieng cua De 04)
    public HHoa(int mhh, String ten, float dgia, int slg) {
        this.mhh = mhh;
        this.ten = ten;
        this.dgia = dgia;
        this.slg = slg;
    }

    // 3. Phuong thuc nhap thong tin
    public void nhap() {
        System.out.print("Nhap ma so hang hoa: ");
        this.mhh = sc.nextInt();
        sc.nextLine(); // Xoa '\\n' sau nextInt()
        System.out.print("Nhap ten hang hoa: ");
        this.ten = sc.nextLine().trim();
        System.out.print("Nhap don gia: ");
        this.dgia = sc.nextFloat();
        System.out.print("Nhap so luong: ");
        this.slg = sc.nextInt();
        sc.nextLine(); // Xoa '\\n' sau nextInt()
    }

    // 4. Phuong thuc in thong tin
    public void in() {
        System.out.printf("Ma HH: %d | Ten: %s | Don gia: %,.0f | So luong: %d%n",
                this.mhh, this.ten, this.dgia, this.slg);
    }

    // Cac getter
    public int layMhh() {
        return this.mhh;
    }

    public String layTen() {
        return this.ten;
    }

    public float layDgia() {
        return this.dgia;
    }

    public int laySlg() {
        return this.slg;
    }

    // 5. Ham main kiem thu Phan A (tao hh2 bang ham xay dung co doi so)
    public static void main(String[] args) {
        System.out.println("=== NHAP THONG TIN HANG HOA hh1 ===");
        HHoa hh1 = new HHoa();
        hh1.nhap();

        System.out.println("\\n=== THONG TIN HANG HOA hh1 ===");
        hh1.in();

        HHoa hh2 = new HHoa(hh1.layMhh(), hh1.layTen(), hh1.layDgia(), hh1.laySlg());
        System.out.println("\\n=== THONG TIN HANG HOA hh2 (TAO BANG CONSTRUCTOR CO DOI SO) ===");
        hh2.in();
    }
}`
      },
      {
        filename: "TPham.java",
        summary:
          "Lớp TPham kế thừa HHoa với constructor có đối số gọi super(...), kiểm tra hạn sử dụng bằng LocalDate.isBefore(), lọc giá < 1.000.000 & dinh dưỡng A/B, và xoá thực phẩm hết hạn an toàn với ArrayList.removeIf().",
        code: `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;

public class TPham extends HHoa {
    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

    private String ngaysx; // Ngay san xuat dang dd-MM-yyyy
    private String hansd;  // Han su dung dang dd-MM-yyyy
    private char dd;       // Ham luong dinh duong: A, B, C, D, E

    // Ham xay dung khong doi so
    public TPham() {
        super();
        this.ngaysx = "01-01-2021";
        this.hansd = "01-01-2022";
        this.dd = 'C';
    }

    // Ham xay dung co doi so goi super(...)
    public TPham(int mhh, String ten, float dgia, int slg,
                 String ngaysx, String hansd, char dd) {
        super(mhh, ten, dgia, slg);
        this.ngaysx = ngaysx;
        this.hansd = hansd;
        this.dd = Character.toUpperCase(dd);
    }

    // Ghi de phuong thuc nhap()
    @Override
    public void nhap() {
        super.nhap();
        System.out.print("Nhap ngay san xuat (dd-MM-yyyy): ");
        this.ngaysx = sc.nextLine().trim();
        System.out.print("Nhap han su dung (dd-MM-yyyy): ");
        this.hansd = sc.nextLine().trim();
        System.out.print("Nhap ham luong dinh duong (A, B, C, D, E): ");
        String s = sc.nextLine().trim().toUpperCase();
        this.dd = s.isEmpty() ? 'E' : s.charAt(0);
    }

    // Ghi de phuong thuc in()
    @Override
    public void in() {
        super.in();
        System.out.printf("  -> Thuc pham | NSX: %s | HSD: %s | Dinh duong: %c%n",
                this.ngaysx, this.hansd, this.dd);
    }

    // Cac getter
    public String layNgaysx() {
        return this.ngaysx;
    }

    public String layHansd() {
        return this.hansd;
    }

    public char layDd() {
        return this.dd;
    }

    // Kiem tra thuc pham da het han tinh den ngayKT hay chua
    public boolean daHetHan(String ngayKT) {
        try {
            LocalDate ngayHSD = LocalDate.parse(this.hansd.trim(), DATE_FMT);
            LocalDate mocNgay = LocalDate.parse(ngayKT.trim(), DATE_FMT);
            return ngayHSD.isBefore(mocNgay);
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    // Ham main thuc hien cac yeu cau Phan B
    public static void main(String[] args) {
        System.out.print("Nhap so luong hang hoa n: ");
        int n = sc.nextInt();
        sc.nextLine(); // Xoa '\\n' sau nextInt()

        // Dung ArrayList<HHoa> de luu da hinh va xoa phan tu an toan khong sot chi so
        ArrayList<HHoa> ds = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            System.out.println("\\n--- Nhap hang hoa thu " + (i + 1) + " ---");
            System.out.print("Chon loai (1 = HHoa thuong, 2 = TPham): ");
            int chon = sc.nextInt();
            sc.nextLine(); // Xoa '\\n' truoc khi goi nhap()

            HHoa item = (chon == 1) ? new HHoa() : new TPham();
            item.nhap();
            ds.add(item);
        }

        // 1. Hien thi danh sach da hinh
        System.out.println("\\n=== DANH SACH HANG HOA ===");
        for (int i = 0; i < ds.size(); i++) {
            System.out.println("[" + (i + 1) + "]");
            ds.get(i).in();
        }

        // 2. Hien thi ten thuc pham co gia < 1000000 va dinh duong muc A hoac B
        System.out.println("\\n=== THUC PHAM GIA < 1,000,000 VA DINH DUONG MUC A HOAC B ===");
        boolean found = false;
        for (HHoa item : ds) {
            if (item instanceof TPham) {
                TPham tp = (TPham) item;
                char mucDD = Character.toUpperCase(tp.layDd());
                if (tp.layDgia() < 1000000 && (mucDD == 'A' || mucDD == 'B')) {
                    System.out.printf("  - %s (Gia: %,.0f | Dinh duong: %c)%n",
                            tp.layTen(), tp.layDgia(), mucDD);
                    found = true;
                }
            }
        }
        if (!found) {
            System.out.println("  (Khong co thuc pham nao thoa dieu kien)");
        }

        // 3. Xoa tat ca thuc pham het han su dung tinh den 21-11-2021
        // (Luu y: chi xoa TPham het han, giu nguyen cac HHoa thuong)
        final String NGAY_KIEM_TRA = "21-11-2021";
        int truocKhiXoa = ds.size();
        ds.removeIf(item -> item instanceof TPham
                && ((TPham) item).daHetHan(NGAY_KIEM_TRA));
        int daXoa = truocKhiXoa - ds.size();

        System.out.println("\\n=== DANH SACH SAU KHI XOA THUC PHAM HET HAN DEN "
                + NGAY_KIEM_TRA + " (Da xoa: " + daXoa + ") ===");
        if (ds.isEmpty()) {
            System.out.println("  (Danh sach rong)");
        } else {
            for (int i = 0; i < ds.size(); i++) {
                System.out.println("[" + (i + 1) + "]");
                ds.get(i).in();
            }
        }
    }
}`
      }
    ]
  }
];
