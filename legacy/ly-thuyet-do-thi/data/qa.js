// 36 Flashcard 3D (Hỏi–Đáp & Điền khuyết) + Sổ tay Tổng hợp CT175 (Bảng so sánh, Khung code C & 12 Bẫy phòng thi)

window.GRAPH_QA = [
  // CHƯƠNG 1 (1..6)
  { id: 1, chapter: 1, type: "qa", q: "Phân biệt khái niệm Kề (adjacent) và Liên thuộc (incident)?", a: "• Kề: quan hệ giữa 2 ĐỈNH có cung nối trực tiếp (u kề v).\n• Liên thuộc: quan hệ giữa 1 ĐỈNH và 1 CUNG (u liên thuộc cung e = (u, v)).", note: "Đỉnh trong CT175 luôn đánh số từ 1 đến n." },
  { id: 2, chapter: 1, type: "blank", q: "Điền khuyết: Trong đồ thị vô hướng, mỗi khuyên `(u, u)` đóng góp [ ... ] vào bậc của đỉnh `u`, và tổng bậc mọi đỉnh luôn bằng [ ... ].", a: "+2 (hai đơn vị); 2m (hai lần số cung)", full: "Trong đồ thị vô hướng, mỗi khuyên `(u, u)` đóng góp +2 vào bậc của đỉnh `u`, và tổng bậc mọi đỉnh luôn bằng 2m (Định lý bắt tay)." },
  { id: 3, chapter: 1, type: "qa", q: "Trong đa đồ thị vô hướng có khuyên dùng Ma trận kề `A[u][v]`, viết `add_edge()` và `degree()` sao cho không bị nhân đôi khuyên?", a: "• `add_edge`: `A[u][v]++; if (u != v) A[v][u]++; m++;`\n• `degree(u)`: cộng tổng hàng `u` rồi cộng thêm `+ A[u][u]` (vì mỗi khuyên đóng góp 2 bậc).", note: "Nếu viết `A[u][v]++; A[v][u]++;` không có `if (u != v)` thì `A[u][u]` sẽ thành 2 rồi cộng tiếp thành 4!" },
  { id: 4, chapter: 1, type: "qa", q: "Cách nhanh nhất để liệt kê đỉnh kề của `u` theo thứ tự TĂNG DẦN và KHÔNG TRÙNG trên Danh sách cung (DSC)?", a: "Duyệt `for (int v = 1; v <= pG->n; v++)` rồi gọi `if (adjacent(pG, u, v)) printf(\"%d \", v);`. Không cần sort và tự lọc sạch đa cung!", note: "Mẹo cực hay của Bài 6 Buổi TH 1." },
  { id: 5, chapter: 1, type: "qa", q: "Nêu 4 bất biến lọc nhanh để loại hai đồ thị KHÔNG đẳng cấu?", a: "1) Số đỉnh `n`.\n2) Số cung `m`.\n3) Dãy bậc (sau khi sắp xếp).\n4) Số chu trình ngắn (tam giác C3, tứ giác C4) & tính liên thông / phân đôi.", note: "Bất biến chỉ là điều kiện CẦN; để khẳng định đẳng cấu phải chỉ ra song ánh bảo toàn quan hệ kề." },
  { id: 6, chapter: 1, type: "qa", q: "Khi chuyển Ma trận kề vô hướng sang Danh sách cung, tại sao vòng lặp trong phải chạy `for (v = u; v <= n; v++)`?", a: "Vì ma trận kề vô hướng đối xứng (`A[u][v] == A[v][u]`). Chạy `v = u..n` chỉ quét tam giác trên + đường chéo chính, tránh in trùng mỗi cạnh 2 lần mà vẫn không bỏ sót khuyên `(u, u)`." },

  // CHƯƠNG 2 (7..12)
  { id: 7, chapter: 2, type: "qa", q: "So sánh cấu trúc dữ liệu và đặc trưng duyệt của BFS và DFS?", a: "• BFS dùng Queue (FIFO) → loang theo từng tầng, tìm được đường đi ít cung nhất trên đồ thị không trọng số.\n• DFS dùng Stack (LIFO) hoặc Đệ quy → đi sâu hết 1 nhánh rồi mới quay lui (backtrack)." },
  { id: 8, chapter: 2, type: "qa", q: "Tại sao DFS dùng Stack (đẩy kề 1 → n) cho thứ tự duyệt khác DFS Đệ quy (duyệt kề 1 → n)?", a: "Vì Stack là LIFO: đẩy `1 → n` thì đỉnh kề LỚN nhất nằm trên đỉnh Stack và bị pop ra đầu tiên, trong khi DFS đệ quy đi vào đỉnh kề NHỎ nhất trước.", note: "Muốn DFS Stack ra đúng thứ tự Đệ quy, hãy đẩy kề ngược từ `n → 1`." },
  { id: 9, chapter: 2, type: "blank", q: "Điền khuyết: Kiểm tra chu trình đồ thị CÓ HƯỚNG dùng 3 màu `WHITE, GRAY, BLACK`: có chu trình khi gặp đỉnh màu [ ... ]; gặp đỉnh màu [ ... ] thì KHÔNG phải chu trình.", a: "GRAY; BLACK", full: "Kiểm tra chu trình đồ thị CÓ HƯỚNG dùng 3 màu WHITE, GRAY, BLACK: có chu trình khi gặp đỉnh màu GRAY; gặp đỉnh màu BLACK thì KHÔNG phải chu trình." },
  { id: 10, chapter: 2, type: "qa", q: "Tại sao kiểm tra chu trình đồ thị VÔ HƯỚNG phải truyền thêm tham số `parent`?", a: "Để bỏ qua cạnh vô hướng quay ngược về đúng cha trực tiếp (`if (v == parent) continue;`). Nếu không, mọi cạnh vô hướng đơn lẻ đều bị hiểu nhầm là chu trình độ dài 2." },
  { id: 11, chapter: 2, type: "qa", q: "Ý nghĩa của `num[u]`, `min_num[u]` và điều kiện `else if (on_stack[v])` trong thuật toán Tarjan?", a: "• `num[u]`: thứ tự thăm đỉnh `u`.\n• `min_num[u]`: `num` nhỏ nhất của tổ tiên còn trên Stack mà nhánh `u` với tới được.\n• `on_stack[v]`: ngăn cung chéo tới SCC cũ đã pop làm sai lệch `min_num[u]`.\n• Khi `num[u] == min_num[u]` → pop Stack tới `u` tách 1 SCC." },
  { id: 12, chapter: 2, type: "qa", q: "Phân biệt điều kiện tồn tại Chu trình Euler vs Đường đi Euler (vô hướng liên thông) và Thuật toán Fleury?", a: "• Chu trình Euler: MỌI đỉnh bậc chẵn (0 đỉnh lẻ).\n• Đường đi Euler: ĐÚNG 2 đỉnh bậc lẻ.\n• Fleury: đi qua cung nào xóa cung đó, tránh đi qua CẦU trừ khi hết lựa chọn khác." },

  // CHƯƠNG 3 (13..18)
  { id: 13, chapter: 3, type: "qa", q: "Nêu điều kiện sử dụng và độ phức tạp bản MTK của Moore–Dijkstra, Bellman–Ford và Floyd–Warshall?", a: "• Moore–Dijkstra: 1 nguồn, trọng số KHÔNG ÂM (`w ≥ 0`), `O(n²)`.\n• Bellman–Ford: 1 nguồn, trọng số ÂM được, bắt chu trình âm, `O(n·m)`.\n• Floyd–Warshall: MỌI cặp đỉnh, trọng số ÂM được, bắt chu trình âm, `O(n³)`." },
  { id: 14, chapter: 3, type: "blank", q: "Điền khuyết: Trong Bellman–Ford, vòng lặp thư giãn chạy [ ... ] lần; chạy thêm vòng thứ [ ... ] để phát hiện chu trình âm; và bắt buộc có lệnh [ ... ] trước khi thư giãn.", a: "n - 1; n; if (pi[u] == oo) continue;", full: "Trong Bellman–Ford, vòng lặp thư giãn chạy n - 1 lần; chạy thêm vòng thứ n để phát hiện chu trình âm; và bắt buộc có lệnh `if (pi[u] == oo) continue;` trước khi thư giãn." },
  { id: 15, chapter: 3, type: "qa", q: "Cách biến đổi bài toán Mê cung số (`M × N`) thành đồ thị chạy Dijkstra?", a: "Đánh số ô `(i, j)` thành đỉnh `u = i * N + j + 1`. Nối cung có hướng tới 4 ô kề `(ni, nj)` với trọng số `W[u][v] = grid[ni][nj]`. Nhớ dùng `NO_EDGE = -1` (vì ô có thể bằng 0)!" },
  { id: 16, chapter: 3, type: "qa", q: "Trong Floyd–Warshall, thứ tự 3 vòng lặp và cách phát hiện chu trình âm là gì?", a: "• Vòng `k` (đỉnh trung gian) PHẢI nằm ngoài cùng: `for (k) for (u) for (v)`.\n• Chu trình âm ⇔ sau khi chạy xong, tồn tại đỉnh `u` sao cho `pi[u][u] < 0`." },
  { id: 17, chapter: 3, type: "qa", q: "Cách mở rộng Dijkstra để đếm SỐ LƯỢNG đường đi ngắn nhất `cnt[v]`?", a: "Khởi tạo `cnt[s] = 1`. Khi thư giãn `(u, v)`:\n• Nếu `pi[u] + w < pi[v]`: `pi[v] = pi[u] + w; cnt[v] = cnt[u];`\n• Nếu `pi[u] + w == pi[v]`: `cnt[v] += cnt[u];`" },
  { id: 18, chapter: 3, type: "qa", q: "Trong bài Extended Traffic (Bài 8 Buổi TH 3), trọng số cung và điều kiện in `?` là gì?", a: "Trọng số `w(u, v) = (b[v] - b[u])³`. In `?` khi `pi[t] == oo` (không tới được), HOẶC `t` bị ảnh hưởng bởi chu trình âm (`neg[t] == 1`), HOẶC `pi[t] < 3`." },

  // CHƯƠNG 4 (19..24)
  { id: 19, chapter: 4, type: "qa", q: "Trình bày ý tưởng thuật toán Kahn tìm Thứ tự Topo (chiều rộng)?", a: "Tính bán bậc vào `d[u]`. Đưa các đỉnh `d[u] == 0` vào Queue. Lặp: lấy `u` ghi vào kết quả Topo, giảm `d[v]--` cho mọi đỉnh kề ra `v`; nếu `d[v] == 0` thì đẩy `v` vào Queue." },
  { id: 20, chapter: 4, type: "qa", q: "Khác biệt giữa Topo Kahn (1 Queue) và Xếp hạng đồ thị (2 danh sách `S1, S2`)?", a: "Xếp hạng xử lý theo từng ĐỢT: gán `rank[u] = k` cho toàn bộ đỉnh trong `S1`, những đỉnh mới giảm về `d[v] == 0` được bỏ sang `S2` (đợt sau). Hết `S1` mới chép `S2 → S1` và `k++`." },
  { id: 21, chapter: 4, type: "blank", q: "Điền khuyết: Bài Chia kẹo: nếu bé `a` đòi nhiều kẹo hơn bé `b` thì vẽ cung [ ... ], sau khi xếp hạng thì số kẹo bé `u` nhận bằng [ ... ].", a: "b → a; rank[u] + 1", full: "Bài Chia kẹo: nếu bé a đòi nhiều kẹo hơn bé b thì vẽ cung b → a, sau khi xếp hạng thì số kẹo bé u nhận bằng rank[u] + 1." },
  { id: 22, chapter: 4, type: "qa", q: "Cách thêm 2 đỉnh ảo `α = n+1` và `β = n+2` trong Quản lý dự án (CPM)?", a: "Gán `d[α] = d[β] = 0`. Nối `α → u` với mọi `u` có bán bậc vào = 0; nối `u → β` với mọi `u` có bán bậc ra = 0." },
  { id: 23, chapter: 4, type: "qa", q: "Ghi nhớ hai công thức tính xuôi `t[u]` và tính ngược `T[u]` trong CPM?", a: "• Xuôi (sớm nhất): `t[α] = 0`; `t[u] = max(t[x] + d[x])` với mọi `x → u`.\n• Ngược (trễ nhất): `T[β] = t[β]`; `T[u] = min(T[v] - d[u])` với mọi `u → v` (CHÚ Ý trừ `d[u]`, không phải `d[v]`!)." },
  { id: 24, chapter: 4, type: "qa", q: "Điều kiện nhận biết Công việc găng và điều kiện không trễ tiến độ (Bài 006 Dự án phần mềm)?", a: "• Công việc găng ⇔ `t[u] == T[u]` (thời gian dự trữ = 0).\n• Bắt đầu việc `u` tại thời điểm `x` không làm trễ dự án ⇔ `t[u] <= x && x <= T[u]`." },

  // CHƯƠNG 5 (25..30)
  { id: 25, chapter: 5, type: "qa", q: "Nêu quy trình thuật toán Kruskal tìm Cây khung nhỏ nhất (MST)?", a: "1) Sắp xếp `m` cạnh theo trọng số `w` tăng dần.\n2) Khởi tạo `parent[u] = u`.\n3) Duyệt từng cạnh `(u, v, w)`: nếu `findRoot(u) != findRoot(v)` thì gộp `parent[rv] = ru`, thêm cạnh vào MST và cộng `sum_w += w`." },
  { id: 26, chapter: 5, type: "blank", q: "Điền khuyết: Khác biệt duy nhất giữa Prim và Dijkstra là bước cập nhật `pi[v]`: Prim kiểm tra [ ... ] và gán [ ... ] (KHÔNG cộng `pi[u]`).", a: "W[u][v] < pi[v]; pi[v] = W[u][v]; p[v] = u;", full: "Khác biệt duy nhất giữa Prim và Dijkstra là bước cập nhật pi[v]: Prim kiểm tra W[u][v] < pi[v] và gán pi[v] = W[u][v]; p[v] = u; (KHÔNG cộng pi[u])." },
  { id: 27, chapter: 5, type: "qa", q: "Định dạng in cạnh cây khung thường gặp trên Moodle CT175 (Bài 5.1 & 5.2)?", a: "Dòng 1 in tổng trọng số `sum_w`. Các dòng sau in `u v w` với điều kiện đỉnh nhỏ đứng trước (`u < v`, nếu `u > v` thì hoán đổi trước khi in)." },
  { id: 28, chapter: 5, type: "qa", q: "Khi nào nên chọn Kruskal và khi nào nên chọn Prim?", a: "• Kruskal (`O(m log m)`): đồ thị thưa, input đã là Danh sách cung.\n• Prim (`O(n²)`): đồ thị dày, input là Ma trận trọng số (tương tự code Dijkstra)." },
  { id: 29, chapter: 5, type: "qa", q: "Công thức cập nhật trọng số cung khi co chu trình `C` trong thuật toán Chu-Liu / Edmonds?", a: "Với mọi cung `(u, v)` đi TỪ NGOÀI `C` VÀO đỉnh `v ∈ C`: `w'(u, v_C) = w(u, v) - min_in[v]` (trừ trọng số cung vào `v` hiện nằm trong chu trình `C`)." },
  { id: 30, chapter: 5, type: "qa", q: "Khi bung siêu đỉnh `v_C` trong Chu-Liu / Edmonds, ta xóa cung nào trong chu trình `C`?", a: "Giả sử cây khung đồ thị co chọn cung gốc `(u, v)` đi vào `v ∈ C` ⇒ ta GIỮ `(u, v)`, XÓA đúng cung cũ thuộc `C` đi vào `v`, và giữ toàn bộ các cung còn lại của `C`." },

  // CHƯƠNG 6 (31..36)
  { id: 31, chapter: 6, type: "qa", q: "Nêu đủ 3 điều kiện kiểm tra Luồng hợp lệ (Bài 6.2)?", a: "1) `0 <= F[u][v] <= C[u][v]` với mọi cung.\n2) Bảo toàn luồng: tại mọi đỉnh trung gian `u ≠ s, t`, tổng luồng vào `u` == tổng luồng ra `u`.\n3) `in[s] == 0`, `out[t] == 0` và `out[s] == in[t]`." },
  { id: 32, chapter: 6, type: "qa", q: "Cấu trúc nhãn `Label` trong Ford–Fulkerson CT175 gồm 3 trường nào?", a: "`typedef struct { int dir, p, sigma; } Label;`\n• `dir`: `0` (chưa nhãn), `+1` (nhãn thuận), `-1` (nhãn nghịch).\n• `p`: đỉnh cha gán nhãn.\n• `sigma`: lượng luồng tối đa có thể tăng tới đỉnh này." },
  { id: 33, chapter: 6, type: "blank", q: "Điền khuyết: Khi tăng luồng từ `t` về `s`: nếu `labels[v].dir > 0` thì cập nhật [ ... ]; nếu `labels[v].dir < 0` thì cập nhật [ ... ].", a: "F[p][v] += sigma; F[v][p] -= sigma", full: "Khi tăng luồng từ t về s: nếu labels[v].dir > 0 thì cập nhật F[p][v] += sigma; nếu labels[v].dir < 0 thì cập nhật F[v][p] -= sigma." },
  { id: 34, chapter: 6, type: "qa", q: "Điều kiện gán nhãn thuận và nhãn nghịch từ đỉnh `u` đã có nhãn sang đỉnh `v` chưa có nhãn?", a: "• Thuận (`u → v`): `C[u][v] > 0 && F[u][v] < C[u][v]` ⇒ `dir = +1, p = u, sigma = min(sigma[u], C[u][v] - F[u][v])`.\n• Nghịch (`v → u`): `C[v][u] > 0 && F[v][u] > 0` ⇒ `dir = -1, p = u, sigma = min(sigma[u], F[v][u])`." },
  { id: 35, chapter: 6, type: "qa", q: "Phát biểu Định lý Max-Flow Min-Cut và cách đọc Lát cắt cực tiểu `(S, T)` khi thuật toán dừng?", a: "Giá trị luồng cực đại = khả năng thông qua nhỏ nhất của mọi lát cắt `(S, T)`. Khi BFS không gán nhãn tới `t` được nữa: `S` = tập đỉnh có nhãn (`dir != 0`), `T` = tập đỉnh chưa có nhãn (`dir == 0`)." },
  { id: 36, chapter: 6, type: "qa", q: "Khi tính khả năng thông qua `C(S, T)` của lát cắt, có cộng cung đi ngược từ `T → S` không?", a: "KHÔNG! Chỉ cộng `C[u][v]` của các cung đi đúng chiều từ `u ∈ S` sang `v ∈ T`." }
];

