// 48 Câu Trắc nghiệm Lý thuyết & Chạy tay chuẩn CT175 — Lý thuyết đồ thị (ĐH Cần Thơ · Thầy Thức)
// Phân bổ đều 8 câu/chương x 6 chương, bám sát toàn bộ bài Tự học Tuần 1 -> Tuần 12.

window.GRAPH_MCQ = [
  // ==================== CHƯƠNG 1: ĐỒ THỊ CƠ BẢN & BIỂU DIỄN (1..8) ====================
  {
    id: 1, chapter: 1, set: "set-co-ban", diagram: "basic-types",
    q: "Trong đồ thị vô hướng có 1 đỉnh u nối với 2 đỉnh khác bằng 2 cạnh đơn và có thêm 1 khuyên (u, u). Bậc của đỉnh u là bao nhiêu?",
    options: ["2", "3", "4", "5"],
    answer: 2, trap: true,
    explain: "Mỗi cạnh thường đóng góp +1 vào bậc đỉnh u (2 cạnh = +2), còn mỗi khuyên (u, u) có cả 2 đầu mút gắn vào u nên đóng góp +2. Tổng deg(u) = 2 + 2 = 4."
  },
  {
    id: 2, chapter: 1, set: "set-co-ban",
    q: "Theo Định lý Bắt tay (Handshaking Lemma), đồ thị vô hướng nào sau đây KHÔNG THỂ TỒN TẠI?",
    options: [
      "Đồ thị có 4 đỉnh với dãy bậc (3, 3, 2, 2)",
      "Đồ thị có 5 đỉnh với dãy bậc (4, 3, 2, 2, 1)",
      "Đồ thị có 5 đỉnh với dãy bậc (3, 3, 3, 2, 2)",
      "Đồ thị có 4 đỉnh với dãy bậc (2, 2, 2, 2)"
    ],
    answer: 2,
    explain: "Tổng bậc mọi đỉnh vô hướng luôn bằng 2m (số chẵn) ⇒ số đỉnh bậc lẻ phải là số chẵn. Dãy (3, 3, 3, 2, 2) có tổng bậc = 13 (lẻ, có 3 đỉnh bậc lẻ) nên không thể tồn tại!"
  },
  {
    id: 3, chapter: 1, set: "set-co-ban", diagram: "isomorphism",
    q: "Khi kiểm tra 2 đồ thị G1 và G2 có đẳng cấu với nhau không, điều kiện nào dưới đây là ĐỦ để kết luận ngay hai đồ thị KHÔNG đẳng cấu?",
    options: [
      "Hai đồ thị được vẽ ở hai vị trí khác nhau trên mặt phẳng",
      "Hai đồ thị có cùng số đỉnh n và số cạnh m nhưng dãy bậc khác nhau",
      "Hai đồ thị đều có cùng số đỉnh n, số cạnh m và cùng dãy bậc",
      "Một đồ thị có cạnh cắt nhau khi vẽ còn đồ thị kia không cắt nhau"
    ],
    answer: 1,
    explain: "Dãy bậc là bất biến cấu trúc: nếu hai đồ thị đẳng cấu thì dãy bậc bắt buộc phải giống hệt nhau. Chỉ cần dãy bậc khác nhau là kết luận ngay KHÔNG đẳng cấu. (Chú ý: cùng n, m, dãy bậc mới là điều kiện cần, chưa đủ!)"
  },
  {
    id: 4, chapter: 1, set: "set-co-ban", diagram: "representations",
    q: "Với đồ thị có hướng biểu diễn bằng Ma trận kề A[1..n][1..n], bán bậc vào deg⁻(u) và bán bậc ra deg⁺(u) của đỉnh u được tính như thế nào?",
    options: [
      "deg⁺(u) = tổng hàng u; deg⁻(u) = tổng cột u",
      "deg⁺(u) = tổng cột u; deg⁻(u) = tổng hàng u",
      "deg⁺(u) = deg⁻(u) = tổng hàng u",
      "deg⁺(u) = tổng hàng u + A[u][u]; deg⁻(u) = tổng cột u"
    ],
    answer: 0,
    explain: "Trong đồ thị có hướng, cung u → v ghi ở hàng u cột v (A[u][v]). Do đó tổng hàng u là tổng cung đi RA từ u (outdegree), tổng cột u là tổng cung đi VÀO u (indegree)."
  },
  {
    id: 5, chapter: 1, set: "set-co-ban", trap: true,
    q: "Đoạn code C hàm `adjacent()` dưới đây cho đồ thị VÔ HƯỚNG dùng Danh sách cung mắc những lỗi nào?",
    code: `int adjacent(Graph *pG, int u, int v) {
    for (int e = 0; e < pG->m; e++) {
        if (pG->edges[e].u == u && pG->edges[e].v == v) return 1;
        else return 0;
    }
    return 0;
}`,
    options: [
      "Chỉ thiếu kiểm tra cung ngược (v, u)",
      "Chỉ sai ở dòng else return 0 nằm trong vòng for",
      "Mắc CẢ HAI lỗi: thoát sớm ngay e = 0 do `else return 0` VÀ thiếu kiểm tra chiều ngược `(v, u)`",
      "Không có lỗi, chạy hoàn toàn đúng"
    ],
    answer: 2,
    explain: "Đặt `else return 0;` trong vòng for khiến hàm chỉ kiểm tra mỗi cung đầu tiên `e = 0` rồi thoát luôn. Đồng thời vì là đồ thị vô hướng nên phải kiểm tra cả `(e.u == v && e.v == u)`."
  },
  {
    id: 6, chapter: 1, set: "set-co-ban", trap: true,
    q: "Khi chuyển đổi từ Ma trận kề `A[1..n][1..n]` của đồ thị VÔ HƯỚNG sang Danh sách cung mà không muốn in trùng cạnh `(u, v)` và `(v, u)`, hai vòng lặp cần viết như thế nào?",
    options: [
      "`for (u = 1; u <= n; u++) for (v = 1; v <= n; v++)`",
      "`for (u = 1; u <= n; u++) for (v = u; v <= n; v++)`",
      "`for (u = 1; u <= n; u++) for (v = u + 1; v <= n; v++)` (bỏ qua luôn khuyên)",
      "`for (u = 0; u < n; u++) for (v = 0; v < n; v++)`"
    ],
    answer: 1,
    explain: "Duyệt tam giác trên `v = u .. n` giúp mỗi cạnh vô hướng `(u, v)` với `u < v` chỉ in đúng 1 lần, đồng thời vẫn in đủ các khuyên `(u, u)` trên đường chéo chính!"
  },
  {
    id: 7, chapter: 1, set: "set-co-ban",
    q: "Trong Ma trận đỉnh–cung `A[n][m]` của đơn đồ thị vô hướng (không khuyên), tổng giá trị trên mỗi CỘT `e` luôn bằng bao nhiêu?",
    options: ["0", "1", "2", "Bậc của đỉnh e"],
    answer: 2,
    explain: "Mỗi cột đại diện cho 1 cung `e = (x, y)` không khuyên, nối đúng 2 đỉnh phân biệt `x` và `y` nên trên cột `e` có đúng hai số `1` (`A[x][e] = 1, A[y][e] = 1`), tổng bằng 2."
  },
  {
    id: 8, chapter: 1, set: "set-co-ban",
    q: "Biểu diễn đồ thị nào có thời gian kiểm tra hai đỉnh `u` và `v` có kề nhau hay không nhanh nhất `O(1)`?",
    options: ["Danh sách cung (DSC)", "Ma trận kề (MTK)", "Danh sách đỉnh kề", "Ma trận đỉnh–cung (MTĐ-C)"],
    answer: 1,
    explain: "Ma trận kề chỉ cần truy cập trực tiếp 1 ô nhớ `A[u][v] > 0` mất thời gian hằng `O(1)`, đổi lại tốn bộ nhớ `O(n²)`."
  },

  // ==================== CHƯƠNG 2: DUYỆT ĐỒ THỊ, LIÊN THÔNG, TÔ MÀU & TARJAN (9..16) ====================
  {
    id: 9, chapter: 2, set: "set-co-ban", diagram: "bfs-dfs-tree",
    q: "Trên đồ thị vô hướng ở sơ đồ trên (cạnh: 1-2, 1-3, 2-3, 2-4, 2-5, 3-6), khi chạy BFS từ đỉnh 1 (duyệt đỉnh kề tăng dần), thứ tự thăm các đỉnh là gì?",
    options: ["1 → 2 → 3 → 6 → 4 → 5", "1 → 2 → 3 → 4 → 5 → 6", "1 → 3 → 6 → 2 → 5 → 4", "1 → 2 → 4 → 5 → 3 → 6"],
    answer: 1,
    explain: "BFS dùng Queue (FIFO) loang theo từng tầng: tầng 0 = {1}, tầng 1 = {2, 3}, từ 2 đẩy {4, 5}, từ 3 đẩy {6} ⇒ 1 → 2 → 3 → 4 → 5 → 6."
  },
  {
    id: 10, chapter: 2, set: "set-co-ban", trap: true,
    q: "Trong bài tập lý thuyết Tuần 2 CT175, khi cài DFS dùng Ngăn xếp (`Stack`) và đẩy các đỉnh kề theo thứ tự `v = 1 → n` vào Stack, vì sao thứ tự duyệt khác DFS Đệ quy?",
    options: [
      "Vì Stack hoạt động theo LIFO nên đỉnh kề LỚN nhất vừa đẩy sau cùng sẽ được pop ra thăm trước",
      "Vì Stack hoạt động theo FIFO giống Queue",
      "Vì DFS dùng Stack không đi sâu được",
      "Hai thuật toán luôn cho kết quả giống hệt nhau"
    ],
    answer: 0,
    explain: "Đẩy đỉnh kề từ nhỏ tới lớn (`1 → n`) vào Stack (LIFO) làm đỉnh lớn nhất nằm trên đỉnh Stack và bị lấy ra đầu tiên! Muốn DFS Stack ra đúng thứ tự DFS Đệ quy, phải đẩy đỉnh kề ngược từ `n → 1`."
  },
  {
    id: 11, chapter: 2, set: "set-co-ban", trap: true,
    q: "Điểm khác biệt chính giữa 2 phiên bản DFS đệ quy: kiểm tra `if (mark[u]) return;` NGOÀI vòng for so với kiểm tra `if (!mark[v])` TRONG vòng for là gì?",
    options: [
      "Cho hai thứ tự duyệt đỉnh hoàn toàn khác nhau",
      "Cùng thứ tự thăm đỉnh, nhưng phiên bản kiểm tra NGOÀI gọi đệ quy thừa vào các đỉnh đã được đánh dấu",
      "Phiên bản kiểm tra TRONG bị lặp vô hạn khi có chu trình",
      "Phiên bản kiểm tra NGOÀI không dựng được cây duyệt"
    ],
    answer: 1,
    explain: "Thứ tự thăm đỉnh giống hệt nhau, nhưng nếu không kiểm tra `!mark[v]` trước khi gọi `dfs(v)` trong vòng for thì hàm vẫn gọi đệ quy vào `v` rồi mới gặp `if (mark[v]) return;` ở đầu hàm — tốn thêm số lời gọi đệ quy."
  },
  {
    id: 12, chapter: 2, set: "set-co-ban", diagram: "cycle-bipartite", trap: true,
    q: "Khi dùng DFS tô 3 màu (`WHITE`, `GRAY`, `BLACK`) kiểm tra chu trình trên đồ thị CÓ HƯỚNG, điều kiện nào khẳng định ĐỒ THỊ CÓ CHU TRÌNH?",
    options: [
      "Từ đỉnh `u` đi tới đỉnh kề `v` có `color[v] == BLACK`",
      "Từ đỉnh `u` đi tới đỉnh kề `v` có `color[v] == GRAY`",
      "Từ đỉnh `u` đi tới bất kỳ đỉnh `v` nào có `color[v] != WHITE`",
      "Đồ thị có đỉnh bậc vào ≥ 2"
    ],
    answer: 1,
    explain: "Chỉ khi gặp `color[v] == GRAY` (đỉnh tổ tiên đang mở trên nhánh đệ quy hiện tại) mới là cung ngược tạo chu trình! Gặp `BLACK` chỉ là hai nhánh hội tụ về một đỉnh đã duyệt xong trước đó."
  },
  {
    id: 13, chapter: 2, set: "set-co-ban",
    q: "Trong bài kiểm tra chu trình đồ thị VÔ HƯỚNG bằng DFS `dfs(G, u, parent)`, vì sao cần có câu lệnh `if (v == parent) continue;`?",
    options: [
      "Để tránh đi ngược lại đúng cạnh vừa dùng từ `parent` sang `u` rồi hiểu nhầm thành chu trình độ dài 2",
      "Để đồ thị không bị tràn bộ nhớ Stack",
      "Để sắp xếp đỉnh kề theo thứ tự tăng dần",
      "Để biến đồ thị vô hướng thành có hướng"
    ],
    answer: 0,
    explain: "Cạnh vô hướng `(parent, u)` lưu ở cả `A[parent][u]` và `A[u][parent]`. Khi đang ở `u`, `parent` đang màu `GRAY`, nên nếu không bỏ qua `v == parent` thì mọi đồ thị có ít nhất 1 cạnh đều bị báo nhầm có chu trình!"
  },
  {
    id: 14, chapter: 2, set: "set-co-ban", diagram: "cycle-bipartite",
    q: "Phát biểu nào sau đây là ĐÚNG về Đồ thị phân đôi (Bipartite Graph)?",
    options: [
      "Đồ thị phân đôi khi và chỉ khi đồ thị không có bất kỳ chu trình nào",
      "Đồ thị phân đôi khi và chỉ khi đồ thị KHÔNG chứa chu trình độ dài lẻ",
      "Mọi đồ thị liên thông đều là đồ thị phân đôi",
      "Đồ thị đầy đủ K3 (tam giác) là đồ thị phân đôi"
    ],
    answer: 1,
    explain: "Định lý kinh điển: Đồ thị phân đôi (tô được bằng 2 màu không 2 đỉnh kề nào cùng màu) ⇔ không chứa chu trình độ dài lẻ (ví dụ tam giác C3, ngũ giác C5). Chu trình độ dài chẵn (C4, C6) vẫn phân đôi bình thường!"
  },
  {
    id: 15, chapter: 2, set: "set-co-ban", diagram: "tarjan-scc", trap: true,
    q: "Trong thuật toán Tarjan tìm các Bộ phận Liên thông Mạnh (SCC), khi nào ta biết đỉnh `u` là đỉnh chốt gốc của một SCC và tiến hành pop khỏi Stack?",
    options: [
      "Khi `num[u] < min_num[u]`",
      "Khi `num[u] == min_num[u]` (sau khi đã duyệt xong hết các đỉnh kề của `u`)",
      "Khi `on_stack[u] == 0`",
      "Khi `num[u] == 1`"
    ],
    answer: 1,
    explain: "`num[u] == min_num[u]` nghĩa là không có đường nào từ `u` hoặc nhánh con của `u` leo ngược lên được tổ tiên cao hơn `u` còn trên Stack ⇒ `u` cùng toàn bộ đỉnh nằm phía trên `u` trong Stack tạo thành trọn vẹn 1 SCC."
  },
  {
    id: 16, chapter: 2, set: "set-co-ban", diagram: "euler-hamilton",
    q: "Một đồ thị vô hướng liên thông có **Chu trình Euler** khi và chỉ khi:",
    options: [
      "Có đúng 2 đỉnh bậc lẻ",
      "Tất cả mọi đỉnh đều có bậc chẵn",
      "Mọi đỉnh có bậc ≥ n/2",
      "Đồ thị là cây (m = n - 1)"
    ],
    answer: 1,
    explain: "Định lý Euler: đồ thị vô hướng liên thông có Chu trình Euler ⇔ mọi đỉnh bậc chẵn; có Đường đi Euler (không khép kín) ⇔ có đúng 2 đỉnh bậc lẻ."
  },

  // ==================== CHƯƠNG 3: ĐƯỜNG ĐI NGẮN NHẤT (17..24) ====================
  {
    id: 17, chapter: 3, set: "set-nang-cao", diagram: "dijkstra-demo",
    q: "Điều kiện bắt buộc để thuật toán Moore–Dijkstra luôn tìm ra đường đi ngắn nhất chính xác là gì?",
    options: [
      "Đồ thị phải là vô hướng",
      "Đồ thị không được có chu trình",
      "Tất cả trọng số các cung đều KHÔNG ÂM (`w ≥ 0`)",
      "Tất cả trọng số các cung phải dương chặt (`w > 0`)"
    ],
    answer: 2,
    explain: "Moore–Dijkstra đúng với mọi trọng số không âm (`w ≥ 0`, kể cả `w = 0`). Chỉ cần có dù chỉ 1 cạnh trọng số âm (`w < 0`), tính chất tham lam chốt đỉnh min có thể bị phá vỡ!"
  },
  {
    id: 18, chapter: 3, set: "set-nang-cao", trap: true,
    q: "Trong bài Mê cung số (Number Maze — Buổi TH 3), nhiều ô trong lưới có giá trị `0`. Nếu cài Dijkstra bằng ma trận trọng số `W[u][v]`, ta nên chọn hằng số `NO_EDGE` bằng bao nhiêu?",
    options: ["`0`", "`1`", "`-1` (hoặc một hằng âm không xuất hiện trong trọng số)", "`999`"],
    answer: 2,
    explain: "Nếu dùng `NO_EDGE = 0` thì mọi cạnh đi vào ô có giá trị `0` sẽ bị nhầm là *không có đường đi*! Với trọng số không âm, luôn dùng `#define NO_EDGE -1`."
  },
  {
    id: 19, chapter: 3, set: "set-nang-cao",
    q: "Trong bài Mê cung số lưới kích thước `M` hàng × `N` cột (chỉ số `0 ≤ i < M, 0 ≤ j < N`), công thức ánh xạ ô `(i, j)` thành chỉ số đỉnh `1 .. M*N` là gì?",
    options: ["`u = i * M + j + 1`", "`u = i * N + j + 1`", "`u = j * N + i + 1`", "`u = (i + 1) * (j + 1)`"],
    answer: 1,
    explain: "Mỗi hàng có `N` ô, nên trước hàng `i` đã có `i * N` ô; cộng thêm vị trí cột `j` và `+1` (vì đỉnh CT175 đánh số từ 1) ⇒ `u = i * N + j + 1`."
  },
  {
    id: 20, chapter: 3, set: "set-nang-cao", diagram: "bellman-negcycle",
    q: "Với đồ thị `n` đỉnh, `m` cung, thuật toán Bellman–Ford cần lặp bao nhiêu vòng thư giãn toàn bộ `m` cung để đảm bảo tìm được đường đi ngắn nhất (khi không có chu trình âm)?",
    options: ["`n` vòng", "`n - 1` vòng", "`m - 1` vòng", "`log n` vòng"],
    answer: 1,
    explain: "Đường đi đơn ngắn nhất giữa 2 đỉnh trên đồ thị `n` đỉnh đi qua tối đa `n - 1` cung. Mỗi vòng lặp thư giãn đúng ít nhất 1 cung tiếp theo của đường đi ngắn nhất nên cần tối đa `n - 1` vòng (độ phức tạp `O(n·m)`)."
  },
  {
    id: 21, chapter: 3, set: "set-nang-cao", trap: true,
    q: "Trong Bellman–Ford, điều gì xảy ra nếu ta QUÊN kiểm tra `if (pi[u] == oo) continue;` trước lệnh `if (pi[u] + w < pi[v])`?",
    options: [
      "Chương trình vẫn chạy hoàn toàn đúng",
      "Các đỉnh chưa tới được (`pi[u] = oo`) có cạnh âm `w < 0` sẽ cập nhật sai `pi[v] = oo + w < oo`, thậm chí báo nhầm có chu trình âm",
      "Chương trình bị lỗi biên dịch",
      "Chỉ làm chậm chương trình thêm 1 vòng lặp"
    ],
    answer: 1,
    explain: "Vì `oo` trong C là một số nguyên hữu hạn (như `999999999`), khi cộng với `w = -5` thì `999999994 < 999999999` thành TRUE! Đây là lỗi kinh điển nhất khi cài Bellman–Ford."
  },
  {
    id: 22, chapter: 3, set: "set-nang-cao",
    q: "Trong bài Extended Traffic (Bài 8 Buổi TH 3), trọng số của cung `u → v` theo độ bận rộn `b[u], b[v]` là gì và khi nào ta in dấu `?`?",
    options: [
      "`w = (b[v] - b[u])²`; in `?` khi không tới được",
      "`w = (b[v] - b[u])³`; in `?` khi không tới được, bị ảnh hưởng bởi chu trình âm, hoặc `pi[t] < 3`",
      "`w = |b[v] - b[u]|`; in `?` khi `pi[t] == 0`",
      "`w = b[u] + b[v]`; dùng Dijkstra"
    ],
    answer: 1,
    explain: "Extended Traffic có trọng số lập phương `(b[v] - b[u])³` nên có thể âm (phải dùng Bellman–Ford). Nếu `t` không tới được, bị ảnh hưởng chu trình âm, hoặc tổng chi phí `< 3` đều phải in `?`."
  },
  {
    id: 23, chapter: 3, set: "set-nang-cao", trap: true,
    q: "Thứ tự 3 vòng lặp chuẩn của thuật toán Floyd–Warshall tìm đường đi ngắn nhất giữa mọi cặp đỉnh là gì, và dấu hiệu phát hiện chu trình âm là gì?",
    options: [
      "`for (u) for (v) for (k)` — Chu trình âm khi `pi[1][n] < 0`",
      "`for (k) for (u) for (v)` — Chu trình âm khi tồn tại đỉnh `u` có `pi[u][u] < 0`",
      "`for (u) for (k) for (v)` — Chu trình âm khi mọi `pi[u][v] < 0`",
      "`for (k) for (u) for (v)` — Chu trình âm khi `pi[u][v] == oo`"
    ],
    answer: 1,
    explain: "Đỉnh trung gian `k` BẮT BUỘC phải nằm ở vòng lặp ngoài cùng. Khởi tạo `pi[u][u] = 0`; nếu sau thuật toán có bất kỳ `pi[u][u] < 0` tức là có đường đi từ `u` quay lại chính `u` với tổng trọng số âm!"
  },
  {
    id: 24, chapter: 3, set: "set-nang-cao",
    q: "Trong bài nâng cao Đếm số đường đi ngắn nhất từ `s` đến `t` (mở rộng Dijkstra với mảng `cnt[]`), khi xét cung `(u, v, w)` có `pi[u] + w == pi[v]`, ta cập nhật `cnt[v]` như thế nào?",
    options: [
      "`cnt[v] = cnt[u];`",
      "`cnt[v] += cnt[u];`",
      "`cnt[v]++;`",
      "Không cập nhật gì cả"
    ],
    answer: 1,
    explain: "Khi tìm thấy đường ngắn hơn hẳn (`<`) thì thay mới `cnt[v] = cnt[u]`. Khi tìm thấy thêm đường có cùng độ dài ngắn nhất (`==`) thì cộng dồn `cnt[v] += cnt[u]`."
  },

  // ==================== CHƯƠNG 4: TOPO, XẾP HẠNG & QUẢN LÝ DỰ ÁN CPM (25..32) ====================
  {
    id: 25, chapter: 4, set: "set-nang-cao", diagram: "topo-rank",
    q: "Một đồ thị có hướng tồn tại Thứ tự Topo khi và chỉ khi nào?",
    options: [
      "Đồ thị liên thông mạnh",
      "Đồ thị có hướng KHÔNG chứa chu trình (DAG)",
      "Mọi đỉnh đều có bán bậc vào bằng 1",
      "Đồ thị là cây khung"
    ],
    answer: 1,
    explain: "Nếu có chu trình (ví dụ `1 → 2 → 1`), không thể xếp `1` vừa đứng trước vừa đứng sau `2`. Vì vậy chỉ DAG (Directed Acyclic Graph) mới có thứ tự Topo."
  },
  {
    id: 26, chapter: 4, set: "set-nang-cao",
    q: "Trong thuật toán Kahn (Topo Sort theo chiều rộng), những đỉnh nào được đưa vào hàng đợi `Queue` ngay ở bước khởi tạo?",
    options: [
      "Các đỉnh có bán bậc ra `outdegree(u) == 0`",
      "Các đỉnh có bán bậc vào `indegree(u) == 0`",
      "Chỉ duy nhất đỉnh 1",
      "Các đỉnh có tổng bậc lớn nhất"
    ],
    answer: 1,
    explain: "Đỉnh có bán bậc vào `d[u] == 0` là những đỉnh không phụ thuộc vào đỉnh nào đứng trước nó nên được xếp đầu tiên."
  },
  {
    id: 27, chapter: 4, set: "set-nang-cao",
    q: "Khi cài Thứ tự Topo bằng DFS (chiều sâu), ta thu được thứ tự Topo hợp lệ bằng cách nào?",
    options: [
      "In đỉnh ngay khi vừa vào hàm DFS (pre-order)",
      "Đưa đỉnh vào danh sách lúc THOÁT khỏi hàm DFS (post-order), sau đó ĐẢO NGƯỢC danh sách",
      "In các đỉnh có bậc giảm dần",
      "Chỉ duyệt từ đỉnh 1 rồi dừng"
    ],
    answer: 1,
    explain: "Trong DFS, mọi hậu duệ `v` của `u` đều thoát đệ quy TRƯỚC `u`. Do đó danh sách post-order là thứ tự Topo bị ngược — chỉ cần đảo ngược lại là được thứ tự Topo chuẩn!"
  },
  {
    id: 28, chapter: 4, set: "set-nang-cao", trap: true,
    q: "Trong bài Chia kẹo (ứng dụng Xếp hạng đồ thị — Buổi TH 4), nếu bé `a` đòi nhiều kẹo hơn bé `b` thì ta phải thêm cung nào vào đồ thị và số kẹo của bé `u` tính sao?",
    options: [
      "Thêm cung `a → b`; số kẹo = `rank[u]`",
      "Thêm cung `b → a`; số kẹo = `rank[u] + 1`",
      "Thêm cung `a → b`; số kẹo = `rank[u] + 1`",
      "Thêm cạnh vô hướng `(a, b)`; số kẹo = `deg(u)`"
    ],
    answer: 1,
    explain: "Bé ít kẹo hơn (`b`) phải có hạng nhỏ hơn bé đòi nhiều kẹo hơn (`a`) ⇒ vẽ cung `b → a`. Vì `rank` bắt đầu từ `0` mà mỗi bé phải có ít nhất `1` viên nên số kẹo = `rank[u] + 1`."
  },
  {
    id: 29, chapter: 4, set: "set-nang-cao", diagram: "cpm-project",
    q: "Trong bài Quản lý dự án (CPM), hai đỉnh ảo `α = n + 1` và `β = n + 2` được nối như thế nào?",
    options: [
      "Nối `α → u` cho mọi `u` có bán bậc vào = 0; nối `u → β` cho mọi `u` có bán bậc ra = 0; `d[α] = d[β] = 0`",
      "Nối `α` tới tất cả mọi đỉnh `1..n`; nối tất cả `1..n` tới `β`",
      "Nối `α → 1` và `n → β`",
      "Nối `β → α` để tạo chu trình khép kín"
    ],
    answer: 0,
    explain: "`α` nối tới các công việc khởi công (không phụ thuộc việc nào, bán bậc vào = 0), các công việc kết thúc (bán bậc ra = 0) nối tới `β`, cả hai có thời gian thi công bằng 0."
  },
  {
    id: 30, chapter: 4, set: "set-nang-cao", diagram: "cpm-project",
    q: "Công thức tính thời điểm bắt đầu SỚM NHẤT `t[u]` (duyệt xuôi theo Topo) là gì?",
    options: [
      "`t[u] = min(t[x] + d[x])` với mọi cung `x → u`",
      "`t[u] = max(t[x] + d[x])` với mọi cung `x → u`",
      "`t[u] = max(t[x] + d[u])` với mọi cung `x → u`",
      "`t[u] = Σ d[x]` với mọi cung `x → u`"
    ],
    answer: 1,
    explain: "Công việc `u` chỉ được bắt đầu khi TẤT CẢ công việc tiên quyết `x` đều đã hoàn thành (tại thời điểm `t[x] + d[x]`) ⇒ phải chờ người xong MUỘN NHẤT ⇒ lấy `max(t[x] + d[x])`."
  },
  {
    id: 31, chapter: 4, set: "set-nang-cao", diagram: "cpm-project", trap: true,
    q: "Công thức tính thời điểm bắt đầu TRỄ NHẤT `T[u]` (duyệt ngược theo Topo) là gì?",
    options: [
      "`T[u] = min(T[v] - d[v])` với mọi cung `u → v`",
      "`T[u] = min(T[v] - d[u])` với mọi cung `u → v`",
      "`T[u] = max(T[v] - d[u])` với mọi cung `u → v`",
      "`T[u] = T[β] - d[u]`"
    ],
    answer: 1,
    explain: "Bẫy kinh điển! Công việc `u` phải kết thúc kịp mốc `T[v]` của mọi công việc sau `v`, mà bản thân `u` tốn `d[u]` thời gian nên phải bắt đầu trễ nhất lúc `T[v] - d[u]`, và lấy `min` để không làm trễ bất kỳ việc sau nào!"
  },
  {
    id: 32, chapter: 4, set: "set-nang-cao", diagram: "cpm-project",
    q: "Trong Bài 006 (Quản lý dự án phần mềm), công việc `u` bắt đầu tại thời điểm `x` sẽ KHÔNG làm chậm tiến độ chung của dự án khi và chỉ khi nào?",
    options: [
      "`x == t[u]`",
      "`t[u] <= x && x <= T[u]`",
      "`x <= t[β]`",
      "`t[u] == T[u]`"
    ],
    answer: 1,
    explain: "Việc `u` không thể bắt đầu trước `t[u]` (vì việc trước chưa xong) và không được bắt đầu sau `T[u]` (sẽ đẩy lùi ngày hoàn thành dự án) ⇒ điều kiện an toàn là `t[u] <= x <= T[u]`."
  },

  // ==================== CHƯƠNG 5: CÂY KHUNG NHỎ NHẤT & CHU-LIU (33..40) ====================
  {
    id: 33, chapter: 5, set: "set-nang-cao",
    q: "Một cây khung của đồ thị vô hướng liên thông có `n` đỉnh luôn có bao nhiêu cạnh?",
    options: ["`n` cạnh", "`n - 1` cạnh", "`n + 1` cạnh", "`2n - 1` cạnh"],
    answer: 1,
    explain: "Cây gồm `n` đỉnh liên thông không chu trình luôn có đúng `n - 1` cạnh."
  },
  {
    id: 34, chapter: 5, set: "set-nang-cao", diagram: "mst-kruskal-prim",
    q: "Trong thuật toán Kruskal, điều kiện `findRoot(u) != findRoot(v)` dùng để kiểm tra điều gì?",
    options: [
      "Kiểm tra `u` và `v` có kề nhau không",
      "Kiểm tra xem việc thêm cạnh `(u, v)` có tạo thành chu trình hay không",
      "Kiểm tra trọng số cạnh `(u, v)` có dương không",
      "Kiểm tra `u < v` hay không"
    ],
    answer: 1,
    explain: "Nếu `findRoot(u) == findRoot(v)` tức `u` và `v` đã liên thông với nhau sẵn trong rừng đang xây ⇒ thêm cạnh `(u, v)` chắc chắn tạo chu trình nên phải loại!"
  },
  {
    id: 35, chapter: 5, set: "set-nang-cao", trap: true,
    q: "Sự khác nhau cốt lõi giữa bước cập nhật mảng `pi[v]` trong thuật toán **Prim** và **Moore–Dijkstra** là gì?",
    options: [
      "Prim kiểm tra `W[u][v] < pi[v]` (chỉ xét cạnh đơn); Dijkstra kiểm tra `pi[u] + W[u][v] < pi[v]` (cộng dồn đường đi)",
      "Prim chỉ chạy trên đồ thị có hướng; Dijkstra chỉ chạy trên vô hướng",
      "Prim không dùng mảng `mark[]`; Dijkstra có dùng",
      "Không có sự khác nhau nào"
    ],
    answer: 0,
    explain: "Prim tối ưu trọng số của cạnh nối đỉnh `v` vào tập cây đang xây (`W[u][v]`), hoàn toàn không cộng dồn quãng đường từ gốc `pi[u]` như Dijkstra!"
  },
  {
    id: 36, chapter: 5, set: "set-nang-cao",
    q: "Nếu một đồ thị vô hướng có trọng số các cạnh đôi một KHÁC NHAU từng cặp một (không có 2 cạnh bằng trọng số nhau), số lượng Cây khung nhỏ nhất (MST) có thể có là:",
    options: ["Có thể có vô số MST", "Chắc chắn DUY NHẤT 1 MST (nếu đồ thị liên thông)", "Luôn có ít nhất 2 MST", "Kruskal và Prim sẽ cho ra 2 tổng trọng số khác nhau"],
    answer: 1,
    explain: "Tính chất cắt (Cut Property): khi mọi cạnh có trọng số phân biệt, MST của đồ thị liên thông là duy nhất — cả Kruskal và Prim đều ra đúng 1 tập cạnh giống hệt nhau."
  },
  {
    id: 37, chapter: 5, set: "set-nang-cao",
    q: "Thuật toán Kruskal phù hợp nhất với cách biểu diễn đồ thị nào trong C?",
    options: ["Danh sách cung (DSC) — dễ sắp xếp mảng `edges[0..m-1]` theo trọng số `w`", "Ma trận đỉnh–cung", "Danh sách đỉnh kề", "Ma trận trọng số `W[n][n]`"],
    answer: 0,
    explain: "Kruskal chỉ cần sắp xếp toàn bộ `m` cạnh theo trọng số tăng dần rồi duyệt từng cạnh một — Danh sách cung là lựa chọn tự nhiên và gọn nhất."
  },
  {
    id: 38, chapter: 5, set: "set-nang-cao", diagram: "chuliu-edmonds",
    q: "Trong thuật toán Chu-Liu / Edmonds tìm cây khung có hướng nhỏ nhất gốc `r`, điều kiện của một cây khung có hướng hợp lệ là gì?",
    options: [
      "Mọi đỉnh có bậc ra bằng 1",
      "Gốc `r` có bậc vào = 0, mọi đỉnh khác `r` có bậc vào = 1, và không có chu trình",
      "Mọi đỉnh đều có bậc vào bằng bậc ra",
      "Chỉ cần chọn `n - 1` cung nhỏ nhất bất kỳ"
    ],
    answer: 1,
    explain: "Cây khung có hướng (arborescence) gốc `r` đảm bảo từ `r` có đúng 1 đường đi có hướng tới mọi đỉnh khác ⇔ `deg⁻(r) = 0`, `deg⁻(v) = 1` (∀v ≠ r), không chu trình."
  },
  {
    id: 39, chapter: 5, set: "set-nang-cao", diagram: "chuliu-edmonds", trap: true,
    q: "Khi co một chu trình `C` thành siêu đỉnh `v_C` trong Chu-Liu / Edmonds, cung `(u, v)` đi TỪ NGOÀI `C` VÀO đỉnh `v ∈ C` có trọng số mới `w'` bằng bao nhiêu?",
    options: [
      "`w'(u, v_C) = w(u, v) + min_in[v]`",
      "`w'(u, v_C) = w(u, v) - min_in[v]` (trừ trọng số cung vào `v` đang nằm trong chu trình `C`)",
      "`w'(u, v_C) = w(u, v)` giữ nguyên",
      "`w'(u, v_C) = min_in[v]`"
    ],
    answer: 1,
    explain: "Nếu chọn cung ngoài `(u, v)` đi vào `v`, ta sẽ phá chu trình bằng cách BỎ đi cung cũ có trọng số `min_in[v]` đi vào `v` ⇒ chi phí tăng ròng chỉ là `w(u, v) - min_in[v]`!"
  },
  {
    id: 40, chapter: 5, set: "set-nang-cao",
    q: "Nếu đồ thị vô hướng có trọng số gồm `n` đỉnh nhưng KHÔNG liên thông (có 2 BPLT), khi chạy Kruskal kết thúc thì số cạnh thu được trong tập `T` là bao nhiêu?",
    options: ["`n - 1`", "`n - 2` (tạo thành rừng khung nhỏ nhất)", "`n`", "`0`"],
    answer: 1,
    explain: "Với `k` bộ phận liên thông, Kruskal tạo thành rừng khung gồm `n - k` cạnh. Muốn kiểm tra có tồn tại cây khung của cả đồ thị không, chỉ cần kiểm tra `cnt == n - 1`."
  },

  // ==================== CHƯƠNG 6: LUỒNG CỰC ĐẠI TRÊN MẠNG (41..48) ====================
  {
    id: 41, chapter: 6, set: "set-nang-cao",
    q: "Điều kiện bảo toàn luồng (Flow Conservation) trong bài Kiểm tra luồng hợp lệ (Bài 6.2) áp dụng cho những đỉnh nào?",
    options: [
      "Tất cả mọi đỉnh kể cả nguồn `s` và đích `t`",
      "Tất cả các đỉnh trung gian `u ≠ s` và `u ≠ t` (tổng luồng vào `u` == tổng luồng ra `u`)",
      "Chỉ áp dụng cho nguồn `s`",
      "Chỉ áp dụng cho đỉnh có bậc chẵn"
    ],
    answer: 1,
    explain: "Nguồn `s` chỉ phát luồng (tổng ra = `|f|`), đích `t` chỉ thu luồng (tổng vào = `|f|`), còn mọi đỉnh trung gian không tự sinh hay giữ lại nước nên tổng luồng vào phải bằng tổng luồng ra."
  },
  {
    id: 42, chapter: 6, set: "set-nang-cao", diagram: "maxflow-cut",
    q: "Trong phương pháp gán nhãn Ford–Fulkerson, khi nào đỉnh `u` (đã có nhãn) được phép gán nhãn THUẬN `(+u, σ)` cho đỉnh `v` (chưa có nhãn) qua cung `u → v`?",
    options: [
      "Khi `F[u][v] == C[u][v]`",
      "Khi `F[u][v] < C[u][v]` (cung chưa bão hòa, lượng dư `C[u][v] - F[u][v] > 0`)",
      "Khi `F[u][v] > 0`",
      "Khi `C[u][v] == 0`"
    ],
    answer: 1,
    explain: "Chỉ khi cung thuận còn chỗ trống (`C[u][v] - F[u][v] > 0`) mới đẩy thêm được luồng qua đó, với lượng tối đa có thể đẩy tới `v` là `min(sigma[u], C[u][v] - F[u][v])`."
  },
  {
    id: 43, chapter: 6, set: "set-nang-cao", diagram: "maxflow-cut", trap: true,
    q: "Tại sao trong thuật toán Ford–Fulkerson phải xét thêm **cung nghịch `v → u`** (gán nhãn âm `dir = -1`) khi `F[v][u] > 0`?",
    options: [
      "Để cho phép đẩy luồng vượt quá khả năng thông qua `C[v][u]`",
      "Để có thể 'rút lại / chuyển hướng' phần luồng đã đẩy không tối ưu ở các bước trước sang đường khác tốt hơn",
      "Chỉ để làm đẹp lát cắt",
      "Không cần cung nghịch vẫn luôn tìm ra luồng cực đại"
    ],
    answer: 1,
    explain: "Nếu bỏ cung nghịch, việc chọn sai 1 đường tăng luồng tham lam ở bước đầu có thể làm kẹt mạng ở giá trị dưới mức cực đại! Cung nghịch giúp hoàn tác luồng và chứng minh đạt tối ưu toàn cục."
  },
  {
    id: 44, chapter: 6, set: "set-nang-cao", trap: true,
    q: "Khi cập nhật tăng luồng dọc đường từ `t` về `s`, nếu đỉnh `v` mang nhãn NGHỊCH (`labels[v].dir == -1`, cha `p = labels[v].p`), câu lệnh C đúng là gì?",
    options: [
      "`F[p][v] += sigma;`",
      "`F[p][v] -= sigma;`",
      "`F[v][p] -= sigma;`",
      "`F[v][p] += sigma;`"
    ],
    answer: 2,
    explain: "Nhãn nghịch trên `v` xuất phát từ cung gốc chiều `v → p` đang có luồng `F[v][p] > 0`. Rút bớt luồng trên cung đó nghĩa là giảm **`F[v][p] -= sigma`**!"
  },
  {
    id: 45, chapter: 6, set: "set-nang-cao", diagram: "maxflow-cut",
    q: "Theo Định lý Max-Flow Min-Cut, giá trị luồng cực đại `|f|_max` bằng đại lượng nào sau đây?",
    options: [
      "Tổng khả năng thông qua của tất cả các cung trong mạng",
      "Khả năng thông qua NHỎ NHẤT trong số mọi lát cắt `(S, T)` tách nguồn `s ∈ S` khỏi đích `t ∈ T`",
      "Khả năng thông qua LỚN NHẤT của một lát cắt",
      "Độ dài đường đi ngắn nhất từ `s` đến `t`"
    ],
    answer: 1,
    explain: "Mọi luồng đều bị chặn trên bởi khả năng thông qua của bất kỳ lát cắt `(S, T)` nào (`|f| ≤ C(S, T)`), và dấu bằng xảy ra tại lát cắt cực tiểu khi không còn đường tăng luồng."
  },
  {
    id: 46, chapter: 6, set: "set-nang-cao", diagram: "maxflow-cut",
    q: "Khi tính khả năng thông qua `C(S, T)` của một lát cắt `(S, T)`, ta cộng `C[u][v]` của những cung nào?",
    options: [
      "Chỉ các cung đi theo chiều từ `S` sang `T` (`u ∈ S, v ∈ T`)",
      "Cả cung từ `S → T` lẫn cung từ `T → S`",
      "Chỉ các cung nằm bên trong tập `S`",
      "Hiệu giữa cung `S → T` và cung `T → S`"
    ],
    answer: 0,
    explain: "Định nghĩa chuẩn: `C(S, T) = Σ C[u][v]` chỉ lấy với `u ∈ S` và `v ∈ T` (cung đi ngược từ `T → S` KHÔNG tính vào khả năng thông qua lát cắt!)."
  },
  {
    id: 47, chapter: 6, set: "set-nang-cao",
    q: "Điểm nâng cấp của thuật toán **Edmonds–Karp** so với phương pháp Ford–Fulkerson tổng quát là gì?",
    options: [
      "Dùng DFS tìm đường tăng luồng dài nhất",
      "Dùng **BFS (hàng đợi Queue)** để luôn chọn đường tăng luồng có **số cung ít nhất**, đảm bảo thời gian đa thức `O(n·m²)`",
      "Chỉ chạy trên đồ thị vô hướng",
      "Không cần mảng `labels[]`"
    ],
    answer: 1,
    explain: "Ford–Fulkerson dùng DFS chọn đường tùy ý có thể chạy rất chậm (thậm chí không dừng với số vô tỉ). Dùng BFS (Edmonds–Karp) đảm bảo tìm đường ít cung nhất và dừng trong tối đa `O(n·m)` đợt lặp."
  },
  {
    id: 48, chapter: 6, set: "set-nang-cao", diagram: "maxflow-cut",
    q: "Khi thuật toán Edmonds–Karp kết thúc (hết Queue mà đích `t` vẫn có `labels[t].dir == 0`), tập đỉnh `S` và `T` của lát cắt cực tiểu được xác định như thế nào?",
    options: [
      "`S` = các đỉnh có nhãn (`dir != 0`), `T` = các đỉnh chưa có nhãn (`dir == 0`)",
      "`S` = chỉ mình nguồn `s`, `T` = tất cả đỉnh còn lại",
      "`S` = các đỉnh có bậc vào 0, `T` = các đỉnh còn lại",
      "`S` = các đỉnh chưa có nhãn, `T` = các đỉnh có nhãn"
    ],
    answer: 0,
    explain: "Ngay khi không gán nhãn tới `t` được nữa, tập `S = {u | labels[u].dir != 0}` chứa `s` và `T = {u | labels[u].dir == 0}` chứa `t`. Mọi cung đi từ `S → T` lúc đó đều đã bão hòa (`F == C`) và mọi cung ngược `T → S` đều có `F == 0`!"
  }
];
