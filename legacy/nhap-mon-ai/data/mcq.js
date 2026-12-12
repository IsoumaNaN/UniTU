// Ngân hàng 80 câu trắc nghiệm + Siêu dữ liệu CT190 (Nhập môn Trí tuệ nhân tạo — ĐH Cần Thơ)
// Bộ 1 (Câu 1–52): Đề thi thử Cuối kì II năm học 2023–2024 CT190 ĐH Cần Thơ
// Bộ 2 (Câu 53–80): 28 câu chuẩn hóa từ Tài liệu ôn tập Nhập môn AI (77 trang)

window.AI_META = {
  courseTitle: "Nhập môn Trí tuệ nhân tạo",
  courseCode: "CT190",
  storageKey: "ct190_ai_study_v1",
  sources: {
    mcq: "Đề thi thử Cuối kì II (2023–2024) CT190 ĐH Cần Thơ (52 câu gốc) + 28 câu bài tập từ Tài liệu ôn tập CT190 (77 trang)",
    qa: "Tài liệu ôn tập Nhập môn AI (Trần Anh Vũ — CNTT K49 CTU, 77 trang) & tổng hợp 6 chương CT190"
  },
  chapters: [
    { id: 1, short: "Chương 1", title: "Tổng quan về Trí tuệ nhân tạo" },
    { id: 2, short: "Chương 2", title: "Không gian trạng thái & Tìm kiếm mù (BFS, DFS, UCS)" },
    { id: 3, short: "Chương 3", title: "Tìm kiếm Heuristic (Greedy, A*, Leo đồi)" },
    { id: 4, short: "Chương 4", title: "Bài toán thỏa mãn ràng buộc (CSP)" },
    { id: 5, short: "Chương 5", title: "Tìm kiếm đối kháng (Minimax & Alpha-Beta)" },
    { id: 6, short: "Chương 6", title: "Logic mệnh đề, Biểu diễn tri thức & Máy học" }
  ],
  sets: [
    {
      id: 1,
      label: "Đề thi thử CK II 2023–2024",
      desc: "52 câu gốc CT190 ĐH Cần Thơ (kèm đầy đủ hình đồ thị, cây & bản đồ)",
      from: 1,
      to: 52
    },
    {
      id: 2,
      label: "Bài tập Tài liệu CTU (77 trang)",
      desc: "28 câu chuẩn hóa từ lý thuyết & bài tập giải mẫu Chương I–II",
      from: 53,
      to: 80
    }
  ],
  algoTable: {
    caption: "Bảng tổng hợp so sánh các giải thuật tìm kiếm CT190",
    headers: ["Nhóm", "Giải thuật", "Hàm đánh giá", "Cơ chế & Đặc điểm chính", "Tối ưu / Lưu ý"],
    rows: [
      [
        "Tìm kiếm mù",
        "BFS (Theo chiều rộng)",
        "Không dùng (theo độ sâu d)",
        "Dùng hàng đợi FIFO (Open), mở rộng hết toàn bộ các nút ở mức k rồi mới sang mức k + 1; kiểm tra Closed để tránh lặp trạng thái.",
        "Đầy đủ; tối ưu về số bước khi mọi bước có chi phí bằng nhau; nhược điểm tốn nhiều bộ nhớ O(b^d)."
      ],
      [
        "Tìm kiếm mù",
        "DFS (Theo chiều sâu)",
        "Không dùng",
        "Dùng ngăn xếp LIFO (Open), đi sâu hết một nhánh rồi mới quay lui sang nhánh kế tiếp; phụ thuộc mạnh vào thứ tự sinh nút con.",
        "Tiết kiệm bộ nhớ O(b*m); KHÔNG tối ưu về số bước, có thể rơi vào nhánh sâu vô tận nếu không giới hạn độ sâu hoặc kiểm tra Closed."
      ],
      [
        "Tìm kiếm mù",
        "DLS (Chiều sâu giới hạn)",
        "Ngưỡng độ sâu tối đa l",
        "Biến thể của DFS đặt trước giới hạn độ sâu l; mọi nút đạt độ sâu l được xem như không có con để chặn nhánh vô hạn.",
        "KHÔNG đầy đủ nếu độ sâu nghiệm d vượt quá l; KHÔNG tối ưu nếu l lớn hơn d."
      ],
      [
        "Tìm kiếm mù",
        "IDDFS (Sâu dần lặp)",
        "Tăng dần l = 0, 1, 2, ...",
        "Chạy lặp lại DLS với ngưỡng độ sâu l tăng từng đơn vị từ 0 cho đến khi tìm thấy trạng thái đích.",
        "Kết hợp ưu điểm của BFS (đầy đủ, tối ưu khi chi phí bước đồng đều) và DFS (bộ nhớ thấp O(b*d)); lặp lại tầng nông không đáng kể."
      ],
      [
        "Tìm kiếm mù",
        "UCS (Chi phí đồng nhất)",
        "f(n) = g(n)",
        "Dùng hàng đợi ưu tiên sắp theo chi phí thực tích lũy g(n) từ trạng thái đầu; cơ chế tương đương giải thuật Dijkstra.",
        "Đầy đủ và tối ưu khi mọi cạnh có chi phí dương; lưu ý kinh điển: UCS thuộc nhóm TÌM KIẾM MÙ (không dùng heuristic h)."
      ],
      [
        "Tìm kiếm Heuristic",
        "Greedy (Háu ăn / Tham lam)",
        "f(n) = h(n)",
        "Luôn chọn nút trong Open có giá trị ước lượng h(n) gần đích nhất để mở rộng trước, hoàn toàn bỏ qua chi phí đã đi g(n).",
        "Tốc độ nhanh nhưng KHÔNG đảm bảo tối ưu vì dễ bị đánh lừa bởi ước lượng cục bộ (ví dụ A–B–F = 13 tệ hơn A–D–E–F = 11)."
      ],
      [
        "Tìm kiếm Heuristic",
        "A* (Best-First Search)",
        "f(n) = g(n) + h(n)",
        "Kết hợp chi phí thực g(n) và ước lượng h(n); nếu tìm được đường mới ngắn hơn tới nút đã ở trong Closed thì mở lại (re-open) nút đó và cập nhật cha, g, f.",
        "Đầy đủ và tối ưu khi h(n) chấp nhận được (h(n) <= h*(n)); khi f bằng nhau ưu tiên nút có g lớn hơn (h nhỏ hơn, gần đích hơn)."
      ],
      [
        "Tìm kiếm cục bộ",
        "Leo đồi (Đơn giản / Dốc đứng / Ngẫu nhiên)",
        "Chỉ xét cục bộ h(n)",
        "Không lưu hàng đợi Open hay quay lui. Đơn giản: đi ngay sang con đầu tiên tốt hơn cha; Dốc đứng: sinh hết con rồi chọn con tốt nhất tốt hơn cha; Ngẫu nhiên: chọn ngẫu nhiên con.",
        "Bộ nhớ O(1) nhưng KHÔNG đầy đủ và KHÔNG tối ưu do dễ kẹt ở cực trị cục bộ, cao nguyên (plateau) hoặc sống núi (ridge)."
      ],
      [
        "Tìm kiếm đối kháng",
        "Minimax & Cắt tỉa Alpha-Beta",
        "Hàm lượng giá nút lá",
        "Trò chơi 2 người tổng bằng 0: MAX tối đa hóa điểm (cập nhật alpha), MIN tối thiểu hóa điểm (cập nhật beta). Cắt beta tại MAX khi alpha >= beta; cắt alpha tại MIN khi beta <= alpha.",
        "Alpha-Beta cho kết quả giống hệt Minimax nhưng có thể bỏ qua nhiều nhánh thừa; số nhát cắt phụ thuộc thứ tự duyệt (trái sang phải hay phải sang trái)."
      ]
    ]
  },
  cheatsheet: [
    {
      group: "1. Công thức & Định nghĩa cốt lõi",
      items: [
        {
          key: "Không gian trạng thái (KGTT)",
          desc: "Bộ bốn (N, S, GD, Op): N là tập trạng thái, S là trạng thái đầu, GD (khác rỗng) là mô tả mục tiêu/tập đích, Op là tập toán tử biến đổi trạng thái."
        },
        {
          key: "Bài toán CSP (Thỏa mãn ràng buộc)",
          desc: "Bộ ba (X, D, C): X = {X1, ..., Xn} là tập biến, D = {D1, ..., Dn} là tập miền giá trị tương ứng, C là tập ràng buộc giữa các biến."
        },
        {
          key: "Hàm đánh giá A*",
          desc: "f(n) = g(n) + h(n), với g(n) là chi phí thực từ Start đến n và h(n) là giá trị heuristic ước lượng chi phí từ n đến Goal."
        },
        {
          key: "Heuristic h1 (Ô sai vị trí)",
          desc: "Đếm số ô số nằm khác vị trí so với trạng thái Goal (mặc định không tính ô trống; đọc kỹ đề nếu đề yêu cầu tính cả ô trống)."
        },
        {
          key: "Heuristic h2 (Manhattan)",
          desc: "Tổng độ dời ngang và dọc của từng ô về đúng vị trí đích: h2 = Tổng (|x - x_goal| + |y - y_goal|). Luôn có h2(n) >= h1(n) nên h2 thông tin mạnh hơn h1."
        },
        {
          key: "Điều kiện chấp nhận được",
          desc: "Heuristic h(n) chấp nhận được (admissible) khi 0 <= h(n) <= h*(n) với mọi nút n — điều kiện đủ để A* tìm ra lời giải tối ưu."
        },
        {
          key: "Định nghĩa Học máy (T, E, P)",
          desc: "Chương trình học từ kinh nghiệm E đối với lớp tác vụ T và độ đo hiệu năng P nếu hiệu năng trên T (đo bằng P) được cải thiện nhờ E."
        },
        {
          key: "2 tiêu chuẩn đánh giá AI",
          desc: "Theo CT190: (1) Có thể giải quyết được vấn đề đặt ra và (2) Vượt qua phép thử Turing (người thẩm vấn không phân biệt được người hay máy)."
        },
        {
          key: "Các con số không gian trạng thái",
          desc: "8-puzzle có 9! = 362.880 trạng thái; Tháp Hà Nội 2 đĩa 3 cột có 3^2 = 9 trạng thái; 4-Hậu (mỗi cột 1 quân) sinh 4 * 3 = 12 trạng thái con từ mỗi trạng thái."
        }
      ]
    },
    {
      group: "2. Mẹo nhận diện & So sánh giải thuật tìm kiếm",
      items: [
        {
          key: "Bẫy kinh điển: UCS là tìm kiếm MÙ",
          desc: "UCS dùng f(n) = g(n) (giống Dijkstra) thuộc nhóm tìm kiếm KHÔNG CÓ THÔNG TIN (mù), vì chỉ dựa vào chi phí đã đi mà không dùng heuristic h(n)."
        },
        {
          key: "BFS vs DFS",
          desc: "BFS (hàng đợi FIFO) tìm được số bước ngắn nhất khi chi phí bước bằng nhau; DFS (ngăn xếp LIFO) đi sâu một nhánh, ít tốn bộ nhớ hơn nhưng không tối ưu."
        },
        {
          key: "Greedy vs A*",
          desc: "Greedy dùng f(n) = h(n) nên dễ đi nhầm nhánh chi phí thực lớn; A* dùng f(n) = g(n) + h(n) cân bằng cả quãng đường đã đi lẫn ước lượng còn lại."
        },
        {
          key: "Tie-break khi f bằng nhau trong A*",
          desc: "Nếu f(A) = f(B) và g(B) > g(A) thì h(B) < h(A) — luôn chọn B trước vì B ước lượng gần trạng thái đích hơn."
        },
        {
          key: "Mở lại nút trong Closed (A*)",
          desc: "Khi sinh nút con v đã nằm trong Closed nhưng có chi phí g mới nhỏ hơn g cũ, A* đưa v trở lại Open, cập nhật cha mới và giá trị g, f mới."
        },
        {
          key: "Phân biệt 3 loại Leo đồi",
          desc: "Đơn giản: đi ngay sang con ĐẦU TIÊN tốt hơn cha; Dốc đứng: xét hết mọi con rồi chọn con TỐT NHẤT tốt hơn cha; Ngẫu nhiên: chọn ngẫu nhiên trạng thái con."
        },
        {
          key: "3 bẫy của Leo đồi",
          desc: "Cực đại/cực tiểu cục bộ (Local optimum), Cao nguyên (Plateau — vùng bằng phẳng), Chỏm/Sống núi (Ridge). Cả 3 biến thể leo đồi đều không đảm bảo tối ưu."
        },
        {
          key: "Đong nước vs Đong sữa",
          desc: "Đong nước được bơm đầy bình, đổ bỏ ra ngoài và rót qua lại; Đong sữa CHỈ được rót giữa các bình (cấm bơm thêm, cấm đổ bỏ)."
        }
      ]
    },
    {
      group: "3. Mẹo giải nhanh bài toán CSP",
      items: [
        {
          key: "Generate & Test vs Backtracking",
          desc: "Generate & Test sinh cả một cấu hình hoàn chỉnh rồi mới kiểm tra ràng buộc; Backtracking gán từng biến bằng giá trị trong MIỀN GIÁ TRỊ HỢP LỆ và quay lui khi bế tắc."
        },
        {
          key: "Chiến lược MRV",
          desc: "Minimum Remaining Values (fail-first): luôn chọn biến chưa gán còn ÍT GIÁ TRỊ HỢP LỆ NHẤT để phát hiện xung đột sớm (ví dụ ô bản đồ kề 2 màu khác nhau chỉ còn 1 màu)."
        },
        {
          key: "Bậc ràng buộc (Degree Heuristic)",
          desc: "Khi nhiều biến hòa theo MRV, chọn biến có nhiều ràng buộc nhất với các biến chưa gán (bậc lớn nhất trên đồ thị ràng buộc, như ô C và F bậc 6 trong bài 8 ô A..H)."
        },
        {
          key: "Mô hình CSP của n-Hậu",
          desc: "Biến Hi thuộc {1..n} là hàng của quân hậu cột i; ràng buộc Hi != Hj và |Hi - Hj| != |i - j| với mọi i != j. Đồ thị ràng buộc là đồ thị đầy đủ Kn có n(n - 1)/2 cạnh (4-Hậu có 6 cạnh)."
        },
        {
          key: "Số học mật mã (Cryptarithmetic)",
          desc: "Chữ cái đầu số luôn khác 0; mọi chữ cái khác nhau đôi một (AllDiff trên 0..9). Cộng 2 số: biến nhớ thuộc {0, 1}; cộng 3 số: biến nhớ thuộc {0, 1, 2}; phép trừ: biến mượn thuộc {0, 1}."
        },
        {
          key: "Sudoku 9 x 9",
          desc: "Gồm 81 biến miền {1..9} và đúng 27 ràng buộc AllDiff (9 hàng, 9 cột, 9 khối 3 x 3)."
        }
      ]
    },
    {
      group: "4. Quy tắc cắt tỉa Alpha-Beta",
      items: [
        {
          key: "Ý nghĩa alpha và beta",
          desc: "alpha là cận dưới tốt nhất (LỚN nhất) mà MAX đã chắc chắn đạt được; beta là cận trên tốt nhất (NHỎ nhất) mà MIN đã chắc chắn ép được. Khởi tạo: alpha = -vô cực, beta = +vô cực."
        },
        {
          key: "Tại nút MAX -> Cắt BETA",
          desc: "Khi nhận giá trị v từ con, nút MAX cập nhật alpha = max(alpha, v). Nếu alpha >= beta thì dừng duyệt các con còn lại của nút MAX đó — gọi là NHÁT CẮT BETA."
        },
        {
          key: "Tại nút MIN -> Cắt ALPHA",
          desc: "Khi nhận giá trị v từ con, nút MIN cập nhật beta = min(beta, v). Nếu beta <= alpha thì dừng duyệt các con còn lại của nút MIN đó — gọi là NHÁT CẮT ALPHA."
        },
        {
          key: "Mẹo kiểm tra nhát cắt hợp lệ",
          desc: "Luôn so sánh alpha hiện tại với beta hiện tại ngay lúc chuẩn bị bỏ qua nhánh: tại nhánh MAX mà alpha còn nhỏ hơn beta (ví dụ alpha = -7 và beta = 5) thì TUYỆT ĐỐI chưa được cắt."
        },
        {
          key: "Thứ tự Trái -> Phải vs Phải -> Trái",
          desc: "Giá trị cuối cùng tại gốc luôn bằng Minimax, nhưng số nhánh bị cắt và loại nhát cắt thay đổi hoàn toàn theo thứ tự duyệt — phải đọc kỹ chiều duyệt đề yêu cầu."
        },
        {
          key: "So sánh hiệu năng với Minimax",
          desc: "Alpha-Beta tối ưu hơn Minimax vì CÓ THỂ xét ít nút hơn (không chọn 'chắc chắn xét ít nút hơn' vì ở thứ tự xấu nhất không cắt được nhánh nào)."
        }
      ]
    },
    {
      group: "5. Luật biến đổi Logic mệnh đề sang CNF",
      items: [
        {
          key: "2 dạng chuẩn CNF & DNF",
          desc: "CNF (Dạng chuẩn hội) là HỘI (∧) của các TUYỂN (∨) literal; DNF (Dạng chuẩn tuyển) là TUYỂN (∨) của các HỘI (∧) literal. Hai dạng có thể chuyển hóa qua lại."
        },
        {
          key: "Bước 1: Khử phép kéo theo",
          desc: "P → Q ≡ ¬P ∨ Q; phép tương đương P ↔ Q ≡ (¬P ∨ Q) ∧ (¬Q ∨ P)."
        },
        {
          key: "Bước 2: Luật De Morgan & Phủ định kép",
          desc: "¬(A ∧ B) ≡ ¬A ∨ ¬B; ¬(A ∨ B) ≡ ¬A ∧ ¬B; ¬(¬A) ≡ A. Trong CNF không còn dấu phủ định đặt ngoài dấu ngoặc."
        },
        {
          key: "Bước 3: Phân phối & Hấp thụ rút gọn",
          desc: "Phân phối tuyển lên hội: A ∨ (B ∧ C) ≡ (A ∨ B) ∧ (A ∨ C). Hấp thụ: A ∧ (A ∨ B) ≡ A; lũy đẳng: A ∧ A ≡ A."
        },
        {
          key: "Hợp giải (Resolution)",
          desc: "Dựa trên nguyên lý CHỨNG MINH PHẢN CHỨNG: ghép tập giả thiết KB với phủ định kết luận ¬alpha, đổi sang CNF rồi hợp giải các cặp literal đối nhau; nếu ra mệnh đề rỗng thì chứng minh thành công."
        },
        {
          key: "Bẫy suy diễn kéo theo",
          desc: "Từ P → Q và ¬Q suy ra được ¬P (Modus Tollens), nhưng từ P → Q và ¬P KHÔNG suy ra được ¬Q vì khi tiền đề sai thì kết luận đúng hay sai đều thỏa mãn mệnh đề."
        }
      ]
    },
    {
      group: "6. Biểu diễn tri thức & 4 loại Học máy",
      items: [
        {
          key: "4 mô hình biểu diễn tri thức",
          desc: "Hệ luật sinh (biểu diễn bằng các luật IF–THEN); Mô hình logic; Mô hình mạng (Mạng ngữ nghĩa); Mô hình cấu trúc (Frame — cấu trúc dữ liệu dạng hướng đối tượng chứa mọi tri thức về đối tượng)."
        },
        {
          key: "4 loại Học máy (CT190)",
          desc: "Học có giám sát (Supervised), Học không giám sát (Unsupervised), Học bán giám sát (Semi-supervised), Học tăng cường (Reinforcement)."
        },
        {
          key: "Học có giám sát: Phân lớp vs Hồi quy",
          desc: "Tập huấn luyện có gán nhãn: đầu ra là nhãn rời rạc → bài toán Phân lớp (Classification); đầu ra là số thực liên tục (như dự đoán giá nhà) → bài toán Hồi quy (Regression)."
        },
        {
          key: "Học không giám sát",
          desc: "Dữ liệu KHÔNG có nhãn; mục tiêu là gom cụm (Clustering), phân nhóm và phát hiện cấu trúc ẩn trong dữ liệu."
        },
        {
          key: "Học bán giám sát",
          desc: "Kết hợp học có giám sát và học không giám sát (dữ liệu gồm một phần có nhãn và phần còn lại chưa gán nhãn; KHÔNG yêu cầu tỉ lệ một nửa – một nửa)."
        },
        {
          key: "Học tăng cường",
          desc: "Phương pháp học máy có sự tương tác trực tiếp với môi trường, học chính sách hành động qua phần thưởng và hình phạt."
        },
        {
          key: "Thuộc tính liên tục vs rời rạc",
          desc: "Theo ví dụ dự đoán giá nhà CT190: diện tích nhà và năm xây dựng là kiểu LIÊN TỤC; hướng phong thủy và ở mặt tiền (có/không) là kiểu RỜI RẠC."
        },
        {
          key: "Lĩnh vực chính yếu trong Máy học",
          desc: "Thị giác máy tính (chuyên xử lý hình ảnh/video) và Xử lý ngôn ngữ tự nhiên (NLP)."
        }
      ]
    }
  ],
  workedExamples: [
    {
      id: "ex-milk-16-7-3",
      chapter: 2,
      title: "Bài toán đong sữa 16L – 7L – 3L lấy 8 lít (BFS)",
      summary: "Có một xô đầy 16 lít sữa và hai can rỗng 7 lít, 3 lít. Chỉ được rót sữa giữa các bình (không đổ bỏ, không thêm sữa). Tìm chuỗi rót ngắn nhất bằng BFS để đong được đúng 8 lít sữa.",
      steps: [
        "Mô hình hóa trạng thái (a, b, c) với a thuộc [0..16], b thuộc [0..7], c thuộc [0..3] và luôn bảo toàn tổng a + b + c = 16.",
        "Trạng thái đầu Start = (16, 0, 0). Vì hai can nhỏ tối đa chỉ chứa 7L và 3L nên 8L bắt buộc nằm ở xô 16L: tập đích Goal = (8, X, X).",
        "Tập toán tử gồm 6 phép rót giữa 2 bình khác nhau (16→7, 16→3, 7→16, 7→3, 3→16, 3→7); cấm làm đầy từ nguồn ngoài và cấm làm rỗng ra ngoài.",
        "Duyệt BFS theo từng mức từ (16, 0, 0) và lưu Closed để bỏ các trạng thái trùng: nhánh tối ưu đi qua 7 bước rót liên tiếp cho tới trạng thái (8, 7, 1).",
        "Lưu ý đính chính Tài liệu CTU (trang 10): ở bước 4 từ (12, 4, 0) rót bình 7L sang bình 3L phải ra (12, 1, 3); bản viết tay trong PDF ghi nhầm thành (12, 3, 1) nhưng sang bước 5 vẫn rót đúng về (15, 1, 0)."
      ],
      table: {
        caption: "Chuỗi 7 bước rót tối ưu bằng BFS cho bài toán đong sữa (16L, 7L, 3L)",
        headers: ["Bước", "Hành động rót", "Trạng thái (16L, 7L, 3L)", "Ghi chú"],
        rows: [
          ["0", "Khởi tạo", "(16, 0, 0)", "Trạng thái Start"],
          ["1", "Rót 16L → 7L", "(9, 7, 0)", "Đầy can 7L"],
          ["2", "Rót 7L → 3L", "(9, 4, 3)", "Đầy can 3L, can 7L còn 4L"],
          ["3", "Rót 3L → 16L", "(12, 4, 0)", "Trả 3L về xô 16L"],
          ["4", "Rót 7L → 3L", "(12, 1, 3)", "PDF trang 10 chép nhầm (12, 3, 1)"],
          ["5", "Rót 3L → 16L", "(15, 1, 0)", "Xô 16L lên 15L, can 7L giữ 1L"],
          ["6", "Rót 7L → 3L", "(15, 0, 1)", "Chuyển 1L sang can 3L để làm rỗng can 7L"],
          ["7", "Rót 16L → 7L", "(8, 7, 1)", "Đạt đích Goal (8, X, X) — đúng 8L ở xô 16L"]
        ]
      },
      answer: "Đạt trạng thái đích (8, 7, 1) sau tối thiểu 7 bước rót: (16,0,0) → (9,7,0) → (9,4,3) → (12,4,0) → (12,1,3) → (15,1,0) → (15,0,1) → (8,7,1).",
      tip: "Trong mọi bài toán đong sữa/dầu không đổ bỏ, luôn kiểm tra tổng thể tích a + b + c phải bất biến sau từng bước để phát hiện ngay lỗi tính nhầm."
    },
    {
      id: "ex-hanoi-2",
      chapter: 2,
      title: "Bài toán Tháp Hà Nội 2 đĩa (9 trạng thái & cây BFS)",
      summary: "Biểu diễn toàn bộ không gian trạng thái của bài toán Tháp Hà Nội gồm 2 đĩa trên 3 cột A, B, C và dùng BFS tìm lời giải ngắn nhất chuyển cả 2 đĩa từ cột A sang cột C.",
      steps: [
        "Biểu diễn trạng thái bằng cặp (x, y) trong đó x là cột chứa đĩa lớn, y là cột chứa đĩa nhỏ, với x, y thuộc {A, B, C}.",
        "Tổng số trạng thái khả dĩ là 3 x 3 = 9 trạng thái: (A,A), (A,B), (A,C), (B,A), (B,B), (B,C), (C,A), (C,B), (C,C). Start = (A, A), Goal = (C, C).",
        "Quy tắc chuyển hợp lệ: mỗi bước chỉ di chuyển 1 đĩa trên cùng và không đặt đĩa lớn lên trên đĩa nhỏ. Do đó khi x = y chỉ chuyển được đĩa nhỏ y; khi x != y đĩa lớn chỉ chuyển được sang cột thứ 3 còn trống.",
        "Triển khai cây BFS theo từng độ sâu: Mức 0 là (A, A); Mức 1 sinh (A, B) và (A, C); Mức 2 từ (A, B) chuyển đĩa lớn A→C được (C, B) và từ (A, C) chuyển đĩa lớn A→B được (B, C); Mức 3 từ (C, B) chuyển đĩa nhỏ B→C đạt ngay đích (C, C)."
      ],
      table: {
        caption: "Quá trình mở rộng cây BFS cho Tháp Hà Nội 2 đĩa",
        headers: ["Mức (g)", "Nút mở rộng", "Trạng thái con mới hợp lệ", "Hành động tương ứng"],
        rows: [
          ["0", "(A, A)", "(A, B), (A, C)", "Chuyển đĩa nhỏ A → B hoặc A → C"],
          ["1", "(A, B)", "(C, B)", "Chuyển đĩa lớn A → C (bỏ (A, A) và (A, C) đã xét)"],
          ["1", "(A, C)", "(B, C)", "Chuyển đĩa lớn A → B (bỏ trạng thái đã xét)"],
          ["2", "(C, B)", "(C, C), (C, A)", "Chuyển đĩa nhỏ B → C đạt Goal (C, C)"]
        ]
      },
      answer: "Không gian gồm 9 trạng thái; lời giải BFS tối ưu gồm 3 bước: (A, A) → (A, B) → (C, B) → (C, C).",
      tip: "Với n đĩa trên 3 cột, tổng số trạng thái hợp lệ là 3^n và số bước chuyển tối thiểu luôn bằng 2^n - 1 (với n = 2: 3^2 = 9 trạng thái, 2^2 - 1 = 3 bước)."
    },
    {
      id: "ex-8puzzle-h",
      chapter: 3,
      title: "Tính Heuristic h1 và h2 cho bài toán 8-puzzle",
      summary: "Tính chi tiết từng ô cho hai hàm ước lượng kinh điển của bài toán 8-puzzle (Tài liệu CT190 trang 16–17): Start [[2,4,3],[6,8,_],[7,1,5]] đến Goal [[1,2,3],[8,_,4],[7,6,5]], không tính ô trống.",
      diagram: "p1-8puzzle-h",
      steps: [
        "Đánh tọa độ (hàng, cột) từ (0, 0) đến (2, 2). Bảng Start = [[2, 4, 3], [6, 8, _], [7, 1, 5]]; bảng Goal = [[1, 2, 3], [8, _, 4], [7, 6, 5]] (không tính ô trống).",
        "Tính h1 (số ô nằm sai vị trí): có 3 ô đã nằm đúng vị trí đích là ô 3 (0,2), ô 5 (2,2), ô 7 (2,0); còn lại 5 ô nằm sai vị trí là 1, 2, 4, 6, 8 ⇒ h1 = 5.",
        "Tính h2 (tổng khoảng cách Manhattan d = |r - r_goal| + |c - c_goal|): ô 1 = 3, ô 2 = 1, ô 3 = 0, ô 4 = 2, ô 5 = 0, ô 6 = 2, ô 7 = 0, ô 8 = 1 ⇒ h2 = 3 + 1 + 0 + 2 + 0 + 2 + 0 + 1 = 9.",
        "Nhận xét: luôn có h1(n) <= h2(n) <= h*(n) nên cả hai đều chấp nhận được (admissible), trong đó h2 sát chi phí thực hơn và giúp A* giảm đáng kể số nút phải mở rộng."
      ],
      table: {
        caption: "Bảng tính h1 và khoảng cách Manhattan h2 cho từng ô số (không tính ô trống)",
        headers: ["Ô số", "Vị trí Start (hàng, cột)", "Vị trí Goal (hàng, cột)", "Sai vị trí (h1)", "Manhattan (h2)"],
        rows: [
          ["1", "(2, 1)", "(0, 0)", "1", "|2 - 0| + |1 - 0| = 3"],
          ["2", "(0, 0)", "(0, 1)", "1", "|0 - 0| + |0 - 1| = 1"],
          ["3", "(0, 2)", "(0, 2)", "0 (đúng chỗ)", "0"],
          ["4", "(0, 1)", "(1, 2)", "1", "|0 - 1| + |1 - 2| = 2"],
          ["5", "(2, 2)", "(2, 2)", "0 (đúng chỗ)", "0"],
          ["6", "(1, 0)", "(2, 1)", "1", "|1 - 2| + |0 - 1| = 2"],
          ["7", "(2, 0)", "(2, 0)", "0 (đúng chỗ)", "0"],
          ["8", "(1, 1)", "(1, 0)", "1", "|1 - 1| + |1 - 0| = 1"],
          ["Tổng cộng", "8 ô số (bỏ ô trống)", "5 ô sai / 3 ô đúng", "h1 = 5", "h2 = 9"]
        ]
      },
      answer: "h1 = 5 (các ô sai vị trí: 1, 2, 4, 6, 8) và h2 = 9 (3 + 1 + 0 + 2 + 0 + 2 + 0 + 1).",
      tip: "Cần đọc kỹ đề bài 8-puzzle xem có tính ô trống hay không: tài liệu lý thuyết (h1 = 5, h2 = 9) KHÔNG tính ô trống, trong khi Câu 18 đề thi thử 2023–2024 nêu rõ 'kể cả ô trống'."
    },
    {
      id: "ex-3puzzle-astar",
      chapter: 3,
      title: "Giải thuật A* trên 3-puzzle: h1 (ô sai vị trí) & h2 (Manhattan)",
      summary: "Áp dụng giải thuật A* với thứ tự hành động cố định Lên (U) – Xuống (D) – Trái (L) – Phải (R) cho hai bài 3-puzzle (2 x 2): Bài 1 dùng h1 (Start [[2,3],[1,_]] → Goal [[1,2],[_,3]]) và Bài 2 dùng h2 Manhattan (Start [[3,1],[2,_]] → Goal [[1,2],[3,_]]).",
      diagram: "p1-3puzzle-a1",
      steps: [
        "Bài 1 — Dùng h1 (số ô sai vị trí, hình p1-3puzzle-a1): Start [[2,3],[1,_]] có g = 0, h1 = 3, f = 3. Thử sinh theo thứ tự U–D–L–R: đi Lên (U) được [[2,_],[1,3]] (g = 1, h1 = 2, f = 3); đi Trái (L) được [[2,3],[_,1]] (g = 1, h1 = 3, f = 4).",
        "Chọn trạng thái f nhỏ nhất [[2,_],[1,3]] (f = 3): chỉ có nước đi mới là Trái (L) cho [[_,2],[1,3]] (g = 2, h1 = 1, f = 3). Mở rộng tiếp bằng Xuống (D) thu được [[1,2],[_,3]] = Goal (g = 3, h1 = 0, f = 3). Chuỗi hành động: U → L → D (f = 3).",
        "Bài 2 — Dùng h2 (Manhattan, xem thêm hình p1-3puzzle-a2 ở Câu 65): Start [[3,1],[2,_]] → Goal [[1,2],[3,_]] có g = 0, h2 = 1 + 2 + 1 = 4, f = 4. Từ Start: Lên (U) cho [[3,_],[2,1]] (g = 1, h2 = 5, f = 6); Trái (L) cho [[3,1],[_,2]] (g = 1, h2 = 3, f = 4).",
        "Theo nhánh f = 4 của Bài 2: từ [[3,1],[_,2]] đi Lên (U) → [[_,1],[3,2]] (g = 2, h2 = 2, f = 4) → đi Phải (R) → [[1,_],[3,2]] (g = 3, h2 = 1, f = 4) → đi Xuống (D) → [[1,2],[3,_]] = Goal (g = 4, h2 = 0, f = 4). Chuỗi hành động: L → U → R → D (f = 4)."
      ],
      table: {
        caption: "Chi tiết từng bước A* cho hai bài toán 3-puzzle (h1 và h2)",
        headers: ["Bài toán", "Bước & Hành động", "Trạng thái bảng 2 x 2", "g", "h", "f = g + h"],
        rows: [
          ["Bài 1 (h1)", "Start", "[[2, 3], [1, _]]", "0", "3", "3"],
          ["Bài 1 (h1)", "1. Lên (U)", "[[2, _], [1, 3]]", "1", "2", "3"],
          ["Bài 1 (h1)", "2. Trái (L)", "[[_, 2], [1, 3]]", "2", "1", "3"],
          ["Bài 1 (h1)", "3. Xuống (D) — Goal", "[[1, 2], [_, 3]]", "3", "0", "3"],
          ["Bài 2 (h2)", "Start", "[[3, 1], [2, _]]", "0", "4", "4"],
          ["Bài 2 (h2)", "1. Trái (L) → 2. Lên (U)", "[[3, 1], [_, 2]] → [[_, 1], [3, 2]]", "1 → 2", "3 → 2", "4"],
          ["Bài 2 (h2)", "3. Phải (R) → 4. Xuống (D) — Goal", "[[1, _], [3, 2]] → [[1, 2], [3, _]]", "3 → 4", "1 → 0", "4"]
        ]
      },
      answer: "Bài 1 (h1): Lên → Trái → Xuống (f = 3). Bài 2 (h2): Trái → Lên → Phải → Xuống (f = 4).",
      tip: "Trên bảng 2 x 2 (3-puzzle), từ mỗi trạng thái ô trống chỉ có tối đa 2 nước đi hợp lệ; sau bước đầu tiên chỉ có đúng 1 nước đi mới không quay ngược lại trạng thái cha."
    },
    {
      id: "ex-abdef-compare",
      chapter: 3,
      title: "So sánh A*, UCS, Greedy và Leo đồi trên đồ thị A–B–D–E–F",
      summary: "So sánh chi tiết bảng Open/Closed của A* và UCS cùng kết quả Greedy, Leo đồi trên đồ thị vô hướng A–B(69), A–E(135), B–D(75), D–E(165), D–F(180), E–F(80) với h(A)=205, h(B)=270, h(D)=175, h(E)=82, h(F)=0.",
      diagram: "p1-graph-abdef",
      steps: [
        "Giải thuật A* (f = g + h): Bước 1 mở A(0+205=205) → đưa E(135+82=217) và B(69+270=339) vào Open. Bước 2 mở E(217) → đưa F(215+0=215) và D(300+175=475) vào Open. Bước 3 mở F(215) gặp đích → dừng! Chỉ duyệt 3 nút: A → E → F.",
        "Giải thuật UCS (f = g): Bước 1 mở A(0) → Open [B(69), E(135)]. Bước 2 mở B(69) → thêm D(69+75=144), Open [E(135), D(144)]. Bước 3 mở E(135) → thêm F(135+80=215) (bỏ D=300 > 144), Open [D(144), F(215)]. Bước 4 mở D(144) → F qua D là 324 > 215 nên giữ F(215). Bước 5 mở F(215) → dừng! Phải duyệt đủ 5 nút: A → B → E → D → F.",
        "Giải thuật Greedy (f = h): từ A(205) chọn E(82) vì 82 < h(B)=270 → từ E chọn F(0) ⇒ đường đi A – E – F, chi phí 135 + 80 = 215.",
        "Giải thuật Leo đồi: tại A(h = 205), bỏ B(h = 270 > 205) và đi sang E(h = 82 < 205); tại E đi sang F(h = 0 < 82) ⇒ duyệt A → E → F, chi phí 215."
      ],
      table: {
        caption: "Đối chiếu từng bước Open / Closed của A* và UCS trên đồ thị A–B–D–E–F",
        headers: ["Thuật toán / Bước", "Nút mở (X)", "Hàng đợi Open (kèm giá trị ưu tiên)", "Tập Closed"],
        rows: [
          ["A* — Bước 1", "A (f=205)", "E(g=135, f=217), B(g=69, f=339)", "A"],
          ["A* — Bước 2", "E (f=217)", "F(g=215, f=215), B(g=69, f=339), D(g=300, f=475)", "A, E"],
          ["A* — Bước 3", "F (f=215)", "Gặp Goal F ⇒ Dừng (A – E – F = 215)", "A, E, F"],
          ["UCS — Bước 1", "A (g=0)", "B(69), E(135)", "A"],
          ["UCS — Bước 2", "B (g=69)", "E(135), D(144)", "A, B"],
          ["UCS — Bước 3", "E (g=135)", "D(144), F(215)", "A, B, E"],
          ["UCS — Bước 4", "D (g=144)", "F(215) (F qua D = 324 > 215 bị loại)", "A, B, E, D"],
          ["UCS — Bước 5", "F (g=215)", "Gặp Goal F ⇒ Dừng (A – E – F = 215)", "A, B, E, D, F"]
        ]
      },
      answer: "Đường đi tối ưu là A – E – F với tổng chi phí 135 + 80 = 215. A*, Greedy, Leo đồi chỉ duyệt A → E → F (3 nút), còn UCS phải duyệt A → B → E → D → F (5 nút).",
      tip: "Nhờ có heuristic dẫn hướng tốt, A* đạt đúng chi phí tối ưu như UCS nhưng tránh mở rộng hoàn toàn hai đỉnh thừa B và D."
    },
    {
      id: "ex-abcdg-reopen",
      chapter: 3,
      title: "A* mở lại nút đã ở trong Closed trên đồ thị A–B–C–D–G",
      summary: "Bài tập giải mẫu trọng tâm (trang 34–38 tài liệu CT190) trên đồ thị có hướng A→D(1), A→B(3), A→C(5), D→B(1), B→C(1), C→G(2) với h(A)=7, h(B)=3, h(C)=4, h(D)=6, h(G)=0 — minh họa tình huống mở lại nút B từ Closed.",
      diagram: "p1-graph-abcdg",
      steps: [
        "Bước 1 (Khởi tạo): đưa A(g = 0, h = 7, f = 7) vào Open; Closed = rỗng.",
        "Bước 2 (Xét X = A): đưa A vào Closed; mở rộng 3 đỉnh kề: B(g = 3, f = 6, cha A), D(g = 1, f = 7, cha A), C(g = 5, f = 9, cha A).",
        "Bước 3 (Xét X = B lần 1, f = 6): đưa B vào Closed; sinh C qua B có g = 3 + 1 = 4 < 5 nên cập nhật C(g = 4, f = 8, cha B). Open còn [D(7), C(8)].",
        "Bước 4 (Xét X = D, f = 7): đưa D vào Closed; xét cung D → B cho g mới(B) = 1 + 1 = 2 < 3 (g cũ trong Closed) ⇒ MỞ LẠI B từ Closed vào Open với cha(B) = D, g(B) = 2, f(B) = 2 + 3 = 5!",
        "Bước 5 (Xét X = B lần 2, f = 5): lấy lại B từ Open; cập nhật lại C với g = 2 + 1 = 3 < 4 ⇒ C(g = 3, f = 7, cha B).",
        "Bước 6–7 (Xét X = C rồi X = G): mở C(7) sinh G(g = 3 + 2 = 5, h = 0, f = 5, cha C); sau đó mở G(5) là đích ⇒ Dừng và truy vết ngược G ← C ← B ← D ← A."
      ],
      table: {
        caption: "Bảng đủ 7 bước chạy A* (trang 34–38 Tài liệu CT190) trên đồ thị A–B–C–D–G",
        headers: ["Bước", "X đang xét", "Open sau khi cập nhật (nút: g, f, cha)", "Closed"],
        rows: [
          ["1", "Khởi tạo", "A(0, 7, -)", "∅"],
          ["2", "A (0, 7)", "B(3, 6, A), D(1, 7, A), C(5, 9, A)", "A"],
          ["3", "B (3, 6)", "D(1, 7, A), C(4, 8, B)", "A, B"],
          ["4", "D (1, 7)", "B(2, 5, D) [mở lại từ Closed!], C(4, 8, B)", "A, B, D"],
          ["5", "B (2, 5)", "C(3, 7, B)", "A, B, D, B"],
          ["6", "C (3, 7)", "G(5, 5, C)", "A, B, D, B, C"],
          ["7", "G (5, 5)", "Gặp đích G ⇒ Dừng!", "A, B, D, B, C, G"]
        ]
      },
      answer: "Thứ tự duyệt (cột X): A – B – D – B – C – G. Đường đi tối ưu: A → D → B → C → G với tổng chi phí 1 + 1 + 1 + 2 = 5.",
      tip: "Lưu ý lý do B bị mở lại: cạnh A → B có trọng số 3 còn đường vòng A → D → B chỉ tốn 1 + 1 = 2, nhưng h(D) = 6 cao hơn h(B) = 3 (vi phạm tính nhất quán h(D) <= w(D,B) + h(B) vì 6 > 1 + 3 = 4) nên B bị xét sớm trước khi đường ngắn qua D được phát hiện."
    },
    {
      id: "ex-bad-greedy",
      chapter: 3,
      title: "Ví dụ bất lợi của Greedy so với A* và UCS",
      summary: "Trên đồ thị có hướng A→B(7)→F(6) (tổng 13) và A→D(3)→E(4)→F(4) (tổng 11) với h(A)=9, h(B)=5, h(D)=6, h(E)=3, h(F)=0, Greedy bị h(B)=5 đánh lừa nên tìm ra đường dài hơn, còn A* và UCS tìm đúng đường tối ưu.",
      diagram: "p1-graph-badgreedy",
      steps: [
        "Giải thuật Greedy (f = h): từ A(9) sinh B(h = 5) và D(h = 6). Vì h(B) = 5 < h(D) = 6 nên Greedy chọn ngay B, rồi đi thẳng sang F(h = 0) ⇒ thu được đường đi A → B → F với chi phí thực 7 + 6 = 13 (KHÔNG tối ưu).",
        "Giải thuật A* (f = g + h): từ A(0 + 9 = 9) sinh D(3 + 6 = 9) và B(7 + 5 = 12). A* mở D(9) → sinh E(7 + 3 = 10) → mở E(10) → sinh F(11 + 0 = 11) → mở F(11) trước khi xét B(12) ⇒ đường đi tối ưu A → D → E → F chi phí 11.",
        "Giải thuật UCS (f = g): mở A(0) → D(3) → E(7) & B(7) → cập nhật F(11, qua E) và F(13, qua B) → mở F(11) ⇒ cùng tìm được đường tối ưu A → D → E → F chi phí 11."
      ],
      table: {
        caption: "So sánh Greedy, A* và UCS trên đồ thị bất lợi của Greedy (A → F)",
        headers: ["Giải thuật", "Hàm đánh giá", "Thứ tự mở rộng", "Đường đi & Chi phí", "Tối ưu?"],
        rows: [
          ["Greedy (Háu ăn)", "f(n) = h(n)", "A(9) → B(5) → F(0)", "A → B → F (7 + 6 = 13)", "Không tối ưu"],
          ["A*", "f(n) = g(n) + h(n)", "A(9) → D(9) → E(10) → F(11)", "A → D → E → F (3 + 4 + 4 = 11)", "Tối ưu"],
          ["UCS", "f(n) = g(n)", "A(0) → D(3) → B(7) / E(7) → F(11)", "A → D → E → F (3 + 4 + 4 = 11)", "Tối ưu"]
        ]
      },
      answer: "Greedy cho kết quả A → B → F (chi phí 13, không tối ưu); cả A* và UCS đều tìm ra đường tối ưu A → D → E → F (chi phí 11).",
      tip: "Greedy chỉ nhìn 'độ gần ước lượng' h(n) mà quên mất chi phí khổng lồ phải trả ở cạnh A → B (7 so với 3), dẫn đến quyết định thiển cận."
    },
    {
      id: "ex-4queens-hc-csp",
      chapter: 4,
      title: "Bài toán 4 quân hậu: Leo đồi (h = 4 → 0) & CSP Quay lui",
      summary: "Giải bài toán đặt 4 quân hậu trên bàn cờ 4 x 4 bằng hai hướng: Tìm kiếm cục bộ Leo đồi (12 con/trạng thái, hình mẫu tại (0,A),(0,B),(0,C),(3,D) có h = 4) và CSP Quay lui trên đồ thị đầy đủ K4.",
      diagram: "p1-4queens-h4",
      steps: [
        "Thiết lập Leo đồi: đặt 4 quân hậu A, B, C, D cố định lần lượt trên 4 cột (0..3), mỗi quân di chuyển dọc trong cột của mình. Mỗi quân có 3 ô trống khác để chuyển tới nên mỗi trạng thái sinh đúng 4 x 3 = 12 trạng thái con.",
        "Tính heuristic h (số cặp hậu ăn nhau) trên hình p1-4queens-h4: 4 quân nằm tại (0,A), (0,B), (0,C), (3,D). Các cặp xung đột gồm A–B, A–C, B–C (cùng hàng 0) và A–D (cùng đường chéo chính) ⇒ h = 4.",
        "Minh họa Leo đồi 3 bước từ trạng thái (0, 0, 0, 0) (h = 6): Bước 1 dời quân cột 1 xuống hàng 3 → (0, 3, 0, 0) còn h = 3; Bước 2 dời quân cột 3 xuống hàng 2 → (0, 3, 0, 2) còn h = 1; Bước 3 dời quân cột 0 xuống hàng 1 → (1, 3, 0, 2) đạt h = 0!",
        "Mô hình hóa CSP (xem đồ thị p1-csp-4q ở Câu 76): biến X = {H1, H2, H3, H4} với miền Di = {1, 2, 3, 4}; ràng buộc mọi cặp i != j phải thỏa Hi != Hj (khác hàng) và |Hi - Hj| != |i - j| (khác đường chéo). Đồ thị ràng buộc là đồ thị đầy đủ K4 có 6 cạnh.",
        "Chạy Quay lui (Backtracking): thử H1 = 1 → H2 = 3 (H3 không còn giá trị, quay lui) → H2 = 4 → H3 = 2 (H4 bế tắc, quay lui về H1) → thử H1 = 2 → H2 = 4 → H3 = 1 → H4 = 3 ⇒ đạt nghiệm (2, 4, 1, 3) (chính là (1, 3, 0, 2) khi đánh số từ 0)."
      ],
      table: {
        caption: "3 bước Leo đồi đưa bàn cờ (0, 0, 0, 0) về nghiệm 4 quân hậu (h = 0)",
        headers: ["Bước", "Trạng thái (hàng của cột 0..3)", "Giá trị h", "Thao tác di chuyển"],
        rows: [
          ["0", "(0, 0, 0, 0)", "h = 6", "Khởi tạo 4 quân hậu cùng nằm trên hàng 0"],
          ["1", "(0, 3, 0, 0)", "h = 3", "Chuyển hậu cột 1 xuống hàng 3"],
          ["2", "(0, 3, 0, 2)", "h = 1", "Chuyển hậu cột 3 xuống hàng 2"],
          ["3", "(1, 3, 0, 2)", "h = 0", "Chuyển hậu cột 0 xuống hàng 1 → Đạt nghiệm!"]
        ]
      },
      answer: "Mỗi trạng thái sinh 12 con; hình mẫu có h = 4 (A–B, A–C, A–D, B–C); Leo đồi tìm nghiệm (1, 3, 0, 2) sau 3 bước; CSP dùng đồ thị K4 (6 cạnh) tìm nghiệm (2, 4, 1, 3).",
      tip: "Phân biệt quy ước đánh chỉ số hàng: bài Leo đồi đánh số hàng 0..3 nên nghiệm là (1, 3, 0, 2), bài CSP đánh số hàng 1..4 nên cùng bàn cờ đó viết thành (2, 4, 1, 3)."
    },
    {
      id: "ex-tree-ap-bfs-hc",
      chapter: 3,
      title: "So sánh Best-First Search và Leo núi trên cây A..P",
      summary: "Đối chiếu trực tiếp Best-First Search và Leo núi (Hill Climbing) trên cây nhị phân A(38)..P(23) khi tìm đích M(0) với mục tiêu heuristic càng nhỏ càng tốt.",
      diagram: "p1-tree-ap",
      steps: [
        "Cấu trúc nhánh chính trên cây p1-tree-ap: A(38) có con B(22), C(18); C(18) có con F(15), G(10); F(15) có con L(12), M(0); G(10) có con N(17), P(23).",
        "Best-First Search (duy trì hàng đợi ưu tiên Open): mở A(38) → Open [C(18), B(22)] → mở C(18) → Open [G(10), F(15), B(22)] → mở G(10) → Open [F(15), N(17), B(22), P(23)] → quay lại mở F(15) (nhỏ nhất trong Open) → sinh M(0), L(12) → mở M(0) gặp đích! Thứ tự duyệt: A → C → G → F → M.",
        "Leo núi (Hill Climbing — không lưu Open): từ A(38) chọn con tốt nhất là C(18) → từ C(18) chọn con tốt nhất là G(10) → tại G(10), cả hai con N(17) và P(23) đều lớn hơn 10 (tệ hơn G) ⇒ dừng đột ngột tại A → C → G!",
        "Kết luận: G(10) là cực trị cục bộ làm Leo núi thất bại không tìm thấy đích M(0), còn Best-First Search thoát bẫy nhờ vẫn giữ F(15) trong Open."
      ],
      table: {
        caption: "So sánh từng bước Best-First Search và Leo núi trên cây A..P",
        headers: ["Tiêu chí", "Best-First Search", "Leo núi (Hill Climbing)"],
        rows: [
          ["Trạng thái hàng đợi Open", "Lưu toàn bộ nút biên chưa mở (sắp tăng dần theo h)", "Không lưu Open; chỉ xét các con trực tiếp của nút hiện tại"],
          ["Thứ tự duyệt", "A(38) → C(18) → G(10) → F(15) → M(0)", "A(38) → C(18) → G(10) [dừng]"],
          ["Kết quả tìm đích M(0)", "Thành công (quay sang mở F(15) từ Open)", "Thất bại (kẹt cực trị cục bộ tại G(10) vì N(17), P(23) > 10)"]
        ]
      },
      answer: "Best-First Search duyệt A → C → G → F → M (tìm thấy đích M); Leo núi duyệt A → C → G rồi bị kẹt cực trị cục bộ tại G(10).",
      tip: "Dấu hiệu nhận diện nhanh khi đi thi: Best-First Search CÓ thể nhảy sang nhánh anh em đã lưu trong Open (G → F), còn Hill Climbing KHÔNG bao giờ quay lại nhánh khác."
    },
    {
      id: "ex-csp-crypto-ah",
      chapter: 4,
      title: "Số học mật mã CSP (MATH, FORTY, VIOLIN) & Gán số 8 ô A..H",
      summary: "Tổng hợp cách lập biến, miền giá trị và hệ ràng buộc cho 3 bài toán số học mật mã tiêu biểu (MATH+MYTH=HARD, FORTY+TEN+TEN=SIXTY, VIOLIN−CELLO=CORNET) và phân tích đồ thị ràng buộc 17 cạnh của lưới 8 ô A..H.",
      diagram: "p1-crypto-forty",
      steps: [
        "1) MATH + MYTH = HARD (hình p1-crypto-math ở Câu 77): 7 chữ cái {M, A, T, H, Y, R, D} khác nhau trên {0..9}, M != 0, H != 0; 3 biến nhớ X1, X2, X3 thuộc {0, 1}. Hệ 4 ràng buộc cột (phải → trái): H + H = D + 10*X1; X1 + T + T = R + 10*X2; X2 + A + Y = A + 10*X3; X3 + M + M = H.",
        "2) FORTY + TEN + TEN = SIXTY (hình p1-crypto-forty): cộng 3 số hạng nên các biến nhớ C1, C2, C3 thuộc {0, 1, 2} và C4 thuộc {0, 1}; 10 chữ cái khác nhau đôi một, F, T, S != 0. Từ cột đơn vị Y + 2N = Y + 10*C1 suy ra N = 0, C1 = 0; cột chục T + 2E = T + 10*C2 suy ra E = 5, C2 = 1; giải tiếp các cột còn lại được nghiệm duy nhất 29786 + 850 + 850 = 31486.",
        "3) VIOLIN − CELLO = CORNET (hình p1-crypto-violin ở Câu 79): phép trừ 6 chữ số với 5 biến mượn X1..X5 thuộc {0, 1}, V != 0, C != 0. Hệ 6 phương trình (phải → trái): 10*X1 + N − O = T; 10*X2 + I − L − X1 = E; 10*X3 + L − L − X2 = N; 10*X4 + O − E − X3 = R; 10*X5 + I − C − X4 = O; V − X5 = C.",
        "4) Lưới chữ thập 8 ô A..H (hình p1-csp-ah ở Câu 80): ràng buộc AllDiff(A..H) trên {1..8} và mọi cặp ô kề ngang/dọc/chéo thỏa |Xi − Xj| >= 2 (tạo đồ thị ràng buộc 17 cạnh). Hai ô trung tâm C và F có bậc lớn nhất bằng 6 nên gán 1 và 8 trước (ví dụ nghiệm hợp lệ: A=7, B=4, C=1, D=3, E=6, F=8, G=5, H=2)."
      ],
      table: {
        caption: "Tóm tắt biến phụ, ràng buộc và kết quả của 4 bài toán CSP tiêu biểu",
        headers: ["Bài toán CSP", "Biến nhớ/mượn & Ràng buộc chính", "Kết quả / Điểm trọng tâm"],
        rows: [
          ["MATH + MYTH = HARD", "X1, X2, X3 ∈ {0, 1}; M, H ≠ 0; AllDiff", "H+H=D+10X1; X1+2T=R+10X2; X2+A+Y=A+10X3; X3+2M=H"],
          ["FORTY + TEN + TEN = SIXTY", "C1, C2, C3 ∈ {0, 1, 2}; C4 ∈ {0, 1}; F, T, S ≠ 0", "Nghiệm duy nhất: 29786 + 850 + 850 = 31486"],
          ["VIOLIN − CELLO = CORNET", "Biến mượn X1..X5 ∈ {0, 1}; V, C ≠ 0", "Đơn vị: 10*X1 + N − O = T; cột đầu: V − X5 = C"],
          ["Sudoku 9×9 & 8 ô A..H", "27 AllDiff (Sudoku); 17 cạnh |Xi − Xj| >= 2 (A..H)", "Bậc lớn nhất A..H là 6 (tại C và F); VD nghiệm: 7,4,1,3,6,8,5,2"]
        ]
      },
      answer: "FORTY + TEN + TEN = SIXTY cho nghiệm 29786 + 850 + 850 = 31486 (C1 ∈ {0, 1, 2}); phép trừ dùng biến mượn 10*Xi; đồ thị 8 ô A..H có 17 cạnh và bậc lớn nhất bằng 6 tại C và F.",
      tip: "Mẹo cực nhanh về miền biến nhớ: cộng k số hạng thì biến nhớ tối đa là k - 1 (cộng 2 số → {0, 1}; cộng 3 số → {0, 1, 2}); phép trừ 2 số luôn dùng biến mượn thuộc {0, 1}."
    }
  ]
};