window.GRAPH_HANDBOOK = {
  tables: [
    {
      title: "1. Bảng ánh xạ nhanh: Đọc đề bài CT175 → Chọn đúng Thuật toán!",
      headers: ["Từ khóa / Bài toán trên Moodle CT175", "Mô hình hóa đồ thị", "Thuật toán C cần dùng"],
      rows: [
        ["Qua đảo, Tôn Ngộ Không, đếm BPLT", "Vô hướng, không trọng số", "BFS hoặc DFS + vòng `for (u=1..n)`"],
        ["Thuyền trưởng Haddock, phát hiện xung đột phụ thuộc", "Có hướng (`u` trước `v` ⇒ `u → v`)", "DFS 3 màu (`WHITE/GRAY/BLACK`), gặp `GRAY` ⇒ có chu trình"],
        ["Phân chia đội bóng (2 nhóm không ghét nhau)", "Vô hướng (ghét nhau nối cạnh)", "Tô 2 màu (`BLUE/RED`), xung đột `color[v]==color[u]`"],
        ["Come and Go (mọi cặp đi lại được với nhau)", "Có hướng (`p=1` 1 chiều, `p=2` 2 chiều)", "Tarjan SCC → kiểm tra `scc_count == 1`"],
        ["Đường đi ngắn nhất `w ≥ 0`, Mê cung số, Ô kiều", "Trọng số không âm (`NO_EDGE = -1`)", "Moore–Dijkstra (`pi[]`, `p[]`, `mark[]`)"],
        ["Trọng số âm, Chu trình âm, Extended Traffic", "Danh sách cung `(u, v, w)`", "Bellman–Ford (`n-1` vòng + kiểm tra vòng `n`)"],
        ["Đường đi ngắn nhất MỌI cặp đỉnh", "Ma trận `pi[u][v]`", "Floyd–Warshall (`k → u → v`, `pi[u][u] < 0`)"],
        ["Xếp đá / Cân đá, thứ tự môn tiên quyết", "DAG (`u` trước `v` ⇒ `u → v`)", "Topo Sort (Kahn BFS dùng `d[u]` hoặc DFS đảo)"],
        ["Chia kẹo (bé `a` nhiều hơn bé `b`)", "DAG (`b → a`!)", "Xếp hạng `rank[]` (`S1, S2`) → kẹo = `rank[u] + 1`"],
        ["Dự án xây nhà / Dự án phần mềm (tiến độ)", "DAG + đỉnh ảo `α, β`", "CPM: xuôi `t[u]=max`, ngược `T[u]=min(T[v]-d[u])`"],
        ["Nối cáp / xây đường tổng chi phí nhỏ nhất", "Vô hướng có trọng số", "Kruskal (DSC + DSU) hoặc Prim (`W[u][v] < pi[v]`)"],
        ["Mạng đường ống nước, lát cắt `(S, T)`", "Có hướng `C[u][v]`, `F[u][v]`", "Edmonds–Karp (Ford–Fulkerson + BFS gán nhãn)"]
      ]
    },
    {
      title: "2. Bảng độ phức tạp & Cấu trúc biểu diễn khuyên dùng trong CT175",
      headers: ["Thuật toán", "Biểu diễn C dễ code nhất", "Độ phức tạp (bản CT175)", "Chú ý khởi tạo quan trọng"],
      rows: [
        ["BFS / DFS", "Ma trận kề `A[MAX_N][MAX_N]`", "`O(n²)`", "`mark[1..n] = 0`, bọc `for (u=1..n)`"],
        ["Tarjan (SCC)", "Ma trận kề `A[MAX_N][MAX_N]`", "`O(n²)`", "`num[1..n] = -1`, `k = 1`, `on_stack[1..n] = 0`"],
        ["Moore–Dijkstra", "Ma trận trọng số `W[][]`", "`O(n²)`", "`NO_EDGE = -1`, `pi[s] = 0`, còn lại `oo`"],
        ["Bellman–Ford", "Danh sách cung `edges[]`", "`O(n·m)`", "`if (pi[u] == oo) continue;`"],
        ["Floyd–Warshall", "Ma trận `pi[n][n]`", "`O(n³)`", "`pi[u][u] = 0`, vòng `k` ngoài cùng"],
        ["Kahn Topo / Ranking", "Ma trận kề + `d[n]`", "`O(n²)`", "Tính đúng bán bậc vào `d[u]`"],
        ["Kruskal", "Danh sách cung + `parent[]`", "`O(m²)` hoặc `O(m log m)`", "`parent[u] = u`, chuẩn hóa `u < v`"],
        ["Prim", "Ma trận trọng số `W[][]`", "`O(n²)`", "Cập nhật `W[u][v] < pi[v]` (KHÔNG cộng `pi[u]`)"],
        ["Edmonds–Karp", "Ma trận `C[][]`, `F[][]`", "`O(n²·m)` / `O(n·m²)`", "Xóa `labels[u].dir = 0` mỗi vòng lặp"]
      ]
    }
  ],
  templates: [
    {
      title: "Khung 1: Bộ Queue & Stack C thuần siêu gọn (dùng xuyên suốt Buổi 2, 4, 6)",
      filename: "queue_stack_c.c",
      code: [
        "#include <stdio.h>",
        "#define MAX_N 105",
        "",
        "// --- QUEUE (FIFO) ---",
        "typedef struct { int data[MAX_N * 5], front, rear; } Queue;",
        "void init_q(Queue *Q) { Q->front = 0; Q->rear = -1; }",
        "int empty_q(Queue *Q) { return Q->front > Q->rear; }",
        "void push_q(Queue *Q, int x) { Q->data[++Q->rear] = x; }",
        "int pop_q(Queue *Q) { return Q->data[Q->front++]; }",
        "",
        "// --- STACK (LIFO) ---",
        "typedef struct { int data[MAX_N * 5], top; } Stack;",
        "void init_s(Stack *S) { S->top = -1; }",
        "int empty_s(Stack *S) { return S->top < 0; }",
        "void push_s(Stack *S, int x) { S->data[++S->top] = x; }",
        "int pop_s(Stack *S) { return S->data[S->top--]; }"
      ].join("\n")
    },
    {
      title: "Khung 2: Đọc dữ liệu chuẩn & Test file cục bộ bằng freopen()",
      filename: "io_template.c",
      code: [
        "int main() {",
        "    // Mở dòng dưới khi test trên máy bằng file input.txt,",
        "    // NHỚ COMMENT LẠI trước khi nộp lên Moodle CodeRunner!",
        "    // freopen(\"dt.txt\", \"r\", stdin);",
        "    int n, m, u, v, w;",
        "    scanf(\"%d%d\", &n, &m);",
        "    // Đọc m cung...",
        "    return 0;",
        "}"
      ].join("\n")
    },
    {
      title: "Khung 3: DSU (Union-Find) siêu ngắn cho Kruskal (Buổi 5)",
      filename: "dsu_kruskal.c",
      code: [
        "int parent[MAX_N];",
        "int findRoot(int u) {",
        "    while (parent[u] != u) u = parent[u];",
        "    return u;",
        "}",
        "// Trong main():",
        "// for (int u = 1; u <= n; u++) parent[u] = u;",
        "// int ru = findRoot(u), rv = findRoot(v);",
        "// if (ru != rv) { parent[rv] = ru; /* chọn cạnh (u, v) */ }"
      ].join("\n")
    }
  ],
  errata: [
    { id: "B1", chapter: 1, title: "Quên nhân 2 bậc cho cung khuyên (u, u)", detail: "Trong đồ thị vô hướng, 1 khuyên `(u, u)` đóng góp `+2` vào `deg(u)`. DSC phải tách 2 lệnh `if`; MTK phải cộng thêm `A[u][u]` trong `degree()` và chỉ `A[v][u]++` khi `u != v`." },
    { id: "B2", chapter: 1, title: "Đặt `else return 0;` bên trong vòng for của `adjacent()`", detail: "Hàm sẽ thoát ngay sau khi kiểm tra mỗi cung `e = 0` thay vì duyệt hết `0..m-1`. Luôn đặt `return 0;` ở NGOÀI vòng `for`." },
    { id: "B3", chapter: 1, title: "In trùng cung khi chuyển MTK vô hướng → DSC", detail: "Vì ma trận kề vô hướng đối xứng, chạy `v = 1..n` sẽ in cả `(u,v)` và `(v,u)`. Bắt buộc duyệt `for (v = u; v <= n; v++)`." },
    { id: "B4", chapter: 2, title: "Nhầm thứ tự DFS Stack đẩy `1..n` với DFS Đệ quy", detail: "Stack là LIFO nên đẩy kề `1..n` sẽ pop đỉnh lớn nhất trước — ra thứ tự khác DFS Đệ quy! Kiểm tra kỹ đề yêu cầu dùng Stack hay Đệ quy." },
    { id: "B5", chapter: 2, title: "Gặp đỉnh BLACK trong đồ thị có hướng tưởng là chu trình", detail: "Chỉ gặp `GRAY` (đang mở trên ngăn xếp đệ quy) mới là chu trình! Gặp `BLACK` chỉ là nhánh hội tụ (ví dụ `1→2→4` và `1→3→4`)." },
    { id: "B6", chapter: 2, title: "Quên `else if (on_stack[v])` và `on_stack[w] = 0` trong Tarjan", detail: "Thiếu `on_stack[v]` sẽ cho phép cung chéo sang SCC cũ kéo tụt `min_num[u]`, gộp sai hai SCC riêng biệt thành một." },
    { id: "B7", chapter: 2, title: "Chỉ gọi DFS/BFS từ đỉnh 1 mà quên đồ thị không liên thông", detail: "Luôn bọc vòng `for (u = 1; u <= n; u++) if (!mark[u]) ...` khi bài yêu cầu duyệt toàn bộ đồ thị, kiểm tra chu trình, phân đôi hay Tarjan." },
    { id: "B8", chapter: 3, title: "Đặt `NO_EDGE = 0` trong Dijkstra / Prim khi đồ thị có cạnh trọng số 0", detail: "Đặc biệt chết ở bài **Mê cung số** (ô có số `0`). Luôn đặt `#define NO_EDGE -1`." },
    { id: "B9", chapter: 3, title: "Quên `if (pi[u] == oo) continue;` trong Bellman–Ford", detail: "Đỉnh cô lập có `pi[u] = oo` cộng cạnh âm `w < 0` làm `oo + w < oo` thành TRUE và báo ảo chu trình âm!" },
    { id: "B10", chapter: 3, title: "Đặt sai thứ tự 3 vòng lặp Floyd–Warshall", detail: "Vòng `k` (đỉnh trung gian) BẮT BUỘC ở ngoài cùng (`k → u → v`). Ngoài ra kiểm tra `pi[u][k] != oo && pi[k][v] != oo` tránh cộng tràn/sai với cạnh âm." },
    { id: "B11", chapter: 4, title: "Vẽ ngược chiều cung bài Chia kẹo & Trừ nhầm `d[v]` trong CPM", detail: "Chia kẹo: `a` đòi nhiều hơn `b` ⇒ vẽ `b → a`, số kẹo = `rank[u] + 1`. CPM: tính ngược phải trừ `d[u]` (`T[v] - d[u]`), KHÔNG trừ `d[v]`!" },
    { id: "B12", chapter: 5, title: "Cài Prim nhầm công thức Dijkstra (`pi[u] + W[u][v]`) & Cung nghịch Ford–Fulkerson", detail: "Prim chỉ so sánh `W[u][v] < pi[v]`. Còn trong Ford–Fulkerson, nhãn âm `dir < 0` phải giảm luồng trên **`F[v][p] -= sigma`** (không phải `F[p][v]`)!" }
  ],
  sources: [
    { title: "CT175 — Lý thuyết đồ thị (Thầy Thức)", detail: "Hệ thống Moodle thực hành Khoa KHMT — Trường CNTT&TT, Đại học Cần Thơ (thkhmt.ctu.edu.vn), 13 tuần học & 6 buổi thực hành bằng C thuần." },
    { title: "Kenneth H. Rosen — Discrete Mathematics and Its Applications", detail: "Giáo trình tham khảo chuẩn của môn CT175 (bản dịch tiếng Việt: Phạm Văn Thiều, Đặng Hữu Thịnh, NXB Giáo dục)." }
  ]
};
