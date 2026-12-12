// Trọn bộ 12 Bài học Lý thuyết Trực quan CT175 — Lý thuyết Đồ thị (C thuần, ĐH Cần Thơ · Thầy Thức)
// Cấu trúc bám sát 13 tuần học & 6 buổi thực hành trên thkhmt.ctu.edu.vn

window.GRAPH_META = {
  courseTitle: "Lý thuyết đồ thị",
  courseCode: "CT175",
  storageKey: "ct175_graph_study_v1",
  chapters: [
    {
      id: 1,
      short: "CĐ 1 · Cơ bản & Biểu diễn",
      title: "Đồ thị cơ bản, Bậc đỉnh & 4 Cách biểu diễn trên C",
      weeks: "Tuần 1 & 4 (Buổi TH 1)",
      summary: "Đỉnh, cung, kề, liên thuộc, khuyên, đẳng cấu; DSC, MTK, Danh sách kề & MTĐ-C."
    },
    {
      id: 2,
      short: "CĐ 2 · Duyệt & Liên thông",
      title: "BFS, DFS, Cây duyệt, Tô màu (Chu trình / Phân đôi), Tarjan & Euler",
      weeks: "Tuần 2, 3 & 5 (Buổi TH 2)",
      summary: "Hàng đợi BFS, Ngăn xếp & Đệ quy DFS, BPLT, 3 màu chu trình, 2 màu phân đôi, SCC Tarjan."
    },
    {
      id: 3,
      short: "CĐ 3 · Đường đi ngắn nhất",
      title: "Moore–Dijkstra, Bellman–Ford (Chu trình âm) & Floyd–Warshall",
      weeks: "Tuần 6 & 7 (Buổi TH 3)",
      summary: "Đồ thị trọng số, pi[] & p[], Mê cung số, trọng số âm, Extended traffic & mọi cặp đỉnh."
    },
    {
      id: 4,
      short: "CĐ 4 · Topo & Quản lý dự án",
      title: "Thứ tự Topo, Xếp hạng đồ thị & Phương pháp đường găng (CPM)",
      weeks: "Tuần 8 & 9 (Buổi TH 4)",
      summary: "Kahn BFS, DFS Topo, rank[] (Chia kẹo), đỉnh ảo α/β, t[u] sớm nhất & T[u] trễ nhất."
    },
    {
      id: 5,
      short: "CĐ 5 · Cây khung nhỏ nhất",
      title: "Kruskal (DSU), Prim & Cây khung có hướng Chu-Liu / Edmonds",
      weeks: "Tuần 10 & 11 (Buổi TH 5)",
      summary: "Cây, cây khung, sắp xếp cung + findRoot(), Prim pi[]/p[], rút gọn chu trình Chu-Liu."
    },
    {
      id: 6,
      short: "CĐ 6 · Luồng cực đại",
      title: "Mạng, Luồng hợp lệ, Lát cắt & Ford–Fulkerson / Edmonds–Karp",
      weeks: "Tuần 12 & 13 (Buổi TH 6)",
      summary: "Kiểm tra luồng hợp lệ, gán nhãn (+ / −), cung thuận/nghịch, tăng luồng & lát cắt cực tiểu."
    }
  ],
  sets: [
    {
      id: "set-co-ban",
      title: "Khối Cơ bản & Duyệt đồ thị (CĐ 1–2)",
      desc: "Bậc, đẳng cấu, MTK/DSC, BFS/DFS 2 phiên bản, Chu trình, Phân đôi, Tarjan, Euler/Hamilton.",
      chapters: [1, 2]
    },
    {
      id: "set-nang-cao",
      title: "Khối Tối ưu & Ứng dụng (CĐ 3–6)",
      desc: "Dijkstra, Bellman–Ford, Floyd–Warshall, Topo, Xếp hạng, CPM, Kruskal, Prim, Chu-Liu, Ford–Fulkerson.",
      chapters: [3, 4, 5, 6]
    }
  ]
};

