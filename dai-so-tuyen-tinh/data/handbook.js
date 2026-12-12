// Sổ tay 10 thuật toán giải nhanh, 6 nhóm công thức & 12 Errata sách CTU 2017
window.DSTT_HANDBOOK = {
  "algoTable": {
    "caption": "Bảng 10 dạng toán tự luận cốt lõi & thuật toán giải nhanh TN012 (ĐH Cần Thơ)",
    "headers": [
      "Chương",
      "Dạng toán thi",
      "Thuật toán chuẩn CTU",
      "Công thức / Điều kiện ăn điểm",
      "Bẫy hay mất điểm"
    ],
    "rows": [
      [
        "Chương 1",
        "Tìm ma trận nghịch đảo $A^{-1}$",
        "Cách 1: Gauss–Jordan $[A \\mid I_n] \\to [I_n \\mid A^{-1}]$. Cách 2: $A^{-1} = \\frac{1}{\\det A}\\operatorname{adj}(A)$.",
        "Khả nghịch $\\iff \\det A \\neq 0 \\iff r(A) = n$. Luôn thử lại $A A^{-1} = I_n$.",
        "Quên **chuyển vị** ma trận phần bù đại số $C^T = \\operatorname{adj}(A)$; hoặc nhân sai vế trong $AX = B$ (nhân trái $X = A^{-1}B$, còn $XA = B$ nhân phải $X = BA^{-1}$)."
      ],
      [
        "Chương 1",
        "Tính định thức cấp 4 bằng tính chất",
        "Dùng $h_i \\to h_i + k h_j$ tạo cột/hàng toàn số $0$ rồi đưa về tam giác trên hoặc khai triển Laplace; nếu tổng các hàng bằng nhau thì cộng cột rồi rút nhân tử chung.",
        "Đổi 2 hàng/cột: **đổi dấu**; nhân 1 hàng với $k$: định thức nhân $k$; cộng bội hàng khác: **không đổi**; $\\det(kA) = k^n \\det A$.",
        "Nhầm $\\det(kA) = k\\det A$ (thiếu mũ $n$!), quên đổi dấu khi hoán vị hàng, hoặc nhầm dấu $(-1)^{i+j}$ khi khai triển Laplace."
      ],
      [
        "Chương 1",
        "Giải & biện luận Hệ PTTT tham số $m$",
        "Lập $A^* = [A \\mid b]$, khử Gauss về bậc thang $U^*$ (tránh chia cho biểu thức chứa $m$). So sánh $r(A)$ và $r(A^*)$.",
        "Kronecker–Capelli: Vô nghiệm $\\iff r(A) < r(A^*)$; Duy nhất $\\iff r(A)=r(A^*)=n$; Vô số nghiệm $\\iff r(A)=r(A^*)=r < n$ ($n-r$ ẩn tự do).",
        "Chia hai vế cho $m-a$ mà quên xét riêng $m=a$; quên viết rõ công thức nghiệm tổng quát với tham số tự do $s, t \\in \\mathbb{R}$."
      ],
      [
        "Chương 2",
        "Chứng minh không gian con $W \\subset V$",
        "Kiểm tra 2 điều kiện: (1) $0_V \\in W$ (hoặc $W \\neq \\emptyset$); (2) $\\forall u, v \\in W, \\forall \\alpha, \\beta \\in \\mathbb{R} \\Rightarrow \\alpha u + \\beta v \\in W$.",
        "Mọi tập nghiệm của hệ **thuần nhất** $Ax = 0$ đều là không gian con; nếu có hằng số tự do khác $0$ (như $x+y=1$) thì không chứa $0_V \\Rightarrow$ loại ngay!",
        "Thử bằng 1 ví dụ cụ thể thay vì chứng minh tổng quát với $\\alpha, \\beta$ bất kỳ; quên kiểm tra $0_V \\in W$."
      ],
      [
        "Chương 2",
        "Tìm cơ sở, số chiều của $\\operatorname{Span}(S)$ & $N(A)$",
        "Với $\\operatorname{Span}(S)$: xếp các véc tơ thành **hàng** khử bậc thang (hàng khác $0$ là cơ sở) hoặc xếp **cột** rồi lấy cột gốc ứng với cột trụ. Với $N(A)$: giải $Ax=0$, gán từng ẩn tự do bằng $1$, còn lại bằng $0$.",
        "$\\dim C(A) = \\dim C(A^T) = r$; $\\dim N(A) = n - r$; Grassmann: $\\dim(H+K) = \\dim H + \\dim K - \\dim(H\\cap K)$.",
        "Xếp véc tơ thành cột, khử Gauss xong lại lấy nhầm các cột của ma trận bậc thang $U$ làm cơ sở của $C(A)$ (sai! Phải lấy cột tương ứng của ma trận $A$ ban đầu!)."
      ],
      [
        "Chương 2",
        "Đổi tọa độ & Trực giao hóa Gram–Schmidt",
        "Đổi tọa độ: $[v]_B = P_{B\\to B'} [v]_{B'}$ với cột $P_{B\\to B'}$ là tọa độ của cơ sở mới $B'$ theo cơ sở cũ $B$. Gram–Schmidt: $w_k = v_k - \\sum_{j<k} \\frac{\\langle v_k, w_j \\rangle}{\\|w_j\\|^2} w_j$, rồi $u_k = \\frac{w_k}{\\|w_k\\|}$.",
        "Cơ sở trực chuẩn $U$: tọa độ tính siêu nhanh $[x]_U = (\\langle x, u_1\\rangle, \\dots, \\langle x, u_n\\rangle)^T$; ma trận trực giao $Q^T = Q^{-1}$.",
        "Viết ngược chiều ma trận chuyển cơ sở ($P$ vs $P^{-1}$); quên **chuẩn hóa** chia $\\|w_k\\|$ khi đề hỏi cơ sở *trực chuẩn*; quên bình phương mẫu số $\\|w_j\\|^2$."
      ],
      [
        "Chương 3",
        "Tìm $\\ker f$, $\\operatorname{Im} f$ & Ma trận của AXTT",
        "Lập ma trận $A$ của $f$ bằng cách xếp **cột** $[f(e_j)]_{B'}$. Khi đó $\\ker f$ là nghiệm $Ax=0$, $\\operatorname{Im} f = \\operatorname{Span}\\{f(e_1),\\dots,f(e_n)\\}$.",
        "Định lý số chiều: $\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim V$. Đơn ánh $\\iff \\ker f = \\{0\\}$. Đổi cơ sở tự đồng cấu: $A' = P^{-1} A P$.",
        "Xếp tọa độ $f(e_j)$ thành **hàng** thay vì **cột** (bị chuyển vị sai!); viết ngược $A' = P A P^{-1}$."
      ],
      [
        "Chương 3",
        "Chéo hóa ma trận $A = PDP^{-1}$ & tính $A^k$",
        "B1: Giải $\\det(A - \\lambda I) = 0$. B2: Với mỗi $\\lambda_i$, giải $(A - \\lambda_i I)x = 0$ tìm cơ sở $E_{\\lambda_i}$. B3: Kiểm tra đủ $n$ VTR ĐLTT ($\\text{GM} = \\text{AM}$). B4: Xếp cột tạo $P$, $D = \\operatorname{diag}(\\lambda_1,\\dots,\\lambda_n)$.",
        "$\\sum \\lambda_i = \\operatorname{tr}(A)$; $\\prod \\lambda_i = \\det(A)$; $A^k = P D^k P^{-1}$.",
        "Xếp sai thứ tự cột trong $P$ so với thứ tự $\\lambda_i$ trên đường chéo $D$; quên kết luận *không chéo hóa được* khi $\\dim E_{\\lambda} < \\text{bội đại số}$."
      ],
      [
        "Chương 3",
        "Chéo hóa trực giao & Dạng toàn phương",
        "Lập ma trận đối xứng $A$ của $q(x) = x^T A x$ (hệ số $x_i x_j$ chia đôi đặt vào $a_{ij} = a_{ji}$). Chéo hóa trực giao $A = Q \\Lambda Q^T$ (nhớ Gram–Schmidt nếu có trị riêng bội!).",
        "Đặt $X = QY \\implies q = \\lambda_1 y_1^2 + \\dots + \\lambda_n y_n^2$. SPD $\\iff$ mọi $\\lambda_i > 0 \\iff$ mọi định thức con chính góc trên trái $\\Delta_k > 0$ (Sylvester).",
        "Quên chia đôi hệ số chéo $2a_{ij}x_i x_j$; quên Gram–Schmidt các VTR trong cùng không gian riêng có bội $\\ge 2$."
      ],
      [
        "Chương 4",
        "Nhận dạng Đường/Mặt bậc hai & Ứng dụng SVD/Markov",
        "Đường bậc hai: chéo hóa trực giao phần bậc hai với $\\det P = +1$ (phép quay thuận) rồi hoàn thành bình phương tịnh tiến. Markov: tìm VTR ứng với $\\lambda_1 = 1$ rồi chuẩn hóa tổng các thành phần bằng $1$.",
        "Phân loại nhanh theo $\\Delta = b^2 - ac$: $\\Delta < 0$ (Elip), $\\Delta > 0$ (Hypebol), $\\Delta = 0$ (Parabol). SVD: $A = U\\Sigma V^T = \\sum \\sigma_i u_i v_i^T$.",
        "Chọn ma trận trực giao có $\\det P = -1$ (phép đối xứng thay vì phép quay) — chỉ cần đổi dấu 1 cột hoặc hoán vị 2 cột để ép $\\det P = +1$."
      ]
    ]
  },
  "cheatsheet": [
    {
      "group": "1. Ma trận & Ma trận nghịch đảo",
      "items": [
        {
          "key": "Điều kiện nhân AB",
          "desc": "$A_{m\\times p} \\cdot B_{p\\times n} = C_{m\\times n}$. Phép nhân KHÔNG giao hoán ($AB \\neq BA$), nên $(A+B)^2 = A^2 + AB + BA + B^2$."
        },
        {
          "key": "Chuyển vị & Nghịch đảo của tích",
          "desc": "$(AB)^T = B^T A^T$ và $(AB)^{-1} = B^{-1} A^{-1}$ — luôn **đảo ngược thứ tự**!"
        },
        {
          "key": "Giải phương trình ma trận",
          "desc": "$AX = B \\Rightarrow X = A^{-1}B$ (nhân trái); $XA = B \\Rightarrow X = BA^{-1}$ (nhân phải); $AXB = C \\Rightarrow X = A^{-1} C B^{-1}$."
        },
        {
          "key": "Nghịch đảo 2×2 siêu nhanh",
          "desc": "$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$ (đổi chỗ đường chéo chính, đổi dấu đường chéo phụ)."
        },
        {
          "key": "4 góc nhìn nhân ma trận (Strang)",
          "desc": "$Ax$ là **tổ hợp tuyến tính các cột của $A$**; $AB = \\sum_{k=1}^p (\\text{cột } k \\text{ của } A)(\\text{hàng } k \\text{ của } B)$ (tổng các ma trận hạng 1)."
        }
      ]
    },
    {
      "group": "2. Định thức & Các tính chất ăn điểm",
      "items": [
        {
          "key": "Ảnh hưởng của 3 phép biến đổi hàng",
          "desc": "(1) Đổi 2 hàng: $\\det$ **đổi dấu**; (2) Nhân 1 hàng với $k$: $\\det$ **nhân $k$**; (3) Cộng bội hàng này vào hàng kia: $\\det$ **KHÔNG ĐỔI**."
        },
        {
          "key": "Định thức tích & vô hướng",
          "desc": "$\\det(AB) = \\det(A)\\det(B)$; $\\det(A^T) = \\det(A)$; $\\det(A^{-1}) = \\frac{1}{\\det A}$; $\\det(kA) = k^n \\det(A)$ với $A$ vuông cấp $n$."
        },
        {
          "key": "Định thức bằng 0 khi nào?",
          "desc": "Có 1 hàng/cột toàn $0$, có 2 hàng/cột tỉ lệ nhau, hoặc 1 hàng là tổ hợp tuyến tính của các hàng còn lại."
        },
        {
          "key": "Ma trận tam giác / khối tam giác",
          "desc": "Định thức bằng tích đường chéo chính: $\\det\\begin{pmatrix} A & B \\\\ O & D \\end{pmatrix} = \\det(A)\\det(D)$."
        },
        {
          "key": "Quy tắc Cramer",
          "desc": "Khi $\\det A \\neq 0$, hệ $Ax = b$ có nghiệm duy nhất $x_j = \\frac{\\det A_j}{\\det A}$ ($A_j$ thay cột $j$ bằng $b$)."
        }
      ]
    },
    {
      "group": "3. Hệ PTTT & 4 Không gian cơ bản",
      "items": [
        {
          "key": "Định lý Kronecker–Capelli",
          "desc": "$Ax = b$ có nghiệm $\\iff r(A) = r(A^*) \\iff b \\in C(A)$. Vô nghiệm khi $r(A) < r(A^*)$."
        },
        {
          "key": "Cấu trúc nghiệm tổng quát",
          "desc": "$x_{\\text{tổng quát}} = x_p + x_h$ (1 nghiệm riêng của $Ax=b$ cộng nghiệm tổng quát của hệ thuần nhất $Ax=0$)."
        },
        {
          "key": "4 Không gian cơ bản (Strang)",
          "desc": "Với $A_{m\\times n}$ hạng $r$: $\\dim C(A) = r$, $\\dim N(A) = n-r$ (trong $\\mathbb{R}^n$); $\\dim C(A^T) = r$, $\\dim N(A^T) = m-r$ (trong $\\mathbb{R}^m$)."
        },
        {
          "key": "Cặp trực giao vàng",
          "desc": "$C(A^T) \\perp N(A)$ trong $\\mathbb{R}^n$ và $C(A) \\perp N(A^T)$ trong $\\mathbb{R}^m$."
        },
        {
          "key": "Công thức Grassmann",
          "desc": "$\\dim(H + K) = \\dim H + \\dim K - \\dim(H \\cap K)$."
        }
      ]
    },
    {
      "group": "4. Tọa độ, Trực giao & Không gian Euclide",
      "items": [
        {
          "key": "Chiều ma trận chuyển cơ sở",
          "desc": "Gọi $P = P_{B\\to B'}$ có các cột là tọa độ của cơ sở mới $B'$ theo cơ sở cũ $B$. Khi đó: $[v]_B = P[v]_{B'}$ và $[v]_{B'} = P^{-1}[v]_B$."
        },
        {
          "key": "Bất đẳng thức Cauchy–Schwarz",
          "desc": "$|\\langle u, v \\rangle| \\le \\|u\\|\\cdot\\|v\\|$; dấu bằng xảy ra $\\iff u, v$ phụ thuộc tuyến tính."
        },
        {
          "key": "Trực giao hóa Gram–Schmidt",
          "desc": "$w_1 = v_1$; $w_k = v_k - \\sum_{j=1}^{k-1}\\frac{\\langle v_k, w_j \\rangle}{\\|w_j\\|^2}w_j$; chuẩn hóa $u_k = \\frac{w_k}{\\|w_k\\|}$."
        },
        {
          "key": "Phân rã A = QR & Hình chiếu",
          "desc": "Nếu $Q$ có các cột trực chuẩn thì $Q^T Q = I$. Hình chiếu trực giao của $b$ lên $C(Q)$ là $p = QQ^T b$; hồi quy bình phương tối thiểu: $A^T A \\hat{x} = A^T b$."
        }
      ]
    },
    {
      "group": "5. Ánh xạ tuyến tính & Chéo hóa",
      "items": [
        {
          "key": "Định lý số chiều (Rank–Nullity)",
          "desc": "Với $f: V \\to W$ tuyến tính: $\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim V$."
        },
        {
          "key": "Ma trận đồng dạng khi đổi cơ sở",
          "desc": "Nếu $P = P_{B\\to B'}$ thì $[f]_{B'} = P^{-1} [f]_B P$. Hai ma trận đồng dạng có cùng $\\det$, cùng vết $\\operatorname{tr}$, cùng hạng và cùng đa thức đặc trưng."
        },
        {
          "key": "Kiểm tra nhanh trị riêng",
          "desc": "Luôn kiểm tra 2 bất biến ngay sau khi giải $\\det(A-\\lambda I)=0$: $\\lambda_1 + \\dots + \\lambda_n = \\operatorname{tr}(A)$ và $\\lambda_1 \\cdots \\lambda_n = \\det(A)$."
        },
        {
          "key": "Điều kiện chéo hóa",
          "desc": "$A$ chéo hóa được $\\iff$ tổng số chiều các không gian riêng bằng $n$ ($\\dim E_{\\lambda_i} = \\text{bội đại số}$ với mọi $\\lambda_i$). Ma trận đối xứng thực **luôn** chéo hóa trực giao được!"
        }
      ]
    },
    {
      "group": "6. Ma trận SPD, Đường/Mặt bậc hai & Ứng dụng",
      "items": [
        {
          "key": "5 Tiêu chuẩn SPD tương đương (Strang)",
          "desc": "Ma trận đối xứng $S$ xác định dương $\\iff$ (1) Mọi $\\lambda_i > 0$; (2) $x^T S x > 0\\; (\\forall x\\neq 0)$; (3) Mọi định thức con chính Sylvester $\\Delta_k > 0$; (4) Mọi pivot khử Gauss dương; (5) $S = A^T A$ với $A$ độc lập cột."
        },
        {
          "key": "Đưa dạng toàn phương về chính tắc",
          "desc": "Xây ma trận đối xứng $A$ ($a_{ij} = \\frac{1}{2}$ hệ số $x_i x_j$), chéo hóa trực giao $A = Q\\Lambda Q^T$, đặt $X = QY \\implies q = \\sum \\lambda_i y_i^2$."
        },
        {
          "key": "Mặt yên ngựa vs Paraboloit eliptic",
          "desc": "Cùng vế phải $2z$: dấu cộng $\\frac{x^2}{p} + \\frac{y^2}{q} = 2z$ là **Paraboloit eliptic** (cái bát); dấu trừ $\\frac{x^2}{p} - \\frac{y^2}{q} = 2z$ là **Paraboloit hypebolic** (mặt yên ngựa)."
        },
        {
          "key": "Xích Markov & SVD",
          "desc": "Ma trận Markov dương có $\\lambda_1 = 1$ lớn nhất và trạng thái dừng $y_\\infty$ tỷ lệ với VTR $x_1$. Mọi ma trận $A_{m\\times n}$ đều có SVD $A = U\\Sigma V^T$."
        }
      ]
    }
  ],
  "errataTable": {
    "caption": "12 lỗi in toán học nghiêm trọng nhất đã được Swarm AI phát hiện & đính chính trong Giáo trình CTU 2017 (TaiLieu.pdf)",
    "headers": [
      "Vị trí (Sách CTU 2017)",
      "Bản gốc in sai",
      "Đính chính đúng toán học"
    ],
    "rows": [
      [
        "Ch.1 tr.2–3 (VD 1)",
        "Khử $2x_1$ ghi \"cộng 2 lần PT(1)\"; kết luận đảo thứ tự nghiệm $(2; 1; -1)$.",
        "Phải là **$-2$ lần PT(1)**; nghiệm đúng là **$(-1; 1; 2)$**."
      ],
      [
        "Ch.1 tr.11 (VD 7)",
        "Phần tử $U_{1,6}$ của dạng bậc thang rút gọn RREF in $24$.",
        "Phải là **$-24$**."
      ],
      [
        "Ch.2 tr.23–24 (VD 4–5)",
        "Tính $[AB]_{22} = 3$; VD5 chép nhầm $a_{33}=-7$ ra $[AB]_{32}=-58$.",
        "Đúng: **$[AB]_{22} = 13$** và **$[AB]_{32} = -30$**."
      ],
      [
        "Ch.3 tr.39 (VD 4)",
        "Tính $0(-4) + 2(1) + 1(5) = 8$.",
        "Cộng nhầm số học! Đúng phải là **$\\det A = 7$**."
      ],
      [
        "Ch.3 tr.45 & 48 (VD 7, 9)",
        "VD7 rơi hệ số 2 ($\\det A = p - 58$); VD9 chia $\\frac{-11}{-6}$ ra $x_3 = -\\frac{11}{6}$.",
        "VD7 đúng là **$2(p - 58)$**; VD9 đúng là **$x_3 = +\\frac{11}{6}$**."
      ],
      [
        "Ch.4 tr.75 (VD 39)",
        "Bỏ sót véc tơ $u_3$ kết luận $\\dim(H+K) = 3$ (vi phạm Grassmann!).",
        "Đúng: $\\dim(H+K) = 4$ (khớp $3 + 3 - 2 = 4$)."
      ],
      [
        "Ch.4 tr.82 (VD 47)",
        "Thiếu cột $[2,3,4]^T$ và tính sai $[v]_B = \\frac{1}{2}[-3, 2, 9]^T$.",
        "Đáp số đúng: **$[v]_B = \\frac{1}{2}[-3, 8, -9]^T$**."
      ],
      [
        "Ch.4 tr.88 & 95 (VD 52, 59)",
        "Gram–Schmidt tính sai chuẩn $\\|w_3\\| = 2\\sqrt{2}$; VD59 chép sai $w_2$ khiến $QR \\neq A$.",
        "VD52 đúng là **$\\|w_3\\| = 2\\sqrt{3}$**; VD59 thành phần 2 của cột 2 là **$\\frac{\\sqrt{3}}{2}$**."
      ],
      [
        "Ch.5 tr.110–114 (VD 13, 14)",
        "VD13 đảo dấu ma trận $\\ker$; VD14 mất 2 dấu trừ $(-3)^3, (-1)^3$ ở cột 4.",
        "VD13 đúng: $\\begin{bmatrix}-1 & 1\\\\ -1 & 1\\end{bmatrix}$; VD14 cột 4 đúng: **$[-27, -1, 1, 27]^T$**."
      ],
      [
        "Ch.6 tr.130 (VD 5)",
        "Đảo dấu cả 2 trị riêng ($1, -2$) và in sai hẳn VTR $v_1 = (1, -1, 1)^T$.",
        "Trị riêng đúng: **$-1, 2$**; VTR đúng: **$(1, -3, 4)^T$**."
      ],
      [
        "Ch.6 tr.146–148 (VD 4, 6)",
        "VD4 chuẩn hóa sai dấu $u_1 = (-\\frac{1}{\\sqrt{2}}, 0, -\\frac{1}{\\sqrt{2}})^T$ (không trực giao!); VD6 giải ra $\\lambda_3 = 1$.",
        "VD4 thành phần 3 là **$+\\frac{1}{\\sqrt{2}}$**; VD6 nghiệm đúng là **$\\lambda_3 = 2$**."
      ],
      [
        "Ch.7 tr.171 (Mục 5b)",
        "Tiêu đề mục 5b in nhầm là **\"Mặt paraboloit eliptic\"**.",
        "Phải là **\"Mặt paraboloit hypebolic\"** (mặt yên ngựa)."
      ]
    ]
  },
  "sources": [
    {
      "title": "Đề cương chi tiết học phần TN012 (ĐH Cần Thơ)",
      "detail": "Bản chính thức Khoa Khoa học Tự nhiên — Bộ môn Toán học (cập nhật 31/12/2024): 4 tín chỉ, 60 tiết lý thuyết, cơ cấu điểm 30% Bài tập · 20% Giữa kỳ · 50% Cuối kỳ (thi viết 100 phút)."
    },
    {
      "title": "Giáo trình Đại số tuyến tính và Hình học (TN012 — CTU)",
      "detail": "GS.TS Trần Phước Đường (Chủ biên), Th.S Hồ Hữu Lộc (Biên soạn), bản in lần 7 có chỉnh lý (2017, 176 trang) — đọc trực tiếp 172 trang nội dung bằng AI Vision (Zero-OCR)."
    },
    {
      "title": "Linear Algebra and Learning from Data (MIT, 2019)",
      "detail": "Gilbert Strang (Wellesley–Cambridge Press) — đọc trực tiếp 114 trang trọng tâm (Part I: I.1–I.9, Part V.6 Markov Chains, Part VII.1 Deep Neural Networks) để bổ sung trực giác hình học & ứng dụng hiện đại."
    }
  ]
};
