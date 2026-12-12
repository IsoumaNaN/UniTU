import type { LabTestCase } from "@/types/study";

export interface CSamplePreset {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  files: Record<string, string>;
  stdin: string;
  testCases: LabTestCase[];
}

export const C_PLAYGROUND_SAMPLES: CSamplePreset[] = [
  {
    id: "mtk-stdin",
    label: "1. Nhập/Xuất Ma trận kề (stdin)",
    shortLabel: "MTK (stdin)",
    description:
      "Buổi 1 CT175: Đọc đa đồ thị vô hướng (có khuyên) từ stdin bằng scanf, in ma trận kề A[u][v] và bậc từng đỉnh.",
    stdin: "4 5\n1 2\n1 3\n2 3\n1 2\n1 1\n",
    files: {
      "main.c": `#include <stdio.h>

#define MAX_N 105

typedef struct {
    int n, m;
    int A[MAX_N][MAX_N];
} Graph;

void init_graph(Graph *pG, int n) {
    pG->n = n;
    pG->m = 0;
    for (int u = 1; u <= n; u++) {
        for (int v = 1; v <= n; v++) {
            pG->A[u][v] = 0;
        }
    }
}

void add_edge(Graph *pG, int u, int v) {
    pG->A[u][v]++;
    if (u != v) {
        pG->A[v][u]++;
    }
    pG->m++;
}

int degree(Graph *pG, int u) {
    int d = 0;
    for (int v = 1; v <= pG->n; v++) {
        d += pG->A[u][v];
    }
    return d + pG->A[u][u]; // Khuyên trên đường chéo cộng thêm 1 (tổng +2)
}

int main(void) {
    Graph G;
    int n, m, u, v;
    if (scanf("%d%d", &n, &m) != 2) {
        return 0;
    }
    init_graph(&G, n);
    for (int e = 0; e < m; e++) {
        if (scanf("%d%d", &u, &v) == 2) {
            add_edge(&G, u, v);
        }
    }

    for (u = 1; u <= G.n; u++) {
        for (v = 1; v <= G.n; v++) {
            printf("%d ", G.A[u][v]);
        }
        printf("\\n");
    }

    for (u = 1; u <= G.n; u++) {
        printf("deg(%d) = %d\\n", u, degree(&G, u));
    }
    return 0;
}
`,
      "dt1.txt": "4 4\n1 2\n1 3\n2 3\n1 1\n",
    },
    testCases: [
      {
        id: "mtk-1",
        name: "Đa cung + khuyên cơ bản",
        stdin: "4 5\n1 2\n1 3\n2 3\n1 2\n1 1\n",
        expectedStdout:
          "1 2 1 0\n2 0 1 0\n1 1 0 0\n0 0 0 0\ndeg(1) = 5\ndeg(2) = 3\ndeg(3) = 2\ndeg(4) = 0",
      },
      {
        id: "mtk-2",
        name: "Đồ thị đơn tam giác K3",
        stdin: "3 3\n1 2\n2 3\n1 3\n",
        expectedStdout: "0 1 1\n1 0 1\n1 1 0\ndeg(1) = 2\ndeg(2) = 2\ndeg(3) = 2",
      },
    ],
  },
  {
    id: "fopen-dt1-out",
    label: "2. Đọc dt1.txt & Ghi out.txt bằng fopen",
    shortLabel: "fopen (dt1 → out)",
    description:
      "Dùng fopen(\"dt1.txt\", \"r\") để đọc đồ thị từ file ảo, tính đỉnh bậc lớn nhất và ghi kết quả sang out.txt bằng fopen(\"out.txt\", \"w\").",
    stdin: "",
    files: {
      "main.c": `#include <stdio.h>

#define MAX_N 105

int main(void) {
    FILE *fin = fopen("dt1.txt", "r");
    if (fin == NULL) {
        fprintf(stderr, "Khong mo duoc file dt1.txt!\\n");
        return 1;
    }

    int n, m;
    if (fscanf(fin, "%d%d", &n, &m) != 2) {
        fclose(fin);
        return 1;
    }

    int deg[MAX_N] = {0};
    for (int e = 0; e < m; e++) {
        int u, v;
        if (fscanf(fin, "%d%d", &u, &v) == 2) {
            deg[u]++;
            deg[v]++; // Khuyên (u, u) tự động cộng +2
        }
    }
    fclose(fin);

    int best_u = 1;
    for (int u = 2; u <= n; u++) {
        if (deg[u] > deg[best_u]) {
            best_u = u;
        }
    }

    FILE *fout = fopen("out.txt", "w");
    if (fout == NULL) {
        fprintf(stderr, "Khong ghi duoc file out.txt!\\n");
        return 1;
    }
    for (int u = 1; u <= n; u++) {
        fprintf(fout, "deg(%d) = %d\\n", u, deg[u]);
    }
    fprintf(fout, "Max: %d %d\\n", best_u, deg[best_u]);
    fclose(fout);

    printf("Da doc dt1.txt (%d dinh, %d cung) va ghi ket qua vao out.txt!\\n", n, m);
    printf("Dinh bac lon nhat: %d (bac %d)\\n", best_u, deg[best_u]);
    return 0;
}
`,
      "dt1.txt": "5 6\n1 2\n1 3\n2 3\n2 4\n2 5\n3 3\n",
    },
    testCases: [
      {
        id: "fopen-1",
        name: "Đọc dt1.txt & sinh đúng out.txt",
        files: {
          "dt1.txt": "5 6\n1 2\n1 3\n2 3\n2 4\n2 5\n3 3\n",
        },
        expectedStdout:
          "Da doc dt1.txt (5 dinh, 6 cung) va ghi ket qua vao out.txt!\nDinh bac lon nhat: 2 (bac 4)",
        expectedFiles: {
          "out.txt":
            "deg(1) = 2\ndeg(2) = 4\ndeg(3) = 4\ndeg(4) = 1\ndeg(5) = 1\nMax: 2 4",
        },
      },
      {
        id: "fopen-2",
        name: "Đỉnh có khuyên đứng bậc cao nhất",
        files: {
          "dt1.txt": "3 3\n1 2\n3 3\n3 3\n",
        },
        expectedStdout:
          "Da doc dt1.txt (3 dinh, 3 cung) va ghi ket qua vao out.txt!\nDinh bac lon nhat: 3 (bac 4)",
        expectedFiles: {
          "out.txt": "deg(1) = 1\ndeg(2) = 1\ndeg(3) = 4\nMax: 3 4",
        },
      },
    ],
  },
  {
    id: "freopen-loop-degree",
    label: "3. freopen(\"dt1.txt\", \"r\", stdin) tính bậc có khuyên",
    shortLabel: "freopen (khuyên)",
    description:
      "Dùng freopen(\"dt1.txt\", \"r\", stdin) chuyển hướng stdin sang file ảo, cài Danh sách cung với degree() tách 2 lệnh if tính đúng khuyên (+2) và liệt kê neighbours(u).",
    stdin: "",
    files: {
      "main.c": `#include <stdio.h>

#define MAX_M 500

typedef struct {
    int u, v;
} Edge;

typedef struct {
    int n, m;
    Edge edges[MAX_M];
} Graph;

void init_graph(Graph *pG, int n) {
    pG->n = n;
    pG->m = 0;
}

void add_edge(Graph *pG, int u, int v) {
    if (pG->m >= MAX_M) return;
    pG->edges[pG->m].u = u;
    pG->edges[pG->m].v = v;
    pG->m++;
}

int adjacent(Graph *pG, int u, int v) {
    for (int e = 0; e < pG->m; e++) {
        if ((pG->edges[e].u == u && pG->edges[e].v == v) ||
            (pG->edges[e].u == v && pG->edges[e].v == u)) {
            return 1;
        }
    }
    return 0;
}

int degree(Graph *pG, int u) {
    int d = 0;
    for (int e = 0; e < pG->m; e++) {
        if (pG->edges[e].u == u) d++; // 2 lệnh if tách biệt
        if (pG->edges[e].v == u) d++; // => khuyên (u, u) cộng đủ +2!
    }
    return d;
}

void neighbours(Graph *pG, int u) {
    printf("neighbours(%d) =", u);
    for (int v = 1; v <= pG->n; v++) {
        if (adjacent(pG, u, v)) {
            printf(" %d", v);
        }
    }
    printf("\\n");
}

int main(void) {
    if (freopen("dt1.txt", "r", stdin) == NULL) {
        fprintf(stderr, "Khong mo duoc dt1.txt!\\n");
        return 1;
    }

    Graph G;
    int n, m, u, v;
    if (scanf("%d%d", &n, &m) != 2) return 0;
    init_graph(&G, n);
    for (int e = 0; e < m; e++) {
        if (scanf("%d%d", &u, &v) == 2) {
            add_edge(&G, u, v);
        }
    }

    for (u = 1; u <= G.n; u++) {
        printf("deg(%d) = %d\\n", u, degree(&G, u));
    }
    for (u = 1; u <= G.n; u++) {
        neighbours(&G, u);
    }
    return 0;
}
`,
      "dt1.txt": "4 4\n1 2\n1 3\n2 3\n1 1\n",
    },
    testCases: [
      {
        id: "freopen-1",
        name: "Đồ thị có khuyên (1,1)",
        files: {
          "dt1.txt": "4 4\n1 2\n1 3\n2 3\n1 1\n",
        },
        expectedStdout:
          "deg(1) = 4\ndeg(2) = 2\ndeg(3) = 2\ndeg(4) = 0\nneighbours(1) = 1 2 3\nneighbours(2) = 1 3\nneighbours(3) = 1 2\nneighbours(4) =",
      },
      {
        id: "freopen-2",
        name: "Đồ thị chỉ có 2 khuyên liên tiếp",
        files: {
          "dt1.txt": "2 2\n1 1\n2 2\n",
        },
        expectedStdout:
          "deg(1) = 2\ndeg(2) = 2\nneighbours(1) = 1\nneighbours(2) = 2",
      },
    ],
  },
  {
    id: "moore-dijkstra",
    label: "4. Moore–Dijkstra mẫu (CT175 Buổi 3)",
    shortLabel: "Moore–Dijkstra",
    description:
      "Thuật toán Moore–Dijkstra tìm đường đi ngắn nhất từ đỉnh 1 trên đồ thị có hướng trọng số không âm (NO_EDGE = -1), in pi[u] và truy vết đường đi.",
    stdin: "6 9\n1 2 7\n1 3 9\n1 6 14\n2 3 10\n2 4 15\n3 4 11\n3 6 2\n4 5 6\n6 5 9\n",
    files: {
      "main.c": `#include <stdio.h>

#define MAX_N 105
#define NO_EDGE -1
#define INF 999999999

int n, m;
int W[MAX_N][MAX_N];
int pi[MAX_N], p[MAX_N], mark[MAX_N];

void dijkstra(int s) {
    for (int i = 1; i <= n; i++) {
        pi[i] = INF;
        p[i] = -1;
        mark[i] = 0;
    }
    pi[s] = 0;

    for (int it = 1; it <= n; it++) {
        int u = -1;
        int min_pi = INF;
        for (int i = 1; i <= n; i++) {
            if (!mark[i] && pi[i] < min_pi) {
                min_pi = pi[i];
                u = i;
            }
        }
        if (u == -1) break;
        mark[u] = 1;

        for (int v = 1; v <= n; v++) {
            if (W[u][v] != NO_EDGE && !mark[v]) {
                if (pi[u] + W[u][v] < pi[v]) {
                    pi[v] = pi[u] + W[u][v];
                    p[v] = u;
                }
            }
        }
    }
}

void print_path(int t) {
    if (pi[t] == INF) {
        printf("Khong co duong di\\n");
        return;
    }
    int path[MAX_N];
    int len = 0;
    for (int cur = t; cur != -1; cur = p[cur]) {
        path[len++] = cur;
    }
    for (int i = len - 1; i >= 0; i--) {
        printf("%d%s", path[i], i > 0 ? " -> " : "\\n");
    }
}

int main(void) {
    if (scanf("%d%d", &n, &m) != 2) return 0;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            W[i][j] = NO_EDGE;
        }
    }
    for (int e = 0; e < m; e++) {
        int u, v, w;
        if (scanf("%d%d%d", &u, &v, &w) == 3) {
            if (W[u][v] == NO_EDGE || w < W[u][v]) {
                W[u][v] = w;
            }
        }
    }

    dijkstra(1);

    for (int u = 1; u <= n; u++) {
        if (pi[u] == INF) {
            printf("pi[%d] = -1, p[%d] = -1\\n", u, u);
        } else {
            printf("pi[%d] = %d, p[%d] = %d\\n", u, pi[u], u, p[u]);
        }
    }
    printf("Duong di 1 -> %d: ", n);
    print_path(n);
    return 0;
}
`,
    },
    testCases: [
      {
        id: "dijk-1",
        name: "Đồ thị chuẩn 6 đỉnh (1 -> 6 dài 11)",
        stdin:
          "6 9\n1 2 7\n1 3 9\n1 6 14\n2 3 10\n2 4 15\n3 4 11\n3 6 2\n4 5 6\n6 5 9\n",
        expectedStdout:
          "pi[1] = 0, p[1] = -1\npi[2] = 7, p[2] = 1\npi[3] = 9, p[3] = 1\npi[4] = 20, p[4] = 3\npi[5] = 20, p[5] = 6\npi[6] = 11, p[6] = 3\nDuong di 1 -> 6: 1 -> 3 -> 6",
      },
      {
        id: "dijk-2",
        name: "Đỉnh đích không tới được (-1)",
        stdin: "4 2\n1 2 5\n2 3 4\n",
        expectedStdout:
          "pi[1] = 0, p[1] = -1\npi[2] = 5, p[2] = 1\npi[3] = 9, p[3] = 2\npi[4] = -1, p[4] = -1\nDuong di 1 -> 4: Khong co duong di",
      },
    ],
  },
];