window.AI_MCQ = [
  // ================= BỘ 1: ĐỀ THI THỬ CK II 2023–2024 CT190 (Câu 1 – 52) =================
  {
    id: 1,
    chapter: 1,
    set: 1,
    q: "Trí tuệ nhân tạo là:",
    options: [
      "Robot.",
      "Ngành khoa học nghiên cứu làm thế nào để máy tính xử lí vấn đề một cách thông minh.",
      "Ngành khoa học nghiên cứu chuyên về thị giác máy tính.",
      "Hệ chuyên gia."
    ],
    answer: 1,
    note: "AI không chỉ là robot, thị giác máy tính hay hệ chuyên gia mà là ngành khoa học nghiên cứu cách giúp máy tính xử lí vấn đề một cách thông minh."
  },
  {
    id: 2,
    chapter: 1,
    set: 1,
    q: "Ứng dụng của AI trong lĩnh vực:",
    options: [
      "Thị giác máy tính",
      "Xử lý ngôn ngữ tự nhiên",
      "Bài toán tìm kiếm trong không gian trạng thái",
      "Tất cả đều đúng"
    ],
    answer: 3,
    note: "Cả thị giác máy tính, xử lý ngôn ngữ tự nhiên và tìm kiếm trong không gian trạng thái đều là các mảng ứng dụng tiêu biểu của Trí tuệ nhân tạo."
  },
  {
    id: 3,
    chapter: 1,
    set: 1,
    q: "Lĩnh vực nào dưới đây của AI còn nhiều hạn chế?",
    options: [
      "Bài toán tìm kiếm trong không gian trạng thái",
      "Bài toán thỏa mãn ràng buộc",
      "Chẩn đoán bệnh ung thư",
      "Đối kháng cờ vua"
    ],
    answer: 2,
    note: "Tìm kiếm không gian trạng thái, CSP và đối kháng cờ vua đã được giải quyết rất tốt; chẩn đoán bệnh ung thư đòi hỏi độ chính xác y khoa cực cao và bối cảnh lâm sàng phức tạp nên vẫn còn nhiều hạn chế."
  },
  {
    id: 4,
    chapter: 1,
    set: 1,
    q: "Các tiêu chuẩn đánh giá AI là?",
    options: [
      "Có thể giải quyết được vấn đề đặt ra",
      "Vượt qua thử nghiệm Turing",
      "A, B đúng",
      "A đúng, B sai"
    ],
    answer: 2,
    note: "Trong CT190, hai tiêu chuẩn cơ bản đánh giá hệ thống AI là giải quyết được vấn đề đặt ra và vượt qua phép thử Turing."
  },
  {
    id: 5,
    chapter: 2,
    set: 1,
    q: "Cho bài toán đong nước với 2 cốc 9 lít và 6 lít, nước có thể bơm thêm, đổ ra ngoài và rót từ cốc này sang cốc kia. Cho biết lúc đầu hai cốc rỗng, hãy cho biết các trạng thái Goal có thể khi muốn đong 5 lít nước.",
    options: [
      "(0, 5) và (5, 0)",
      "(x, 5) và (5, y)",
      "(4, 5) và (5, 4)",
      "B và C đúng"
    ],
    answer: 1,
    note: "Biểu diễn tổng quát tập đích là (x, 5) và (5, y) vì cả hai cốc 9L và 6L đều chứa được 5L; đáp án A và C chỉ là các trường hợp riêng của B. Lưu ý: bản PDF gốc tô đỏ lẫn sang C, D; về mặt số học gcd(9, 6) = 3 không chia hết 5 nên thực tế không đong được 5L, câu hỏi chỉ kiểm tra cách biểu diễn trạng thái đích."
  },
  {
    id: 6,
    chapter: 2,
    set: 1,
    q: "Đối với bài toán đong sữa các Operator nào dưới đây không thể thực hiện?",
    options: [
      "Làm rỗng bình",
      "Đong từ bình này sang bình khác",
      "Làm đầy bình",
      "A và C đúng"
    ],
    answer: 3,
    note: "Trong bài toán đong sữa không được đổ sữa bỏ ra ngoài (làm rỗng bình) hay tự bơm thêm sữa (làm đầy bình); chỉ được rót sữa giữa các bình."
  },
  {
    id: 7,
    chapter: 2,
    set: 1,
    q: "Giải thuật BFS cho ra giải pháp với số bước thực hiện giải pháp tốt hơn DFS là đúng hay sai?",
    options: [
      "Đúng",
      "Sai",
      "Tùy trường hợp"
    ],
    answer: 0,
    note: "Khi mỗi bước có chi phí bằng nhau, BFS duyệt theo từng mức độ sâu nên luôn tìm được lời giải có số bước ít nhất."
  },
  {
    id: 8,
    chapter: 2,
    set: 1,
    diagram: "q8-graph",
    q: "Hãy tìm đường đi lời giải nếu áp dụng giải thuật DFS để tìm đường từ A → G.",
    options: [
      "A → D → G",
      "A → B → C → G",
      "A → D → E → G",
      "A → B → E → G"
    ],
    answer: 0,
    note: "Dùng ngăn xếp LIFO đẩy các đỉnh kề theo thứ tự chữ cái: từ A đẩy B, C, D → lấy D ở đỉnh ngăn xếp → từ D đẩy C, E, G → lấy G → đường đi A → D → G."
  },
  {
    id: 9,
    chapter: 2,
    set: 1,
    diagram: "q9-graph",
    q: "Hãy cho biết chi phí của giải thuật UCS đi từ A → G.",
    options: [
      "15",
      "14",
      "13",
      "12"
    ],
    answer: 2,
    note: "UCS mở rộng: A(0) → B(6), C(6), D(10) → mở B(6) cập nhật D(8), E(11) → mở C(6) thêm G(15) → mở D(8) cập nhật E(10), G(13) → mở E(10) (G = 18 > 13) → mở G(13). Đường đi tối ưu: A → B → D → G, chi phí 6 + 2 + 5 = 13."
  },
  {
    id: 10,
    chapter: 2,
    set: 1,
    q: "Giải thuật UCS giống với giải thuật nào dưới đây?",
    options: [
      "Giải thuật BFS",
      "Giải thuật DFS",
      "A, B đúng",
      "Giải thuật Dijkstra"
    ],
    answer: 3,
    note: "UCS (Uniform-Cost Search) luôn mở rộng đỉnh có tổng chi phí đường đi g(n) nhỏ nhất bằng hàng đợi ưu tiên, tương đương giải thuật Dijkstra."
  },
  {
    id: 11,
    chapter: 2,
    set: 1,
    q: "Phát biểu nào dưới đây là sai?",
    options: [
      "DFS là giải thuật tìm kiếm theo chiều rộng, BFS là giải thuật tìm kiếm theo chiều sâu",
      "DFS là giải thuật tìm kiếm theo chiều sâu, BFS là giải thuật tìm kiếm theo chiều rộng",
      "UCS là giải thuật tìm kiếm có thông tin, vì ở mỗi lượt nó lựa chọn nút có chi phí thấp nhất để triển khai",
      "A, C đúng"
    ],
    answer: 3,
    note: "A sai vì bị đảo ngược DFS và BFS; C sai vì UCS thuộc nhóm tìm kiếm MÙ, chỉ dùng chi phí thực g(n) chứ không dùng heuristic h(n)."
  },
  {
    id: 12,
    chapter: 3,
    set: 1,
    q: "Giải thuật nào có f(n) = g(n) + h(n)?",
    options: [
      "Giải thuật tìm kiếm tốt nhất đầu tiên",
      "Giải thuật A*",
      "A, B đúng",
      "Giải thuật Greedy"
    ],
    answer: 2,
    note: "Trong giáo trình CT190, A* thuộc nhóm Tìm kiếm tốt nhất đầu tiên (Best-First Search) có hàm đánh giá f(n) = g(n) + h(n), còn Greedy chỉ dùng f(n) = h(n)."
  },
  {
    id: 13,
    chapter: 3,
    set: 1,
    q: "Đối với 3 giải thuật của thuật toán leo đồi, chúng luôn tìm được phương án tối ưu. Nhận định này là:",
    options: [
      "Đúng. Vì thuật toán leo đồi chọn phần tử tốt nhất để đi nên sau k bước chúng luôn tìm được phương án tối ưu.",
      "Sai. Vì chúng dễ bị hãm ở các cực trị cục bộ",
      "Sai. Vì chúng chọn ngẫu nhiên các giá trị.",
      "Sai. Vì chúng chỉ xem xét một con sinh ra nên có thể bỏ sót các con còn lại."
    ],
    answer: 1,
    note: "Cả 3 giải thuật leo đồi (đơn giản, dốc đứng, ngẫu nhiên) đều không đảm bảo tìm được phương án tối ưu toàn cục vì dễ bị hãm ở cực trị cục bộ, cao nguyên hoặc sống núi."
  },
  {
    id: 14,
    chapter: 3,
    set: 1,
    q: "Xét giải thuật A* với f(n) = g(n) + h(n). Ta định nghĩa g, h đối với một bài toán như sau: g(n) là khoảng cách từ phần tử cha đến phần tử con (luôn cố định bằng a); h(n) là hàm ước lượng heuristic của một trạng thái so với trạng thái goal. Xét f(n) càng min càng tốt. Giả sử trạng thái A và B có f(A) = f(B), g(A) < g(B) và A xuất hiện trước B. Ta nên xét trạng thái nào trước để tối ưu quá trình tìm kiếm?",
    options: [
      "Xét trạng thái A vì nó xuất hiện trước",
      "Xét trạng thái B vì nó xuất hiện sau",
      "Xét trạng thái A hay B cũng được vì có f bằng nhau",
      "Xét trạng thái B trước vì f(B) = f(A) và g(B) > g(A) nên h(B) < h(A), vì vậy trạng thái B gần trạng thái đích hơn so với trạng thái A"
    ],
    answer: 3,
    note: "Quy tắc phá vỡ hòa (tie-breaking) chuẩn trong A*: khi f(A) = f(B), trạng thái có g lớn hơn sẽ có h nhỏ hơn, tức gần đích hơn nên mở rộng trước."
  },
  {
    id: 15,
    chapter: 3,
    set: 1,
    diagram: "q15-graph",
    q: "Dùng giải thuật Greedy để tìm đường đi từ A → J (đề gốc ghi nhầm A → F) với mục tiêu f càng min càng tốt. Hãy cho biết đường đi lời giải:",
    options: [
      "A → D → E → G → I → J",
      "A → D → F → J",
      "A → B → G → I → J",
      "A → D → E → F → I → J"
    ],
    answer: 1,
    note: "Đề gốc in nhầm đích F thay vì J (h(J) = 0). Trace Greedy (f = h): A(10) → D(5, cha A) [Open: B(10), E(14, D), F(15, D), C(18)] → B(10) → G(8) → E(14) → F(15, cha D) → J(0, cha F). Truy vết cha: A → D → F → J."
  },
  {
    id: 16,
    chapter: 3,
    set: 1,
    diagram: "q15-graph",
    q: "Dùng giải thuật A* để tìm đường đi từ A → J (đề gốc ghi nhầm A → F) với mục tiêu f càng min càng tốt. Hãy cho biết đường đi lời giải và các trạng thái trong hàng đợi Closed:",
    options: [
      "A → D → F → J; A D B C E H G F J",
      "A → B → H → G → I → J; A B H G E F I J",
      "A → B → H → G → I → J; A D B C E H G I J",
      "A → D → F → J; A D B G C E H G F J"
    ],
    answer: 3,
    note: "Đề gốc in nhầm đích F thay vì J. Trace A* (khi f bằng nhau ưu tiên h nhỏ hơn theo Câu 14): A(10) → D(10+5=15) → B(6+10=16) → G(16+8=24, ưu tiên hơn C(6+18=24) do h(G)=8 < 18) → C(24, cập nhật E=11+14=25) → E(25) → H(12+15=27, mở lại G với g=15 < 16, f=23!) → G(23) → F(15+15=30) → J(27+0=27). Closed: A D B G C E H G F J; đường đi: A → D → F → J."
  },
  {
    id: 17,
    chapter: 3,
    set: 1,
    diagram: "q17-tree",
    q: "Xét việc sinh nút theo thứ tự từ trái qua phải, hãy cho biết đường đi lời giải dùng thuật toán leo đồi đơn giản đối với bài toán sau. Giả sử xuất phát tại A, mục tiêu là f càng max càng tốt.",
    options: [
      "A → C → G → N",
      "A → C → G → O",
      "A → C → F → M",
      "A → C → F → L"
    ],
    answer: 3,
    note: "Leo đồi đơn giản đi ngay sang nút con ĐẦU TIÊN tốt hơn cha: từ A(10) bỏ B(8) chọn C(20) → từ C(20) gặp F(23) > 20 đi luôn không xét G(25) → từ F(23) gặp L(30) > 23 đi luôn không xét M(35). Kết quả: A → C → F → L. Chú ý: leo đồi dốc đứng mới ra A → C → G → O."
  },
  {
    id: 18,
    chapter: 3,
    set: 1,
    diagram: "q18-puzzle",
    q: "Xét bài toán 8 ô số như hình: g(n) = 1 cho mỗi bước di chuyển ô trống; h(n) là tổng khoảng cách Manhattan của từng ô (kể cả ô trống) về vị trí đúng trong Goal. Từ trạng thái Start, ta di chuyển ô trống sang Left, rồi di chuyển ô trống lên Top. Giá trị của f là:",
    options: [
      "16",
      "17",
      "18",
      "19"
    ],
    answer: 2,
    note: "Sau Left rồi Top, bảng thành [[_, 8, 2], [5, 6, 1], [7, 4, 3]], g = 2. Khoảng cách Manhattan từng ô về Goal: 1→3, 2→1, 3→2, 4→2, 5→1, 6→1, 7→0, 8→2, ô trống→4 ⇒ h = 16 ⇒ f = 2 + 16 = 18."
  },
  {
    id: 19,
    chapter: 4,
    set: 1,
    diagram: "q19-map",
    q: "Xét bài toán tô màu bản đồ với ba màu Red, Green, Blue. Các thành phố kề nhau không được có cùng màu. Hỏi tập X của bài toán này là gì?",
    options: [
      "X = {A, B, C, D, E, F, G, H, I}",
      "X = {Red, Green, Blue}",
      "X = {AB, CD, EF, GH, IJ}",
      "Tất cả đều sai"
    ],
    answer: 0,
    note: "Trong CSP (X, D, C), X là tập các biến (9 khu vực trên bản đồ), còn D là miền giá trị màu {Red, Green, Blue}."
  },
  {
    id: 20,
    chapter: 4,
    set: 1,
    diagram: "q20-map",
    q: "Xét bài toán tô màu bản đồ với ba màu Red, Green, Blue. Các thành phố kề nhau không được có cùng màu. Giả sử A được tô màu Red, B được tô màu Blue. Nếu dùng phương pháp Backtracking theo chiến lược MRV thì khu vực nào kế tiếp sẽ được chọn để xét?",
    options: [
      "Khu vực C",
      "Khu vực H",
      "Khu vực G",
      "Khu vực I"
    ],
    answer: 0,
    note: "C kề cả A (Red) và B (Blue) nên chỉ còn 1 màu hợp lệ {Green} — ít giá trị còn lại nhất theo MRV (H còn 2 màu; G và I còn 3 màu)."
  },
  {
    id: 21,
    chapter: 4,
    set: 1,
    diagram: "q19-map",
    q: "Xét bài toán tô màu bản đồ với ba màu Red, Green, Blue (R, G, B). Các thành phố kề nhau không được có cùng màu. Xét các màu được tô theo thứ tự từ A → I (đề gốc ghi nhầm A → H). Bộ kết quả nào dưới đây là hợp lí?",
    options: [
      "R, G, B, G, B, R, B, G, B",
      "R, G, B, R, G, B, R, G, B",
      "R, G, B, G, B, R, B, B, G",
      "Tất cả đều sai"
    ],
    answer: 3,
    note: "Kiểm tra ràng buộc kề: A trùng màu C = G = B và I = G = B; B trùng màu C = F = B và I = F = B; C trùng màu C = G = H = B. Nghiệm đúng bắt đầu bằng R, G, B phải là R, G, B, R, B, G, R, G, B → Tất cả đều sai."
  },
  {
    id: 22,
    chapter: 4,
    set: 1,
    q: "Xét bài toán 8 quân hậu: Đặt 8 quân hậu trên bàn cờ vua sao cho chúng không chiếu nhau. Ta nên sử dụng phương pháp nào để giải cho bài toán này?",
    options: [
      "Tìm kiếm trong không gian trạng thái",
      "Tìm kiếm đối kháng",
      "Cắt tỉa alpha – beta",
      "Thỏa mãn ràng buộc"
    ],
    answer: 3,
    note: "Bài toán 8 quân hậu yêu cầu gán vị trí thỏa đồng thời các ràng buộc không cùng hàng, cột, đường chéo nên phù hợp nhất với phương pháp Thỏa mãn ràng buộc (CSP)."
  },
  {
    id: 23,
    chapter: 4,
    set: 1,
    diagram: "q23-send",
    q: "Xét bài toán mật mã số học SEND + MORE = MONEY (mỗi chữ cái gán 1 chữ số khác nhau từ 0..9; biến nhớ Ci ∈ {0, 1} với i = 1..4 từ phải qua trái). Hỏi ràng buộc nào dưới đây là đúng?",
    options: [
      "D + E = 10*C1 + Y",
      "M = C4",
      "E + O + C2 = 10*C3 + N",
      "Tất cả đều đúng"
    ],
    answer: 3,
    note: "Hàng đơn vị D + E = 10*C1 + Y; hàng trăm E + O + C2 = 10*C3 + N; hàng chục nghìn M = C4. Nghiệm duy nhất: 9567 + 1085 = 10652."
  },
  {
    id: 24,
    chapter: 4,
    set: 1,
    q: "Sự khác biệt của phương pháp Generate And Test và phương pháp Backtracking là:",
    options: [
      "Chúng không có sự khác biệt",
      "Generate And Test tạo ra một giá trị rồi tiến hành kiểm tra ràng buộc, nếu thành công thì tạo ra giá trị mới. Backtracking xét trên từng ô, lựa chọn một giá trị trong miền giá trị rồi gán cho nó.",
      "Generate And Test tạo ra một kết quả cho bài toán rồi tiến hành kiểm tra ràng buộc, nếu thành công thì kết thúc, ngược lại thì tiếp tục quá trình đó. Backtracking xét trên từng ô, lựa chọn một giá trị trong miền giá trị hợp lệ rồi gán cho nó, sau đó tiếp tục thực hiện như vậy, nếu tiến tới một trạng thái không còn giá trị nào để điền thì sẽ tiến hành quay lui.",
      "Generate And Test tạo ra một kết quả cho bài toán rồi tiến hành kiểm tra ràng buộc, nếu thành công thì kết thúc, ngược lại thì tiếp tục quá trình đó. Backtracking xét trên từng ô, lựa chọn một giá trị trong miền giá trị rồi gán cho nó, sau đó tiếp tục thực hiện như vậy, nếu tiến tới một trạng thái không còn giá trị nào để điền thì sẽ tiến hành quay lui."
    ],
    answer: 2,
    note: "Điểm khác biệt cốt lõi giữa C và D là Backtracking chọn giá trị trong 'miền giá trị hợp lệ' (thỏa ràng buộc với các biến đã gán) thay vì chọn tùy ý trong toàn miền giá trị."
  },
  {
    id: 25,
    chapter: 5,
    set: 1,
    diagram: "q25-minimax",
    q: "Xác định giá trị của ba nút màu vàng theo phương pháp Minimax. Xét theo thứ tự từ trái qua phải, đáp án đúng là:",
    options: [
      "5, 4, 5",
      "8, 9, 7",
      "-2, -7, 0",
      "5, 4, 6"
    ],
    answer: 0,
    note: "Nút vàng 1 (MAX) = max(min(8, 5), min(1, -2)) = max(5, -2) = 5; Nút vàng 2 (MAX) = max(min(-7, 2), 3, min(4, 9)) = max(-7, 3, 4) = 4; Nút vàng 3 (MAX) = max(min(0, 7), min(5, 6)) = max(0, 5) = 5."
  },
  {
    id: 26,
    chapter: 5,
    set: 1,
    diagram: "q26-ab-cuts",
    q: "Xác định loại cắt của nhát cắt (1) và (2) trong phương pháp cắt tỉa alpha-beta:",
    options: [
      "(1) là nhát cắt alpha, (2) là nhát cắt beta",
      "(1) là nhát cắt alpha",
      "(1) và (2) đều không phải là nhát cắt đúng",
      "Tất cả đều sai"
    ],
    answer: 1,
    note: "Tại (1): nút MAX trái có α = 5, nút MIN con gặp lá 1 ⇒ β = 1 ≤ α = 5 → cắt alpha hợp lệ! Tại (2): gốc MIN có β = 5, nút MAX giữa mới có α = -7 < β = 5 nên CHƯA thỏa α ≥ β → nhát cắt (2) là SAI!"
  },
  {
    id: 27,
    chapter: 5,
    set: 1,
    diagram: "q27-ab-rl",
    q: "Dùng phương pháp cắt tỉa alpha-beta. Có bao nhiêu nhánh được cắt theo phương pháp này nếu cắt từ phải qua trái?",
    options: [
      "3",
      "4",
      "2",
      "Tất cả đều sai"
    ],
    answer: 0,
    note: "Duyệt phải → trái (gốc MAX): (1) Nhánh MIN phải: MAX(6, 5) = 6 → β = 6, MAX(8) = 8, MAX(7, 0) gặp 7 ≥ β = 6 → cắt lá 0 (nhát cắt 1); gốc cập nhật α = 6. (2) Nhánh MIN giữa: MAX(9, 4) = 9, MAX(3) = 3 ⇒ β = 3 ≤ α = 6 → cắt nhánh MAX(-7, 2) (nhát cắt 2). (3) Nhánh MIN trái: MAX(-2, 1) = 1 ⇒ β = 1 ≤ α = 6 → cắt nhánh MAX(8, 5) (nhát cắt 3). Tổng: 3 nhánh bị cắt."
  },
  {
    id: 28,
    chapter: 5,
    set: 1,
    diagram: "q28-ab-lr",
    q: "Dùng phương pháp cắt tỉa alpha-beta. Có bao nhiêu nhát cắt beta theo phương pháp này nếu cắt từ trái qua phải?",
    options: [
      "0",
      "1",
      "2",
      "3"
    ],
    answer: 1,
    note: "Duyệt trái → phải (gốc MIN): Nhánh MAX trái có 1 nhát cắt ALPHA tại MIN(1, -2) (cắt -2) và trả về 5 → gốc β = 5. Nhánh MAX giữa trả về 4 → gốc β = 4 (không cắt). Nhánh MAX phải: MIN(0, 7) = 0, MIN(8) = 8 ⇒ α = 8 ≥ β = 4 → 1 nhát cắt BETA cắt nhánh MIN(5, 6). Tổng số nhát cắt beta = 1."
  },
  {
    id: 29,
    chapter: 5,
    set: 1,
    q: "Đối với bài toán cờ ca rô 2 người chơi, hãy cho biết có thể áp dụng thuật toán nào bên dưới để xác định xem ai là người thắng ở một trạng thái bất kì?",
    options: [
      "Minimax",
      "Cắt tỉa alpha-beta",
      "A sai, B đúng",
      "A, B đều đúng"
    ],
    answer: 3,
    note: "Cờ ca rô là trò chơi đối kháng 2 người, thông tin đầy đủ, tổng bằng 0 nên có thể áp dụng cả Minimax và Cắt tỉa alpha-beta."
  },
  {
    id: 30,
    chapter: 5,
    set: 1,
    q: "Giữa Minimax và cắt tỉa alpha-beta giải thuật nào tối ưu hơn? Vì sao?",
    options: [
      "Minimax tối ưu hơn vì xét min-max rất nhanh",
      "Cắt tỉa alpha-beta tối ưu hơn vì có thể xét ít nút hơn",
      "Cắt tỉa alpha-beta tối ưu hơn vì chắc chắn xét ít nút hơn",
      "Minimax tối ưu hơn vì cây trò chơi thường không lớn"
    ],
    answer: 1,
    note: "Alpha-Beta cho cùng kết quả với Minimax nhưng CÓ THỂ cắt bỏ nhiều nhánh thừa; không dùng 'chắc chắn' vì ở trường hợp xấu nhất không cắt được nhánh nào."
  },
  {
    id: 31,
    chapter: 2,
    set: 1,
    q: "Xét bài toán đong dầu với 3 bình: 15 lít, 9 lít, 4 lít. Ban đầu bình 15 lít đầy, các phép toán chỉ gồm rót từ bình này sang bình kia, ta muốn đong 8 lít dầu. Trạng thái nào dưới đây có thể là trạng thái của goal?",
    options: [
      "(8, 0, 0); (0, 8, 0); (0, 0, 8)",
      "(8, y, z); (x, 8, z); (x, y, 8)",
      "(8, x, y); (x, 8, z)",
      "(7, 8, 0); (2, 8, 6)"
    ],
    answer: 2,
    note: "Bình thứ 3 dung tích tối đa 4 lít nên không thể chứa 8 lít hay 6 lít; chỉ bình 15L và 9L mới chứa được 8L."
  },
  {
    id: 32,
    chapter: 6,
    set: 1,
    q: "Cho các mệnh đề logic sau: (1) (A ∧ B) ∨ (¬C); (2) A ∨ B; (3) ¬(A ∧ B). Đâu KHÔNG phải là mệnh đề thuộc dạng CNF?",
    options: [
      "(1) và (3)",
      "(2)",
      "(1)",
      "(2) và (3)"
    ],
    answer: 0,
    note: "CNF là hội (∧) của các tuyển (∨) các literal. (1) là tuyển của hội (DNF); (3) còn phủ định ngoài ngoặc; chỉ (2) đúng dạng CNF."
  },
  {
    id: 33,
    chapter: 6,
    set: 1,
    q: "Chuyển đổi biểu thức ¬(Q ∨ R) ∧ ¬((P ∧ Q) ∨ R) về dạng CNF tối giản, đáp án đúng là:",
    options: [
      "¬Q ∧ ¬R",
      "¬Q ∧ ¬R ∧ (¬P ∨ ¬Q)",
      "¬P ∨ ¬R",
      "Tất cả đều sai"
    ],
    answer: 0,
    note: "Áp dụng De Morgan: ¬Q ∧ ¬R ∧ (¬P ∨ ¬Q) ∧ ¬R ≡ ¬Q ∧ ¬R ∧ (¬P ∨ ¬Q). Dùng luật hấp thụ ¬Q ∧ (¬P ∨ ¬Q) ≡ ¬Q → rút gọn còn ¬Q ∧ ¬R."
  },
  {
    id: 34,
    chapter: 6,
    set: 1,
    q: "Có bao nhiêu dạng chuẩn (trong logic mệnh đề CT190)?",
    options: [
      "1",
      "2",
      "3",
      "4"
    ],
    answer: 1,
    note: "Có 2 dạng chuẩn: CNF (Dạng chuẩn hội) và DNF (Dạng chuẩn tuyển)."
  },
  {
    id: 35,
    chapter: 6,
    set: 1,
    q: "Nhận định nào dưới đây là đúng?",
    options: [
      "Dạng chuẩn CNF gồm hội của các tuyển",
      "Dạng chuẩn DNF gồm tuyển của các hội",
      "Dạng chuẩn DNF và CNF có thể chuyển hóa lẫn nhau",
      "Tất cả đều đúng"
    ],
    answer: 3,
    note: "Cả ba phát biểu về CNF (hội của các tuyển), DNF (tuyển của các hội) và khả năng chuyển hóa tương đương giữa hai dạng đều đúng."
  },
  {
    id: 36,
    chapter: 6,
    set: 1,
    q: "Chuyển đổi câu sau về dạng mệnh đề logic: “Nếu A học chăm chỉ thì A sẽ được điểm cao và mọi người sẽ ngưỡng mộ A, tuy nhiên nếu A không học chăm chỉ mà đạt điểm cao thì mọi người vẫn ngưỡng mộ A.” (P: “A học chăm chỉ”, Q: “A được điểm cao”, R: “Mọi người ngưỡng mộ A”)",
    options: [
      "(P → (Q ∧ R)) ∨ ((¬P ∧ Q) → R)",
      "(P → (Q ∧ R)) ∧ ((¬P ∧ Q) → R)",
      "(P → (Q ∧ R)) ∧ (¬P → (Q ∧ R))",
      "(P → (Q ∧ R)) ∧ ((¬P ∨ Q) → R)"
    ],
    answer: 1,
    note: "Từ nối 'tuy nhiên' biểu thị phép hội (∧) giữa hai vế kéo theo: vế 1 là P → (Q ∧ R), vế 2 là (¬P ∧ Q) → R."
  },
  {
    id: 37,
    chapter: 6,
    set: 1,
    q: "Hợp giải (Resolution) dựa trên nguyên lý của:",
    options: [
      "Chứng minh tầm thường",
      "Chứng minh quy nạp",
      "Chứng minh phản biện",
      "Chứng minh phản chứng"
    ],
    answer: 3,
    note: "Hợp giải thêm phủ định của mệnh đề cần chứng minh vào tập giả thiết rồi suy diễn tìm mâu thuẫn (mệnh đề rỗng) — đó là nguyên lý chứng minh phản chứng."
  },
  {
    id: 38,
    chapter: 6,
    set: 1,
    q: "Hãy cho biết dạng chuẩn CNF của mệnh đề ((¬P → R) → T) ∧ (S → R):",
    options: [
      "((¬P ∧ ¬R) ∨ T) ∧ (¬S ∨ R)",
      "(¬P ∨ T) ∨ (¬R ∨ T) ∧ (¬S ∨ R)",
      "(¬P ∨ T) ∧ (¬R ∨ T) ∧ (¬S ∨ R)",
      "(¬P ∧ T) ∧ (¬R ∨ T) ∧ (¬S ∨ R)"
    ],
    answer: 2,
    note: "¬P → R ≡ P ∨ R ⇒ (P ∨ R) → T ≡ ¬(P ∨ R) ∨ T ≡ (¬P ∧ ¬R) ∨ T ≡ (¬P ∨ T) ∧ (¬R ∨ T). Kết hợp S → R ≡ ¬S ∨ R thu được (¬P ∨ T) ∧ (¬R ∨ T) ∧ (¬S ∨ R)."
  },
  {
    id: 39,
    chapter: 6,
    set: 1,
    q: "Cho mệnh đề: “Lưu lượng du lịch có thể tăng hoặc giảm. Nếu lưu lượng du lịch tăng thì tiền vé máy bay tăng và đất nước sẽ phát triển, nhưng giá nhiên liệu cũng tăng. Nếu giá nhiên liệu giảm thì lưu lượng du lịch vẫn tăng. Quan sát thấy hiện tại tiền vé máy bay đang giảm, có thể chứng minh đất nước sẽ kém phát triển hay không?”",
    options: [
      "Có",
      "Không"
    ],
    answer: 1,
    note: "Đặt D → (V ∧ P ∧ N) và ¬N → D. Biết ¬V suy ra ¬D và N, nhưng khi D = F thì cả P = T lẫn P = F đều thỏa giả thiết nên KHÔNG thể chứng minh ¬P."
  },
  {
    id: 40,
    chapter: 6,
    set: 1,
    q: "Frame trong biểu diễn tri thức bằng frame là:",
    options: [
      "Khung ảnh",
      "Khung bộ nhớ",
      "Là một cấu trúc dữ liệu chứa tất cả tri thức về một đối tượng cụ thể.",
      "C đúng và Frame là cấu trúc dạng hướng đối tượng trong AI và các hệ chuyên gia."
    ],
    answer: 3,
    note: "Frame là cấu trúc dữ liệu dạng hướng đối tượng gồm các khe (slot) lưu trữ toàn bộ tri thức và thuộc tính về một đối tượng cụ thể."
  },
  {
    id: 41,
    chapter: 6,
    set: 1,
    q: "Mạng ngữ nghĩa thuộc loại biểu diễn nào trong các phương pháp biểu diễn tri thức?",
    options: [
      "Mô hình logic",
      "Mô hình thủ tục",
      "Mô hình mạng",
      "Mô hình cấu trúc"
    ],
    answer: 2,
    note: "Mạng ngữ nghĩa (Semantic Network) biểu diễn khái niệm bằng các nút và quan hệ bằng các cung có hướng, thuộc Mô hình mạng."
  },
  {
    id: 42,
    chapter: 6,
    set: 1,
    q: "Biểu diễn tri thức dưới dạng các luật là:",
    options: [
      "Hệ luật sinh",
      "Mô hình logic",
      "Mô hình mạng",
      "Mô hình cấu trúc"
    ],
    answer: 0,
    note: "Hệ luật sinh (Production Rules / Rule-based system) biểu diễn tri thức dưới dạng các luật IF (điều kiện) THEN (kết luận/hành động)."
  },
  {
    id: 43,
    chapter: 6,
    set: 1,
    q: "Các lĩnh vực chính yếu trong máy học là?",
    options: [
      "Hệ chuyên gia",
      "Thị giác máy tính",
      "Xử lí ngôn ngữ tự nhiên",
      "B, C đúng"
    ],
    answer: 3,
    note: "Hai lĩnh vực ứng dụng chính yếu và phát triển mạnh mẽ nhất trong máy học là Thị giác máy tính và Xử lí ngôn ngữ tự nhiên."
  },
  {
    id: 44,
    chapter: 6,
    set: 1,
    q: "Lĩnh vực máy học chuyên về xử lí hình ảnh là?",
    options: [
      "Hệ chuyên gia",
      "Thị giác máy tính",
      "Xử lí ngôn ngữ tự nhiên",
      "B, C đúng"
    ],
    answer: 1,
    note: "Thị giác máy tính (Computer Vision) là lĩnh vực chuyên nghiên cứu giúp máy tính thu nhận, xử lí và hiểu dữ liệu hình ảnh, video."
  },
  {
    id: 45,
    chapter: 6,
    set: 1,
    q: "Máy học là gì?",
    options: [
      "Là chương trình máy tính cho phép học tự động từ dữ liệu để nhận dạng các mẫu phức tạp, tạo ra hành vi ứng xử thông minh với trường hợp mới đến.",
      "Là chương trình máy tính cho phép học thông thường từ dữ liệu để nhận dạng các mẫu phức tạp, tạo ra hành vi ứng xử thông minh với trường hợp mới đến.",
      "Là chương trình máy tính cho phép học tự động từ thông tin để nhận dạng các mẫu phức tạp, tạo ra hành vi ứng xử thông minh với trường hợp mới đến.",
      "Là chương trình máy tính cho phép học giám sát từ dữ liệu để nhận dạng các mẫu phức tạp, tạo ra hành vi ứng xử thông minh với trường hợp mới đến."
    ],
    answer: 0,
    note: "Chú ý hai từ khóa chính xác trong định nghĩa giáo trình CT190: 'học tự động' và 'từ dữ liệu'."
  },
  {
    id: 46,
    chapter: 6,
    set: 1,
    q: "Học bán giám sát là?",
    options: [
      "Sự kết hợp của học không giám sát và có giám sát",
      "Một nửa dữ liệu là được gán nhãn, một nửa dữ liệu không được gán nhãn",
      "A, B đều đúng",
      "A đúng, B sai"
    ],
    answer: 3,
    note: "Học bán giám sát kết hợp dữ liệu có nhãn và chưa có nhãn, nhưng không bắt buộc tỉ lệ phải đúng một nửa — thực tế phần có nhãn thường rất ít."
  },
  {
    id: 47,
    chapter: 6,
    set: 1,
    q: "Học không giám sát là?",
    options: [
      "Thực hiện việc gom cụm, nhóm",
      "Không gán nhãn cho tập dữ liệu",
      "A, B đều đúng",
      "A đúng, B sai"
    ],
    answer: 2,
    note: "Học không giám sát (Unsupervised Learning) làm việc trên tập dữ liệu không gán nhãn và thực hiện các tác vụ như gom cụm, phân nhóm."
  },
  {
    id: 48,
    chapter: 6,
    set: 1,
    q: "Có bao nhiêu loại học máy (theo phân loại CT190)?",
    options: [
      "1",
      "4",
      "3",
      "2"
    ],
    answer: 1,
    note: "4 loại học máy theo CT190: Học có giám sát, Học không giám sát, Học bán giám sát và Học tăng cường."
  },
  {
    id: 49,
    chapter: 6,
    set: 1,
    q: "Phương pháp học máy có tương tác với môi trường là:",
    options: [
      "Học có giám sát",
      "Học bán giám sát",
      "Học không giám sát",
      "Học tăng cường"
    ],
    answer: 3,
    note: "Học tăng cường (Reinforcement Learning) học thông qua việc tác tử tương tác trực tiếp với môi trường và nhận phần thưởng/phạt."
  },
  {
    id: 50,
    chapter: 6,
    set: 1,
    q: "Giả sử ta cần nhận dạng kí tự số viết tay thông qua các hình ảnh. Hãy cho biết T, E, P của bài toán này là gì?",
    options: [
      "Nhận dạng kí tự số viết tay thông qua các hình ảnh; Các hình ảnh về kí tự số viết tay; Độ chính xác",
      "Nhận dạng kí tự số viết tay thông qua các hình ảnh; Các hình ảnh về kí tự chữ viết tay; Độ chính xác",
      "Nhận dạng kí tự viết tay thông qua các hình ảnh; Các hình ảnh về kí tự viết tay; Độ chính xác",
      "Tất cả đều sai"
    ],
    answer: 0,
    note: "T (Task): nhận dạng kí tự số viết tay qua hình ảnh; E (Experience): tập hình ảnh kí tự số viết tay; P (Performance): độ chính xác nhận dạng."
  },
  {
    id: 51,
    chapter: 6,
    set: 1,
    q: "Giả sử ta cần dự đoán giá nhà với các thuộc tính: diện tích nhà, hướng phong thủy, ở mặt tiền, năm xây dựng. Hãy xác định kiểu dữ liệu lần lượt của các trường thuộc tính?",
    options: [
      "Liên tục, rời rạc, rời rạc, rời rạc",
      "Liên tục, rời rạc, liên tục, liên tục",
      "Liên tục, rời rạc, liên tục, rời rạc",
      "Liên tục, rời rạc, rời rạc, liên tục"
    ],
    answer: 3,
    note: "Theo bài giảng CT190: diện tích nhà (liên tục), hướng phong thủy (rời rạc), ở mặt tiền (rời rạc), năm xây dựng/thời gian (liên tục)."
  },
  {
    id: 52,
    chapter: 6,
    set: 1,
    q: "Giả sử ta cần dự đoán giá nhà với các thuộc tính: diện tích nhà, hướng phong thủy, ở mặt tiền, năm xây dựng. Hãy xác định phương pháp học và dạng của bài toán?",
    options: [
      "Phương pháp học có giám sát, bài toán phân lớp.",
      "Phương pháp học bán giám sát, bài toán hồi quy.",
      "Phương pháp học có giám sát, bài toán hồi quy.",
      "Phương pháp học không giám sát, bài toán gom cụm."
    ],
    answer: 2,
    note: "Dữ liệu huấn luyện có nhãn giá nhà (giá trị số thực liên tục) nên đây là bài toán Học có giám sát dạng Hồi quy (Regression)."
  },

  // ================= BỘ 2: BÀI TẬP TÀI LIỆU ÔN TẬP CT190 (77 TRANG) (Câu 53 – 80) =================
  {
    id: 53,
    chapter: 1,
    set: 2,
    q: "Phép thử Turing kiểm tra khả năng gì và một hệ thống AI được xem là vượt qua phép thử khi nào?",
    options: [
      "Kiểm tra tốc độ xử lí số học; vượt qua khi máy tính giải bài toán nhanh hơn chuyên gia con người.",
      "Kiểm tra khả năng thể hiện hành vi thông minh qua giao tiếp; vượt qua khi người thẩm vấn không phân biệt được đang trò chuyện với người hay máy.",
      "Kiểm tra khả năng di chuyển vật lí của robot; vượt qua khi robot tự tránh vật cản trong mê cung.",
      "Kiểm tra dung lượng lưu trữ tri thức; vượt qua khi hệ thống trả lời đúng 100% ngân hàng câu hỏi cố định."
    ],
    answer: 1,
    note: "Alan Turing (1950) đề xuất trò chơi bắt chước: nếu người thẩm vấn đặt câu hỏi qua giao tiếp văn bản mà không thể phân biệt đối tượng trả lời là con người hay máy tính, hệ thống được coi là vượt qua phép thử Turing."
  },
  {
    id: 54,
    chapter: 1,
    set: 2,
    q: "Theo Tài liệu ôn tập CT190, vì sao ứng dụng Google Dịch (Google Translate) được xếp vào lĩnh vực Trí tuệ nhân tạo?",
    options: [
      "Vì ứng dụng chạy trên máy chủ đám mây và hỗ trợ nhiều hệ điều hành di động.",
      "Vì ứng dụng chỉ tra cứu từng từ rời rạc trong từ điển tĩnh lập trình sẵn.",
      "Vì ứng dụng dùng học máy cải thiện chất lượng dịch từ dữ liệu và đánh giá người dùng, kết hợp xử lí ngôn ngữ tự nhiên (NLP) để hiểu và sinh ngôn ngữ.",
      "Vì ứng dụng có chức năng đọc văn bản thành âm thanh qua loa ngoài."
    ],
    answer: 2,
    note: "Google Dịch kết hợp học máy (học liên tục từ kho ngữ liệu song ngữ và phản hồi người dùng) với Xử lí ngôn ngữ tự nhiên (NLP) để nắm bắt ngữ cảnh và dịch câu tự nhiên."
  },
  {
    id: 55,
    chapter: 2,
    set: 2,
    q: "Không gian trạng thái (State Space) được mô tả bởi bộ bốn (N, S, GD, Op). Trong đó, GD và Op lần lượt là gì?",
    options: [
      "GD là bộ mô tả mục tiêu (tập trạng thái đích không rỗng); Op là tập các toán tử biến đổi trạng thái.",
      "GD là đồ thị đường đi ngắn nhất; Op là danh sách hàng đợi Open đang chờ mở rộng.",
      "GD là tổng chi phí đường đi từ gốc; Op là tập các nút đã đưa vào Closed.",
      "GD là hàm đánh giá heuristic; Op là tập các ràng buộc nhị phân của bài toán."
    ],
    answer: 0,
    note: "Trong bộ bốn (N, S, GD, Op): N là tập trạng thái, S là trạng thái ban đầu, GD là bộ mô tả mục tiêu (tập đích khác rỗng) và Op là tập toán tử (hành động) chuyển từ trạng thái này sang trạng thái khác."
  },
  {
    id: 56,
    chapter: 2,
    set: 2,
    q: "Xét bài toán đưa ếch qua ao gồm 7 phiến đá xếp thẳng hàng (3 ếch vàng mã hóa là 1, 3 ếch nâu mã hóa là 2, phiến đá trống mã hóa là 0). Trạng thái đầu và trạng thái đích chuẩn của bài toán là:",
    options: [
      "Start: 1210212; Goal: 2120121",
      "Start: 0111222; Goal: 2221110",
      "Start: 1110222; Goal: 2220111",
      "Start: 1112220; Goal: 0222111"
    ],
    answer: 2,
    note: "Ban đầu 3 ếch vàng (1) ở 3 phiến đá bên trái, đá trống (0) ở giữa, 3 ếch nâu (2) ở 3 phiến đá bên phải: Start = 1110222; đích cần hoán đổi hai đàn ếch: Goal = 2220111."
  },
  {
    id: 57,
    chapter: 2,
    set: 2,
    q: "Trong bài toán 3 nhà truyền giáo (M) và 3 kẻ ăn thịt (C) qua sông bằng thuyền chở tối đa 2 người (cần ít nhất 1 người chèo), tập hành động chở thuyền hợp lệ gồm bao nhiêu hành động?",
    options: [
      "4 hành động (1M, 2M, 1C, 2C)",
      "5 hành động (1M, 2M, 1C, 2C, 1M+1C)",
      "6 hành động (0 người, 1M, 2M, 1C, 2C, 1M+1C)",
      "3 hành động (2M, 2C, 1M+1C)"
    ],
    answer: 1,
    note: "Thuyền chứa từ 1 đến 2 người nên có đúng 5 tổ hợp chở hợp lệ: chở 1M, chở 2M, chở 1C, chở 2C, hoặc chở 1M + 1C (điều kiện an toàn ở mỗi bờ: nếu có nhà truyền giáo thì số M >= số C)."
  },
  {
    id: 58,
    chapter: 2,
    set: 2,
    q: "Bài toán người nông dân, sói, cừu và bắp cải qua sông được biểu diễn bằng bộ (a, b, c, d) ∈ {0, 1}^4 (0: bờ trái, 1: bờ phải). Tập hành động (toán tử) của bài toán có tổng cộng bao nhiêu hành động?",
    options: [
      "4 hành động",
      "6 hành động",
      "10 hành động",
      "8 hành động (nông dân đi một mình hoặc đi cùng 1 trong 3 đối tượng sang bờ trái/phải)"
    ],
    answer: 3,
    note: "Người nông dân luôn phải chèo thuyền và có 4 lựa chọn (đi một mình, chở sói, chở cừu, chở bắp cải) theo 2 chiều (trái → phải và phải → trái) ⇒ 4 x 2 = 8 hành động."
  },
  {
    id: 59,
    chapter: 2,
    set: 2,
    q: "Đối với bài toán tìm đường trong mê cung kích thước m × n (tường = 1, đường đi = 0, Start = 2, Goal = 3; di chuyển 4 hướng), hàm heuristic chuẩn được đề xuất trong tài liệu CT190 là gì?",
    options: [
      "Khoảng cách Manhattan h(x, y) = |x - x_goal| + |y - y_goal|",
      "Tổng số ô tường nằm trong lưới m × n",
      "Bình phương khoảng cách Euclidean (x - x_goal)^2 + (y - y_goal)^2",
      "Độ dài đoạn đường đã đi qua tính từ ô Start"
    ],
    answer: 0,
    note: "Vì nhân vật trong mê cung lưới chỉ di chuyển 4 hướng ngang/dọc, khoảng cách Manhattan |x - x_goal| + |y - y_goal| luôn không vượt quá đường đi thực (chấp nhận được — admissible)."
  },
  {
    id: 60,
    chapter: 2,
    set: 2,
    q: "Xét bài toán Tháp Hà Nội 2 đĩa trên 3 cột A, B, C với Start = (A, A) và Goal = (C, C). Không gian trạng thái có tổng cộng bao nhiêu trạng thái và BFS tìm lời giải tối thiểu bao nhiêu bước?",
    options: [
      "6 trạng thái; tối thiểu 2 bước",
      "8 trạng thái; tối thiểu 4 bước",
      "9 trạng thái; tối thiểu 3 bước: (A, A) → (A, B) → (C, B) → (C, C)",
      "27 trạng thái; tối thiểu 7 bước"
    ],
    answer: 2,
    note: "Mỗi đĩa trong 2 đĩa có thể nằm ở 1 trong 3 cột nên có 3^2 = 9 trạng thái; lời giải ngắn nhất gồm 2^2 - 1 = 3 bước: (A, A) → (A, B) → (C, B) → (C, C)."
  },
  {
    id: 61,
    chapter: 2,
    set: 2,
    q: "Bài toán 8-puzzle trên bảng 3 × 3 (gồm 8 ô đánh số từ 1 đến 8 và 1 ô trống) có tổng cộng bao nhiêu hoán vị trạng thái bảng?",
    options: [
      "8! = 40.320 trạng thái",
      "9! = 362.880 trạng thái",
      "9^9 = 387.420.489 trạng thái",
      "3^8 = 6.561 trạng thái"
    ],
    answer: 1,
    note: "Bảng 3 × 3 gồm 9 vị trí chứa 9 phần tử phân biệt (8 ô số + 1 ô trống) nên có 9! = 362.880 hoán vị trạng thái (một nửa trong số đó đạt tới được từ trạng thái Start bất kỳ)."
  },
  {
    id: 62,
    chapter: 2,
    set: 2,
    q: "Trong bài toán đong sữa gồm xô đầy 16 lít và hai can rỗng 7 lít, 3 lít để lấy đúng 8 lít sữa (chỉ rót qua lại giữa các bình), trạng thái đích chuẩn và số bước rót tối thiểu bằng BFS là:",
    options: [
      "Goal (8, 8, 0); tối thiểu 5 bước rót",
      "Goal (8, X, X) — cụ thể đạt (8, 7, 1) sau 7 bước rót hợp lệ",
      "Goal (X, 8, X); tối thiểu 6 bước rót",
      "Goal (8, 0, 0); tối thiểu 8 bước rót"
    ],
    answer: 1,
    note: "Can 7L và 3L không chứa được 8L nên đích có dạng (8, X, X). Chuỗi BFS ngắn nhất gồm 7 bước: (16,0,0) → (9,7,0) → (9,4,3) → (12,4,0) → (12,1,3) → (15,1,0) → (15,0,1) → (8,7,1)."
  },
  {
    id: 63,
    chapter: 3,
    set: 2,
    diagram: "p1-8puzzle-h",
    q: "Cho trạng thái Start và Goal của 8-puzzle như hình (Tài liệu CT190 trang 16–17). Giá trị heuristic h1 (số ô sai vị trí, không tính ô trống) và h2 (tổng khoảng cách Manhattan, không tính ô trống) lần lượt là:",
    options: [
      "h1 = 4, h2 = 8",
      "h1 = 5, h2 = 9",
      "h1 = 6, h2 = 10",
      "h1 = 5, h2 = 11"
    ],
    answer: 1,
    note: "Không tính ô trống: có 5 ô số đang nằm sai vị trí so với Goal (h1 = 5) và tổng khoảng cách Manhattan của các ô về vị trí đích bằng 9 (h2 = 9)."
  },
  {
    id: 64,
    chapter: 3,
    set: 2,
    diagram: "p1-3puzzle-a1",
    q: "Áp dụng giải thuật A* với heuristic là số ô sai vị trí (h1), thứ tự hành động Lên – Xuống – Trái – Phải cho bài toán 3-puzzle như hình. Chuỗi hành động và chi phí f tìm được là:",
    options: [
      "Lên → Trái → Xuống; f = 3",
      "Trái → Lên → Phải; f = 3",
      "Lên → Phải → Xuống → Trái; f = 4",
      "Xuống → Trái → Lên; f = 3"
    ],
    answer: 0,
    note: "Di chuyển ô trống theo thứ tự Lên (g = 1) → Trái (g = 2) → Xuống (g = 3, h1 = 0) đưa bảng 2 × 2 về đúng trạng thái đích với chi phí f = 3."
  },
  {
    id: 65,
    chapter: 3,
    set: 2,
    diagram: "p1-3puzzle-a2",
    q: "Áp dụng giải thuật A* với heuristic là tổng độ dời ngắn nhất (Manhattan h2), thứ tự hành động Lên – Xuống – Trái – Phải cho bài toán 3-puzzle như hình. Chuỗi hành động tối ưu tìm được là:",
    options: [
      "Lên → Trái → Xuống; chi phí 3",
      "Phải → Lên → Trái → Xuống; chi phí 4",
      "Trái → Lên → Phải → Xuống; chi phí 4",
      "Trái → Xuống → Phải → Lên; chi phí 4"
    ],
    answer: 2,
    note: "Với heuristic Manhattan h2, A* lần theo nhánh có f = g + h2 = 4 ổn định qua 4 bước di chuyển ô trống: Trái → Lên → Phải → Xuống để đạt đích với chi phí tối ưu 4."
  },
  {
    id: 66,
    chapter: 3,
    set: 2,
    diagram: "p1-graph-abdef",
    q: "Cho đồ thị A–B–D–E–F và các giá trị heuristic h2 như hình. Áp dụng A* tìm đường từ A đến F, thứ tự duyệt và chi phí đường đi là:",
    options: [
      "Duyệt A → B → D → F; đường đi A – B – D – F, chi phí 240",
      "Duyệt A → E → F; đường đi A – E – F, chi phí 215",
      "Duyệt A → B → E → F; đường đi A – E – F, chi phí 215",
      "Duyệt A → E → D → F; đường đi A – E – D – F, chi phí 230"
    ],
    answer: 1,
    note: "Nhờ h(E) = 82 nhỏ hơn rất nhiều so với h(B) = 270, A* mở E ngay sau A rồi đi thẳng tới F với chi phí 215 (chỉ duyệt 3 nút A → E → F)."
  },
  {
    id: 67,
    chapter: 2,
    set: 2,
    diagram: "p1-graph-abdef",
    q: "Trên cùng đồ thị A–B–D–E–F như hình, áp dụng giải thuật UCS tìm đường từ A đến F, thứ tự duyệt các đỉnh và đường đi thu được là:",
    options: [
      "Duyệt A → E → F; đường đi A – E – F, chi phí 215",
      "Duyệt A → B → D → E → F; đường đi A – B – D – F, chi phí 240",
      "Duyệt A → B → E → D → F; đường đi A – E – F, chi phí 215",
      "Duyệt A → E → B → D → F; đường đi A – E – F, chi phí 215"
    ],
    answer: 2,
    note: "UCS chỉ xét chi phí thực g(n) tích lũy từ A nên mở rộng theo thứ tự A → B → E → D → F, cuối cùng vẫn tìm ra đường tối ưu A – E – F chi phí 215 nhưng phải duyệt nhiều đỉnh hơn A*."
  },
  {
    id: 68,
    chapter: 3,
    set: 2,
    diagram: "p1-graph-abdef",
    q: "Trên đồ thị A–B–D–E–F như hình, áp dụng giải thuật Leo đồi (chọn nút kề có h nhỏ hơn trạng thái hiện tại) tìm đường từ A đến F, thứ tự duyệt là:",
    options: [
      "A → B → D → F",
      "A → B → E → F",
      "A → E → B → F",
      "A → E → F (vì h(B) = 270 > h(A) = 205, còn h(E) = 82 < 205 và h(F) = 0 < 82)"
    ],
    answer: 3,
    note: "Tại A (h = 205), B có h(B) = 270 lớn hơn h(A) nên bị loại, chỉ có E thỏa h(E) = 82 < 205; từ E tới F thỏa h(F) = 0 < 82 ⇒ duyệt A → E → F."
  },
  {
    id: 69,
    chapter: 3,
    set: 2,
    diagram: "p1-graph-abcdg",
    q: "Cho đồ thị có hướng A–B–C–D–G và h(A) = 7, h(B) = 3, h(C) = 4, h(D) = 6, h(G) = 0. Áp dụng A* tìm đường từ A đến G, thứ tự duyệt (cột X) và đường đi thu được là:",
    options: [
      "Duyệt A – B – C – G; đường đi A – B – C – G, chi phí 6",
      "Duyệt A – B – D – B – C – G (B được mở lại từ Closed khi có đường A → D → B ngắn hơn); đường đi A – D – B – C – G, chi phí 5",
      "Duyệt A – D – B – C – G; đường đi A – D – B – C – G, chi phí 5",
      "Duyệt A – B – D – C – G; đường đi A – D – C – G, chi phí 6"
    ],
    answer: 1,
    note: "Ban đầu A* xét B trước D do h(B) = 3 nhỏ; khi xét tiếp D phát hiện đường A → D → B có chi phí g(B) nhỏ hơn nên mở lại B từ Closed, cập nhật cha và thu được đường tối ưu A – D – B – C – G chi phí 5."
  },
  {
    id: 70,
    chapter: 3,
    set: 2,
    diagram: "p1-graph-badgreedy",
    q: "Trên đồ thị A → B → F và A → D → E → F như hình, so sánh kết quả giải thuật Greedy (háu ăn) và A* tìm đường từ A đến F:",
    options: [
      "Cả Greedy và A* đều cho đường A → B → F chi phí 13",
      "Cả Greedy và A* đều cho đường A → D → E → F chi phí 11",
      "Greedy đi A → D → E → F chi phí 11; A* đi A → B → F chi phí 13",
      "Greedy đi A → B → F chi phí 13 (không tối ưu); A* đi A → D → E → F chi phí 11 (tối ưu)"
    ],
    answer: 3,
    note: "Greedy chỉ nhìn h(n) nên bị đánh lừa chọn nhánh B → F (chi phí 13); A* tính cả chi phí đã đi g(n) nên tìm được nhánh tối ưu A → D → E → F (chi phí 11)."
  },
  {
    id: 71,
    chapter: 3,
    set: 2,
    q: "Ba nguyên nhân chính khiến giải thuật leo đồi (Hill Climbing) có thể không tìm được lời giải hoặc tìm lời giải không tối ưu là:",
    options: [
      "Cực đại cục bộ (Local maximum), Cao nguyên (Plateau), Chỏm/Sống núi (Ridge)",
      "Tràn hàng đợi Open, lặp vô hạn trong Closed, heuristic quá nhỏ",
      "Cây tìm kiếm quá sâu, hệ số phân nhánh cao, trọng số cạnh âm",
      "Thiếu ràng buộc AllDiff, không áp dụng MRV, thứ tự duyệt ngược"
    ],
    answer: 0,
    note: "Ba bẫy kinh điển của tìm kiếm cục bộ Leo đồi gồm: Cực đại/cực tiểu cục bộ, Cao nguyên (vùng phẳng không có hướng cải thiện) và Chỏm/Sống núi."
  },
  {
    id: 72,
    chapter: 3,
    set: 2,
    q: "Sự khác biệt giữa Leo đồi đơn giản, Leo đồi dốc đứng và Leo đồi ngẫu nhiên là gì?",
    options: [
      "Đơn giản chọn con có g nhỏ nhất; Dốc đứng chọn con có f = g + h nhỏ nhất; Ngẫu nhiên duyệt theo BFS.",
      "Đơn giản lưu toàn bộ Open; Dốc đứng lưu Closed; Ngẫu nhiên không dùng hàm heuristic.",
      "Đơn giản gặp con đầu tiên tốt hơn cha thì đi tiếp; Dốc đứng sinh mọi con rồi chọn con tốt nhất tốt hơn cha; Ngẫu nhiên chọn ngẫu nhiên nút con.",
      "Đơn giản chỉ áp dụng cho cây nhị phân; Dốc đứng chỉ áp dụng cho đồ thị có hướng; Ngẫu nhiên luôn tìm ra tối ưu toàn cục."
    ],
    answer: 2,
    note: "Leo đồi đơn giản đi ngay khi gặp nút con đầu tiên tốt hơn cha; Leo đồi dốc đứng duyệt hết các con rồi chọn con tốt nhất tốt hơn cha; Leo đồi ngẫu nhiên chọn ngẫu nhiên trạng thái con."
  },
  {
    id: 73,
    chapter: 3,
    set: 2,
    diagram: "p1-4queens-h4",
    q: "Xét bài toán 4 quân hậu (mỗi quân nằm trên 1 cột cố định, di chuyển trong cùng cột): từ một trạng thái bất kỳ sinh ra bao nhiêu trạng thái con, và giá trị h (số cặp hậu khống chế nhau) của bàn cờ trong hình là bao nhiêu?",
    options: [
      "16 trạng thái con; h = 3",
      "12 trạng thái con; h = 4 (gồm 4 cặp: A–B, A–C, A–D, B–C)",
      "12 trạng thái con; h = 6",
      "8 trạng thái con; h = 4"
    ],
    answer: 1,
    note: "Mỗi quân trong 4 quân có 3 ô còn lại trong cột của nó nên sinh ra 4 x 3 = 12 trạng thái con; trên hình minh họa có 4 cặp hậu ăn nhau là A–B, A–C, A–D và B–C nên h = 4."
  },
  {
    id: 74,
    chapter: 3,
    set: 2,
    diagram: "p1-tree-ap",
    q: "Trên cây nhị phân A..P như hình (giá trị heuristic càng nhỏ càng tốt), áp dụng Tìm kiếm tốt nhất đầu tiên (Best-First Search) từ A tìm đích M, thứ tự duyệt là:",
    options: [
      "A → B → D → H → M",
      "A → C → G (dừng vì kẹt cục bộ)",
      "A → C → G → F → M",
      "A → C → F → M"
    ],
    answer: 2,
    note: "Best-First Search lưu Open nên sau khi mở A → C → G(10) và sinh N(17), P(23), nút F trong Open có heuristic nhỏ hơn các nút còn lại nên được chọn mở tiếp và tìm thấy M: A → C → G → F → M."
  },
  {
    id: 75,
    chapter: 3,
    set: 2,
    diagram: "p1-tree-ap",
    q: "Trên cùng cây nhị phân A..P như hình (giá trị heuristic càng nhỏ càng tốt), áp dụng giải thuật Leo núi (Hill Climbing) từ A tìm đích M, kết quả duyệt là:",
    options: [
      "A → C → G → F → M",
      "A → C → F → M",
      "A → B → E → K",
      "A → C → G (bị mắc kẹt cực trị cục bộ tại G(10) vì hai con N(17), P(23) đều tệ hơn)"
    ],
    answer: 3,
    note: "Leo núi không quay lại nhánh khác: sau khi từ A đi qua C tới G(10), cả hai nút con N(17) và P(23) đều có giá trị lớn hơn 10 nên thuật toán dừng tại A → C → G."
  },
  {
    id: 76,
    chapter: 4,
    set: 2,
    diagram: "p1-csp-4q",
    q: "Mô hình hóa bài toán 4 quân hậu thành CSP với biến H1..H4 ∈ {1, 2, 3, 4}: ràng buộc hai hậu không ăn nhau theo hàng và đường chéo là gì, và đồ thị ràng buộc có bao nhiêu cạnh?",
    options: [
      "Hi ≠ Hj và |Hi - Hj| ≠ |i - j| với i ≠ j; đồ thị đầy đủ K4 có 6 cạnh",
      "Hi ≠ Hj và Hi + Hj ≠ i + j; đồ thị vòng C4 có 4 cạnh",
      "Hi < Hj với mọi i < j; đồ thị có 3 cạnh",
      "|Hi - Hj| > 1 với mọi i ≠ j; đồ thị có 8 cạnh"
    ],
    answer: 0,
    note: "Khác hàng biểu thị bởi Hi ≠ Hj; khác cả đường chéo chính và phụ biểu thị gọn bằng |Hi - Hj| ≠ |i - j|. Mọi cặp trong 4 quân đều ràng buộc nhau nên đồ thị ràng buộc là K4 gồm C(4, 2) = 6 cạnh."
  },
  {
    id: 77,
    chapter: 4,
    set: 2,
    diagram: "p1-crypto-math",
    q: "Trong bài toán số học mật mã MATH + MYTH = HARD với các biến nhớ X1, X2, X3 ∈ {0, 1} tính từ phải sang trái, hệ ràng buộc nào sau đây đúng?",
    options: [
      "H + H = D + 10*X1; T + T = R + 10*X2; A + Y = A + 10*X3; M + M = H",
      "H + H = D + 10*X1; X1 + T + T = R + 10*X2; X2 + A + Y = A + 10*X3; X3 + M + M = H; M ≠ 0, H ≠ 0",
      "H + H = D + 10*X1; X1 + T + T = R + 10*X2; X2 + A + Y = H + 10*X3; X3 + M + M = A",
      "M + M = H + 10*X1; X1 + A + Y = A + 10*X2; X2 + T + T = R + 10*X3; X3 + H + H = D"
    ],
    answer: 1,
    note: "Đặt phép cộng theo cột từ phải sang trái kèm biến nhớ X1, X2, X3 ∈ {0, 1} và điều kiện chữ số đứng đầu khác 0 (M ≠ 0, H ≠ 0)."
  },
  {
    id: 78,
    chapter: 4,
    set: 2,
    diagram: "p1-crypto-forty",
    q: "Trong bài toán số học mật mã FORTY + TEN + TEN = SIXTY (3 số hạng cộng lại), miền giá trị của biến nhớ C1 và nghiệm đúng là:",
    options: [
      "C1 ∈ {0, 1}; 29786 + 850 + 850 = 31486",
      "C1 ∈ {0, 1, 2}; 29786 + 850 + 850 = 31486",
      "C1 ∈ {0, 1, 2, 3}; 29785 + 860 + 860 = 31505",
      "C1 ∈ {0, 1, 2}; 19786 + 850 + 850 = 21486"
    ],
    answer: 1,
    note: "Cộng 3 chữ số ở mỗi cột có thể đạt tối đa 9 + 9 + 9 + 2 = 29 nên biến nhớ thuộc {0, 1, 2}. Nghiệm duy nhất: F=2, O=9, R=7, T=8, Y=6, E=5, N=0, S=3, I=1, X=4 (29786 + 850 + 850 = 31486)."
  },
  {
    id: 79,
    chapter: 4,
    set: 2,
    diagram: "p1-crypto-violin",
    q: "Trong bài toán số học mật mã phép trừ VIOLIN − CELLO = CORNET với các biến mượn X1..X5 ∈ {0, 1} tính từ phải sang trái, phương trình ràng buộc ở cột đầu (đơn vị) và cột cuối (hàng trăm nghìn) là:",
    options: [
      "N − O = T + 10*X1 và V + X5 = C",
      "10*X1 + N − O = T và V − X5 = C (với V ≠ 0, C ≠ 0)",
      "N + O = T + 10*X1 và V − C = X5",
      "10*X1 + O − N = T và C − X5 = V"
    ],
    answer: 1,
    note: "Ở phép trừ: nếu chữ số bị trừ nhỏ hơn chữ số trừ thì mượn 1 chục từ cột kế bên (X1 = 1), nên cột đơn vị là 10*X1 + N − O = T; cột trái nhất trả nhớ X5 nên V − X5 = C (với V ≠ 0, C ≠ 0)."
  },
  {
    id: 80,
    chapter: 4,
    set: 2,
    diagram: "p1-csp-ah",
    q: "Bài toán Sudoku 9 × 9 và bài toán gán số 1..8 vào 8 ô A..H (2 ô kề ngang/dọc/chéo chênh nhau ít nhất 2): số ràng buộc AllDiff của Sudoku và bậc lớn nhất trong đồ thị ràng buộc 8 ô A..H lần lượt là:",
    options: [
      "18 ràng buộc AllDiff; bậc lớn nhất bằng 4",
      "27 ràng buộc AllDiff (9 hàng, 9 cột, 9 khối 3×3); bậc lớn nhất bằng 6 (tại hai ô trung tâm C và F)",
      "81 ràng buộc AllDiff; bậc lớn nhất bằng 7",
      "27 ràng buộc AllDiff; bậc lớn nhất bằng 5"
    ],
    answer: 1,
    note: "Sudoku 9 × 9 gồm 9 hàng + 9 cột + 9 khối 3 × 3 = 27 ràng buộc AllDiff. Trong đồ thị ràng buộc 8 ô A..H, hai ô trung tâm C và F đều kề với 6 ô khác nên có bậc lớn nhất bằng 6."
  }
];
