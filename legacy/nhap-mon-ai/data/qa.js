// Bộ 90 Flashcard Hỏi–Đáp & Điền khuyết môn Nhập môn Trí tuệ nhân tạo (CT190 - ĐH Cần Thơ)
window.AI_QA = [
  // ==================== CHƯƠNG 1: TỔNG QUAN AI (10 thẻ: 1..10) ====================
  {
    id: 1,
    chapter: 1,
    type: "qa",
    q: "Trí tuệ nhân tạo (AI — Artificial Intelligence) được định nghĩa như thế nào?",
    a: "Là ngành khoa học máy tính nghiên cứu, thiết kế các hệ thống/chương trình có khả năng thực hiện những công việc đòi hỏi trí tuệ của con người như học hỏi, suy luận, giải quyết vấn đề, hiểu ngôn ngữ tự nhiên và nhận thức môi trường.",
    note: "Theo Russell & Norvig, AI có 4 hướng tiếp cận: Suy nghĩ giống người, Hành động giống người (Turing Test), Suy nghĩ hợp lý (Logic) và Hành động hợp lý (Tác tử thông minh)."
  },
  {
    id: 2,
    chapter: 1,
    type: "qa",
    q: "Trình bày quy trình thực hiện Phép thử Turing (Turing Test, 1950).",
    a: "Một người hỏi (Interrogator) ngồi ở phòng tách biệt, đặt câu hỏi hoàn toàn bằng văn bản qua thiết bị đầu cuối cho hai đối tượng ẩn danh: 1 con người thật và 1 máy tính. Sau cuộc hội thoại, nếu người hỏi không thể phân biệt chính xác đâu là máy, đâu là người thì máy tính được coi là vượt qua phép thử."
  },
  {
    id: 3,
    chapter: 1,
    type: "qa",
    q: "Phép thử Turing có 2 ý nghĩa quan trọng nào đối với ngành Trí tuệ nhân tạo?",
    a: "(1) Đưa ra tiêu chuẩn thực nghiệm khách quan đầu tiên để đánh giá trí thông minh của máy dựa trên hành vi bên ngoài thay vì tranh luận triết học 'máy có biết suy nghĩ không'; (2) Định hình 4 năng lực cốt lõi của AI để vượt qua phép thử: Xử lý ngôn ngữ tự nhiên (NLP), Biểu diễn tri thức, Suy luận tự động và Học máy."
  },
  {
    id: 4,
    chapter: 1,
    type: "blank",
    q: "Điền khuyết: Hai tiêu chuẩn cơ bản để đánh giá một hệ thống AI là khả năng [ ... ] và khả năng [ ... ].",
    a: "giải quyết vấn đề; vượt qua phép thử Turing",
    full: "Hai tiêu chuẩn cơ bản để đánh giá một hệ thống AI là khả năng giải quyết vấn đề và khả năng vượt qua phép thử Turing.",
    note: "Mẹo thi CT190: 'Giải quyết vấn đề' đo hiệu quả tìm lời giải thông minh, còn 'Phép thử Turing' đo mức độ hành xử tự nhiên như con người."
  },
  {
    id: 5,
    chapter: 1,
    type: "blank",
    q: "Điền khuyết: Ứng dụng Google Dịch (Google Translate) là ví dụ điển hình kết hợp giữa hai lĩnh vực của AI là [ ... ] và [ ... ].",
    a: "Học máy (Machine Learning); Xử lý ngôn ngữ tự nhiên (NLP)",
    full: "Ứng dụng Google Dịch (Google Translate) là ví dụ điển hình kết hợp giữa hai lĩnh vực của AI là Học máy (Machine Learning) và Xử lý ngôn ngữ tự nhiên (NLP).",
    note: "Câu hỏi hay xuất hiện ở Chương 1 CT190: Google Dịch hiện đại dùng mạng nơ-ron sâu (Neural Machine Translation), cốt lõi là Học máy + NLP."
  },
  {
    id: 6,
    chapter: 1,
    type: "qa",
    q: "Kể tên các lĩnh vực ứng dụng tiêu biểu của Trí tuệ nhân tạo trong giáo trình CT190.",
    a: "Thị giác máy tính (nhận dạng ảnh, xe tự lái), Xử lý ngôn ngữ tự nhiên (dịch máy, chatbot), Tìm kiếm trong không gian trạng thái & Lập kế hoạch, Chơi trò chơi đối kháng, Hệ chuyên gia, Học máy & Khai phá dữ liệu, và Robot thông minh."
  },
  {
    id: 7,
    chapter: 1,
    type: "qa",
    q: "Theo nội dung ôn tập CT190, lĩnh vực nào hiện nay AI vẫn còn nhiều hạn chế và chưa thể thay thế hoàn toàn con người?",
    a: "Chẩn đoán và điều trị các bệnh hiểm nghèo phức tạp (như chẩn đoán bệnh ung thư) — nơi đòi hỏi độ tin cậy tuyệt đối, dữ liệu y khoa phức tạp, trách nhiệm pháp lý và kinh nghiệm lâm sàng của bác sĩ; ngoài ra còn có sáng tạo nghệ thuật đích thực, cảm xúc và đạo đức xã hội.",
    note: "Bẫy đề thi CT190: AI có thể *hỗ trợ* bác sĩ đọc phim y khoa, nhưng chẩn đoán bệnh ung thư (thay thế hoàn toàn) vẫn được xếp vào nhóm lĩnh vực AI còn nhiều hạn chế."
  },
  {
    id: 8,
    chapter: 1,
    type: "qa",
    q: "Phân biệt Trí tuệ nhân tạo (AI), Robot và Hệ chuyên gia (Expert System).",
    a: "• AI: lĩnh vực khoa học rộng tạo ra phần mềm/hệ thống có hành vi thông minh.\n• Robot: thiết bị cơ điện tử vật lý có cảm biến và cơ cấu chấp hành; robot có thể tích hợp AI hoặc chỉ chạy chương trình cố định (không phải mọi robot đều là AI).\n• Hệ chuyên gia: một nhánh ứng dụng của AI mô phỏng tri thức và lập luận của chuyên gia trong miền hẹp, gồm Cơ sở tri thức (KB) và Động cơ suy diễn."
  },
  {
    id: 9,
    chapter: 1,
    type: "qa",
    q: "Vai trò của Xử lý ngôn ngữ tự nhiên (NLP) trong hệ thống AI là gì?",
    a: "Giúp máy tính hiểu, phân tích, diễn giải và sinh ngôn ngữ tự nhiên của con người (văn bản và giọng nói), thu hẹp khoảng cách giao tiếp người–máy. Ứng dụng tiêu biểu: dịch máy, trợ lý ảo, phân tích cảm xúc, tóm tắt văn bản và hỏi–đáp tự động."
  },
  {
    id: 10,
    chapter: 1,
    type: "qa",
    q: "Vai trò của Học sâu (Deep Learning) trong sự phát triển của AI hiện đại là gì?",
    a: "Sử dụng mạng nơ-ron nhân tạo nhiều tầng ẩn để tự động trích xuất đặc trưng phân cấp trực tiếp từ dữ liệu thô (ảnh, âm thanh, văn bản) mà không cần thiết kế đặc trưng thủ công, tạo bước đột phá về độ chính xác trong Thị giác máy tính, NLP và nhận dạng giọng nói."
  },

  // ==================== CHƯƠNG 2: KGTT & TÌM KIẾM MÙ (18 thẻ: 11..28) ====================
  {
    id: 11,
    chapter: 2,
    type: "blank",
    q: "Điền khuyết: Một bài toán trong Không gian trạng thái (KGTT) được biểu diễn bằng bộ bốn (N, S, GD, Op), trong đó N là [ ... ], S là [ ... ], GD là [ ... ] và Op là [ ... ].",
    a: "tập các trạng thái (tập đỉnh); tập trạng thái bắt đầu; tập trạng thái đích; tập các toán tử (hành động) chuyển trạng thái",
    full: "Một bài toán trong Không gian trạng thái (KGTT) được biểu diễn bằng bộ bốn (N, S, GD, Op), trong đó N là tập các trạng thái (tập đỉnh), S là tập trạng thái bắt đầu, GD là tập trạng thái đích và Op là tập các toán tử (hành động) chuyển trạng thái.",
    note: "Lưu ý S ⊆ N, GD ⊆ N. Một số tài liệu ghi (S, s0, G, Actions) nhưng slide CT190 dùng chuẩn bộ 4 (N, S, GD, Op)."
  },
  {
    id: 12,
    chapter: 2,
    type: "qa",
    q: "Nêu các bước cơ bản để xây dựng cây tìm kiếm từ Không gian trạng thái.",
    a: "(1) Khởi tạo nút gốc của cây bằng trạng thái bắt đầu S và đưa vào danh sách biên (Open/Fringe);\n(2) Nếu Open rỗng thì kết thúc thất bại; ngược lại lấy 1 nút n ra theo chiến lược tìm kiếm;\n(3) Kiểm tra n ∈ GD: nếu đúng thì truy vết đường đi từ gốc đến n và dừng;\n(4) Áp dụng các toán tử hợp lệ trong Op lên n để sinh các nút con, đưa các nút con chưa lặp vào Open và quay lại bước 2."
  },
  {
    id: 13,
    chapter: 2,
    type: "qa",
    q: "Chiến lược tìm kiếm (Search Strategy) là gì và được đánh giá qua 4 tiêu chí nào?",
    a: "Chiến lược tìm kiếm là quy tắc xác định thứ tự chọn nút kế tiếp từ tập biên (Open) để mở rộng. 4 tiêu chí đánh giá: (1) Tính đầy đủ (Completeness — có chắc tìm ra lời giải nếu tồn tại?), (2) Tính tối ưu (Optimality — lời giải có chi phí nhỏ nhất?), (3) Độ phức tạp thời gian (số nút sinh ra) và (4) Độ phức tạp không gian (số nút lưu trong bộ nhớ)."
  },
  {
    id: 14,
    chapter: 2,
    type: "blank",
    q: "Điền khuyết: Tìm kiếm mù (Uninformed / Blind Search) là phương pháp tìm kiếm chỉ sử dụng thông tin có sẵn trong mô tả bài toán, hoàn toàn [ ... ] để ước lượng khoảng cách đến đích.",
    a: "không có tri thức hay hàm đánh giá kinh nghiệm (heuristic)",
    full: "Tìm kiếm mù (Uninformed / Blind Search) là phương pháp tìm kiếm chỉ sử dụng thông tin có sẵn trong mô tả bài toán, hoàn toàn không có tri thức hay hàm đánh giá kinh nghiệm (heuristic) để ước lượng khoảng cách đến đích."
  },
  {
    id: 15,
    chapter: 2,
    type: "qa",
    q: "Kể tên 5 giải thuật tìm kiếm mù cơ bản trong chương trình CT190.",
    a: "(1) Tìm kiếm theo chiều rộng — BFS (Breadth-First Search);\n(2) Tìm kiếm theo chiều sâu — DFS (Depth-First Search);\n(3) Tìm kiếm sâu hạn chế — DLS (Depth-Limited Search);\n(4) Tìm kiếm sâu lặp dần — IDDFS / IDS (Iterative Deepening DFS);\n(5) Tìm kiếm theo chi phí đồng nhất — UCS (Uniform Cost Search)."
  },
  {
    id: 16,
    chapter: 2,
    type: "qa",
    q: "Giải thuật Tìm kiếm theo chiều rộng (BFS) dùng cấu trúc dữ liệu nào? Khi nào BFS đảm bảo tối ưu?",
    a: "BFS dùng hàng đợi FIFO (Queue), mở rộng toàn bộ các nút ở độ sâu d trước khi sang độ sâu d + 1. BFS đầy đủ (khi hệ số nhánh b hữu hạn) và tối ưu về số bước khi chi phí mọi bước bằng nhau (chi phí đồng nhất); nhược điểm là tốn nhiều bộ nhớ O(b^d).",
    diagram: "q8-graph",
    note: "Nếu đồ thị có trọng số cung khác nhau, BFS KHÔNG đảm bảo tổng chi phí nhỏ nhất — khi đó phải dùng UCS."
  },
  {
    id: 17,
    chapter: 2,
    type: "qa",
    q: "Giải thuật Tìm kiếm theo chiều sâu (DFS) dùng cấu trúc dữ liệu nào? Ưu và nhược điểm chính so với BFS?",
    a: "DFS dùng ngăn xếp LIFO (Stack), luôn đi sâu nhất theo một nhánh trước khi quay lui. Ưu điểm: tiết kiệm bộ nhớ đáng kể O(b·m) (tuyến tính theo độ sâu tối đa m). Nhược điểm: không đầy đủ (có thể kẹt vô hạn trong nhánh sâu vô tận hoặc chu trình nếu không kiểm tra lặp) và không đảm bảo tìm lời giải tối ưu (có thể gặp đích sâu trước đích nông)."
  },
  {
    id: 18,
    chapter: 2,
    type: "qa",
    q: "Giải thuật Tìm kiếm theo chi phí đồng nhất (UCS) hoạt động như thế nào? UCS thuộc nhóm tìm kiếm mù hay tìm kiếm có thông tin?",
    a: "UCS thuộc nhóm TÌM KIẾM MÙ (không dùng hàm heuristic h). UCS dùng hàng đợi ưu tiên (Priority Queue) luôn chọn mở rộng nút có tổng chi phí đường đi từ gốc f(n) = g(n) nhỏ nhất — tương tự thuật toán Dijkstra. UCS đầy đủ và tối ưu khi mọi chi phí bước c ≥ ε > 0.",
    diagram: "q9-graph",
    note: "Bẫy thi kinh điển CT190: Dù UCS dùng chi phí g(n), nó KHÔNG có thông tin ước lượng đích h(n) nên chắc chắn là tìm kiếm MÙ, không phải tìm kiếm có thông tin!"
  },
  {
    id: 19,
    chapter: 2,
    type: "qa",
    q: "So sánh nhanh BFS, DFS, DLS, IDDFS và UCS về cấu trúc dữ liệu, tính đầy đủ, tối ưu và bộ nhớ.",
    a: "• BFS: Queue (FIFO) | Đầy đủ: Có | Tối ưu: Có (nếu chi phí bước bằng nhau) | Bộ nhớ: O(b^d).\n• DFS: Stack (LIFO) | Đầy đủ: Không | Tối ưu: Không | Bộ nhớ: O(b·m).\n• DLS: DFS giới hạn độ sâu l | Không đầy đủ nếu d > l | Không tối ưu | Bộ nhớ: O(b·l).\n• IDDFS: Chạy DLS lặp l = 0,1,2... | Đầy đủ & Tối ưu bước như BFS | Bộ nhớ gọn như DFS O(b·d).\n• UCS: Priority Queue theo g(n) | Đầy đủ & Tối ưu chi phí (c > 0) | Bộ nhớ: O(b^(1+⌊C*/ε⌋))."
  },
  {
    id: 20,
    chapter: 2,
    type: "qa",
    q: "Mô hình hóa bài toán Đưa ếch qua ao (6 con ếch, 7 tảng đá): trạng thái đầu, đích và 4 hành động?",
    a: "• Trạng thái biểu diễn bằng chuỗi 7 ký tự (1 = ếch bên trái, 2 = ếch bên phải, 0 = đá trống).\n• Trạng thái đầu (Start): 1110222.\n• Trạng thái đích (Goal): 2220111.\n• 4 hành động (Op): (1) ếch 1 bước sang phải 1 ô (10 → 01); (2) ếch 1 nhảy qua 1 con sang phải (1x0 → 0x1); (3) ếch 2 bước sang trái 1 ô (02 → 20); (4) ếch 2 nhảy qua 1 con sang trái (0x2 → 2x0).",
    note: "Mỗi loài ếch chỉ đi một chiều không đi lùi. Với n = 3 con mỗi bên, lời giải tối ưu gồm n(n+2) = 15 bước."
  },
  {
    id: 21,
    chapter: 2,
    type: "qa",
    q: "Mô hình hóa bài toán 3 nhà truyền giáo & 3 kẻ ăn thịt qua sông: Start, Goal, ràng buộc an toàn và 5 hành động?",
    a: "• Trạng thái (theo slide CT190): bộ 4 số (m1, c1, m2, c2) là số nhà truyền giáo & kẻ ăn thịt ở bờ đi và bờ đến (kèm vị trí thuyền).\n• Start: (3, 3, 0, 0) | Goal: (0, 0, 3, 3).\n• Điều kiện hợp lệ: ở cả hai bờ, hễ m > 0 thì phải có m ≥ c.\n• 5 hành động chở thuyền (tối đa 2 người, ít nhất 1 người): chở 1M, chở 2M, chở 1C, chở 2C, hoặc chở 1M + 1C."
  },
  {
    id: 22,
    chapter: 2,
    type: "qa",
    q: "Mô hình hóa bài toán Nông dân – Sói – Cừu – Bắp cải qua sông: biểu diễn trạng thái và số hành động?",
    a: "• Biểu diễn trạng thái: bộ 4 nhị phân (a, b, c, d) ∈ {0, 1}⁴ tương ứng vị trí (0 = bờ A, 1 = bờ B) của (Nông dân, Sói, Cừu, Bắp cải).\n• Start: (0, 0, 0, 0) | Goal: (1, 1, 1, 1).\n• 8 hành động: 4 hành động từ bờ A → B (Nông dân đi một mình, chở Sói, chở Cừu, chở Bắp cải) và 4 hành động tương ứng từ bờ B → A.\n• Trạng thái cấm: Sói ở cùng Cừu (b = c ≠ a) hoặc Cừu ở cùng Bắp cải (c = d ≠ a) khi không có Nông dân."
  },
  {
    id: 23,
    chapter: 2,
    type: "blank",
    q: "Điền khuyết: Trong bài toán Mê cung lưới kích thước m × n, mỗi trạng thái là một [ ... ], tập hành động gồm tối đa 4 hướng (Lên, Xuống, Trái, Phải), và khoảng cách Manhattan từ (x, y) tới đích (xG, yG) bằng [ ... ].",
    a: "tọa độ (x, y); |x - xG| + |y - yG|",
    full: "Trong bài toán Mê cung lưới kích thước m × n, mỗi trạng thái là một tọa độ (x, y), tập hành động gồm tối đa 4 hướng (Lên, Xuống, Trái, Phải), và khoảng cách Manhattan từ (x, y) tới đích (xG, yG) bằng |x - xG| + |y - yG|.",
    note: "Khoảng cách Manhattan cũng là heuristic chấp nhận được chuẩn của bài toán mê cung khi chỉ được đi 4 hướng (không đi chéo)."
  },
  {
    id: 24,
    chapter: 2,
    type: "qa",
    q: "Bài toán Đong sữa 3 bình 16L – 7L – 3L (ban đầu (16, 0, 0), cần lấy 8L): điểm đặc biệt của hành động và trạng thái đích là gì?",
    a: "• Không có nguồn cấp thêm và không được đổ sữa bỏ ra ngoài — tổng lượng sữa luôn bảo toàn là 16L.\n• Chỉ có đúng 6 hành động rót sữa qua lại giữa các cặp bình: 16→7, 16→3, 7→16, 7→3, 3→16, 3→7.\n• Trạng thái đích: (8, X, X) — bình 16L còn đúng 8L (cụ thể (8, 8, 0) hoặc (8, 5, 3)).",
    note: "Đừng nhầm với bài toán đong nước có vòi bơm & đổ bỏ (có thêm hành động làm đầy / làm rỗng bình)!"
  },
  {
    id: 25,
    chapter: 2,
    type: "qa",
    q: "Bài toán Đong dầu 3 bình 15L – 9L – 4L để lấy đúng 8L dầu: trạng thái đích được biểu diễn như thế nào?",
    a: "Biểu diễn là (8, x, y) hoặc (x, 8, z), vì cả bình 15L lẫn bình 9L đều có dung tích ≥ 8L nên đều có thể chứa lượng dầu mục tiêu 8L (bình 4L không thể chứa 8L).",
    note: "Nếu đề yêu cầu chia từ 15L ban đầu không đổ bỏ, điều kiện kèm theo là x + y = 7 hoặc x + z = 7."
  },
  {
    id: 26,
    chapter: 2,
    type: "blank",
    q: "Điền khuyết: Với bài toán Đong nước 2 bình 9L và 6L để lấy đúng 5L nước, trạng thái đích theo mô hình hóa KGTT được biểu diễn là [ ... ].",
    a: "(5, y) hoặc (x, 5)",
    full: "Với bài toán Đong nước 2 bình 9L và 6L để lấy đúng 5L nước, trạng thái đích theo mô hình hóa KGTT được biểu diễn là (5, y) hoặc (x, 5).",
    note: "Mẹo thi CT190: Về mặt biểu diễn hình thức, đích là (5, y) hoặc (x, 5) vì cả 2 bình đều chứa được 5L. Lưu ý thêm về toán học: vì ƯCLN(9, 6) = 3 không chia hết 5 nên thực tế bài toán 9L–6L lấy 5L vô nghiệm!"
  },
  {
    id: 27,
    chapter: 2,
    type: "qa",
    q: "Bài toán Tháp Hà Nội với 2 đĩa và 3 cọc (A, B, C): không gian trạng thái có bao nhiêu trạng thái và BFS tìm ra lời giải tối ưu gồm mấy bước?",
    a: "• Tổng số trạng thái hợp lệ: 3² = 9 trạng thái (mỗi đĩa độc lập nằm ở 1 trong 3 cọc; khi 2 đĩa cùng cọc thì thứ tự bắt buộc đĩa nhỏ trên đĩa lớn là duy nhất).\n• Số bước tối ưu theo BFS: 2² - 1 = 3 bước (A → B, A → C, B → C để chuyển cả 2 đĩa từ cọc A sang cọc C).",
    note: "Tổng quát cho n đĩa, 3 cọc: có 3^n trạng thái hợp lệ và lời giải tối ưu gồm 2^n - 1 bước."
  },
  {
    id: 28,
    chapter: 2,
    type: "qa",
    q: "Bài toán 8-puzzle (bàn 3 × 3 gồm 8 ô số và 1 ô trống) có tổng cộng bao nhiêu cấu hình trạng thái (hoán vị)?",
    a: "Có 9! = 362.880 cấu hình hoán vị khác nhau. Không gian trạng thái tách làm 2 thành phần liên thông rời nhau (theo tính chẵn/lẻ số cặp nghịch thế), nên từ một trạng thái đầu bất kỳ chỉ có thể đạt tới đúng 9! / 2 = 181.440 trạng thái."
  },

  // ==================== CHƯƠNG 3: TÌM KIẾM HEURISTIC (18 thẻ: 29..46) ====================
  {
    id: 29,
    chapter: 3,
    type: "blank",
    q: "Điền khuyết: Tìm kiếm dựa vào kinh nghiệm (Heuristic / Informed Search) là phương pháp tìm kiếm sử dụng tri thức chuyên biệt của bài toán thông qua [ ... ] để ước lượng độ gần đích và ưu tiên mở rộng các nút triển vọng nhất.",
    a: "hàm đánh giá kinh nghiệm (hàm heuristic h(n))",
    full: "Tìm kiếm dựa vào kinh nghiệm (Heuristic / Informed Search) là phương pháp tìm kiếm sử dụng tri thức chuyên biệt của bài toán thông qua hàm đánh giá kinh nghiệm (hàm heuristic h(n)) để ước lượng độ gần đích và ưu tiên mở rộng các nút triển vọng nhất."
  },
  {
    id: 30,
    chapter: 3,
    type: "qa",
    q: "Nêu 3 đặc điểm cần có của một phép đo (hàm) heuristic h(n) tốt theo giáo trình CT190.",
    a: "(1) Ước lượng tối ưu / sát với chi phí thực tế đến đích (đặc biệt đảm bảo tính chấp nhận được h(n) ≤ h*(n) để A* tối ưu);\n(2) Không tốn kém nhiều thời gian/tài nguyên để tính toán;\n(3) Được xác định riêng theo đặc thù của từng bài toán (tri thức miền)."
  },
  {
    id: 31,
    chapter: 3,
    type: "blank",
    q: "Điền khuyết: Trong giải thuật A*, hàm đánh giá tổng có công thức f(n) = g(n) + h(n), trong đó g(n) là [ ... ] và h(n) là [ ... ].",
    a: "chi phí thực tế từ trạng thái bắt đầu đến nút n; chi phí ước lượng từ nút n đến trạng thái đích",
    full: "Trong giải thuật A*, hàm đánh giá tổng có công thức f(n) = g(n) + h(n), trong đó g(n) là chi phí thực tế từ trạng thái bắt đầu đến nút n và h(n) là chi phí ước lượng từ nút n đến trạng thái đích.",
    note: "Do đó f(n) ước lượng tổng chi phí của đường đi rẻ nhất từ gốc đi qua nút n rồi tới đích."
  },
  {
    id: 32,
    chapter: 3,
    type: "qa",
    q: "Giải thuật Tìm kiếm tốt nhất đầu tiên (Best-First Search) hoạt động theo cơ chế nào?",
    a: "Duy trì danh sách Open (hàng đợi ưu tiên) lưu các nút biên đã sinh nhưng chưa mở rộng, sắp xếp theo hàm đánh giá f(n). Mỗi bước lấy ra nút có f(n) tốt nhất (nhỏ nhất) để mở rộng và thêm các nút con vào Open. Greedy Best-First Search (f = h) và A* (f = g + h) là hai biến thể tiêu biểu của Best-First Search."
  },
  {
    id: 33,
    chapter: 3,
    type: "qa",
    q: "Tìm kiếm Tham lam (Greedy Best-First Search) dùng công thức nào? Vì sao thuật toán này nhanh nhưng không đảm bảo tối ưu?",
    a: "Greedy dùng f(n) = h(n), chỉ chọn nút có ước lượng gần đích nhất và bỏ qua hoàn toàn chi phí đã đi g(n). Nhờ lao thẳng về đích nên thường tìm ra nghiệm nhanh, nhưng KHÔNG đảm bảo tối ưu vì dễ bị 'đánh lừa' đi vào nhánh có h nhỏ ban đầu nhưng các cung về sau mang trọng số rất lớn.",
    diagram: "p1-graph-badgreedy",
    note: "Quan sát đồ thị minh họa: Greedy chọn nhánh có h nhỏ nhất ngay bước đầu và bỏ lỡ đường đi có tổng chi phí thực tế nhỏ hơn nhiều."
  },
  {
    id: 34,
    chapter: 3,
    type: "qa",
    q: "Trình bày nguyên lý giải thuật A* và điều kiện để A* luôn tìm được lời giải tối ưu.",
    a: "A* sử dụng f(n) = g(n) + h(n) và luôn chọn nút có f(n) nhỏ nhất (f_min) trong danh sách Open để mở rộng (dừng khi rút ra nút đích từ Open, KHÔNG dừng vội khi mới sinh ra đích). A* đảm bảo tối ưu khi h(n) chấp nhận được (admissible): 0 ≤ h(n) ≤ h*(n) với mọi nút n (và h(Goal) = 0).",
    diagram: "q15-graph",
    note: "Nhớ kỹ: UCS chính là trường hợp đặc biệt của A* khi h(n) = 0; còn Greedy là trường hợp bỏ g(n)."
  },
  {
    id: 35,
    chapter: 3,
    type: "qa",
    q: "Quy tắc phá hòa (tie-breaking) trong A* khi hai nút A và B trong Open có cùng giá trị f(A) = f(B) là gì?",
    a: "Ưu tiên chọn nút có g lớn hơn — đồng nghĩa với h nhỏ hơn — vì nút đó đã đi sâu hơn và được ước lượng nằm gần đích hơn! (Giúp tiến thẳng tới đích thay vì mở rộng dàn trải nhiều nút ở tầng nông)."
  },
  {
    id: 36,
    chapter: 3,
    type: "qa",
    q: "Trong giải thuật A*, khi mở rộng nút n sinh ra nút con m đã có trong Open hoặc Closed thì xử lý thế nào?",
    a: "Tính chi phí mới g_new(m) = g(n) + c(n, m):\n• Nếu m ∈ Open và g_new(m) < g(m): cập nhật g(m) = g_new(m), f(m) = g_new(m) + h(m) và đổi cha của m thành n.\n• Nếu m ∈ Closed và g_new(m) < g(m): cập nhật g(m), f(m), đổi cha thành n và MỞ LẠI m (đưa m từ Closed trở lại Open) để cập nhật đường ngắn hơn cho các con cháu của m.",
    diagram: "p1-graph-abcdg",
    note: "Trường hợp phải mở lại đỉnh trong Closed xảy ra khi h(n) chấp nhận được nhưng không nhất quán (inconsistent). Nếu chỉ bỏ qua mọi nút trong Closed sẽ dễ đánh mất lời giải tối ưu!"
  },
  {
    id: 37,
    chapter: 3,
    type: "qa",
    q: "Nêu 2 hàm heuristic chuẩn của bài toán 8-puzzle và so sánh độ mạnh giữa chúng (xem hình minh họa).",
    a: "• h1(n): Số ô số nằm sai vị trí so với trạng thái đích (không đếm ô trống).\n• h2(n): Tổng khoảng cách Manhattan (|x - x_đích| + |y - y_đích|) của từng ô số tới vị trí đích.\nTrong hình minh họa p1-8puzzle-h: h1 = 5 và h2 = 9. Cả hai đều chấp nhận được, nhưng h2(n) ≥ h1(n) với mọi trạng thái (h2 trội hơn h1) nên A* dùng h2 mở rộng ít nút hơn.",
    diagram: "p1-8puzzle-h",
    note: "Quy tắc vàng: Giữa hai heuristic cùng chấp nhận được, heuristic có giá trị LỚN HƠN (sát h* hơn) luôn tốt hơn vì cắt tỉa được nhiều nút hơn."
  },
  {
    id: 38,
    chapter: 3,
    type: "qa",
    q: "Lưu ý quan trọng khi tính h1 (số ô sai vị trí) trong bài toán 8-puzzle: có tính ô trống hay không?",
    a: "Theo chuẩn lý thuyết, KHÔNG tính ô trống (chỉ đếm các ô đánh số 1..8) để đảm bảo h1 chấp nhận được (h1 ≤ h*). Lý do: mỗi bước trượt chỉ đưa tối đa 1 ô số về đúng vị trí; nếu đếm thêm ô trống thì 1 bước có thể làm giảm h đi 2, khiến h1 có thể vượt quá số bước thực tế h*.",
    diagram: "q18-puzzle",
    note: "Cảnh báo đề thi CT190: Khi làm trắc nghiệm có hình 8-puzzle, hãy đọc kỹ câu hỏi xem đề quy ước 'không tính ô trống' hay 'kể cả ô trống' rồi mới khoanh!"
  },
  {
    id: 39,
    chapter: 3,
    type: "qa",
    q: "Trình bày cách giải mẫu bài toán 3-puzzle (bàn 2 × 2) bằng giải thuật A*.",
    a: "Mỗi trạng thái gồm 3 ô số (1, 2, 3) và 1 ô trống; mỗi nước trượt có chi phí 1 nên g(n) = độ sâu từ gốc. Tại mỗi nút, tính h(n) (số ô sai vị trí hoặc Manhattan) rồi f(n) = g(n) + h(n). Mỗi bước rút nút có f nhỏ nhất trong Open (phá hòa chọn g lớn / h nhỏ), sinh các trạng thái kề không lặp trạng thái cha, lặp đến khi rút được đích (h = 0).",
    diagram: "p1-3puzzle-a1",
    note: "Đối chiếu từng bước tính g, h, f trên cây tìm kiếm ở sơ đồ minh họa để quen tay khi làm bài tự luận."
  },
  {
    id: 40,
    chapter: 3,
    type: "qa",
    q: "Đề xuất hàm heuristic h(n) phù hợp cho bài toán đong nước 3 bình 3L – 5L – 9L để lấy đúng 7L.",
    a: "Với trạng thái (x, y, z) biểu thị lượng nước trong 3 bình (3L, 5L, 9L), có thể dùng h(x, y, z) = min(|x - 7|, |y - 7|, |z - 7|), hoặc chặt hơn là h(x, y, z) = |z - 7| (vì chỉ bình 9L đủ sức chứa 7L). Khi đạt đích z = 7 thì h = 0; độ chênh lệch càng nhỏ càng gần mục tiêu."
  },
  {
    id: 41,
    chapter: 3,
    type: "blank",
    q: "Điền khuyết: Giải thuật Tìm kiếm Leo đồi (Hill Climbing) sử dụng hàm đánh giá [ ... ], tại mỗi bước chỉ xem xét [ ... ] của nút hiện tại và không lưu danh sách Open để quay lui toàn cục.",
    a: "f(n) = h(n); các trạng thái lân cận (nút con trực tiếp)",
    full: "Giải thuật Tìm kiếm Leo đồi (Hill Climbing) sử dụng hàm đánh giá f(n) = h(n), tại mỗi bước chỉ xem xét các trạng thái lân cận (nút con trực tiếp) của nút hiện tại và không lưu danh sách Open để quay lui toàn cục.",
    note: "Leo đồi rất tiết kiệm bộ nhớ O(1) vì chỉ giữ trạng thái hiện tại, nhưng không đầy đủ và không tối ưu."
  },
  {
    id: 42,
    chapter: 3,
    type: "qa",
    q: "Phân biệt 3 biến thể của giải thuật Leo đồi (Hill Climbing): Đơn giản, Dốc đứng và Ngẫu nhiên.",
    a: "• Leo đồi đơn giản (Simple HC): duyệt lần lượt các nút con và chọn NGAY nút con đầu tiên tốt hơn trạng thái hiện tại.\n• Leo đồi dốc đứng (Steepest-Ascent HC): đánh giá TẤT CẢ các nút con rồi chọn nút con TỐT NHẤT.\n• Leo đồi ngẫu nhiên (Stochastic HC): chọn NGẪU NHIÊN một nút trong tập các nút con tốt hơn trạng thái hiện tại.",
    diagram: "q17-tree",
    note: "Trên cùng một cây, Leo đồi đơn giản phụ thuộc thứ tự duyệt con (trái→phải), còn Dốc đứng luôn chọn nhánh cải thiện h mạnh nhất."
  },
  {
    id: 43,
    chapter: 3,
    type: "blank",
    q: "Điền khuyết: Ba hạn chế kinh điển khiến giải thuật Leo đồi bị mắc kẹt (thất bại) là: (1) [ ... ], (2) [ ... ] và (3) [ ... ].",
    a: "Cực đại/Cực trị cục bộ (Local maximum/optimum); Cao nguyên (Plateau); Chỏm / Sống núi (Ridge)",
    full: "Ba hạn chế kinh điển khiến giải thuật Leo đồi bị mắc kẹt (thất bại) là: (1) Cực đại/Cực trị cục bộ (Local maximum/optimum), (2) Cao nguyên (Plateau) và (3) Chỏm / Sống núi (Ridge)."
  },
  {
    id: 44,
    chapter: 3,
    type: "qa",
    q: "Giải thích bản chất 3 điểm mắc kẹt của Leo đồi và nêu các hướng khắc phục.",
    a: "• Cực trị cục bộ: trạng thái tốt hơn mọi lân cận nhưng chưa phải đích toàn cục → dừng sớm.\n• Cao nguyên: vùng phẳng mà mọi lân cận có giá trị h bằng nhau → không biết hướng tiến.\n• Sống núi (Chỏm): dãy cực trị cục bộ tạo dốc hẹp, bước đi đơn lẻ không leo thẳng lên đỉnh được.\n• Cách khắc phục: Khởi động lại ngẫu nhiên (Random-Restart HC), cho phép đi ngang có giới hạn bước, Tôi thép mô phỏng (Simulated Annealing) hoặc Local Beam Search."
  },
  {
    id: 45,
    chapter: 3,
    type: "qa",
    q: "So sánh hành vi của Best-First Search và Leo đồi (Hill Climbing) trên cây tìm kiếm A..P.",
    a: "• Best-First Search lưu tất cả nút biên chưa mở rộng vào Open: khi nhánh đang đi không còn tốt, thuật toán quay lại lấy nút tốt hơn ở nhánh khác nên vẫn tìm ra đích trên cây hữu hạn.\n• Leo đồi chỉ nhìn các con trực tiếp của nút hiện tại (không quay lui): nếu bước vào nhánh mà các con đều xấu hơn nút hiện tại (cực trị cục bộ), thuật toán lập tức dừng và thất bại.",
    diagram: "p1-tree-ap"
  },
  {
    id: 46,
    chapter: 3,
    type: "qa",
    q: "Giải bài toán 4 quân hậu bằng Leo đồi: mỗi trạng thái có bao nhiêu trạng thái con và hàm heuristic h được định nghĩa ra sao?",
    a: "• Biểu diễn: đặt 4 quân hậu trên 4 cột (mỗi cột đúng 1 quân). Mỗi quân hậu có thể di chuyển tới 3 hàng còn lại trên cùng cột ⇒ mỗi trạng thái có đúng 4 × 3 = 12 trạng thái lân cận (trạng thái con).\n• Hàm heuristic h(s) = số cặp quân hậu đang khống chế (ăn) nhau theo hàng ngang hoặc đường chéo (tối thiểu h = 0 là đích).",
    diagram: "p1-4queens-h4",
    note: "Trong dạng tổng quát n quân hậu, mỗi trạng thái có n(n - 1) trạng thái lân cận."
  },

  // ==================== CHƯƠNG 4: BÀI TOÁN THỎA MÃN RÀNG BUỘC CSP (14 thẻ: 47..60) ====================
  {
    id: 47,
    chapter: 4,
    type: "blank",
    q: "Điền khuyết: Bài toán Thỏa mãn ràng buộc (CSP — Constraint Satisfaction Problem) sử dụng biểu diễn có cấu trúc gồm 3 thành phần (X, D, C), trong đó X là [ ... ], D là [ ... ] và C là [ ... ].",
    a: "tập các biến; tập miền giá trị của từng biến; tập các ràng buộc",
    full: "Bài toán Thỏa mãn ràng buộc (CSP — Constraint Satisfaction Problem) sử dụng biểu diễn có cấu trúc gồm 3 thành phần (X, D, C), trong đó X là tập các biến, D là tập miền giá trị của từng biến và C là tập các ràng buộc."
  },
  {
    id: 48,
    chapter: 4,
    type: "qa",
    q: "Vì sao nhiều bài toán tổ hợp giải bằng CSP lại nhanh hơn rất nhiều so với tìm kiếm Không gian trạng thái (KGTT) thông thường?",
    a: "Tìm kiếm KGTT xem trạng thái là 'hộp đen' nguyên tử, chỉ kiểm tra đích khi đã đi đến nút lá. CSP dùng biểu diễn có cấu trúc (phân rã thành biến, miền, ràng buộc tường minh), cho phép bộ giải kiểm tra cục bộ và cắt bỏ ngay toàn bộ cây con vi phạm ràng buộc từ rất sớm, kết hợp lan truyền ràng buộc (Forward Checking / AC-3)."
  },
  {
    id: 49,
    chapter: 4,
    type: "qa",
    q: "Đồ thị ràng buộc (Constraint Graph) trong CSP được xây dựng như thế nào?",
    a: "Là đồ thị vô hướng biểu diễn các ràng buộc hai ngôi (binary constraints), trong đó: mỗi ĐỈNH (nút) tương ứng với một biến trong X, và mỗi CẠNH nối hai đỉnh biểu thị tồn tại ràng buộc trực tiếp giữa hai biến đó."
  },
  {
    id: 50,
    chapter: 4,
    type: "qa",
    q: "So sánh thuật toán Sinh và Kiểm tra (Generate And Test) với Quay lui (Backtracking) trong CSP.",
    a: "• Generate And Test: gán giá trị đầy đủ cho TẤT CẢ các biến trước rồi mới kiểm tra ràng buộc (chi phí khổng lồ |D|^n, phát hiện vi phạm quá muộn).\n• Backtracking: gán lần lượt từng biến một từ MIỀN GIÁ TRỊ HỢP LỆ của nó, kiểm tra ràng buộc ngay lập tức sau mỗi phép gán; nếu vi phạm hoặc một biến hết giá trị hợp lệ thì QUAY LUI ngay về biến trước để thử giá trị khác.",
    note: "Từ khóa ăn điểm tự luận CT190: 'miền giá trị hợp lệ', 'kiểm tra ngay khi gán từng biến' và 'cơ chế quay lui cắt nhánh sớm'."
  },
  {
    id: 51,
    chapter: 4,
    type: "blank",
    q: "Điền khuyết: Chiến lược MRV (Minimum Remaining Values — còn gọi là heuristic biến bị ràng buộc nhất) luôn ưu tiên chọn biến chưa gán có [ ... ] để gán giá trị tiếp theo.",
    a: "ít giá trị hợp lệ còn lại nhất trong miền",
    full: "Chiến lược MRV (Minimum Remaining Values — còn gọi là heuristic biến bị ràng buộc nhất) luôn ưu tiên chọn biến chưa gán có ít giá trị hợp lệ còn lại nhất trong miền để gán giá trị tiếp theo.",
    diagram: "q20-map",
    note: "Nguyên tắc Fail-First: gặp bế tắc càng sớm (miền còn 0 giá trị) thì quay lui càng nhanh, tránh tốn công mở rộng nhánh vô vọng."
  },
  {
    id: 52,
    chapter: 4,
    type: "qa",
    q: "Trình bày cách mô hình hóa bài toán Tô màu bản đồ 9 khu vực thành bài toán CSP (X, D, C).",
    a: "• X: 9 biến tương ứng với 9 khu vực (vùng) trên bản đồ.\n• D: tập màu được phép tô cho mỗi vùng (ví dụ {Đỏ, Xanh, Vàng}).\n• C: mọi cặp khu vực kề nhau (có chung đường biên giới) phải khác màu nhau (Vi ≠ Vj).\nGiải nhanh bằng Backtracking kết hợp chọn biến có bậc cao nhất (Degree) ở bước đầu và MRV cho các bước tiếp theo.",
    diagram: "q19-map"
  },
  {
    id: 53,
    chapter: 4,
    type: "qa",
    q: "Mô hình hóa bài toán 4 quân hậu dưới dạng CSP (X, D, C) và cho biết hình dạng đồ thị ràng buộc.",
    a: "• Biến: X = {H1, H2, H3, H4} (Hi là chỉ số hàng của quân hậu đặt trên cột i).\n• Miền: D = {1, 2, 3, 4} cho mỗi biến.\n• Ràng buộc C (với mọi i ≠ j): khác hàng (Hi ≠ Hj) và khác đường chéo (|Hi - Hj| ≠ |i - j|).\n• Đồ thị ràng buộc: đồ thị đầy đủ K4 (4 đỉnh, 6 cạnh) vì mọi cặp quân hậu đều ràng buộc nhau.",
    diagram: "p1-csp-4q"
  },
  {
    id: 54,
    chapter: 4,
    type: "qa",
    q: "Khi giải bài toán 4 quân hậu bằng cây quay lui (Backtracking) theo thứ tự H1 → H4, nghiệm hợp lệ đầu tiên tìm được là gì?",
    a: "Nghiệm đầu tiên là (H1 = 2, H2 = 4, H3 = 1, H4 = 3).\nQuá trình quay lui: thử H1 = 1 → H2 = 3 (bế tắc ở H3) → quay lui thử H2 = 4 → H3 = 2 (bế tắc ở H4) → quay lui về H1, đổi sang H1 = 2 → H2 = 4 → H3 = 1 → H4 = 3 (thỏa mãn toàn bộ).",
    note: "Bài toán 4 quân hậu có đúng 2 nghiệm đối xứng nhau: (2, 4, 1, 3) và (3, 1, 4, 2)."
  },
  {
    id: 55,
    chapter: 4,
    type: "qa",
    q: "Mô hình CSP và nghiệm duy nhất của bài toán số học mật mã SEND + MORE = MONEY là gì?",
    a: "• Biến: 8 chữ cái {S, E, N, D, M, O, R, Y} đôi một khác nhau (AllDiff) và 4 biến nhớ C1, C2, C3, C4 ∈ {0, 1}.\n• Miền: {0..9}, riêng chữ cái đầu S, M ∈ {1..9} (và M = C4 = 1).\n• Ràng buộc cột: D + E = Y + 10·C1; N + R + C1 = E + 10·C2; E + O + C2 = N + 10·C3; S + M + C3 = O + 10·C4; C4 = M.\n• Nghiệm duy nhất: 9567 + 1085 = 10652 (S=9, E=5, N=6, D=7, M=1, O=0, R=8, Y=2).",
    diagram: "q23-send"
  },
  {
    id: 56,
    chapter: 4,
    type: "qa",
    q: "Trình bày mô hình CSP (biến, miền, biến nhớ và hệ ràng buộc cột) cho bài toán MATH + MYTH = HARD.",
    a: "• Biến: 7 chữ cái {M, A, T, H, Y, R, D} (AllDiff), miền {0..9} với M, H ∈ {1..9}; kèm 3 biến nhớ C1, C2, C3 ∈ {0, 1} (tổng vẫn có 4 chữ số nên không có C4).\n• Ràng buộc cột (phải → trái):\n  (1) H + H = D + 10·C1;\n  (2) T + T + C1 = R + 10·C2;\n  (3) A + Y + C2 = A + 10·C3 ⇒ Y + C2 = 10·C3;\n  (4) M + M + C3 = H (với H ≤ 9).",
    diagram: "p1-crypto-math",
    note: "Từ (3) suy ngay chỉ có 2 khả năng: (C3=0, C2=0, Y=0) hoặc (C3=1, C2=1, Y=9). Ví dụ 1 nghiệm hợp lệ: 2165 + 2965 = 5130."
  },
  {
    id: 57,
    chapter: 4,
    type: "qa",
    q: "Điểm đặc biệt của biến nhớ và nghiệm duy nhất trong bài toán FORTY + TEN + TEN = SIXTY là gì?",
    a: "• Vì cộng 3 số hạng cùng lúc nên các biến nhớ có thể nhận giá trị trong {0, 1, 2} (cụ thể C1, C2, C3 ∈ {0, 1, 2}, còn C4 ∈ {0, 1}).\n• Từ cột cuối Y + N + N = Y + 10·C1 ⇒ 2N = 10·C1; kết hợp cột chục T + 2E + C1 = T + 10·C2 buộc C1 = 0, N = 0, E = 5, C2 = 1.\n• Nghiệm duy nhất: 29786 + 850 + 850 = 31486 (F=2, O=9, R=7, T=8, Y=6, E=5, N=0, S=3, I=1, X=4).",
    diagram: "p1-crypto-forty",
    note: "Đề thi CT190 hay kiểm tra xem sinh viên có nhớ miền biến nhớ C1 ∈ {0, 1, 2} khi cộng 3 số hay ghi nhầm {0, 1}!"
  },
  {
    id: 58,
    chapter: 4,
    type: "qa",
    q: "Cách mô hình hóa phép trừ VIOLIN - CELLO = CORNET dưới dạng CSP với các biến mượn?",
    a: "• Biến chữ: {V, I, O, L, N, C, E, R, T} (9 chữ cái AllDiff, miền {0..9}, riêng V, C ∈ {1..9}).\n• Đặt 5 biến mượn X1, X2, X3, X4, X5 ∈ {0, 1} từ cột hàng đơn vị sang trái:\n  (1) N + 10·X1 - O = T;\n  (2) I + 10·X2 - L - X1 = E;\n  (3) L + 10·X3 - L - X2 = N;\n  (4) O + 10·X4 - E - X3 = R;\n  (5) I + 10·X5 - C - X4 = O;\n  (6) V - X5 = C.",
    diagram: "p1-crypto-violin",
    note: "Mẹo kiểm tra nhanh: phép trừ VIOLIN - CELLO = CORNET tương đương hoàn toàn với phép cộng CELLO + CORNET = VIOLIN (các biến mượn X1..X5 chính là biến nhớ của phép cộng)."
  },
  {
    id: 59,
    chapter: 4,
    type: "blank",
    q: "Điền khuyết: Mô hình CSP của bài toán Sudoku 9 × 9 gồm [ ... ] biến, mỗi ô trống có miền giá trị [ ... ] và gồm [ ... ] ràng buộc toàn khác nhau (AllDiff).",
    a: "81; {1, 2, 3, 4, 5, 6, 7, 8, 9}; 27",
    full: "Mô hình CSP của bài toán Sudoku 9 × 9 gồm 81 biến, mỗi ô trống có miền giá trị {1, 2, 3, 4, 5, 6, 7, 8, 9} và gồm 27 ràng buộc toàn khác nhau (AllDiff).",
    note: "27 ràng buộc AllDiff gồm: 9 hàng + 9 cột + 9 khối vuông 3 × 3."
  },
  {
    id: 60,
    chapter: 4,
    type: "qa",
    q: "Bài toán gán 8 số {1..8} vào 8 ô A..H sao cho hai ô kề nhau chênh lệch ít nhất 2 đơn vị: cần lưu ý bẫy gì giữa đề bài và slide CT190?",
    a: "• Mô hình CSP: X = {A..H}, D = {1..8}, AllDiff(A..H), và với mọi cặp ô kề nhau (u, v) phải có |u - v| ≥ 2 (không được là 2 số liên tiếp).\n• Lưu ý bẫy slide CT190: một số bản slide viết nhầm ký hiệu thành |u - v| > 2; nhưng theo đúng nghĩa tiếng Việt 'ít nhất 2' (và để bài toán có nghiệm) ràng buộc chuẩn phải là |u - v| ≥ 2.",
    diagram: "p1-csp-ah",
    note: "Mẹo giải cực nhanh: 2 ô trung tâm kề tới 6 ô khác nên chỉ có thể nhận giá trị 1 và 8 (vì 1 chỉ xung đột với 2, còn 8 chỉ xung đột với 7); hai ô ở 2 đầu đối diện buộc phải nhận 7 và 2!"
  },

  // ==================== CHƯƠNG 5: TÌM KIẾM ĐỐI KHÁNG (12 thẻ: 61..72) ====================
  {
    id: 61,
    chapter: 5,
    type: "blank",
    q: "Điền khuyết: Tìm kiếm đối kháng (Adversarial Search) áp dụng cho các trò chơi [ ... ] như cờ vua, cờ ca rô, trong đó lợi ích của người chơi này chính là thiệt hại của đối thủ.",
    a: "2 người chơi, tổng bằng 0 (zero-sum), luân phiên, thông tin hoàn hảo",
    full: "Tìm kiếm đối kháng (Adversarial Search) áp dụng cho các trò chơi 2 người chơi, tổng bằng 0 (zero-sum), luân phiên, thông tin hoàn hảo như cờ vua, cờ ca rô, trong đó lợi ích của người chơi này chính là thiệt hại của đối thủ."
  },
  {
    id: 62,
    chapter: 5,
    type: "qa",
    q: "Trình bày nguyên lý hoạt động của giải thuật Minimax trên cây trò chơi.",
    a: "Giả định cả hai người chơi đều đánh tối ưu. Duyệt sâu đến các nút lá để lấy giá trị lượng giá (utility), sau đó truyền ngược từ dưới lên trên: tại nút tầng MAX chọn giá trị LỚN NHẤT (max) trong các nút con; tại nút tầng MIN chọn giá trị NHỎ NHẤT (min) trong các nút con. Gốc MAX chọn nhánh dẫn tới giá trị lớn nhất.",
    diagram: "q25-minimax"
  },
  {
    id: 63,
    chapter: 5,
    type: "blank",
    q: "Điền khuyết: Trong cắt tỉa Alpha-Beta, α là [ ... ] (khởi tạo bằng [ ... ]) và β là [ ... ] (khởi tạo bằng [ ... ]).",
    a: "giá trị tốt nhất (cận dưới lớn nhất) mà MAX đã đảm bảo được; -∞; giá trị tốt nhất (cận trên nhỏ nhất) mà MIN đã đảm bảo được; +∞",
    full: "Trong cắt tỉa Alpha-Beta, α là giá trị tốt nhất (cận dưới lớn nhất) mà MAX đã đảm bảo được (khởi tạo bằng -∞) và β là giá trị tốt nhất (cận trên nhỏ nhất) mà MIN đã đảm bảo được (khởi tạo bằng +∞)."
  },
  {
    id: 64,
    chapter: 5,
    type: "qa",
    q: "Nêu quy tắc cập nhật (α, β) và điều kiện cắt tỉa chung trong giải thuật Alpha-Beta.",
    a: "• Tại nút MAX: cập nhật α = max(α, v) (tăng dần cận dưới).\n• Tại nút MIN: cập nhật β = min(β, v) (giảm dần cận trên).\n• Điều kiện cắt tỉa chung: bất cứ khi nào α ≥ β (tương đương β ≤ α), lập tức DỪNG và cắt bỏ toàn bộ các nhánh con chưa xét còn lại của nút hiện tại.",
    note: "Nhớ khẩu quyết: MAX cập nhật α (tăng), MIN cập nhật β (giảm), hễ α ≥ β thì CẮT NGAY!"
  },
  {
    id: 65,
    chapter: 5,
    type: "qa",
    q: "Phân biệt Nhát cắt Alpha (α-cutoff) và Nhát cắt Beta (β-cutoff) trong giải thuật Alpha-Beta.",
    a: "• Nhát cắt Alpha (α-cutoff): xảy ra tại nút MIN khi giá trị β (hoặc v) giảm xuống thỏa β ≤ α — vì tổ tiên MAX đã có lựa chọn ≥ α nên sẽ không bao giờ chọn đi vào nút MIN này.\n• Nhát cắt Beta (β-cutoff): xảy ra tại nút MAX khi giá trị α (hoặc v) tăng lên thỏa α ≥ β — vì tổ tiên MIN đã có lựa chọn ≤ β nên sẽ không bao giờ chọn đi vào nút MAX này.",
    note: "Bẫy rất hay nhầm: Nhát cắt ALPHA xảy ra tại nút MIN (so với α của cha MAX), còn nhát cắt BETA xảy ra tại nút MAX (so với β của cha MIN)!"
  },
  {
    id: 66,
    chapter: 5,
    type: "qa",
    q: "Làm sao phân biệt một nhát cắt Alpha-Beta ĐÚNG (1) và nhát cắt SAI (2) trên cây trò chơi?",
    a: "• Nhát cắt đúng (1): tại nút đang xét, giá trị đã cập nhật thỏa mãn α ≥ β so với cận truyền xuống từ tổ tiên khác loại (MAX↔MIN), đảm bảo các nhánh bị cắt không thể nào thay đổi quyết định ở nút tổ tiên.\n• Nhát cắt sai (2): xảy ra khi cắt lúc α < β, so sánh nhầm hai nút cùng tầng/cùng loại, hoặc quên cập nhật đúng α/β khi quay lui lên tầng cha.",
    diagram: "q26-ab-cuts",
    note: "Mẹo kiểm tra lại nhát cắt: thử tưởng tượng nhánh bị cắt trả về giá trị cực đoan (+∞ hoặc -∞); nếu giá trị tại gốc KHÔNG THỂ thay đổi thì nhát cắt đó đúng!"
  },
  {
    id: 67,
    chapter: 5,
    type: "qa",
    q: "Khi áp dụng cắt tỉa Alpha-Beta với thứ tự duyệt từ PHẢI qua TRÁI (R → L) cần lưu ý gì?",
    a: "Ở mỗi nút, mở rộng các nút con theo thứ tự từ phải sang trái rồi cập nhật α (nút MAX) hoặc β (nút MIN) như bình thường. Khi thỏa α ≥ β, các nhánh bị cắt tỉa sẽ nằm ở phía BÊN TRÁI (các nhánh chưa duyệt). Lưu ý: giá trị tối ưu cuối cùng tại gốc vẫn giống hệt khi duyệt trái → phải!",
    diagram: "q27-ab-rl",
    note: "Đề thi CT190 hay gài bẫy yêu cầu duyệt 'từ phải sang trái' — đọc thật kỹ đề trước khi vẽ cắt tỉa!"
  },
  {
    id: 68,
    chapter: 5,
    type: "qa",
    q: "Quy trình duyệt cây Alpha-Beta theo thứ tự chuẩn từ TRÁI qua PHẢI (L → R) diễn ra như thế nào?",
    a: "Duyệt DFS các nút con lần lượt từ trái sang phải; truyền cặp cận (α, β) từ nút cha xuống nút con, nhận giá trị con trả về để cập nhật α (tại MAX) hoặc β (tại MIN). Ngay khi α ≥ β thì dừng vòng lặp và cắt bỏ tất cả các nút con còn lại ở phía BÊN PHẢI của nút đó.",
    diagram: "q28-ab-lr"
  },
  {
    id: 69,
    chapter: 5,
    type: "qa",
    q: "So sánh kết quả và hiệu năng giữa Minimax thuần và cắt tỉa Alpha-Beta (chú ý từ khóa bẫy đề thi!).",
    a: "• Về kết quả tối ưu: Minimax và Alpha-Beta LUÔN trả về cùng một giá trị gốc và cùng nước đi tối ưu.\n• Về số nút phải duyệt: Alpha-Beta CÓ THỂ xét ít nút hơn rất nhiều so với Minimax, nhưng KHÔNG CHẮC CHẮN lúc nào cũng ít hơn (trong thứ tự nhánh xấu nhất, Alpha-Beta vẫn phải duyệt hết toàn bộ nút như Minimax).",
    note: "Bẫy trắc nghiệm CT190: Tránh chọn câu khẳng định 'Alpha-Beta CHẮC CHẮN xét ít nút hơn Minimax' — đáp án chính xác là 'CÓ THỂ xét ít nút hơn'!"
  },
  {
    id: 70,
    chapter: 5,
    type: "qa",
    q: "Thứ tự duyệt các nhánh con ảnh hưởng như thế nào đến hiệu quả cắt tỉa Alpha-Beta?",
    a: "Ảnh hưởng cực kỳ lớn! Cắt tỉa đạt hiệu quả tối đa khi các nước đi TỐT NHẤT được xét đầu tiên (nhánh có giá trị lớn nhất xét trước ở nút MAX, nhỏ nhất xét trước ở nút MIN) giúp khóa chặt α, β sớm. Ngược lại, nếu nước đi tệ nhất bị xét trước thì hầu như không tạo được nhát cắt nào."
  },
  {
    id: 71,
    chapter: 5,
    type: "qa",
    q: "So sánh độ phức tạp thời gian của Minimax và Alpha-Beta (hệ số phân nhánh b, độ sâu m).",
    a: "• Minimax thuần: luôn là O(b^m).\n• Alpha-Beta trường hợp xấu nhất (thứ tự nhánh tệ nhất): vẫn là O(b^m).\n• Alpha-Beta trường hợp tốt nhất (thứ tự nhánh tối ưu): giảm xuống còn O(b^(m/2)) — nghĩa là với cùng thời gian tính toán, Alpha-Beta có thể nhìn sâu GẤP ĐÔI so với Minimax!"
  },
  {
    id: 72,
    chapter: 5,
    type: "qa",
    q: "Minimax và Alpha-Beta được ứng dụng như thế nào trong trò chơi Cờ ca rô 2 người chơi?",
    a: "Mỗi trạng thái bàn cờ là một nút trên cây trò chơi: máy (ví dụ quân X) là MAX muốn tối đa hóa điểm (thắng +1, hòa 0, thua -1), đối thủ (quân O) là MIN muốn tối thiểu hóa điểm. Với bàn cờ ca rô lớn (Gomoku), không thể duyệt tới hết ván nên kết hợp giới hạn độ sâu cắt (depth cutoff) với hàm lượng giá heuristic Eval(s) (dựa trên số chuỗi 2, 3, 4 quân liên tiếp không bị chặn)."
  },

  // ==================== CHƯƠNG 6: LOGIC, BIỂU DIỄN TRI THỨC & MÁY HỌC (18 thẻ: 73..90) ====================
  {
    id: 73,
    chapter: 6,
    type: "blank",
    q: "Điền khuyết: Hai dạng chuẩn cơ bản của công thức logic mệnh đề là [ ... ] và [ ... ].",
    a: "Dạng chuẩn hội (CNF — Conjunctive Normal Form); Dạng chuẩn tuyển (DNF — Disjunctive Normal Form)",
    full: "Hai dạng chuẩn cơ bản của công thức logic mệnh đề là Dạng chuẩn hội (CNF — Conjunctive Normal Form) và Dạng chuẩn tuyển (DNF — Disjunctive Normal Form)."
  },
  {
    id: 74,
    chapter: 6,
    type: "qa",
    q: "Định nghĩa Dạng chuẩn hội (CNF) và Dạng chuẩn tuyển (DNF) trong logic mệnh đề.",
    a: "• CNF (Dạng chuẩn hội): là phép HỘI (∧) của một hoặc nhiều mệnh đề tuyển (∨) gồm các literal (biến mệnh đề hoặc phủ định của biến). Ví dụ: (P ∨ ¬Q) ∧ (¬P ∨ R).\n• DNF (Dạng chuẩn tuyển): là phép TUYỂN (∨) của một hoặc nhiều mệnh đề hội (∧) gồm các literal. Ví dụ: (P ∧ ¬Q) ∨ (¬P ∧ R).",
    note: "Mẹo nhớ không nhầm: CNF (Conjunctive = Hội ở ngoài, tuyển ở trong); DNF (Disjunctive = Tuyển ở ngoài, hội ở trong)."
  },
  {
    id: 75,
    chapter: 6,
    type: "qa",
    q: "Mọi công thức logic mệnh đề có chuyển sang CNF/DNF và chuyển đổi qua lại giữa CNF ↔ DNF được không?",
    a: "CÓ! Mọi công thức logic mệnh đề đều có dạng CNF và DNF tương đương logic, và hoàn toàn có thể chuyển đổi qua lại giữa CNF ↔ DNF bằng luật phân phối (∨ qua ∧ hoặc ∧ qua ∨) kết hợp các luật tương đương logic. Tuy nhiên, kích thước công thức sau chuyển đổi có thể tăng theo hàm mũ trong trường hợp xấu nhất."
  },
  {
    id: 76,
    chapter: 6,
    type: "qa",
    q: "Nêu 5 bước chuẩn để chuyển một công thức logic mệnh đề bất kỳ sang Dạng chuẩn hội (CNF).",
    a: "(1) Khử phép tương đương (↔): (P ↔ Q) ≡ (P → Q) ∧ (Q → P);\n(2) Khử phép kéo theo (→): (P → Q) ≡ ¬P ∨ Q;\n(3) Đẩy dấu phủ định (¬) sát vào biến bằng luật De Morgan: ¬(P ∧ Q) ≡ ¬P ∨ ¬Q, ¬(P ∨ Q) ≡ ¬P ∧ ¬Q và khử phủ định kép ¬¬P ≡ P;\n(4) Áp dụng luật phân phối đẩy (∨) vào trong (∧): P ∨ (Q ∧ R) ≡ (P ∨ Q) ∧ (P ∨ R);\n(5) Rút gọn bằng luật đồng nhất, lũy đẳng, hấp thụ và bỏ mệnh đề hằng đúng (P ∨ ¬P)."
  },
  {
    id: 77,
    chapter: 6,
    type: "qa",
    q: "Chuyển công thức ¬(Q ∨ R) ∧ ¬((P ∧ Q) ∨ R) sang Dạng chuẩn hội (CNF) tối giản.",
    a: "Kết quả CNF: ¬Q ∧ ¬R.\nCác bước biến đổi:\n• De Morgan: ¬(Q ∨ R) ≡ ¬Q ∧ ¬R.\n• De Morgan: ¬((P ∧ Q) ∨ R) ≡ ¬(P ∧ Q) ∧ ¬R ≡ (¬P ∨ ¬Q) ∧ ¬R.\n• Ghép lại & lũy đẳng (¬R ∧ ¬R ≡ ¬R): ¬Q ∧ (¬P ∨ ¬Q) ∧ ¬R.\n• Luật hấp thụ (¬Q ∧ (¬P ∨ ¬Q) ≡ ¬Q): ¬Q ∧ ¬R.",
    note: "Đừng quên luật hấp thụ A ∧ (A ∨ B) ≡ A để rút gọn sạch biểu thức!"
  },
  {
    id: 78,
    chapter: 6,
    type: "qa",
    q: "Chuyển công thức ((¬P → R) → T) ∧ (S → R) sang Dạng chuẩn hội (CNF).",
    a: "Kết quả CNF: (¬P ∨ T) ∧ (¬R ∨ T) ∧ (¬S ∨ R).\nCác bước biến đổi:\n• Khử (→) trong ngoặc: ¬P → R ≡ ¬¬P ∨ R ≡ P ∨ R.\n• Khử (→) tiếp: (P ∨ R) → T ≡ ¬(P ∨ R) ∨ T.\n• De Morgan: (¬P ∧ ¬R) ∨ T.\n• Phân phối (∨) qua (∧): (¬P ∨ T) ∧ (¬R ∨ T).\n• Vế phải: S → R ≡ ¬S ∨ R ⇒ Kết hợp: (¬P ∨ T) ∧ (¬R ∨ T) ∧ (¬S ∨ R)."
  },
  {
    id: 79,
    chapter: 6,
    type: "blank",
    q: "Điền khuyết: Nguyên lý Hợp giải (Resolution) trong suy diễn logic mệnh đề hoạt động trên các mệnh đề dạng chuẩn hội (CNF) và dựa trên phương pháp [ ... ].",
    a: "chứng minh phản chứng (Refutation / Proof by Contradiction)",
    full: "Nguyên lý Hợp giải (Resolution) trong suy diễn logic mệnh đề hoạt động trên các mệnh đề dạng chuẩn hội (CNF) và dựa trên phương pháp chứng minh phản chứng (Refutation / Proof by Contradiction)."
  },
  {
    id: 80,
    chapter: 6,
    type: "qa",
    q: "Trình bày các bước chứng minh KB ⊨ α bằng phương pháp Hợp giải (Resolution).",
    a: "(1) Chuyển toàn bộ câu trong cơ sở tri thức KB sang dạng tập mệnh đề CNF;\n(2) Lấy PHỦ ĐỊNH của kết luận cần chứng minh (¬α), chuyển sang CNF rồi thêm vào tập mệnh đề;\n(3) Liên tục chọn hai mệnh đề chứa cặp literal đối ngẫu (L và ¬L) để hợp giải: từ (A ∨ L) và (B ∨ ¬L) sinh mệnh đề mới (A ∨ B);\n(4) Nếu dẫn xuất được MỆNH ĐỀ RỖNG □ (tức mâu thuẫn) thì kết luận KB ⊨ α đúng; nếu không sinh thêm được mệnh đề mới nào mà chưa ra □ thì không chứng minh được α.",
    note: "Lưu ý chỉ được khử MỘT cặp literal đối ngẫu mỗi lần hợp giải! Nếu khử 2 cặp cùng lúc sẽ sai logic (ví dụ từ P∨Q và ¬P∨¬Q không suy ra □ mà ra Q∨¬Q ≡ True)."
  },
  {
    id: 81,
    chapter: 6,
    type: "qa",
    q: "Kể tên 4 mô hình biểu diễn tri thức cơ bản trong môn Nhập môn AI (CT190).",
    a: "(1) Hệ luật sinh (Production Rules / Rule-based);\n(2) Mô hình logic (Logic mệnh đề, Logic vị từ bậc nhất);\n(3) Mô hình mạng (Mạng ngữ nghĩa, Mạng Bayes...);\n(4) Mô hình cấu trúc (Khung — Frame, Kịch bản — Script)."
  },
  {
    id: 82,
    chapter: 6,
    type: "qa",
    q: "Khung (Frame) trong biểu diễn tri thức là gì và thuộc mô hình biểu diễn tri thức nào?",
    a: "Frame thuộc MÔ HÌNH CẤU TRÚC. Đây là cấu trúc dữ liệu (do Marvin Minsky đề xuất) gói gọn mọi tri thức về một đối tượng hoặc tình huống cụ thể thông qua danh sách các thuộc tính/khe (slot) và giá trị (value/facet), có cơ chế kế thừa — tương tự khái niệm lớp/đối tượng trong lập trình hướng đối tượng của AI và hệ chuyên gia."
  },
  {
    id: 83,
    chapter: 6,
    type: "qa",
    q: "Phân biệt Mạng ngữ nghĩa (Semantic Network) và Hệ luật sinh (Production Rules) trong biểu diễn tri thức.",
    a: "• Mạng ngữ nghĩa (thuộc Mô hình mạng): đồ thị có hướng gồm các nút (khái niệm, đối tượng) và các cung có nhãn (quan hệ như is-a, has-a, part-of), trực quan và hỗ trợ kế thừa thuộc tính.\n• Hệ luật sinh: biểu diễn tri thức kinh nghiệm dưới dạng tập các luật điều kiện – kết luận (IF <tiền đề> THEN <kết luận/hành động>), suy diễn bằng suy diễn tiến (forward chaining) hoặc suy diễn lùi (backward chaining)."
  },
  {
    id: 84,
    chapter: 6,
    type: "blank",
    q: "Điền khuyết: Máy học (Machine Learning) là lĩnh vực của AI nghiên cứu cách xây dựng chương trình máy tính có khả năng [ ... ] để nhận dạng các mẫu phức tạp và đưa ra ứng xử thông minh với những trường hợp mới.",
    a: "học tự động từ dữ liệu (kinh nghiệm)",
    full: "Máy học (Machine Learning) là lĩnh vực của AI nghiên cứu cách xây dựng chương trình máy tính có khả năng học tự động từ dữ liệu (kinh nghiệm) để nhận dạng các mẫu phức tạp và đưa ra ứng xử thông minh với những trường hợp mới."
  },
  {
    id: 85,
    chapter: 6,
    type: "qa",
    q: "Hai lĩnh vực ứng dụng chính yếu và phát triển mạnh mẽ nhất trong Máy học (theo CT190) là gì?",
    a: "(1) Thị giác máy tính (Computer Vision — nhận dạng ảnh, khuôn mặt, phát hiện vật thể, xe tự hành) và (2) Xử lý ngôn ngữ tự nhiên (Natural Language Processing — dịch máy, chatbot, hiểu văn bản, nhận dạng tiếng nói)."
  },
  {
    id: 86,
    chapter: 6,
    type: "qa",
    q: "Kể tên 4 loại hình Máy học chính và nêu đặc trưng phân biệt từng loại.",
    a: "• Học có giám sát (Supervised): dữ liệu huấn luyện có sẵn nhãn đầu ra (x, y) — dùng cho Phân lớp và Hồi quy.\n• Học không giám sát (Unsupervised): dữ liệu KHÔNG có nhãn, máy tự khám phá cấu trúc/nhóm ẩn — dùng cho Gom cụm, giảm chiều.\n• Học bán giám sát (Semi-supervised): kết hợp một lượng nhỏ dữ liệu có nhãn với lượng lớn dữ liệu chưa gán nhãn.\n• Học tăng cường (Reinforcement): tác tử tương tác với môi trường, học chiến lược hành động tối ưu qua cơ chế thưởng/phạt (reward/penalty)."
  },
  {
    id: 87,
    chapter: 6,
    type: "qa",
    q: "Phát biểu định nghĩa Máy học theo bộ ba <T, E, P> của Tom Mitchell (1997).",
    a: "Một chương trình máy tính được nói là học từ kinh nghiệm E (Experience) đối với một lớp tác vụ T (Task) và thước đo hiệu năng P (Performance), nếu hiệu năng của nó trên tác vụ T — đo bằng P — được cải thiện khi tích lũy thêm kinh nghiệm E."
  },
  {
    id: 88,
    chapter: 6,
    type: "qa",
    q: "Áp dụng mô hình <T, E, P> của Tom Mitchell cho bài toán nhận dạng chữ số viết tay.",
    a: "• T (Task — Tác vụ): nhận dạng và phân loại đúng chữ số viết tay (0..9) từ ảnh đầu vào.\n• P (Performance — Thước đo hiệu năng): tỷ lệ phần trăm ảnh chữ số viết tay được phân loại chính xác (Accuracy).\n• E (Experience — Kinh nghiệm): tập dữ liệu huấn luyện gồm nhiều ảnh chữ số viết tay đã được gán nhãn đúng (ví dụ tập MNIST)."
  },
  {
    id: 89,
    chapter: 6,
    type: "qa",
    q: "Phân biệt dữ liệu đầu ra kiểu liên tục (continuous) và rời rạc (discrete) trong Máy học (kèm ví dụ bài toán giá nhà CT190).",
    a: "• Kiểu liên tục: giá trị là số thực có thể nhận vô hạn giá trị trong một khoảng — ví dụ dự đoán GIÁ NHÀ cụ thể (2,35 tỷ; 4,12 tỷ...) → bài toán Hồi quy (Regression).\n• Kiểu rời rạc: giá trị thuộc tập hữu hạn các nhãn/mức tách biệt — ví dụ phân loại nhà theo phân khúc {Rẻ, Trung bình, Đắt} hoặc dự đoán nhà {Bán được / Không bán được} → bài toán Phân lớp (Classification)."
  },
  {
    id: 90,
    chapter: 6,
    type: "qa",
    q: "Phân biệt 3 bài toán nền tảng của Máy học: Phân lớp (Classification), Hồi quy (Regression) và Gom cụm (Clustering).",
    a: "• Phân lớp (Học có giám sát): đầu ra là nhãn RỜI RẠC hữu hạn (lọc spam, nhận dạng chữ số, chẩn đoán bệnh có/không).\n• Hồi quy (Học có giám sát): đầu ra là giá trị số LIÊN TỤC (dự đoán giá nhà, nhiệt độ, doanh thu).\n• Gom cụm (Học KHÔNG giám sát): dữ liệu chưa có nhãn sẵn, tự chia các đối tượng tương đồng vào cùng cụm (phân khúc khách hàng, K-Means).",
    note: "Mẹo nhớ siêu nhanh: Có nhãn + Rời rạc = Phân lớp | Có nhãn + Liên tục = Hồi quy | Không nhãn = Gom cụm."
  }
];