window.GRAPH_LESSONS = [
  // =========================================================================
  // CHƯƠNG 1 — ĐỒ THỊ CƠ BẢN & BIỂU DIỄN
  // =========================================================================
  {
    id: "l-01",
    chapter: 1,
    code: "1.1",
    title: "Đồ thị là gì? Đỉnh, Cung, Bậc đỉnh & Kiểm tra Đẳng cấu",
    readMin: 6,
    vizMode: "repr",
    vizLabel: "Mở Phòng thí nghiệm Đồ thị ↔ Ma trận",
    summary: "Hiểu trực quan bản chất đồ thị G = (V, E), phân biệt rõ 4 loại đồ thị, quy tắc tính bậc (đặc biệt khi có khuyên), định lý bắt tay và mẹo kiểm tra 2 đồ thị đẳng cấu.",
    diagram: "basic-types",
    sections: [
      {
        heading: "1. Trực giác: Đồ thị mô hình hóa các mối quan hệ",
        blocks: [
          {
            type: "p",
            text: "Một **đồ thị** `G = (V, E)` chỉ gồm hai thứ cực kỳ đơn giản: tập các **đỉnh** (`V` — đối tượng: giao lộ, con người, máy tính, công việc) và tập các **cung/cạnh** (`E` — mối quan hệ nối giữa hai đỉnh: đường đi, kết bạn, phụ thuộc). Trong CT175, đồ thị có `n = |V|` đỉnh đánh số từ **`1` đến `n`** và `m = |E|` cung."
          },
          {
            type: "table",
            caption: "Thuật ngữ nền tảng phải phân biệt rạch ròi",
            headers: ["Khái niệm", "Ý nghĩa trực quan", "Ví dụ trên cung e = (u, v)"],
            rows: [
              ["**Kề (Adjacent)**", "Quan hệ giữa **ĐỈNH với ĐỈNH** (có cung nối trực tiếp)", "Đỉnh `u` kề với đỉnh `v`"],
              ["**Liên thuộc (Incident)**", "Quan hệ giữa **ĐỈNH với CUNG** (đỉnh là đầu mút của cung)", "Đỉnh `u` liên thuộc với cung `e`"],
              ["**Vô hướng vs Có hướng**", "Đường hai chiều `(u, v) = (v, u)` vs đường một chiều `u → v`", "Facebook (vô hướng) vs Follow TikTok (có hướng)"],
              ["**Cung song song (Đa cung)**", "Có từ 2 cung trở lên nối cùng một cặp đỉnh", "2 tuyến đường khác nhau cùng nối A và B"],
              ["**Khuyên (Self-loop)**", "Cung nối một đỉnh với **chính nó**: `(u, u)`", "Đường vòng quay lại đúng giao lộ `u`"]
            ]
          },
          {
            type: "callout",
            kind: "tip",
            title: "Phân biệt Đơn đồ thị vs Đa đồ thị",
            text: "**Đơn đồ thị (Simple graph)** KHÔNG có cung song song và KHÔNG có khuyên. **Đa đồ thị** cho phép cung song song (và **Giả đồ thị** cho phép cả khuyên). Khi đọc đề thực hành CT175, câu đầu tiên phải gạch chân là: *vô hướng hay có hướng? đơn đồ thị hay đa đồ thị có khuyên?*"
          }
        ]
      },
      {
        heading: "2. Bậc của đỉnh & Định lý Bắt tay (Handshaking Lemma)",
        blocks: [
          {
            type: "p",
            text: "**Bậc của đỉnh `u`** (`deg(u)`) là số đầu mút cung cắm vào đỉnh `u`. Hãy tưởng tượng mỗi cung như một sợi dây có **2 đầu** — mỗi đầu dây chạm vào đỉnh nào thì cộng `+1` cho bậc đỉnh đó."
          },
          {
            type: "ul",
            items: [
              "**Đồ thị vô hướng:** Mỗi cung thường `(u, v)` (`u ≠ v`) cộng `+1` cho `u` và `+1` cho `v`. Riêng **khuyên `(u, u)`** có **CẢ 2 ĐẦU** đều cắm vào `u` nên đóng góp **`+2`** vào `deg(u)`!",
              "**Định lý Bắt tay (Vô hướng):** Tổng bậc mọi đỉnh luôn bằng `2m` (vì mỗi cung có 2 đầu): `Σ deg(v) = 2m`. Hệ quả cực mạnh: **số đỉnh bậc lẻ trong mọi đồ thị vô hướng luôn là SỐ CHẴN**.",
              "**Đồ thị có hướng:** Tách thành **bậc vào** `deg⁻(u)` (số mũi tên chĩa VÀO `u`) và **bậc ra** `deg⁺(u)` (số mũi tên đi RA khỏi `u`). Tổng bậc: `deg(u) = deg⁻(u) + deg⁺(u)`, và `Σ deg⁺(v) = Σ deg⁻(v) = m`."
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "Bẫy kinh điển trên Moodle CT175: Đếm sai bậc khi có khuyên",
            text: "Nếu một đỉnh `1` nối với đỉnh `2` và có thêm 1 khuyên `(1, 1)` thì `deg(1) = 1 + 2 = 3`, **KHÔNG PHẢI 2**. Trong C, khi duyệt danh sách cung phải tách **2 câu `if` độc lập** (`if (e.u == u) d++; if (e.v == u) d++;`) thay vì gộp `||`!"
          }
        ]
      },
      {
        heading: "3. Kiểm tra 2 đồ thị đẳng cấu (Isomorphism)",
        blocks: [
          {
            type: "diagram",
            id: "isomorphism"
          },
          {
            type: "p",
            text: "Hai đồ thị `G1` và `G2` gọi là **đẳng cấu** (`G1 ≅ G2`) nếu chúng có **cùng cấu trúc kết nối** — tưởng tượng đỉnh là các hạt nút nối bằng dây chun, bạn có thể kéo dãn/di chuyển các đỉnh của `G1` (không cắt, không dán thêm dây) để trùng khít hình dạng `G2`."
          },
          {
            type: "ul",
            items: [
              "**Bước 1 — Lọc nhanh bất biến (điều kiện cần):** Nếu khác nhau chỉ 1 tiêu chí sau thì kết luận ngay **KHÔNG đẳng cấu**: (1) Số đỉnh `n`, (2) Số cung `m`, (3) **Dãy bậc** sau khi sắp xếp tăng dần, (4) Số chu trình ngắn (tam giác `C3`, tứ giác `C4`), (5) Tính liên thông / tính phân đôi.",
              "**Bước 2 — Ghép đỉnh (điều kiện đủ):** Tìm một song ánh `f: V1 → V2` ghép các đỉnh có cùng bậc (ưu tiên đỉnh có bậc độc nhất trước!) rồi kiểm tra mọi cạnh `(u, v) ∈ E1 ⇔ (f(u), f(v)) ∈ E2`."
            ]
          }
        ]
      }
    ],
    takeaways: [
      "Kề = đỉnh–đỉnh; Liên thuộc = đỉnh–cung. Đỉnh CT175 luôn đánh số từ 1..n.",
      "Khuyên (u, u) đóng góp +2 vào bậc vô hướng (và +1 bậc vào, +1 bậc ra ở đồ thị có hướng).",
      "Tổng bậc vô hướng = 2m ⇒ số đỉnh bậc lẻ luôn là số chẵn.",
      "Đẳng cấu: kiểm tra nhanh (n, m, dãy bậc, số tam giác) trước khi tìm ánh xạ đỉnh."
    ]
  },

  {
    id: "l-02",
    chapter: 1,
    code: "1.2",
    title: "4 Cách biểu diễn đồ thị trên máy tính (DSC, MTK, DS kề, MTĐ-C)",
    readMin: 7,
    vizMode: "repr",
    vizLabel: "Thử vẽ đồ thị & xem MTK/DSC cập nhật sống",
    summary: "Hiểu rõ ưu–nhược điểm và cấu trúc struct C chuẩn CT175 của Danh sách cung, Ma trận kề, Danh sách đỉnh kề và Ma trận đỉnh–cung; nắm mẹo chuyển đổi không bị nhân đôi cung.",
    diagram: "representations",
    sections: [
      {
        heading: "1. Bảng so sánh 4 phương pháp biểu diễn",
        blocks: [
          {
            type: "table",
            caption: "Chọn đúng biểu diễn → code thuật toán ngắn hơn một nửa",
            headers: ["Phương pháp", "Cấu trúc C chuẩn CT175", "Bộ nhớ", "Kiểm tra kề (u,v)", "Dùng mạnh nhất ở buổi nào?"],
            rows: [
              ["**Danh sách cung (DSC)**", "`Edge edges[MAX_M]` (`0..m-1`)", "`O(m)`", "`O(m)` (chậm)", "**Bellman–Ford** (Buổi 3), **Kruskal** (Buổi 5)"],
              ["**Ma trận kề (MTK)**", "`int A[MAX_N][MAX_N]` (`1..n`)", "`O(n²)`", "`O(1)` (tức thì)", "**BFS/DFS, Dijkstra, Floyd, Prim, Ford–Fulkerson**"],
              ["**Danh sách đỉnh kề**", "`List adj[MAX_N]`", "`O(n + m)`", "`O(deg(u))`", "Đồ thị thưa lớn (`n` to, `m` nhỏ)"],
              ["**Ma trận đỉnh–cung**", "`int A[MAX_N][MAX_M]`", "`O(n·m)`", "`O(m)`", "Bài tập bổ sung Buổi 1 (hàm `neighbors` trả về `List`)"]
            ]
          }
        ]
      },
      {
        heading: "2. Khung struct C chuẩn CT175 cho DSC & MTK",
        blocks: [
          {
            type: "code",
            filename: "graph_structs.c",
            code: [
              "// 1. DANH SÁCH CUNG (DSC) — mảng edges đánh chỉ số 0 .. m-1",
              "#define MAX_M 500",
              "typedef struct { int u, v; } Edge;",
              "typedef struct { int n, m; Edge edges[MAX_M]; } Graph_DSC;",
              "",
              "// 2. MA TRẬN KỀ (MTK) — đỉnh đánh chỉ số 1 .. n",
              "#define MAX_N 105",
              "typedef struct { int n, m; int A[MAX_N][MAX_N]; } Graph_MTK;",
              "",
              "// Lưu ý add_edge() ĐA ĐỒ THỊ VÔ HƯỚNG có thể có khuyên:",
              "void add_edge(Graph_MTK *pG, int u, int v) {",
              "    pG->A[u][v]++;",
              "    if (u != v) pG->A[v][u]++; // Không cộng 2 lần nếu là khuyên (u==v)!",
              "    pG->m++;",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "warn",
            title: "2 Bẫy chí mạng khi chuyển đổi biểu diễn (Bài 13–15 Buổi 1)",
            text: "1) **MTK → DSC (Vô hướng):** Ma trận đối xứng nên nếu chạy `for (u=1..n) for (v=1..n)` sẽ in mỗi cung 2 lần (`(1,2)` và `(2,1)`). Bắt buộc chạy tam giác trên **`for (v = u; v <= n; v++)`**!\n2) **Danh sách đỉnh kề (kết thúc bằng 0) → MTK:** Đọc từng đỉnh `u = 1..n`, lặp `while (scanf(\"%d\", &v) && v != 0) G.A[u][v]++;` — KHÔNG gán thêm `G.A[v][u]++` vì đến dòng `v` input đã có sẵn `u` rồi!"
          }
        ]
      }
    ],
    takeaways: [
      "DSC lưu mảng cạnh 0..m-1 (hợp Kruskal & Bellman-Ford); MTK lưu bảng 1..n × 1..n (hợp mọi bài còn lại trong CT175).",
      "Liệt kê đỉnh kề trên DSC theo thứ tự tăng dần: duyệt v = 1..n rồi kiểm tra adjacent(pG, u, v) — khỏi cần sort và tự lọc trùng!",
      "MTK vô hướng đa cung + khuyên: A[u][v]++ và chỉ A[v][u]++ khi u != v; khi tính bậc thì cộng thêm A[u][u]."
    ]
  },

  // =========================================================================
  // CHƯƠNG 2 — DUYỆT ĐỒ THỊ, LIÊN THÔNG, TÔ MÀU & TARJAN
  // =========================================================================
  {
    id: "l-03",
    chapter: 2,
    code: "2.1",
    title: "Duyệt đồ thị: BFS (Queue), DFS (Stack / Đệ quy 2 phiên bản) & Cây duyệt",
    readMin: 8,
    vizMode: "bfs",
    vizLabel: "Xem hoạt ảnh BFS & DFS từng bước",
    summary: "Hiểu bản chất loang theo tầng của BFS vs đi sâu quay lui của DFS; phân biệt rạch ròi 2 phiên bản kiểm tra NGOÀI và TRONG vòng for rất hay hỏi trong bài Tự học CT175.",
    diagram: "bfs-dfs-tree",
    sections: [
      {
        heading: "1. Trực giác: BFS như sóng nước lan tròn, DFS như đi mê cung",
        blocks: [
          {
            type: "ul",
            items: [
              "**BFS (Breadth-First Search — Chiều rộng):** Dùng **Hàng đợi (`Queue` — FIFO: vào trước ra trước)**. Từ đỉnh nguồn `s`, thăm hết toàn bộ hàng xóm gần nhất (tầng 1), rồi mới tới hàng xóm của họ (tầng 2)... Nhờ vậy, trên đồ thị **không trọng số**, BFS luôn tìm ra đường đi **ít cạnh nhất**!",
              "**DFS (Depth-First Search — Chiều sâu):** Dùng **Ngăn xếp (`Stack` — LIFO: vào sau ra trước)** hoặc **Đệ quy**. Chọn một nhánh đi thẳng tới tận ngõ cụt rồi mới lùi lại (backtrack) thử nhánh khác.",
              "**Duyệt TOÀN BỘ đồ thị:** Nếu đồ thị có nhiều bộ phận rời nhau, chỉ gọi `BFS(1)` sẽ bỏ sót các đỉnh không nối tới `1`. Phải bọc thêm vòng lặp ngoài: `for (u = 1; u <= n; u++) if (!mark[u]) BFS(G, u);`!"
            ]
          }
        ]
      },
      {
        heading: "2. Bẫy lớn của Tuần 2 CT175: Kiểm tra `mark[]` NGOÀI hay TRONG vòng for?",
        blocks: [
          {
            type: "p",
            text: "Trong bài **Tự học Tuần 2** của thầy Thức, có hai điểm làm sinh viên mất điểm nhiều nhất khi chạy tay thứ tự duyệt:"
          },
          {
            type: "table",
            caption: "So sánh thứ tự duyệt khi chạy tay trên Moodle CT175",
            headers: ["Thuật toán", "Đánh dấu `mark[v] = 1` ở đâu?", "Thứ tự duyệt đỉnh kề của u", "Hệ quả khi chạy tay"],
            rows: [
              ["**BFS (Queue)**", "**Ngay lúc đẩy vào Queue** (trong vòng `for`) hoặc khi lấy ra (kiểm tra `if (mark[u]) continue;`)", "Duyệt `v` từ `1 → n`", "Mỗi đỉnh chỉ vào hàng đợi đúng 1 lần nếu đánh dấu lúc đẩy (tiết kiệm bộ nhớ)"],
              ["**DFS (Stack)**", "Kiểm tra `if (mark[u]) continue; mark[u] = 1;` **khi POP khỏi Stack**", "Đẩy `v` từ `1 → n` vào Stack ⇒ đỉnh **LỚN nhất nằm trên đỉnh Stack** và được pop trước!", "**Thứ tự DFS Stack đẩy `1→n` bị NGƯỢC nhánh so với DFS Đệ quy!** Muốn giống Đệ quy phải đẩy `v` từ `n → 1`"],
              ["**DFS Đệ quy (2 phiên bản)**", "Bản 1: kiểm tra `if (mark[u]) return;` NGOÀI vòng `for`. Bản 2: kiểm tra `if (!mark[v])` TRONG vòng `for`", "Duyệt `v` từ `1 → n`", "Cùng thứ tự thăm đỉnh, nhưng **số lần gọi hàm đệ quy** khác nhau! Bản kiểm tra NGOÀI gọi dư cho đỉnh đã thăm"]
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "Cách xây dựng Cây duyệt đồ thị (`parent[]`)",
            text: "Khởi tạo `parent[u] = -1` (hoặc `0` tùy đề). Khi từ đỉnh `u` lần đầu tiên khám phá ra đỉnh `v` chưa được duyệt (`!mark[v]`), ghi nhận **`parent[v] = u`**. Với **DFS dùng Stack**, vì 1 đỉnh `v` có thể bị đẩy vào Stack nhiều lần trước khi được pop, nên phải đẩy cặp `(v, u)` vào Stack và chỉ gán `parent[v] = p` **tại thời điểm POP** khi `mark[v] == 0`!"
          }
        ]
      }
    ],
    takeaways: [
      "BFS = Queue (FIFO) → loang theo tầng, tìm đường ít cung nhất. DFS = Stack (LIFO) / Đệ quy → đi sâu hết nhánh.",
      "DFS dùng Stack đẩy đỉnh kề 1..n sẽ lấy đỉnh lớn nhất ra trước (khác DFS Đệ quy!).",
      "Luôn bọc vòng for (u = 1..n) if (!mark[u]) để không bỏ sót đỉnh ở các bộ phận liên thông khác."
    ]
  },

  {
    id: "l-04",
    chapter: 2,
    code: "2.2",
    title: "Liên thông, Kiểm tra Chu trình (3 màu) & Đồ thị phân đôi (2 màu)",
    readMin: 8,
    vizMode: "color",
    vizLabel: "Xem mô phỏng Tô 3 màu & 2 màu trực tiếp",
    summary: "Ứng dụng DFS/BFS vào 4 bài toán kinh điển của Buổi TH 2: đếm bộ phận liên thông (Qua đảo, Tôn Ngộ Không), phát hiện chu trình có hướng/vô hướng (Thuyền trưởng Haddock) và tô 2 màu phân đôi (Phân chia đội bóng).",
    diagram: "cycle-bipartite",
    sections: [
      {
        heading: "1. Bộ phận liên thông (Vô hướng)",
        blocks: [
          {
            type: "p",
            text: "Đồ thị vô hướng gọi là **liên thông** nếu từ bất kỳ đỉnh nào cũng đi được tới mọi đỉnh còn lại — tức là chỉ cần chạy `DFS(1)` (hoặc `BFS(1)`) **1 lần duy nhất** thì số đỉnh thăm được `count == n`. Nếu `count < n`, mỗi lần vòng `for (u = 1..n)` thấy `!mark[u]` và gọi `DFS(u)` mới thì ta vừa tìm thêm được **1 bộ phận liên thông**."
          }
        ]
      },
      {
        heading: "2. Kiểm tra Chu trình — Phân biệt VÔ HƯỚNG vs CÓ HƯỚNG",
        blocks: [
          {
            type: "p",
            text: "Đây là chỗ dễ nhầm nhất của Chương 2. Đừng dùng chung 1 hàm cho cả hai loại đồ thị!"
          },
          {
            type: "ul",
            items: [
              "**Đồ thị CÓ HƯỚNG (dùng 3 màu `WHITE = 0, GRAY = 1, BLACK = 2`):**\n• `WHITE`: chưa duyệt.\n• `GRAY`: đang duyệt dở (đang nằm trên đường đi đệ quy hiện tại).\n• `BLACK`: đã duyệt xong hoàn toàn mọi nhánh con.\n→ Khi đang ở `u`, xét đỉnh kề `v`: nếu `color[v] == GRAY` thì **CHẮC CHẮN CÓ CHU TRÌNH** (cung ngược quay về tổ tiên!). Nếu `color[v] == BLACK` thì **KHÔNG PHẢI** chu trình (chỉ là 2 nhánh cùng hội tụ về `v`, ví dụ `1→2→4` và `1→3→4`).\n→ *Ứng dụng CT175:* Bài **Thuyền trưởng Haddock** (thức uống `u` phải uống trước `v` ⇒ vẽ cung `u → v`; nếu có chu trình thì không uống được hết → in `NO`, không có chu trình → `YES`).",
              "**Đồ thị VÔ HƯỚNG (truyền thêm `parent`):**\n• Vì cạnh vô hướng `(u, v)` đi hai chiều nên khi từ `u` sang `v`, quay ngược nhìn lại `u` sẽ thấy `u` đang là `GRAY` (nhưng đó là cha trực tiếp `v == parent`, KHÔNG phải chu trình!).\n• Do đó: chỉ kết luận có chu trình khi gặp `v != parent` mà `color[v] == GRAY` (hoặc `mark[v] == 1`)."
            ]
          },
          {
            type: "code",
            filename: "cycle_3colors.c",
            code: [
              "#define WHITE 0",
              "#define GRAY  1",
              "#define BLACK 2",
              "int color[MAX_N], has_cycle = 0;",
              "",
              "// Kiểm tra chu trình đồ thị CÓ HƯỚNG",
              "void dfs_directed(Graph *pG, int u) {",
              "    color[u] = GRAY;",
              "    for (int v = 1; v <= pG->n; v++) {",
              "        if (pG->A[u][v] > 0) {",
              "            if (color[v] == WHITE) dfs_directed(pG, v);",
              "            else if (color[v] == GRAY) has_cycle = 1; // Gặp tổ tiên đang duyệt!",
              "        }",
              "    }",
              "    color[u] = BLACK; // Đã đóng xong toàn bộ nhánh con của u",
              "}"
            ].join("\n")
          }
        ]
      },
      {
        heading: "3. Kiểm tra Đồ thị phân đôi (Bipartite) — Tô 2 màu",
        blocks: [
          {
            type: "p",
            text: "Đồ thị vô hướng là **phân đôi** nếu chia được tập đỉnh thành 2 nhóm (`BLUE = 1`, `RED = 2`) sao cho **mọi cạnh chỉ nối giữa 2 đỉnh khác nhóm** (không có 2 đỉnh nào cùng nhóm mà nối nhau). Về mặt toán học: *Đồ thị phân đôi ⇔ KHÔNG chứa chu trình độ dài lẻ*."
          },
          {
            type: "p",
            text: "**Cách cài:** Tô đỉnh bắt đầu bằng `BLUE`, mọi hàng xóm chưa tô của nó tô màu ngược lại (`3 - color[u]`). Nếu gặp hàng xóm `v` đã tô rồi mà `color[v] == color[u]` → **Xung đột (`conflict = 1`) → KHÔNG phân đôi được!** (*Ứng dụng CT175:* Bài **Phân chia đội bóng** — 2 cầu thủ ghét nhau nối 1 cạnh, chia thành 2 đội `BLUE` và `RED`.)"
          }
        ]
      }
    ],
    takeaways: [
      "Có hướng: dùng 3 màu (WHITE/GRAY/BLACK), chỉ khi gặp GRAY mới là chu trình (gặp BLACK không phải!).",
      "Vô hướng: kiểm tra chu trình phải bỏ qua cha trực tiếp (if (v == parent) continue;).",
      "Phân đôi: tô 2 màu BLUE=1 / RED=2 bằng màu ngược (3 - c); xung đột color[v] == color[u] ⇔ có chu trình lẻ.",
      "Nhớ lặp for (u = 1..n) vì chu trình hoặc xung đột màu có thể nằm ở bộ phận liên thông thứ 2!"
    ]
  },

  {
    id: "l-05",
    chapter: 2,
    code: "2.3",
    title: "Liên thông mạnh (Thuật toán Tarjan) & Đồ thị Euler / Hamilton",
    readMin: 9,
    vizMode: "tarjan",
    vizLabel: "Xem Tarjan tách từng SCC trực quan",
    summary: "Hiểu trọn ý nghĩa 2 con số num[u] và min_num[u] trong Tarjan (không cần học vẹt!), bài toán Come and Go, và phân biệt định lý Euler (Fleury) vs Hamilton.",
    diagram: "tarjan-scc",
    sections: [
      {
        heading: "1. Trực giác Thuật toán Tarjan: `num[u]` và `min_num[u]` nghĩa là gì?",
        blocks: [
          {
            type: "p",
            text: "Trong đồ thị **có hướng**, hai đỉnh `u, v` cùng thuộc một **Bộ phận liên thông mạnh (SCC)** khi có đường đi từ `u → v` **VÀ** có đường đi ngược từ `v → u` (tạo thành vòng khép kín đi qua đi lại được)."
          },
          {
            type: "ul",
            items: [
              "**`num[u]`**: Số thứ tự khám phá đỉnh `u` (đếm tăng dần `k = 1, 2, 3...`). Càng nhỏ nghĩa là càng gần gốc (tổ tiên).",
              "**`min_num[u]`**: Số `num` **NHỎ NHẤT** (tổ tiên cao nhất) mà từ `u` (hoặc nhánh con của `u`) có thể leo ngược lên được, với điều kiện tổ tiên đó **vẫn đang nằm trên Stack (`on_stack == 1`)**!",
              "**Khoảnh khắc kỳ diệu `if (num[u] == min_num[u])`:** Nghĩa là `u` và cả nhánh dưới của nó **không thể leo cao hơn `u` được nữa** ⇒ `u` chính là **chốt gốc của một SCC**! Ta `pop` toàn bộ các đỉnh trên Stack cho tới khi lấy ra chính `u` — đó là trọn vẹn 1 SCC."
            ]
          },
          {
            type: "code",
            filename: "tarjan_core.c",
            code: [
              "void strong_connect(Graph *pG, int u) {",
              "    num[u] = min_num[u] = k++;",
              "    push(&S, u); on_stack[u] = 1;",
              "",
              "    for (int v = 1; v <= pG->n; v++) {",
              "        if (pG->A[u][v] > 0) {",
              "            if (num[v] < 0) { // v chưa duyệt",
              "                strong_connect(pG, v);",
              "                min_num[u] = min(min_num[u], min_num[v]);",
              "            } else if (on_stack[v]) { // BẪY: PHẢI kiểm tra on_stack[v]!",
              "                min_num[u] = min(min_num[u], num[v]);",
              "            }",
              "        }",
              "    }",
              "    if (num[u] == min_num[u]) {",
              "        scc_count++;",
              "        int w;",
              "        do { w = pop(&S); on_stack[w] = 0; } while (w != u);",
              "    }",
              "}"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "warn",
            title: "Bẫy kinh điển của Tarjan: Quên `else if (on_stack[v])`!",
            text: "Nếu bỏ `on_stack[v]` mà chỉ viết `else`, khi `u` có cung chéo (cross edge) sang một đỉnh `v` thuộc **SCC cũ đã tách ra rồi**, `min_num[u]` sẽ kéo tụt xuống `num[v]` làm gộp nhầm 2 SCC riêng biệt thành 1! Ngoài ra nhớ khởi tạo `num[u] = -1` (chưa duyệt) và bọc vòng `for (u = 1..n) if (num[u] == -1) strong_connect(&G, u);`."
          }
        ]
      },
      {
        heading: "2. Đồ thị Euler (Fleury) vs Đồ thị Hamilton",
        blocks: [
          {
            type: "diagram",
            id: "euler-hamilton"
          },
          {
            type: "table",
            caption: "Điều kiện nhận biết nhanh (đồ thị vô hướng liên thông)",
            headers: ["Loại", "Định nghĩa", "Điều kiện cần & đủ (Vô hướng liên thông)"],
            rows: [
              ["**Chu trình Euler**", "Đi qua mọi **CUNG** đúng 1 lần, quay về đỉnh xuất phát", "**Mọi đỉnh đều có bậc CHẴN** (`0` đỉnh bậc lẻ)"],
              ["**Đường đi Euler**", "Đi qua mọi **CUNG** đúng 1 lần (đầu ≠ cuối)", "Có đúng **2 đỉnh bậc LẺ** (xuất phát ở 1 đỉnh lẻ, kết thúc ở đỉnh lẻ kia)"],
              ["**Thuật toán Fleury**", "Xây dựng đường đi/chu trình Euler", "Đi qua cung nào xóa cung đó; **không đi qua CẦU** trừ khi không còn cung nào khác"],
              ["**Chu trình Hamilton**", "Đi qua mọi **ĐỈNH** đúng 1 lần rồi về đỉnh đầu", "Chưa có điều kiện cần & đủ đơn giản (NP-complete); điều kiện đủ Dirac: `deg(u) ≥ n/2` (`n ≥ 3`)"]
            ]
          }
        ]
      }
    ],
    takeaways: [
      "Tarjan: num[u] = thời điểm thăm; min_num[u] = tổ tiên nhỏ nhất còn trên Stack với tới được.",
      "Đỉnh gốc SCC thỏa num[u] == min_num[u]. Đồ thị liên thông mạnh ⇔ scc_count == 1 (bài Come and Go).",
      "Euler = qua mọi CUNG (xét bậc chẵn/lẻ); Hamilton = qua mọi ĐỈNH."
    ]
  },

  // =========================================================================
  // CHƯƠNG 3 — ĐƯỜNG ĐI NGẮN NHẤT
  // =========================================================================
  {
    id: "l-06",
    chapter: 3,
    code: "3.1",
    title: "Thuật toán Moore–Dijkstra & Ứng dụng Mê cung số (Number Maze)",
    readMin: 8,
    vizMode: "dijkstra",
    vizLabel: "Chạy từng bước Moore–Dijkstra trực quan",
    summary: "Hiểu rõ cơ chế tham lam chốt đỉnh ngắn nhất của Moore–Dijkstra, ý nghĩa 3 mảng mark[] / pi[] / p[], cách truy vết đường đi và kỹ thuật biến lưới 2D Mê cung số thành đồ thị.",
    diagram: "dijkstra-demo",
    sections: [
      {
        heading: "1. Bản chất tham lam của Moore–Dijkstra (trọng số w ≥ 0)",
        blocks: [
          {
            type: "p",
            text: "Hãy tưởng tượng đổ nước chảy vào mạng ống từ đỉnh nguồn `s`. Vì chiều dài mọi ống đều **không âm (`w ≥ 0`)**, đỉnh `u` nào nước chạm tới **sớm nhất** trong số các đỉnh chưa chốt thì **chắc chắn không có con đường vòng nào ngắn hơn được nữa** — ta khóa chặt (`mark[u] = 1`) và dùng `u` để cập nhật (thư giãn — relax) cho các đỉnh kề `v`."
          },
          {
            type: "ul",
            items: [
              "**Khởi tạo:** `pi[u] = oo` (vô cùng, vd `999999999`), `mark[u] = 0`, `p[u] = -1` với mọi `u = 1..n`. Riêng đỉnh nguồn `s`: **`pi[s] = 0`**.",
              "**Lặp `n - 1` lần:**\n1. Tìm đỉnh `u` có **`mark[u] == 0`** và **`pi[u]` nhỏ nhất**.\n2. Nếu không tìm thấy (hoặc `pi[u] == oo`) thì dừng (`break`).\n3. Chốt `mark[u] = 1`.\n4. Với mọi đỉnh `v` kề `u` (`W[u][v] != NO_EDGE`) mà `mark[v] == 0`: nếu `pi[u] + W[u][v] < pi[v]` thì cập nhật `pi[v] = pi[u] + W[u][v]; p[v] = u;`."
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "3 Bẫy hay bị gài trong code mẫu Buổi TH 3",
            text: "1) **`NO_EDGE` ≠ `0`!** Nếu đồ thị có cạnh trọng số bằng `0` (như bài **Mê cung số** có ô giá trị `0`), tuyệt đối đặt `#define NO_EDGE -1` (hoặc `-999999`), KHÔNG dùng `0` làm không có cạnh!\n2) **Không có đường đi:** Nếu chạy xong mà `pi[t] == oo` phải in `-1` chứ đừng in `999999999`.\n3) **Đa cung cùng cặp đỉnh:** Nếu đề có nhiều cung nối cùng `(u, v)`, khi nhập MTK chỉ giữ cung có trọng số **nhỏ hơn**!"
          }
        ]
      },
      {
        heading: "2. Truy vết đường đi & Mô hình hóa Mê cung số (Bài 4*)",
        blocks: [
          {
            type: "p",
            text: "**Truy vết đường đi `s → t`:** Mảng `p[v]` lưu đỉnh đi ngay trước `v`. Ta đi ngược từ `cur = t` về `s` (`cur = p[cur]`), lưu vào mảng `path[]`, rồi in ngược mảng `path[]` từ cuối về đầu."
          },
          {
            type: "p",
            text: "**Mê cung số (`M` hàng × `N` cột):** Đánh số mỗi ô `(i, j)` (`0 ≤ i < M, 0 ≤ j < N`) thành 1 đỉnh **`u = i * N + j + 1`** (tổng `M * N` đỉnh). Từ ô `(i, j)` nối cung có hướng sang 4 ô kề trên/dưới/trái/phải `(ni, nj)` với trọng số chính là **giá trị của ô đích `grid[ni][nj]`**. Chạy Dijkstra từ đỉnh `1` đến `M * N`, đáp án là `pi[M * N]` (nhớ kiểm tra xem đề có tính thêm giá trị ô xuất phát `grid[0][0]` hay không — trong UVa 929/CT175: khởi tạo `pi[1] = grid[0][0]` nếu tính ô đầu, hoặc `0` nếu đề bỏ qua ô đầu!)."
          }
        ]
      }
    ],
    takeaways: [
      "Dijkstra chỉ đúng khi MỌI trọng số w ≥ 0. Độ phức tạp bản MTK CT175 là O(n²).",
      "Phải dùng NO_EDGE = -1 (tránh nhầm với trọng số bằng 0).",
      "Mê cung số: ánh xạ 2D → 1D bằng công thức u = i * N + j + 1, nối 4 hướng kề."
    ]
  },

  {
    id: "l-07",
    chapter: 3,
    code: "3.2",
    title: "Bellman–Ford (Trọng số âm, Chu trình âm) & Floyd–Warshall",
    readMin: 8,
    vizMode: "bellman",
    vizLabel: "Xem Bellman–Ford bắt Chu trình âm",
    summary: "Hiểu tại sao Dijkstra sai khi có cạnh âm, cơ chế thư giãn n−1 vòng của Bellman–Ford, mẹo kiểm tra chu trình âm ở vòng thứ n, bài Extended Traffic và ma trận 3 vòng for k-u-v của Floyd–Warshall.",
    diagram: "bellman-negcycle",
    sections: [
      {
        heading: "1. Bellman–Ford — Dùng Danh sách cung (DSC), chịu được trọng số âm",
        blocks: [
          {
            type: "p",
            text: "Một đường đi đơn ngắn nhất giữa 2 đỉnh trên đồ thị `n` đỉnh chỉ có tối đa **`n - 1` cung**. Vì vậy Bellman–Ford dùng chiến thuật \"chắc ăn\": lặp đúng **`n - 1` vòng**, mỗi vòng duyệt qua **tất cả `m` cung `(u, v, w)`** và thư giãn: nếu `pi[u] != oo` và `pi[u] + w < pi[v]` thì cập nhật `pi[v] = pi[u] + w; p[v] = u;`."
          },
          {
            type: "p",
            text: "**Phát hiện chu trình âm (Bài 7 Buổi TH 3):** Sau `n - 1` vòng mà ta chạy thêm **1 vòng thứ `n`**, nếu **VẪN còn cung `(u, v, w)`** có `pi[u] != oo && pi[u] + w < pi[v]` ⇒ tồn tại chu trình âm (đi tới được từ đỉnh nguồn `s`)!"
          },
          {
            type: "callout",
            kind: "warn",
            title: "Bẫy chết người của Bellman–Ford: Quên kiểm tra `if (pi[u] == oo) continue;`!",
            text: "Nếu đỉnh `u` chưa đi tới được (`pi[u] = oo`) mà có cung âm `w = -5` sang `v`, phép tính `oo + (-5) < oo` sẽ trở thành **ĐÚNG**! Kết quả là các đỉnh bị cô lập tự nhiên cập nhật ra `999999994` và báo nhầm có chu trình âm! **Bắt buộc phải có `if (pi[u] == oo) continue;`** trước khi thư giãn."
          }
        ]
      },
      {
        heading: "2. Floyd–Warshall — Đường đi ngắn nhất giữa MỌI cặp đỉnh",
        blocks: [
          {
            type: "p",
            text: "Thay vì chỉ tìm từ 1 nguồn `s`, **Floyd–Warshall** tính bảng `pi[u][v]` cho **tất cả cặp `(u, v)`** bằng quy hoạch động cực gọn chỉ **3 vòng `for`** (`O(n³)`): thử dùng đỉnh trung gian `k` (`1 → n`) để rút ngắn đường đi từ `u` đến `v`."
          },
          {
            type: "code",
            filename: "floyd_warshall.c",
            code: [
              "// BẮT BUỘC: vòng k phải nằm NGOÀI CÙNG!",
              "for (int k = 1; k <= n; k++) {",
              "    for (int u = 1; u <= n; u++) {",
              "        for (int v = 1; v <= n; v++) {",
              "            if (pi[u][k] != oo && pi[k][v] != oo && pi[u][k] + pi[k][v] < pi[u][v]) {",
              "                pi[u][v] = pi[u][k] + pi[k][v];",
              "                next[u][v] = next[u][k];",
              "            }",
              "        }",
              "    }",
              "}",
              "// Kiểm tra chu trình âm toàn đồ thị: tồn tại u sao cho pi[u][u] < 0!"
            ].join("\n")
          },
          {
            type: "callout",
            kind: "tip",
            title: "Bẫy thứ tự vòng lặp & Chu trình âm trong Floyd–Warshall",
            text: "1) **Vòng `k` LUÔN nằm ngoài cùng (`k → u → v`)**. Đặt `u, v` ra ngoài là sai bản chất quy hoạch động.\n2) Khởi tạo đường chéo `pi[u][u] = 0`. Sau khi chạy xong, nếu tồn tại bất kỳ đỉnh `u` nào có **`pi[u][u] < 0`** ⇒ đồ thị chứa chu trình âm!"
          }
        ]
      }
    ],
    takeaways: [
      "Bellman–Ford: O(n·m), dùng DSC, chạy n-1 vòng + kiểm tra vòng thứ n bắt chu trình âm.",
      "Luôn có if (pi[u] == oo) continue; trong Bellman–Ford (và pi[u][k] != oo && pi[k][v] != oo trong Floyd).",
      "Floyd–Warshall: O(n³), 3 vòng k → u → v, bắt chu trình âm bằng pi[u][u] < 0."
    ]
  },

  // =========================================================================
  // CHƯƠNG 4 — THỨ TỰ TOPO, XẾP HẠNG & QUẢN LÝ DỰ ÁN (CPM)
  // =========================================================================
  {
    id: "l-08",
    chapter: 4,
    code: "4.1",
    title: "Thứ tự Topo (Kahn BFS / DFS) & Thuật toán Xếp hạng đồ thị (rank)",
    readMin: 7,
    vizMode: "topo",
    vizLabel: "Xem Kahn BFS & Phân tầng Rank từng bước",
    summary: "Nắm vững điều kiện đồ thị có hướng không chu trình (DAG), cách cài Kahn dùng bán bậc vào d[u], xếp hạng bằng 2 danh sách S1/S2 và mẹo dựng chiều cung cho bài Xếp đá / Chia kẹo.",
    diagram: "topo-rank",
    sections: [
      {
        heading: "1. Thứ tự Topo là gì? Thuật toán Kahn (theo chiều rộng)",
        blocks: [
          {
            type: "p",
            text: "Cho đồ thị có hướng không chu trình (**DAG**), **Thứ tự Topo** là cách xếp tất cả đỉnh thành một hàng ngang sao cho mọi cung `u → v` đều chỉ từ **trái sang phải** (`u` luôn đứng trước `v`). Ví dụ: môn tiên quyết phải học trước môn sau."
          },
          {
            type: "ul",
            items: [
              "**Bước 1:** Tính **bán bậc vào `d[u]`** cho mọi đỉnh `u = 1..n` (số điều kiện tiên quyết còn phải chờ trước khi làm `u`).",
              "**Bước 2:** Đưa tất cả đỉnh có **`d[u] == 0`** vào `Queue` (những việc không phải chờ ai cả!).",
              "**Bước 3:** Lặp khi `Queue` chưa rỗng: lấy `u` ra, ghi `u` vào kết quả Topo. Với mỗi đỉnh `v` kề ra từ `u` (`A[u][v] > 0`), giảm **`d[v]--`** (giả vờ xóa đỉnh `u`). Nếu `d[v] == 0` thì đẩy `v` vào `Queue`.",
              "**Nhận biết có chu trình:** Nếu kết quả Topo có ít hơn `n` đỉnh ⇒ đồ thị có chu trình, không có thứ tự Topo!"
            ]
          }
        ]
      },
      {
        heading: "2. Thuật toán Xếp hạng đồ thị (`S1, S2`) & Ứng dụng Chia kẹo",
        blocks: [
          {
            type: "p",
            text: "**Xếp hạng (`rank[u]`)** gần giống hệt Kahn, chỉ khác là xử lý **theo từng đợt (từng tầng)** bằng 2 danh sách `S1` (đợt hiện tại) và `S2` (đợt tiếp theo):"
          },
          {
            type: "ul",
            items: [
              "Gán `k = 0`. Cho tất cả đỉnh `d[u] == 0` vào `S1`.",
              "Trong khi `S1` khác rỗng: gán `rank[u] = k` cho mọi `u ∈ S1`, đồng thời giảm `d[v]--` cho các đỉnh kề `v` của `u`; đỉnh nào về `0` thì bỏ vào **`S2`** (KHÔNG bỏ vào `S1`!).",
              "Hết đợt: chép `S2` sang `S1`, tăng `k++`."
            ]
          },
          {
            type: "callout",
            kind: "tip",
            title: "Bẫy chiều cung trong bài Chia kẹo & Xếp đá (Buổi TH 4)",
            text: "• **Chia kẹo:** Nếu bé `a` đòi nhiều kẹo hơn bé `b` → ai ít kẹo hơn phải đứng **TRƯỚC** (hạng nhỏ hơn) ⇒ vẽ cung **`b → a`**! Đừng vẽ ngược `a → b`! Sau khi xếp hạng, số kẹo bé `u` nhận là **`rank[u] + 1`** (vì mỗi bé ít nhất 1 viên, còn `rank` bắt đầu từ `0`).\n• **Xếp đá / Cân đá:** Viên `u` nhẹ hơn viên `v` → vẽ cung **`u → v`**, rồi chạy Topo Sort để xếp từ nhẹ tới nặng."
          }
        ]
      }
    ],
    takeaways: [
      "Thứ tự Topo chỉ tồn tại trên DAG (đồ thị có hướng không chu trình).",
      "Kahn BFS dùng Queue + mảng bán bậc vào d[u]; nếu dùng DFS Topo thì push vào kết quả lúc THOÁT đệ quy (post-order) rồi đảo ngược.",
      "Xếp hạng dùng 2 danh sách S1, S2 để tách rạch ròi từng tầng rank = 0, 1, 2...; bài Chia kẹo vẽ cung (bé ít → bé nhiều) và cộng +1 vào rank."
    ]
  },

  {
    id: "l-09",
    chapter: 4,
    code: "4.2",
    title: "Quản lý dự án (CPM): Đỉnh ảo α/β, Thời điểm sớm nhất t[u] & Trễ nhất T[u]",
    readMin: 8,
    vizMode: "cpm",
    vizLabel: "Xem tính xuôi t[u], tính ngược T[u] & Đường găng",
    summary: "Hiểu trọn quy trình 5 bước của phương pháp đường găng CPM (bài 005 & 006 Buổi TH 4): thêm đỉnh khởi đầu α và kết thúc β, công thức max xuôi, min ngược và kiểm tra ảnh hưởng tiến độ.",
    diagram: "cpm-project",
    sections: [
      {
        heading: "1. Tại sao phải thêm 2 đỉnh ảo `α = n + 1` và `β = n + 2`?",
        blocks: [
          {
            type: "p",
            text: "Một dự án thực tế có thể có **nhiều công việc bắt đầu song song** (bán bậc vào = 0) và **nhiều công việc kết thúc độc lập** (bán bậc ra = 0). Để quy về 1 điểm khởi công duy nhất và 1 mốc hoàn thành duy nhất, CT175 thêm 2 đỉnh ảo có thời gian thi công `d[α] = 0`, `d[β] = 0`:"
          },
          {
            type: "ul",
            items: [
              "Nối cung **`α → u`** với mọi công việc `u` (`1..n`) có **bán bậc vào = 0**.",
              "Nối cung **`u → β`** với mọi công việc `u` (`1..n`) có **bán bậc ra = 0**."
            ]
          }
        ]
      },
      {
        heading: "2. Hai công thức vàng: Tính xuôi `t[u]` (MAX) & Tính ngược `T[u]` (MIN)",
        blocks: [
          {
            type: "p",
            text: "Chạy **Topo Sort** trên đồ thị `n + 2` đỉnh thu được danh sách `L` (chắc chắn `L[0] = α` và `L[n+1] = β`)."
          },
          {
            type: "table",
            caption: "Công thức cốt lõi của Quản lý dự án CPM",
            headers: ["Đại lượng", "Ý nghĩa trực quan", "Chiều duyệt Topo", "Công thức"],
            rows: [
              ["**`t[u]`** (sớm nhất)", "Phải chờ TẤT CẢ việc trước làm xong mới bắt đầu `u` được ⇒ lấy **LỚN NHẤT**", "**Xuôi** `α → ... → β`", "`t[α] = 0`; `t[u] = max(t[x] + d[x])` với mọi cung `x → u`"],
              ["**`T[u]`** (trễ nhất)", "Phải làm kịp để MỌI việc sau không bị trễ ⇒ lấy **NHỎ NHẤT**", "**Ngược** `β → ... → α`", "`T[β] = t[β]`; `T[u] = min(T[v] - d[u])` với mọi cung `u → v`"],
              ["**Công việc găng**", "Không có thời gian dự trữ (`T[u] - t[u] == 0`) — trễ 1 ngày là cả dự án trễ!", "So sánh trực tiếp", "**`t[u] == T[u]`**"],
              ["**Bài 006 (Hỏi tiến độ)**", "Bắt đầu việc `u` tại thời điểm `x` có làm trễ dự án không?", "Kiểm tra khoảng", "Không trễ ⇔ **`t[u] <= x && x <= T[u]`**"]
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "Bẫy kinh điển trong công thức `T[u]`: Trừ `d[u]` chứ KHÔNG phải `d[v]`!",
            text: "Khi tính xuôi `t[u] = max(t[x] + d[x])` (cộng thời gian của đỉnh TRƯỚC `x`). Khi tính ngược **`T[u] = min(T[v] - d[u])`** (trừ thời gian của **CHÍNH đỉnh `u`**, vì `u` cần `d[u]` ngày để hoàn thành trước mốc `T[v]`!). Rất nhiều bạn nhầm thành `T[v] - d[v]`."
          }
        ]
      }
    ],
    takeaways: [
      "Luôn thêm α = n+1 (nối tới đỉnh bậc vào 0) và β = n+2 (nhận cung từ đỉnh bậc ra 0), d[α] = d[β] = 0.",
      "Tính xuôi theo Topo: t[u] = max(t[x] + d[x]). Thời gian dự án = t[β].",
      "Tính ngược theo Topo: T[u] = min(T[v] - d[u]). Công việc găng ⇔ t[u] == T[u]."
    ]
  },

  // =========================================================================
  // CHƯƠNG 5 — CÂY KHUNG NHỎ NHẤT
  // =========================================================================
  {
    id: "l-10",
    chapter: 5,
    code: "5.1",
    title: "Cây khung nhỏ nhất (MST): Thuật toán Kruskal (DSU) & Prim",
    readMin: 8,
    vizMode: "mst",
    vizLabel: "Xem Kruskal & Prim dựng Cây khung trực quan",
    summary: "Hiểu tính chất cây khung (n đỉnh, n−1 cạnh, liên thông, không chu trình), cài đặt gọn Kruskal với Union-Find (findRoot) và phân biệt Prim vs Dijkstra chỉ khác đúng 1 phép cộng!",
    diagram: "mst-kruskal-prim",
    sections: [
      {
        heading: "1. Cây khung & Chiến lược Kruskal (Chọn CẠNH rẻ nhất)",
        blocks: [
          {
            type: "p",
            text: "**Cây khung** của đồ thị vô hướng liên thông `n` đỉnh là tập con gồm đúng **`n - 1` cạnh** kết nối đủ cả `n` đỉnh mà **không tạo chu trình**. **Cây khung nhỏ nhất (MST)** có tổng trọng số nhỏ nhất."
          },
          {
            type: "ul",
            items: [
              "**Ý tưởng Kruskal (dùng DSC):** Sắp xếp toàn bộ `m` cạnh theo **trọng số `w` tăng dần**. Duyệt lần lượt từng cạnh `(u, v, w)`: nếu `u` và `v` **chưa cùng nhóm liên thông** (`findRoot(u) != findRoot(v)`) thì chọn cạnh này vào cây khung và gộp 2 nhóm lại (`parent[root_v] = root_u`). Nếu đã cùng nhóm → **bỏ qua** (chọn vào sẽ tạo chu trình!).",
              "**Lưu ý CT175 khi in cạnh cây khung:** Đề thường yêu cầu in cạnh `(u, v)` với **`u < v`** (nếu `u > v` thì hoán đổi trước khi in) và tổng trọng số ở dòng đầu tiên."
            ]
          }
        ]
      },
      {
        heading: "2. Chiến lược Prim (Mở rộng từ 1 đỉnh — Anh em sinh đôi của Dijkstra!)",
        blocks: [
          {
            type: "p",
            text: "Nếu bạn đã thuộc code **Moore–Dijkstra** ở Buổi 3 thì bạn gần như thuộc luôn **Prim**! Chỉ khác duy nhất ý nghĩa mảng `pi[v]`:"
          },
          {
            type: "table",
            caption: "So sánh Dijkstra vs Prim — Khác nhau đúng 1 biểu thức!",
            headers: ["Tiêu chí", "Moore–Dijkstra (Đường đi ngắn nhất)", "Prim (Cây khung nhỏ nhất)"],
            rows: [
              ["Ý nghĩa `pi[v]`", "Tổng độ dài đường đi ngắn nhất từ nguồn `s` → `v`", "Trọng số **CẠNH ĐƠN** nhỏ nhất nối `v` vào cây đang xây"],
              ["Điều kiện cập nhật", "`if (pi[u] + W[u][v] < pi[v])`", "**`if (W[u][v] < pi[v])`** (KHÔNG cộng `pi[u]`!)"],
              ["Cập nhật giá trị", "`pi[v] = pi[u] + W[u][v]; p[v] = u;`", "**`pi[v] = W[u][v]; p[v] = u;`**"],
              ["Kết quả", "Khoảng cách `pi[t]`", "Tổng trọng số MST = `Σ pi[u]` (mọi `u` có `p[u] != -1`)"]
            ]
          }
        ]
      }
    ],
    takeaways: [
      "Kruskal dùng Danh sách cung (sort tăng dần w) + Union-Find findRoot(u) != findRoot(v) để tránh chu trình.",
      "Prim dùng Ma trận trọng số, gần y hệt Dijkstra nhưng so sánh W[u][v] < pi[v] (không cộng pi[u]).",
      "MST của đồ thị liên thông n đỉnh luôn có đúng n - 1 cạnh."
    ]
  },

  {
    id: "l-11",
    chapter: 5,
    code: "5.2",
    title: "Cây khung có hướng nhỏ nhất — Thuật toán Chu-Liu / Edmonds",
    readMin: 6,
    vizMode: "mst",
    vizLabel: "Ôn lại trực quan MST (Kruskal / Prim)",
    summary: "Hiểu 3 bước cốt lõi của thuật toán Chu-Liu / Edmonds (Tuần 10 phần 2): chọn cung vào nhỏ nhất cho mỗi đỉnh, co chu trình thành siêu đỉnh với công thức trọng số giảm w' = w - w_in(v) và bung lại.",
    diagram: "chuliu-edmonds",
    sections: [
      {
        heading: "1. Vì sao không dùng Kruskal/Prim cho đồ thị CÓ HƯỚNG?",
        blocks: [
          {
            type: "p",
            text: "Trong **Cây khung có hướng gốc `r` (Arborescence)**, từ gốc `r` phải đi được tới mọi đỉnh khác, và **mỗi đỉnh `v ≠ r` có ĐÚNG 1 cung đi vào** (`deg⁻(v) = 1`), còn gốc `r` có `deg⁻(r) = 0`. Nếu chọn tham lam như Kruskal/Prim, có thể xuất hiện đỉnh bị cụt đường từ `r` hoặc tạo chu trình có hướng."
          }
        ]
      },
      {
        heading: "2. Quy trình 3 bước chạy tay Chu-Liu / Edmonds (Chuẩn bài Tự học Tuần 10)",
        blocks: [
          {
            type: "ol",
            items: [
              "**Bước 1 (Chọn tham lam cung vào min):** Xóa hết cung đi vào gốc `r`. Với mỗi đỉnh `v ≠ r`, chọn đúng 1 cung `(u, v)` đi vào `v` có **trọng số nhỏ nhất** (gọi trọng số đó là `min_in[v]`). Tập hợp các cung này gọi là đồ thị xấp xỉ `H`.",
              "**Bước 2 (Kiểm tra chu trình & Co cụm):**\n• Nếu `H` **không có chu trình** → DỪNG! `H` chính là cây khung có hướng nhỏ nhất.\n• Nếu `H` **có chu trình `C`** → Gom toàn bộ đỉnh trong `C` thành 1 **siêu đỉnh `v_C`**. Mọi cung `(u, v)` đi **từ ngoài vào đỉnh `v ∈ C`** được cập nhật lại trọng số:\n**`w'(u, v_C) = w(u, v) − min_in[v]`**\n(Ý nghĩa: nếu ta dùng cung ngoài `(u, v)` để phá chu trình thì ta sẽ *bỏ* cung cũ `min_in[v]` trong chu trình nên chi phí tăng thêm chỉ là phần chênh lệch!).",
              "**Bước 3 (Đệ quy & Bung siêu đỉnh):** Lặp lại tìm cây khung trên đồ thị đã co cụm. Khi có cung đi vào siêu đỉnh `v_C` (tương ứng cung gốc `(u, v)` với `v ∈ C`), ta **giữ `(u, v)`**, **xóa cung cũ đi vào `v` trong chu trình `C`**, và giữ lại tất cả các cung còn lại của `C`."
            ]
          },
          {
            type: "callout",
            kind: "tip",
            title: "Mẹo kiểm tra nhanh kết quả Chu-Liu khi làm trắc nghiệm",
            text: "Tổng trọng số cây khung tối ưu = **(Tổng trọng số cây khung trên đồ thị đã co)** + **(Tổng trọng số tất cả các cung trong chu trình `C`)**! Luôn kiểm tra lại 2 điều kiện: gốc `r` có bậc vào `0`, mọi đỉnh khác có bậc vào `1` và không có chu trình."
          }
        ]
      }
    ],
    takeaways: [
      "Cây khung có hướng gốc r: deg-(r) = 0, mọi đỉnh khác deg-(v) = 1, không chu trình.",
      "Công thức co chu trình Chu-Liu: w'(u, v) = w(u, v) - min_in[v] cho mọi cung đi từ ngoài vào chu trình.",
      "Khi bung chu trình: thêm cung đi vào siêu đỉnh (u, v) và xóa đúng cung cũ trong chu trình đi vào v."
    ]
  },

  // =========================================================================
  // CHƯƠNG 6 — LUỒNG CỰC ĐẠI TRÊN MẠNG
  // =========================================================================
  {
    id: "l-12",
    chapter: 6,
    code: "6.1",
    title: "Mạng, Luồng hợp lệ, Lát cắt & Thuật toán Ford–Fulkerson / Edmonds–Karp",
    readMin: 9,
    vizMode: "maxflow",
    vizLabel: "Chạy từng bước Ford–Fulkerson & Lát cắt cực tiểu",
    summary: "Hiểu trực giác ống dẫn nước của bài toán Luồng cực đại, 3 điều kiện kiểm tra luồng hợp lệ (Bài 6.2), cơ chế gán nhãn thuận (+)/nghịch (−) và định lý Max-Flow Min-Cut (Bài 6.1).",
    diagram: "maxflow-cut",
    sections: [
      {
        heading: "1. Mạng & 3 Điều kiện Luồng hợp lệ (Bài TH 6.2)",
        blocks: [
          {
            type: "p",
            text: "Một **mạng** là đồ thị có hướng có đỉnh phát **`s`** (nguồn, `deg⁻(s) = 0`), đỉnh thu **`t`** (đích, `deg⁺(t) = 0`), mỗi cung `(u, v)` có **khả năng thông qua** `C[u][v] ≥ 0` (độ rộng tối đa của ống nước). Một phân phối luồng `F[u][v]` được gọi là **luồng hợp lệ** khi và chỉ khi thỏa mãn đủ 3 điều kiện:"
          },
          {
            type: "ol",
            items: [
              "**Ràng buộc khả năng thông qua:** `0 ≤ F[u][v] ≤ C[u][v]` với mọi cung `(u, v)` (nước chảy không âm và không vỡ ống).",
              "**Bảo toàn luồng tại mọi đỉnh trung gian `u ≠ s, t`:** Tổng luồng chảy VÀO `u` bằng tổng luồng chảy RA khỏi `u` (`Σ F[x][u] == Σ F[u][y]`).",
              "**Giá trị luồng `|f|`:** Tổng luồng đi ra khỏi nguồn `s` bằng tổng luồng đi vào đích `t` (và không có luồng chảy ngược vào `s` hay đi ra khỏi `t`)."
            ]
          }
        ]
      },
      {
        heading: "2. Phương pháp gán nhãn Ford–Fulkerson & Edmonds–Karp (Bài TH 6.1)",
        blocks: [
          {
            type: "p",
            text: "Để tìm luồng cực đại, ta xuất phát từ luồng bằng `0` (`F[u][v] = 0`) rồi liên tục dùng **BFS** (chính là phiên bản **Edmonds–Karp**, đảm bảo dừng trong `O(n·m²)`) để gán nhãn tìm **đường tăng luồng** từ `s` tới `t`. Mỗi đỉnh `u` mang 1 nhãn **`Label { int dir, p, sigma; }`**:"
          },
          {
            type: "ul",
            items: [
              "**Khởi tạo nhãn:** Mọi đỉnh `dir = 0` (chưa gán nhãn). Gán nhãn nguồn `s`: `dir = +1`, `p = 0`, `sigma = oo`, đẩy `s` vào Queue.",
              "**Cung thuận `u → v` (đẩy thêm nước):** Nếu `C[u][v] > 0`, `v` chưa có nhãn (`dir == 0`), và còn dư sức chứa **`F[u][v] < C[u][v]`** ⇒ gán nhãn thuận `(+1, u, min(sigma[u], C[u][v] - F[u][v]))`.",
              "**Cung nghịch `v → u` (rút bớt / hoàn luồng đã đẩy nhầm!):** Nếu `C[v][u] > 0`, `v` chưa có nhãn (`dir == 0`), và đang có luồng chảy **`F[v][u] > 0`** ⇒ gán nhãn nghịch `(-1, u, min(sigma[u], F[v][u]))`. *Chính cung nghịch là linh hồn của Ford–Fulkerson giúp sửa sai khi chọn đường tham lam ban đầu!*",
              "**Tăng luồng khi `t` nhận được nhãn:** Lấy `delta = labels[t].sigma`. Đi ngược từ `v = t` về `s`: nếu `dir == +1` thì **cộng** `F[p][v] += delta`; nếu `dir == -1` thì **trừ** `F[v][p] -= delta`! Cộng `max_flow += delta` rồi lặp lại.",
              "**Điều kiện dừng & Lát cắt cực tiểu `(S, T)`:** Khi BFS chạy hết Queue mà `t` vẫn **chưa có nhãn (`labels[t].dir == 0`)** → DỪNG! Tập **`S`** = các đỉnh **có nhãn** (`dir != 0`), tập **`T`** = các đỉnh **chưa có nhãn** (`dir == 0`). Theo định lý **Max-Flow Min-Cut**, `max_flow == C(S, T)`!"
            ]
          },
          {
            type: "callout",
            kind: "warn",
            title: "2 Bẫy chí mạng khi code Bài 6.1 Ford–Fulkerson",
            text: "1) **Chiều chỉ số của cung nghịch:** Đỉnh đang lấy từ Queue là `u`, đỉnh kề ngược là `v` (có cung `v → u`). Khi tăng luồng cho nhãn âm (`dir == -1`) tại đỉnh `v` có cha `p = labels[v].p`, phải trừ trên **`F[v][p] -= sigma`** (KHÔNG phải `F[p][v]`)!\n2) **Quên kiểm tra `C[u][v] != NO_EDGE`:** Chỉ xét cặp có cung thực sự tồn tại trong mạng."
          }
        ]
      }
    ],
    takeaways: [
      "Luồng hợp lệ: 0 ≤ F[u][v] ≤ C[u][v] và bảo toàn luồng (tổng vào = tổng ra) tại mọi đỉnh trung gian.",
      "Gán nhãn thuận (+): còn dư C[u][v] - F[u][v] > 0; Gán nhãn nghịch (−): có luồng F[v][u] > 0 để rút lại.",
      "Khi không còn gán nhãn được t: S = {đỉnh có nhãn}, T = {đỉnh chưa nhãn} là Lát cắt cực tiểu có C(S, T) = Max Flow."
    ]
  }
];
